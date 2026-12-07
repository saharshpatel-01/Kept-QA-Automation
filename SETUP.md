# Setup Guide - Kept QA Automation

Complete setup instructions for running the Kept QA Automation framework on macOS and Windows.

---

## 📋 Table of Contents

- [Prerequisites](#prerequisites)
- [macOS Setup](#macos-setup)
- [Windows Setup](#windows-setup)
- [Verification](#verification)
- [Running Tests](#running-tests)
- [Troubleshooting](#troubleshooting)

---

## Prerequisites

### All Platforms

Before starting, ensure you have:

- ✅ Kept application installed on your machine
- ✅ Git installed
- ✅ Basic command line knowledge
- ✅ Administrator/sudo access

---

## macOS Setup

### Step 1: Install Homebrew (if not installed)

```bash
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"
```

### Step 2: Install Node.js

```bash
# Install nvm (Node Version Manager)
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.0/install.sh | bash

# Close and reopen terminal, then:
nvm install 18
nvm use 18
```

Verify installation:

```bash
node --version  # Should show v18.x.x or higher
npm --version   # Should show 9.x.x or higher
```

### Step 3: Install Xcode

1. Open **App Store**
2. Search for **Xcode**
3. Click **Install** (this takes 30-60 minutes)
4. After installation, open Terminal and run:

```bash
sudo xcode-select -s /Applications/Xcode.app/Contents/Developer
sudo xcodebuild -license accept
```

### Step 4: Install Appium

```bash
# Install Appium globally
npm install -g appium@next

# Install Appium Mac2 driver
appium driver install mac2

# Verify installation
appium driver list
```

### Step 5: Grant Accessibility Permissions

1. Open **System Settings** (or System Preferences on older macOS)
2. Go to **Privacy & Security** → **Accessibility**
3. Click the **lock icon** to make changes
4. Add and enable:
    - **Terminal** (if you run tests from Terminal)
    - **VS Code** or your IDE (if you run tests from IDE)
    - **iTerm2** (if using iTerm)

### Step 6: Clone and Setup Project

```bash
# Clone the repository
git clone <your-repo-url>
cd Kept-QA-Automation

# Install dependencies
npm install

# Copy environment file
cp .env.example .env
```

### Step 7: Configure Environment

Open `.env` file and verify/update:

```bash
# Verify Kept bundle ID
osascript -e 'id of app "Kept"'
# Should return: com.aithinkers.ait-scribe

# Edit .env if needed
nano .env
```

Your `.env` should have:

```
MAC_BUNDLE_ID=com.aithinkers.ait-scribe
MAC_APP_PATH=/Applications/Kept.app
```

### Step 8: Run Your First Test

```bash
# Use the correct Node version
nvm use

# Run smoke tests
npm run test:smoke
```

---

## Windows Setup

### Step 1: Install Node.js

1. Download Node.js installer from: https://nodejs.org/
    - Choose **LTS version** (18.x or higher)
2. Run the installer
    - ✅ Check "Automatically install necessary tools"
    - ✅ Accept default settings
3. **Restart your computer**

Verify installation (open Command Prompt or PowerShell):

```powershell
node --version  # Should show v18.x.x or higher
npm --version   # Should show 9.x.x or higher
```

### Step 2: Install Windows SDK (Required for Appium)

1. Download **Windows SDK** from: https://developer.microsoft.com/en-us/windows/downloads/windows-sdk/
2. Run installer and select:
    - ✅ **Windows SDK Signing Tools**
    - ✅ **Windows SDK for UWP Managed Apps**
3. Install and restart

### Step 3: Install Appium

Open **PowerShell as Administrator** and run:

```powershell
# Install Appium globally
npm install -g appium@next

# Install Windows driver
appium driver install windows

# Verify installation
appium driver list
```

### Step 4: Install WinAppDriver

1. Download **WinAppDriver** from: https://github.com/microsoft/WinAppDriver/releases
2. Install to default location: `C:\Program Files (x86)\Windows Application Driver`
3. No configuration needed

### Step 5: Enable Developer Mode

1. Open **Settings**
2. Go to **Update & Security** → **For Developers**
3. Turn on **Developer Mode**
4. Restart your computer

### Step 6: Install Git (if not installed)

1. Download Git from: https://git-scm.com/download/win
2. Run installer with default settings
3. Choose **Git Bash** as terminal (recommended)

### Step 7: Clone and Setup Project

Open **Git Bash** or **PowerShell**:

```bash
# Clone the repository
git clone <your-repo-url>
cd Kept-QA-Automation

# Install dependencies
npm install

# Copy environment file
copy .env.example .env
```

### Step 8: Configure Environment

1. Find your Kept application path:
    - Usually: `C:\Program Files\Kept\Kept.exe`
    - Or: `C:\Users\<YourName>\AppData\Local\Programs\Kept\Kept.exe`

2. Edit `.env` file:

```bash
# Use notepad or any text editor
notepad .env
```

Add/update Windows-specific settings:

```
WINDOWS_APP_PATH=C:\Program Files\Kept\Kept.exe
TEST_PLATFORM=windows
```

### Step 9: Run Your First Test

Open **PowerShell as Administrator**:

```powershell
# Navigate to project
cd Kept-QA-Automation

# Set environment variable
$env:TEST_PLATFORM="windows"

# Run smoke tests
npm run test:smoke
```

---

## Verification

### Check Node.js and npm

```bash
node --version
npm --version
```

### Check Appium Installation

```bash
appium --version
appium driver list
```

Should show:

- **macOS**: `mac2@installed`
- **Windows**: `windows@installed`

### Check Project Dependencies

```bash
cd Kept-QA-Automation
npm list --depth=0
```

---

## Running Tests

### All Platforms

```bash
# Smoke tests (recommended first run)
npm run test:smoke

# All tests
npm test

# Specific test file
npm test -- --spec=test/specs/smoke/kept-smoke.spec.ts

# Generate report
npm run report
```

### macOS Specific

```bash
# Run macOS-specific tests
npm run test:mac

# Run with specific tag
TEST_GREP=@smoke npm test
```

### Windows Specific

```powershell
# Set platform environment variable
$env:TEST_PLATFORM="windows"

# Run Windows-specific tests
npm run test:windows

# Or inline
$env:TEST_PLATFORM="windows"; npm test
```

### View Test Reports

After running tests:

```bash
npm run report
```

This will:

1. Generate Allure report from test results
2. Open report in your default browser

---

## Troubleshooting

### Common Issues - macOS

#### 1. "appium: command not found"

**Solution:**

```bash
# Check npm global path
npm config get prefix

# Add to PATH (add to ~/.zshrc or ~/.bash_profile)
export PATH="$PATH:$(npm config get prefix)/bin"

# Reload shell
source ~/.zshrc
```

#### 2. "xcodebuild: error: SDK 'macosx' cannot be located"

**Solution:**

```bash
sudo xcode-select -s /Applications/Xcode.app/Contents/Developer
sudo xcodebuild -license accept
```

#### 3. "Permission denied" or "Operation not permitted"

**Solution:**

- Grant Accessibility permissions (see Step 5 in macOS Setup)
- Run Appium from home directory:
    ```bash
    cd ~ && appium --base-path / --relaxed-security
    ```

#### 4. Tests fail to find Kept app

**Solution:**

```bash
# Verify bundle ID
osascript -e 'id of app "Kept"'

# Check if app is installed
ls -la /Applications/Kept.app

# Update .env with correct values
```

### Common Issues - Windows

#### 1. "appium: command not found" (PowerShell)

**Solution:**

```powershell
# Reinstall Appium
npm uninstall -g appium
npm install -g appium@next

# Restart PowerShell as Administrator
```

#### 2. "WinAppDriver.exe not found"

**Solution:**

- Download and reinstall from: https://github.com/microsoft/WinAppDriver/releases
- Ensure Developer Mode is enabled
- Add to PATH if needed:
    ```powershell
    $env:PATH += ";C:\Program Files (x86)\Windows Application Driver"
    ```

#### 3. "Cannot start Kept application"

**Solution:**

```powershell
# Find Kept.exe location
Get-ChildItem "C:\Program Files" -Recurse -Filter "Kept.exe" -ErrorAction SilentlyContinue
Get-ChildItem "C:\Users\$env:USERNAME\AppData\Local\Programs" -Recurse -Filter "Kept.exe" -ErrorAction SilentlyContinue

# Update WINDOWS_APP_PATH in .env
```

#### 4. "Access Denied" errors

**Solution:**

- Run PowerShell as Administrator
- Enable Developer Mode (Settings → For Developers)
- Check Windows Defender/Antivirus isn't blocking

### Common Issues - All Platforms

#### 1. Tests timeout or fail to start app

**Solution:**

```bash
# Check if Kept is already running and close it
# Kill any appium processes
pkill -9 appium  # macOS
taskkill /F /IM appium.exe  # Windows

# Run tests again
npm run test:smoke
```

#### 2. "Module not found" errors

**Solution:**

```bash
# Clean install
rm -rf node_modules package-lock.json
npm install

# Or on Windows
rmdir /s /q node_modules
del package-lock.json
npm install
```

#### 3. Port conflicts (Appium already running)

**Solution:**

```bash
# macOS
lsof -i :4723
kill -9 <PID>

# Windows PowerShell
Get-NetTCPConnection -LocalPort 4723
Stop-Process -Id <PID> -Force
```

### Getting Help

If you encounter issues not covered here:

1. Check the logs in `logs/` directory
2. Run with debug mode:
    ```bash
    DEBUG=true npm test
    ```
3. Review Allure report for detailed error messages:
    ```bash
    npm run report
    ```
4. Check project documentation:
    - `README.md` - Overview
    - `CONTRIBUTING.md` - Development guide
    - `COMMANDS.md` - Available commands

---

## Git Collaboration Setup

### Getting Repository Access

To collaborate on this project, you need Git access. Here's how to set it up:

#### Step 1: Check if Git is Installed

```bash
git --version
```

If not installed:

- **macOS**: `brew install git`
- **Windows**: Download from https://git-scm.com/download/win

#### Step 2: Configure Git (First Time Setup)

```bash
# Set your name and email
git config --global user.name "Your Name"
git config --global user.email "your.email@example.com"

# Verify configuration
git config --list
```

#### Step 3: Set Up SSH Key (Recommended for GitHub/GitLab/Bitbucket)

Generate SSH key:

```bash
# Generate new SSH key
ssh-keygen -t ed25519 -C "your.email@example.com"

# Press Enter to accept default location
# Enter a passphrase (optional but recommended)

# Start SSH agent
eval "$(ssh-agent -s)"  # macOS/Linux
```

**macOS**: Add to SSH config

```bash
# Create/edit SSH config
nano ~/.ssh/config

# Add these lines:
Host *
  AddKeysToAgent yes
  UseKeychain yes
  IdentityFile ~/.ssh/id_ed25519
```

Add key to SSH agent:

```bash
ssh-add ~/.ssh/id_ed25519  # macOS/Linux
```

**Windows**: Use Git Bash and follow similar steps, or use:

```powershell
# PowerShell
Get-Service ssh-agent | Set-Service -StartupType Automatic
Start-Service ssh-agent
ssh-add $HOME\.ssh\id_ed25519
```

#### Step 4: Add SSH Key to Your Git Provider

Copy your public key:

```bash
# macOS
cat ~/.ssh/id_ed25519.pub | pbcopy

# Linux
cat ~/.ssh/id_ed25519.pub

# Windows (Git Bash)
cat ~/.ssh/id_ed25519.pub | clip
```

Then add it to your Git provider:

**GitHub:**

1. Go to Settings → SSH and GPG keys
2. Click "New SSH key"
3. Paste your key and save

**GitLab:**

1. Go to Preferences → SSH Keys
2. Paste your key and save

**Bitbucket:**

1. Go to Personal settings → SSH keys
2. Click "Add key"
3. Paste your key and save

#### Step 5: Verify SSH Connection

```bash
# GitHub
ssh -T git@github.com

# GitLab
ssh -T git@gitlab.com

# Bitbucket
ssh -T git@bitbucket.org
```

You should see a success message.

#### Step 6: Request Repository Access

Contact your team lead or repository admin and provide:

- Your GitHub/GitLab/Bitbucket username
- Your email address
- The level of access you need (Read, Write, or Admin)

Wait for the admin to add you as a collaborator.

#### Step 7: Clone the Repository

Once you have access:

```bash
# Using SSH (recommended)
git clone git@github.com:your-org/Kept-QA-Automation.git

# Or using HTTPS
git clone https://github.com/your-org/Kept-QA-Automation.git

# Navigate to project
cd Kept-QA-Automation
```

### Basic Git Workflow

#### Starting Work on a New Feature

```bash
# Make sure you're on main branch
git checkout main

# Pull latest changes
git pull origin main

# Create a new branch
git checkout -b feature/your-feature-name
```

#### Making Changes

```bash
# Check status
git status

# Add specific files
git add path/to/file.ts

# Or add all changes (use with caution)
git add .

# Commit with meaningful message
git commit -m "Add: description of your changes"
```

#### Pushing Changes

```bash
# Push your branch to remote
git push origin feature/your-feature-name

# If first time pushing this branch
git push -u origin feature/your-feature-name
```

#### Creating a Pull Request

1. Go to your repository on GitHub/GitLab/Bitbucket
2. Click "New Pull Request" or "Create Merge Request"
3. Select your branch
4. Add description of changes
5. Request review from team members
6. Wait for approval and merge

#### Syncing with Main Branch

```bash
# Switch to main
git checkout main

# Pull latest changes
git pull origin main

# Switch back to your branch
git checkout feature/your-feature-name

# Merge main into your branch
git merge main

# Or rebase (cleaner history)
git rebase main
```

### Git Best Practices

1. **Branch Naming:**
    - `feature/add-login-test` - new features
    - `fix/broken-smoke-test` - bug fixes
    - `chore/update-dependencies` - maintenance

2. **Commit Messages:**
    - Use clear, descriptive messages
    - Start with: Add, Fix, Update, Remove, Refactor
    - Example: "Fix: accessibility selector in Kept main page"

3. **Before Pushing:**
    - Run quality checks: `npm run validate`
    - Run tests: `npm run test:smoke`
    - Review your changes: `git diff`

4. **Keep Branches Small:**
    - Focus on one feature/fix per branch
    - Easier to review and merge

5. **Pull Before Push:**
    - Always pull latest changes before pushing
    - Prevents merge conflicts

### Troubleshooting Git Access

#### "Permission denied (publickey)"

**Solution:**

```bash
# Check if SSH key is loaded
ssh-add -l

# If not, add it
ssh-add ~/.ssh/id_ed25519

# Test connection
ssh -T git@github.com
```

#### "Repository not found"

**Solution:**

- Verify you have access to the repository
- Check repository URL is correct
- Ensure you're authenticated with correct account

#### "Authentication failed" (HTTPS)

**Solution:**

- Use SSH instead of HTTPS
- Or set up personal access token (PAT):
    - GitHub: Settings → Developer settings → Personal access tokens
    - Use token as password when prompted

#### Merge Conflicts

**Solution:**

```bash
# Pull latest changes
git pull origin main

# Git will mark conflicts in files
# Open conflicted files and resolve manually

# After resolving, add files
git add path/to/resolved-file.ts

# Continue merge
git commit
```

### Additional Resources

- **Git Documentation:** https://git-scm.com/doc
- **GitHub Guides:** https://guides.github.com/
- **GitLab Docs:** https://docs.gitlab.com/
- **Interactive Git Tutorial:** https://learngitbranching.js.org/

---

## Next Steps

After successful setup:

1. ✅ Run smoke tests: `npm run test:smoke`
2. ✅ Review test report: `npm run report`
3. ✅ Read `README.md` for advanced features
4. ✅ Configure optional features (AI analysis, Jira integration)
5. ✅ Start writing your own tests!

### Optional: Enable AI Features

Add to `.env`:

```
OPENAI_API_KEY=your_api_key_here
```

### Optional: Enable Jira Integration

Add to `.env`:

```
JIRA_BASE_URL=https://your-domain.atlassian.net
JIRA_EMAIL=your-email@example.com
JIRA_API_TOKEN=your_api_token
JIRA_PROJECT_KEY=KEPT
```

---

**Questions or issues? Check the troubleshooting section or contact the team!**
