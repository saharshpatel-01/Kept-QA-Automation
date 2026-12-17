/// <reference types="@wdio/globals/types" />

import { MeetingsScreen } from '../../../src/pages/screens/meetings.page';
import {
    BubbleTab,
    clickBubbleTab,
    clickRecordMeeting,
    clickStartRecording,
    clickStopRecording,
    getBubbleTabCount,
    getBubbleTexts,
    getMainWindowTexts,
    getNewMeetingDialogTexts,
    setNewMeetingTitle
} from '../../../src/utils/native-nav';
import { step } from '../../../src/utils/steps';
import { logger } from '../../../src/utils/logger';

/**
 * XTHIN-133: macOS Bubble live card tabs (Live / Ask / Note).
 *
 * Fully automated: Meetings > Record meeting > set a title > Start recording,
 * then exercises the bubble tabs and stops/saves the meeting.
 * Runs against Kept Dev only (see MAC_BUNDLE_ID).
 */
describe('Kept E2E - XTHIN-133: Bubble Tabs @e2e @regression @bubble', () => {
    const meetings = new MeetingsScreen();
    const meetingTitle = `KEPT_QA_${Date.now()}`;
    let recordingStarted = false;
    let liveTexts: string[] = [];

    // The tests form one stateful flow (dialog -> recording -> stop): a retry
    // would re-press buttons that no longer exist, so never retry here.
    before(function () {
        this.retries(0);
    });

    /** Poll the main window's texts until `predicate` holds (AX text loads lazily). */
    async function waitForMainTexts(
        predicate: (texts: string[]) => boolean,
        timeoutMs = 20000
    ): Promise<string[]> {
        const deadline = Date.now() + timeoutMs;
        let texts = getMainWindowTexts();
        while (!predicate(texts) && Date.now() < deadline) {
            await browser.pause(1000);
            texts = getMainWindowTexts();
        }
        return texts;
    }

    after(async () => {
        // Never leave a recording running, even when a test failed.
        if (recordingStarted) {
            try {
                clickStopRecording();
                await browser.pause(2000);
                logger.info('Recording stopped and saved');
            } catch {
                // already stopped by TC-09
            }
        }
    });

    it('[XTHIN-133-TC-01] Meetings screen shows the Record meeting button', async () => {
        await meetings.open();
        step('Open Meetings from the sidebar');
        expect(getMainWindowTexts().some(t => t.includes('meetings'))).toBe(true);
    });

    it('[XTHIN-133-TC-02] Record meeting opens the New meeting dialog', async () => {
        step('Click "Record meeting"');
        clickRecordMeeting();
        await browser.pause(2000);
        const texts = getNewMeetingDialogTexts();
        expect(texts).toContain('New meeting');
        expect(texts.join(' ')).toContain('Recording starts as soon as you press Start');
    });

    it('[XTHIN-133-TC-03] A title can be entered in the New meeting dialog', async () => {
        step(`Type the meeting title "${meetingTitle}"`);
        const value = setNewMeetingTitle(meetingTitle);
        expect(value).toBe(meetingTitle);
    });

    it('[XTHIN-133-TC-04] Start recording opens the live recording view', async () => {
        step('Click "Start recording"');
        clickStartRecording();
        recordingStarted = true;
        const texts = await waitForMainTexts(t => t.includes('RECORDING'));
        logger.info(`Recording view texts: ${texts.join(' | ')}`);
        expect(texts).toContain('RECORDING');
    });

    it('[XTHIN-133-TC-05] Bubble shows the Live, Ask and Note tabs', async () => {
        step('Look at the floating bubble (live card)');
        expect(getBubbleTabCount()).toBe(3);
        liveTexts = getBubbleTexts();
        logger.info(`Bubble (Live) texts: ${liveTexts.join(' | ')}`);
        expect(liveTexts.join(' ')).toContain('Listening');
    });

    it('[XTHIN-133-TC-06] Clicking the Ask tab changes the bubble content', async () => {
        step('Click the "Ask" tab in the bubble');
        clickBubbleTab(BubbleTab.Ask);
        await browser.pause(1000);
        const texts = getBubbleTexts();
        logger.info(`Bubble (Ask) texts: ${texts.join(' | ')}`);
        expect(texts.join(' ')).toContain('Ask about this meeting');
        expect(texts).not.toEqual(liveTexts);
    });

    it('[XTHIN-133-TC-07] Clicking the Note tab changes the bubble content', async () => {
        step('Click the "Note" tab in the bubble');
        clickBubbleTab(BubbleTab.Note);
        await browser.pause(1000);
        const texts = getBubbleTexts();
        logger.info(`Bubble (Note) texts: ${texts.join(' | ')}`);
        expect(texts).not.toEqual(liveTexts);
        expect(texts.join(' ')).toMatch(/\d+:\d{2}/); // note tab shows the moment timestamp
    });

    it('[XTHIN-133-TC-08] Switching tabs quickly keeps the bubble responsive', async () => {
        step('Click Live, Ask, Note, Live in quick succession');
        for (const tab of [BubbleTab.Live, BubbleTab.Ask, BubbleTab.Note, BubbleTab.Live]) {
            clickBubbleTab(tab);
            await browser.pause(150);
        }
        await browser.pause(1000);
        expect(getBubbleTabCount()).toBe(3);
        expect(getBubbleTexts().join(' ')).toContain('Listening');
        expect(await waitForMainTexts(t => t.includes('RECORDING'))).toContain('RECORDING');
    });

    it('[XTHIN-133-TC-09] Stop and save ends the recording', async () => {
        step('Click "Stop and save"');
        clickStopRecording();
        recordingStarted = false;
        await browser.pause(4000);
        const texts = await waitForMainTexts(t => t.length > 1 && !t.includes('RECORDING'));
        expect(texts).not.toContain('RECORDING');
    });
});
