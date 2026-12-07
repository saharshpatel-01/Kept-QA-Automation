# Quick Start Guide

Get up and running with Kept QA Automation in 5 minutes.

---

## ⚡ For macOS Users

### Prerequisites Check

- ✅ Kept app installed
- ✅ Xcode installed from App Store
- ✅ Node.js 18+ installed

### 5-Step Setup

```bash
# 1. Clone repository
git clone <your-repo-url>
cd Kept-QA-Automation

# 2. Install Node Version Manager (if needed)
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.0/install.sh | bash
# Close and reopen terminal after this

# 3. Use Node 22 and install dependencies
nvm install 22
nvm use 22
npm install

# 4. Install Appium and drivers
npm install -g appium
appium driver install mac2 --unsafe

# 5. Setup environment
cp .env.example .env

# 6. Grant Accessibility permission
# Go to: System Settings → Privacy & Security → Accessibility
# Add: Terminal (or VS Code if running from IDE)

# 7. Run first test!
npm run test:smoke
```

### View Results

```bash
npm run report
```

---

## ⚡ For Windows Users

### Prerequisites Check

- ✅ Kept app installed
- ✅ Node.js 18+ installed
- ✅ Windows SDK installed
- ✅ Developer Mode enabled

### 5-Step Setup

**Open PowerShell as Administrator:**

```powershell
# 1. Clone repository
git clone <your-repo-url>
cd Kept-QA-Automation

# 2. Install dependencies
npm install

# 3. Install Appium and drivers globally
npm install -g appium@next
appium driver install windows

# 4. Setup environment
copy .env.example .env
notepad .env
# Add line: TEST_PLATFORM=windows
# Add line: WINDOWS_APP_PATH=C:\Program Files\Kept\Kept.exe
# (or wherever your Kept.exe is located)

# 5. Enable Developer Mode
# Go to: Settings → Update & Security → For Developers
# Turn on: Developer Mode

# 6. Run first test!
$env:TEST_PLATFORM="windows"
npm run test:smoke
```

### View Results

```powershell
npm run report
```

---

## 🆘 Quick Troubleshooting

### macOS

**Problem:** Tests can't find Kept app

```bash
# Verify bundle ID
osascript -e 'id of app "Kept"'
# Should return: com.aithinkers.ait-scribe
```

**Problem:** Permission denied errors

- Grant Accessibility permissions to Terminal/IDE
- System Settings → Privacy & Security → Accessibility

**Problem:** Appium not found

```bash
# Add to ~/.zshrc
export PATH="$PATH:$(npm config get prefix)/bin"
source ~/.zshrc
```

### Windows

**Problem:** Tests can't start Kept

```powershell
# Find Kept.exe location
Get-ChildItem "C:\Program Files" -Recurse -Filter "Kept.exe" -ErrorAction SilentlyContinue

# Update WINDOWS_APP_PATH in .env with the correct path
```

**Problem:** WinAppDriver not found

- Download from: https://github.com/microsoft/WinAppDriver/releases
- Install to default location

**Problem:** Access denied

- Run PowerShell as Administrator
- Enable Developer Mode in Windows Settings

### All Platforms

**Problem:** Port 4723 already in use

```bash
# macOS
lsof -ti :4723 | xargs kill -9

# Windows PowerShell
Get-NetTCPConnection -LocalPort 4723
Stop-Process -Id <PID> -Force
```

---

## 📚 What's Next?

After successful smoke test run:

1. **View detailed report:** `npm run report`
2. **Run all tests:** `npm test`
3. **Read full setup guide:** See `SETUP.md` for detailed instructions
4. **Check available commands:** See `COMMANDS.md` for all available commands
5. **Configure optional features:**
    - Add `OPENAI_API_KEY` for AI-powered analysis
    - Add Jira credentials for automatic bug filing

---

## 🧪 Common Test Commands

```bash
# Run different test suites
npm run test:smoke      # Quick smoke tests (5 tests)
npm run test:e2e        # Full E2E suite (comprehensive)
npm test                # All tests

# Run specific feature tests
npm run e2e:assistant   # AI Assistant tests
npm run e2e:meetings    # Meetings tests
npm run e2e:tasks       # Tasks tests

# View reports
npm run report          # Generate and open Allure report
```

---

## 📞 Need More Help?

- **Detailed Setup:** Read `SETUP.md`
- **All Commands:** Read `COMMANDS.md`
- **Project Overview:** Read `README.md`
- **Contributing:** Read `CONTRIBUTING.md`

---

**Happy Testing! 🎉**
