import { execFileSync } from 'node:child_process';
import { logger } from './logger';

/**
 * Native macOS Accessibility (AX) interaction layer for Kept.
 *
 * Appium Mac2 / WebDriverAgentMac synthetic input (click/setValue/keys) crashes
 * with SIGABRT on this host (macOS 26 + Xcode 27 SkyLight assert — see README
 * "Known Limitations"). Driving the app through `osascript` + System Events does
 * NOT go through XCUITest event synthesis, so it works reliably. We use this for
 * interaction (navigation, clicks, typing) and keep Appium strictly read-only
 * for assertions.
 *
 * Sidebar destinations are identified by their AX `help` (tooltip) attribute —
 * their `description`/`title` are empty on this build.
 */

// Target by bundle id: prod (Kept.app) and Kept Dev share the executable name "Kept",
// so name-based targeting can hit the production app. Defaults to Kept Dev.
const BUNDLE_ID = process.env.MAC_BUNDLE_ID || 'com.aithinkers.ait-scribe.dev';
const APP = `application id "${BUNDLE_ID}"`;
// Kept can show an unnamed AXSystemDialog window in front of the main window; always target the main one.
const WIN = '(first window whose subrole is "AXStandardWindow")';
const PROC = `(first process whose bundle identifier is "${BUNDLE_ID}")`;

/** Sidebar / top-bar destinations addressable by their AX `help` attribute. */
export const Screen = {
    Assistant: 'AI Assistant',
    Meetings: 'Meetings',
    SpeechToText: 'Speech to Text',
    Vocabulary: 'Vocabulary',
    Tasks: 'Tasks',
    Insights: 'Insights',
    Feedback: 'Feedback'
} as const;

export type ScreenName = (typeof Screen)[keyof typeof Screen];

/** First line of the failure plus osascript's stderr (e.g. "not allowed assistive access"). */
function describeExecError(error: unknown): string {
    if (!(error instanceof Error)) return String(error);
    const stderr = String((error as { stderr?: unknown }).stderr ?? '').trim();
    const head = error.message.split('\n')[0];
    return stderr ? `${head} | stderr: ${stderr}` : head;
}

function osascript(script: string, timeoutMs = 15000): string {
    try {
        const out = execFileSync('osascript', ['-e', script], {
            timeout: timeoutMs,
            encoding: 'utf8',
            stdio: ['ignore', 'pipe', 'pipe']
        });
        return out.trim();
    } catch (error) {
        throw new Error(`osascript failed: ${describeExecError(error)}`);
    }
}

/** Run a multi-line AppleScript (one `-e` per line) and return trimmed stdout. */
function osascriptLines(lines: string[], timeoutMs = 30000): string {
    const args: string[] = [];
    for (const line of lines) {
        args.push('-e', line);
    }
    try {
        return execFileSync('osascript', args, {
            timeout: timeoutMs,
            encoding: 'utf8',
            stdio: ['ignore', 'pipe', 'pipe']
        }).trim();
    } catch (error) {
        throw new Error(`osascript failed: ${describeExecError(error)}`);
    }
}

