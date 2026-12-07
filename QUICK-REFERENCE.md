# Quick Reference Card

One-page reference for Kept QA Automation.

---

## 🚀 First Time Setup

### macOS

```bash
git clone <repo> && cd Kept-QA-Automation
nvm install 22 && nvm use 22
npm install && npm install -g appium && appium driver install mac2
cp .env.example .env
npm run test:smoke
```

**Don't forget:** Grant Accessibility permission (System Settings → Privacy)

### Windows (PowerShell as Admin)

```powershell
git clone <repo> && cd Kept-QA-Automation
npm install && npm install -g appium@next && appium driver install windows
copy .env.example .env
# Edit .env: Add TEST_PLATFORM=windows
$env:TEST_PLATFORM="windows"; npm run test:smoke
```

**Don't forget:** Enable Developer Mode (Settings → For Developers)

---

## 🧪 Test Commands

| Command                 | What It Does            |
| ----------------------- | ----------------------- |
| `npm run test:smoke`    | Run 5 quick smoke tests |
| `npm test`              | Run all tests           |
| `npm run test:e2e`      | Run full E2E suite      |
| `npm run e2e:assistant` | Test AI Assistant only  |
| `npm run e2e:meetings`  | Test Meetings only      |
| `npm run e2e:tasks`     | Test Tasks only         |
| `npm run report`        | Generate & open report  |

---

## 🔧 Useful Commands

```bash
# Code quality
npm run validate        # Check everything before commit
npm run lint:fix        # Auto-fix linting issues

# Debug
DEBUG=true npm test     # Run with debug logs
npm run appium          # Start Appium manually

# Clean restart
pkill -f appium; npm run test:smoke  # macOS
taskkill /F /IM appium.exe; npm test  # Windows
```

---

## ⚙️ Environment Variables (.env)

```bash
# Required
MAC_BUNDLE_ID=com.aithinkers.ait-scribe
MAC_APP_PATH=/Applications/Kept.app

# Windows
TEST_PLATFORM=windows
WINDOWS_APP_PATH=C:\Program Files\Kept\Kept.exe

# Optional - AI Features
OPENAI_API_KEY=sk-...

# Optional - Jira Integration
JIRA_BASE_URL=https://domain.atlassian.net
JIRA_EMAIL=email@example.com
JIRA_API_TOKEN=your-token
JIRA_PROJECT_KEY=KEPT
```

---

## 🆘 Quick Fixes

### Can't find Kept app

```bash
# macOS
osascript -e 'id of app "Kept"'
# Windows
Get-ChildItem "C:\Program Files" -Recurse -Filter "Kept.exe"
```

### Appium not found

```bash
# macOS
export PATH="$PATH:$(npm config get prefix)/bin"
# Windows - reinstall as admin
npm install -g appium@next
```

### Permission denied (macOS)

System Settings → Privacy & Security → Accessibility → Add Terminal/IDE

### Access denied (Windows)

Run PowerShell as Administrator + Enable Developer Mode

### Port already in use

```bash
# macOS
lsof -ti :4723 | xargs kill -9
# Windows
Get-NetTCPConnection -LocalPort 4723; Stop-Process -Id <PID> -Force
```

---

## 📚 Documentation

- **QUICKSTART.md** - 5-minute setup
- **SETUP.md** - Complete guide with troubleshooting
- **COMMANDS.md** - All commands and environment vars
- **README.md** - Project overview and features
- **CONTRIBUTING.md** - Development guidelines

---

## 🎯 Success Checklist

- ✅ Node.js 18+ installed (`node --version`)
- ✅ Appium installed (`appium --version`)
- ✅ Drivers installed (`appium driver list`)
- ✅ .env file configured
- ✅ Permissions granted (macOS) or Developer Mode (Windows)
- ✅ Smoke tests pass (`npm run test:smoke`)
- ✅ Report opens (`npm run report`)

---

## 📞 Need Help?

1. Check logs: `logs/` directory
2. Run with debug: `DEBUG=true npm test`
3. See full docs: `SETUP.md` and `COMMANDS.md`

---

**Keep this handy! 📌**
