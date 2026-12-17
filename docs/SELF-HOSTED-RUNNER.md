# Self-hosted Mac runner (signed-in Kept Dev)

GitHub-hosted Macs start with a fresh, signed-out Kept Dev, so tests that need the chat UI fail.
A self-hosted runner on a Mac where Kept Dev is already signed in avoids that.

## One-time setup

1. On the Mac: install Kept Dev (`/Applications/Kept Dev.app`), open it and sign in once.
2. Install Appium and the Mac2 driver: `npm i -g appium && appium driver install mac2`.
3. System Settings > Privacy & Security: allow Accessibility (and Screen Recording) for Terminal.
4. Register the runner: repo > Settings > Actions > Runners > New self-hosted runner > macOS, run the
   shown `./config.sh` commands (keep the default `self-hosted` + `macOS` labels), then `./run.sh`
   (or `sudo ./svc.sh install && ./svc.sh start` to keep it running).

## Run

Actions > "E2E - Kept Dev" > Run workflow > `runner: self-hosted`. It runs the Mac job on that machine and skips the install steps.

## Notes

- The screen and keyboard are driven during a run: don't use the Mac meanwhile.
- Keep Kept Dev signed in; sign in again if the session expires.
- Safe on a public repo only because E2E has no `pull_request` trigger. Never add one for this runner.