/** Escape a string for safe interpolation inside an AppleScript string literal. */
function escapeForAppleScript(text: string): string {
    return text.replace(/\\/g, '\\\\').replace(/"/g, '\\"');
}

/** Bring the Kept window to the front so AX actions target the right process. */
export function activateKept(): void {
    osascript(`tell ${APP} to activate`);
}

/**
 * Click the first sidebar button whose AX `help` matches `helpLabel`.
 * Retries briefly to ride out transient AX errors (-1728/-1700).
 */
export function clickByHelp(helpLabel: string, retries = 3): void {
    const script =
        `tell application "System Events" to tell ${PROC} ` +
        `to click (first button of group 1 of ${WIN} whose help is "${helpLabel}")`;

    let lastError: unknown;
    for (let attempt = 1; attempt <= retries; attempt++) {
        try {
            osascript(script);
            return;
        } catch (error) {
            lastError = error;
            // brief backoff before retrying a transient AX failure
            try {
                execFileSync('sleep', ['0.5']);
            } catch {
                // ignore
            }
        }
    }
    throw new Error(
        `clickByHelp("${helpLabel}") failed after ${retries} attempts: ` +
            (lastError instanceof Error ? lastError.message : String(lastError))
    );
}

/** Navigate to a Kept screen and give it time to render before asserting. */
export function navigateTo(screen: ScreenName): void {
    // Make sure a window exists (app may have launched window-less) before
    // trying to click a sidebar button, otherwise `front window` fails.
    ensureKeptWindow();
    clickByHelp(screen);
    logger.info(`[native-nav] navigated to "${screen}"`);
}

/**
 * Read every button's AX `help` label on the current front window. Useful to
 * confirm the sidebar is present regardless of which screen is active.
 */
export function getSidebarHelpLabels(): string[] {
    const script =
        `tell application "System Events" to tell ${PROC} ` +
        `to get help of every button of group 1 of ${WIN}`;
    try {
        const raw = osascript(script);
        return raw
            .split(',')
            .map(s => s.trim())
            .filter(s => s && s !== 'missing value');
    } catch {
        return [];
    }
}

/**
 * Ensure Kept has a front window. The app can run window-less (all windows
 * closed) — `reopen` recreates the main window exactly like clicking the Dock
 * icon. Returns true once a window is present.
 */
export function ensureKeptWindow(retries = 25): boolean {
    const lines = [
        `tell ${APP} to reopen`,
        'delay 0.3',
        `tell ${APP} to activate`,
        'delay 0.4',
        `tell application "System Events" to tell ${PROC}`,
        `  repeat ${retries} times`,
        '    if (count of windows) > 0 then return "OK"',
        '    delay 0.3',
        '  end repeat',
        '  return "NO_WINDOW"',
        'end tell'
    ];
    try {
        return osascriptLines(lines) === 'OK';
    } catch {
        return false;
    }
}

export type SendResult = 'SENT' | 'NO_WINDOW' | 'NO_TA' | 'NO_SEND' | 'SEND_DISABLED';

/**
 * Send a message to the AI Assistant chat via pure Accessibility actions.
 *
 * This deliberately avoids XCUITest/CGEvent synthetic input (which crashes
 * WebDriverAgentMac on macOS 26 / Xcode 27). Instead it writes the text area's
 * AXValue and performs AXPress on the Send button — the same AX API family that
 * drives navigation. One atomic AppleScript avoids window-availability races.
 */
function sendChatMessageOnce(message: string): SendResult {
    const lines = [
        `tell ${APP} to reopen`,
        'delay 0.3',
        `tell ${APP} to activate`,
        'delay 0.4',
        `tell application "System Events" to tell ${PROC}`,
        '  set ok to false',
        '  repeat 25 times',
        '    if (count of windows) > 0 then',
        '      set ok to true',
        '      exit repeat',
        '    end if',
        '    delay 0.3',
        '  end repeat',
        '  if not ok then return "NO_WINDOW"',
        `  set theWin to ${WIN}`,
        '  set q to {theWin}',
        '  set ta to missing value',
        '  repeat while (count of q) > 0 and ta is missing value',
        '    set el to item 1 of q',
        '    set q to rest of q',
        '    try',
        '      if role of el is "AXTextArea" then',
        '        set ta to el',
        '      else',
        '        set q to q & (UI elements of el)',
        '      end if',
        '    end try',
        '  end repeat',
        '  if ta is missing value then return "NO_TA"',
        '  set focused of ta to true',
        `  set value of ta to "${escapeForAppleScript(message)}"`,
        '  delay 0.4',
        '  set q to {theWin}',
        '  set b to missing value',
        '  repeat while (count of q) > 0 and b is missing value',
        '    set el to item 1 of q',
        '    set q to rest of q',
        '    try',
        '      if role of el is "AXButton" and (value of attribute "AXIdentifier" of el) is "arrow.up" then',
        '        set b to el',
        '      else',
        '        set q to q & (UI elements of el)',
        '      end if',
        '    end try',
        '  end repeat',
        '  if b is missing value then return "NO_SEND"',
        '  if (enabled of b) is false then return "SEND_DISABLED"',
        '  perform action "AXPress" of b',
        '  return "SENT"',
        'end tell'
    ];
    const result = osascriptLines(lines);
    return (result as SendResult) ?? 'NO_WINDOW';
}

/**
 * Send a chat message, retrying on any transient failure. The osascript AX
 * actions can intermittently fail mid-conversation (SEND_DISABLED/NO_SEND/NO_TA)
 * when Appium is polling the same tree; re-asserting the Assistant screen and
 * retrying clears it. Up to 3 attempts with a short backoff.
 */
export function sendChatMessage(message: string): SendResult {
    let result: SendResult = 'NO_WINDOW';
    for (let attempt = 1; attempt <= 3; attempt++) {
        result = sendChatMessageOnce(message);
        if (result === 'SENT') break;

        // Re-assert a clean Assistant screen before the next attempt.
        try {
            ensureKeptWindow();
            clickByHelp(Screen.Assistant);
        } catch {
            // best-effort; retry regardless
        }
        try {
            execFileSync('sleep', ['1']);
        } catch {
            // ignore
        }
    }
    logger.info(`[native-nav] sendChatMessage -> ${result}`);
    return result;
}

export type SearchResult = 'SEARCHED' | 'NO_WINDOW' | 'NO_FIELD';

/**
 * Type into the "Search conversations" box via pure Accessibility actions.
 * The assistant sidebar exposes a single AXTextField (the search box); we set
 * its AXValue directly, same crash-safe approach used for the chat input.
 */
export function searchConversations(query: string): SearchResult {
    const lines = [
        `tell ${APP} to reopen`,
        'delay 0.3',
        `tell ${APP} to activate`,
        'delay 0.4',
        `tell application "System Events" to tell ${PROC}`,
        '  set ok to false',
        '  repeat 25 times',
        '    if (count of windows) > 0 then',
        '      set ok to true',
        '      exit repeat',
        '    end if',
        '    delay 0.3',
        '  end repeat',
        '  if not ok then return "NO_WINDOW"',
        `  set theWin to ${WIN}`,
        '  set q to {theWin}',
        '  set tf to missing value',
        '  repeat while (count of q) > 0 and tf is missing value',
        '    set el to item 1 of q',
        '    set q to rest of q',
        '    try',
        '      if role of el is "AXTextField" then',
        '        set tf to el',
        '      else',
        '        set q to q & (UI elements of el)',
        '      end if',
        '    end try',
        '  end repeat',
        '  if tf is missing value then return "NO_FIELD"',
        '  set focused of tf to true',
        `  set value of tf to "${escapeForAppleScript(query)}"`,
        '  return "SEARCHED"',
        'end tell'
    ];
    const result = (osascriptLines(lines) as SearchResult) ?? 'NO_WINDOW';
    logger.info(`[native-nav] searchConversations -> ${result}`);
    return result;
}

/* ------------------------------------------------------------------ */
/* Meeting recording flow (Meetings > Record meeting > bubble)        */
/* ------------------------------------------------------------------ */

const MAIN_WIN = WIN;
const SHEET = `sheet 1 of ${MAIN_WIN}`;
const TITLE_FIELD = `text field 1 of group 1 of scroll area 1 of group 1 of ${SHEET}`;

function sysEvents(body: string, timeoutMs = 20000): string {
    return osascriptLines(
        [`tell application "System Events" to tell ${PROC}`, body, 'end tell'],
        timeoutMs
    );
}

/** Click "Record meeting" on the Meetings screen (opens the New meeting dialog). */
export function clickRecordMeeting(): void {
    clickByHelp('Set up and record a new meeting');
}

/** Static texts shown in the New meeting dialog (empty when it is closed). */
export function getNewMeetingDialogTexts(): string[] {
    try {
        return sysEvents(`get value of every static text of group 1 of ${SHEET}`).split(', ');
    } catch {
        return [];
    }
}

/** Type a title into the New meeting dialog and return what the field now holds. */
export function setNewMeetingTitle(title: string): string {
    return sysEvents(
        `set value of ${TITLE_FIELD} to "${escapeForAppleScript(title)}"\nreturn value of ${TITLE_FIELD}`
    );
}

/** Press "Start recording" (second button of the dialog; the first is Cancel). */
export function clickStartRecording(): void {
    sysEvents(`click button 2 of group 1 of ${SHEET}`);
}

/** Static texts of the main Kept window (used to read the recording view). */
export function getMainWindowTexts(): string[] {
    try {
        return sysEvents(`get value of every static text of group 1 of ${MAIN_WIN}`).split(', ');
    } catch {
        return [];
    }
}

/** Run `body` against the first non-main (AXSystemDialog) window that accepts it. */
function onOverlayWindow(body: (win: string) => string): string {
    let lastError: unknown;
    for (const win of ['window 1', 'window 2', 'window 3']) {
        try {
            const out = sysEvents(body(win));
            if (out !== '') return out;
        } catch (error) {
            lastError = error;
        }
    }
    throw new Error(
        `No overlay window matched: ${lastError instanceof Error ? lastError.message : 'empty result'}`
    );
}

/** The bubble (live card) tab buttons are the unlabeled buttons: Live, Ask, Note. */
export const BubbleTab = { Live: 1, Ask: 2, Note: 3 } as const;

const BUBBLE_TABS = (win: string) => `group 1 of group 1 of group 1 of ${win}`;

/** Click a bubble tab (Live / Ask / Note). */
export function clickBubbleTab(tab: (typeof BubbleTab)[keyof typeof BubbleTab]): void {
    onOverlayWindow(win => `click button ${tab} of ${BUBBLE_TABS(win)}\nreturn "OK"`);
}

/** Number of tab buttons in the bubble (3 when the live card is open). */
export function getBubbleTabCount(): number {
    return Number(onOverlayWindow(win => `return count of buttons of ${BUBBLE_TABS(win)}`));
}

/** Visible text inside the bubble (changes with the selected tab). */
export function getBubbleTexts(): string[] {
    return onOverlayWindow(
        win => `get value of every static text of group 1 of group 1 of ${win}`
    ).split(', ');
}

/** Press "Stop and save" on the recording pill. */
export function clickStopRecording(): void {
    onOverlayWindow(
        win =>
            `click (first button of group 1 of group 1 of ${win} whose help is "Stop and save")\nreturn "OK"`
    );
}
