#!/usr/bin/env bash
# Prepare a GitHub-hosted macOS runner for Mac2 automation of Kept Dev.
# Env: KEPT_MAC_INSTALLER_URL (required) - .dmg, .zip or .pkg of the Kept Dev build
#      MAC_APP_PATH           (default /Applications/Kept.app)
set -euo pipefail

: "${KEPT_MAC_INSTALLER_URL:?Set the KEPT_MAC_INSTALLER_URL secret}"
APP_PATH="${MAC_APP_PATH:-/Applications/Kept.app}"
WORK="$(mktemp -d)"

echo "::group::Install Kept Dev"
curl -fsSL --retry 3 -o "$WORK/installer" "$KEPT_MAC_INSTALLER_URL"
KIND="$(file -b "$WORK/installer")"
echo "Downloaded $(wc -c < "$WORK/installer" | tr -d ' ') bytes, type: $KIND"
case "$KIND" in
  *HTML*|*"ASCII text"*|*JSON*|*"XML"*)
    echo "::error::KEPT_MAC_INSTALLER_URL returned a web page, not an installer. Use a direct download link to a .dmg/.zip/.pkg (not a share/login page, and not an expired signed URL)."
    head -c 300 "$WORK/installer" | tr -cd '[:print:]\n' | sed 's/^/  | /'
    exit 1 ;;
esac
case "$KIND" in
  *"Zip archive"*)
    ditto -x -k "$WORK/installer" "$WORK/unz"
    APP_SRC="$(find "$WORK/unz" -maxdepth 2 -name '*.app' | head -1)"
    cp -R "$APP_SRC" "$APP_PATH" ;;
  *"xar archive"*)
    sudo installer -pkg "$WORK/installer" -target / ;;
  *)
    MNT="$(hdiutil attach -nobrowse -readonly "$WORK/installer" | awk -F'\t' '/\/Volumes\//{print $NF}' | tail -1)"
    APP_SRC="$(find "$MNT" -maxdepth 2 -name '*.app' | head -1)"
    cp -R "$APP_SRC" "$APP_PATH"
    hdiutil detach "$MNT" -quiet ;;
esac
xattr -dr com.apple.quarantine "$APP_PATH" || true
# Register with LaunchServices so XCUITest can resolve the app by bundle id.
LSREG=/System/Library/Frameworks/CoreServices.framework/Frameworks/LaunchServices.framework/Support/lsregister
"$LSREG" -f -R -trusted "$APP_PATH" || true
echo "LaunchServices lookup: $(mdfind "kMDItemCFBundleIdentifier == '${MAC_BUNDLE_ID:-}'" | head -1)"
GOT_ID="$(/usr/libexec/PlistBuddy -c 'Print :CFBundleIdentifier' "$APP_PATH/Contents/Info.plist" 2>/dev/null || true)"
echo "Installed bundle id: ${GOT_ID:-unknown} (tests expect: ${MAC_BUNDLE_ID:-unset})"
if [ -n "${MAC_BUNDLE_ID:-}" ] && [ -n "$GOT_ID" ] && [ "$GOT_ID" != "$MAC_BUNDLE_ID" ]; then
  echo "::error::Installed app bundle id ($GOT_ID) does not match MAC_BUNDLE_ID ($MAC_BUNDLE_ID). Set the MAC_BUNDLE_ID repo variable."
  exit 1
fi
test -d "$APP_PATH" || { echo "Kept app not found at $APP_PATH after install"; exit 1; }
echo "::endgroup::"

echo "::group::Allow UI automation"
# Lets XCTest-based WebDriverAgentMac drive the UI without an auth prompt.
sudo automationmodetool enable-automationmode-without-authentication || true
# Best effort: pre-grant Accessibility / ScreenCapture to the tools that run the tests.
TCC="/Library/Application Support/com.apple.TCC/TCC.db"
for client in /usr/bin/osascript /bin/bash /bin/zsh "$(command -v node)" "$(command -v appium || true)" /usr/libexec/sshd-keygen-wrapper; do
  [ -n "$client" ] || continue
  for svc in kTCCServiceAccessibility kTCCServiceScreenCapture kTCCServiceMicrophone; do
    sudo sqlite3 "$TCC" "INSERT OR REPLACE INTO access (service,client,client_type,auth_value,auth_reason,auth_version,flags) VALUES ('$svc','$client',1,2,4,1,0);" 2>/dev/null || true
  done
done
echo "::endgroup::"
