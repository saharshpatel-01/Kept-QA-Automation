# CI/CD Implementation Plan - Kept QA Automation

## 🎯 Quick Overview

This document is your **step-by-step roadmap** to integrate CI/CD into your automation project. It shows what needs to be done, in what order, and what the impact will be.

---

## 📊 Current State vs. Future State

### **TODAY (Without CI/CD)**

```
Developer writes test
        ↓
Runs locally (npm run test:smoke)
        ↓
Manual: "Did it work?"
        ↓
Commits code blindly
        ↓
Hopes it works for others
        ↓
Problems found by other developers ❌
```

### **TOMORROW (With CI/CD)**

```
Developer writes test
        ↓
Pushes to GitHub
        ↓
🤖 Automation runs:
   ✅ Linting
   ✅ Type-checking
   ✅ Automated tests
   ✅ Report generation
        ↓
✅ Automatic verification
        ↓
Merge with confidence
        ↓
No surprises! Everyone benefits 🎉
```

---

## 🏗️ Implementation Phases

### **Phase 1: Foundation (Week 1)**

- Set up GitHub Actions infrastructure
- Configure self-hosted runners
- Create basic quality workflow

**Time Estimate:** 2-3 hours
**Effort:** Medium

### **Phase 2: Testing Infrastructure (Week 2)**

- Create platform-specific test workflows
- Configure test execution on runners
- Set up Allure reporting

**Time Estimate:** 3-4 hours
**Effort:** Medium

### **Phase 3: Integration & Polish (Week 3)**

- Configure notifications
- Set up GitHub Pages for reports
- Fine-tune timeouts and retries

**Time Estimate:** 2-3 hours
**Effort:** Low-Medium

---

## ✅ Implementation Checklist

### **PHASE 1: Foundation Setup**

#### Step 1.1: GitHub Repository Configuration

- [ ] Enable GitHub Pages in repo settings
    - Settings → Pages → Source: "Deploy from branch"
    - Branch: `main` → folder: `docs` or root
- [ ] Create branch protection rules
    - Settings → Branches → Add rule for `main`
    - Require status checks to pass before merging
    - Require pull request reviews before merging
- [ ] Configure GitHub Secrets
    - Settings → Secrets and variables → Actions
    - Add secrets needed for CI/CD (see section below)

**Secrets to Add:**

```
OPENAI_API_KEY          (optional, for AI analysis)
JIRA_API_TOKEN         (optional, for Jira integration)
JIRA_EMAIL             (optional, for Jira integration)
```

#### Step 1.2: Self-Hosted Runner Setup (macOS)

**On your Mac machine:**

```bash
# 1. Create runner directory
mkdir -p ~/actions-runner
cd ~/actions-runner

# 2. Download runner (choose platform)
# For macOS ARM64 (Apple Silicon):
curl -o actions-runner-osx-arm64-2.311.0.tar.gz \
  -L https://github.com/actions/runner/releases/download/v2.311.0/actions-runner-osx-arm64-2.311.0.tar.gz

# For macOS x64 (Intel):
curl -o actions-runner-osx-x64-2.311.0.tar.gz \
  -L https://github.com/actions/runner/releases/download/v2.311.0/actions-runner-osx-x64-2.311.0.tar.gz

# 3. Extract
tar xzf actions-runner-osx-*.tar.gz
rm actions-runner-osx-*.tar.gz

# 4. Configure runner
./config.sh --url https://github.com/YOUR_ORG/Kept-QA-Automation --token <TOKEN_FROM_GITHUB>

# 5. Install as service (auto-start on reboot)
sudo ./svc.sh install
sudo ./svc.sh start

# 6. Verify runner is online
# Go to: GitHub Repo → Settings → Actions → Runners
# Should see your runner with status "Idle" or "Online"
```

#### Step 1.3: Self-Hosted Runner Setup (Windows) - _Optional_

```powershell
# 1. Create runner directory
New-Item -ItemType Directory -Path C:\actions-runner
Set-Location C:\actions-runner

# 2. Download runner
Invoke-WebRequest -Uri `
  "https://github.com/actions/runner/releases/download/v2.311.0/actions-runner-win-x64-2.311.0.zip" `
  -OutFile actions-runner-win-x64-2.311.0.zip

# 3. Extract
Expand-Archive -Path actions-runner-win-x64-2.311.0.zip
Remove-Item actions-runner-win-x64-2.311.0.zip

# 4. Configure runner
.\config.cmd --url https://github.com/YOUR_ORG/Kept-QA-Automation --token <TOKEN_FROM_GITHUB>

# 5. Install as service
.\svc.cmd install

# 6. Start service
.\svc.cmd start
```

#### Step 1.4: Verify Runners Are Online

```
GitHub Repo → Settings → Actions → Runners

Should see:
✅ macOS runner (status: Idle)
✅ Windows runner (status: Idle) [optional]
```

**What to do if runner doesn't appear:**

```bash
# On runner machine, check logs:
cat ~/actions-runner/_diag/Runner_*.log

# Common issues:
- Token expired: Get new token from GitHub
- Network: Ensure machine can reach github.com
- Firewall: Check local firewall allows outbound HTTPS
```

---

### **PHASE 2: Testing Infrastructure**

#### Step 2.1: Create Quality Workflow

**File:** `.github/workflows/quality.yml`

```yaml
name: Quality Checks

on:
    push:
        branches: [main, dev, qa, release]
    pull_request:

jobs:
    quality:
        name: Lint, Type-check & Build
        runs-on: ubuntu-latest

        steps:
            - uses: actions/checkout@v4

            - name: Setup Node.js
              uses: actions/setup-node@v4
              with:
                  node-version-file: .nvmrc
                  cache: npm

            - name: Install dependencies
              run: npm ci

            - name: Type-check
              run: npm run type-check

            - name: Lint
              run: npm run lint

            - name: Format check
              run: npm run format:check

            - name: Security audit
              run: npm audit --audit-level=moderate
              continue-on-error: true # Warn but don't fail
```

**To add this file:**

```bash
# Create the directory if it doesn't exist
mkdir -p .github/workflows

# Copy the YAML content above into the file
# Or use:
cat > .github/workflows/quality.yml << 'EOF'
# [paste the YAML above]
EOF

# Commit and push
git add .github/workflows/quality.yml
git commit -m "Add quality checks workflow"
git push origin main
```

**Expected Result:**

- Workflow appears in GitHub Actions tab
- Runs on every push → shows green ✅ or red ❌

#### Step 2.2: Create macOS E2E Workflow

**File:** `.github/workflows/e2e-macos.yml`

```yaml
name: E2E Tests (macOS)

on:
    workflow_dispatch: # Manual trigger
    schedule:
        - cron: '0 2 * * *' # Daily at 2 AM UTC

jobs:
    e2e-mac:
        name: E2E Tests (Mac2)
        runs-on: [self-hosted, macos]

        steps:
            - uses: actions/checkout@v4

            - name: Setup Node.js
              uses: actions/setup-node@v4
              with:
                  node-version-file: .nvmrc

            - name: Install dependencies
              run: npm ci

            - name: Run E2E tests
              run: npm test
              env:
                  TEST_ENV: ci
                  TEST_TIMEOUT: 30000

            - name: Generate Allure report
              if: always()
              run: npm run report:generate

            - name: Upload test results
              if: always()
              uses: actions/upload-artifact@v4
              with:
                  name: allure-results-macos
                  path: allure-results/

            - name: Upload screenshots
              if: failure()
              uses: actions/upload-artifact@v4
              with:
                  name: screenshots-macos
                  path: screenshots/
```

**To add this file:**

```bash
cat > .github/workflows/e2e-macos.yml << 'EOF'
# [paste the YAML above]
EOF

git add .github/workflows/e2e-macos.yml
git commit -m "Add macOS E2E test workflow"
git push origin main
```

**How to trigger manually:**

1. Go to GitHub Repo → Actions tab
2. Select "E2E Tests (macOS)" workflow
3. Click "Run workflow" → "Run workflow"
4. Wait 15-20 minutes for tests to complete

#### Step 2.3: Create Windows E2E Workflow (Optional)

**File:** `.github/workflows/e2e-windows.yml`

```yaml
name: E2E Tests (Windows)

on:
    workflow_dispatch:
    schedule:
        - cron: '30 2 * * *' # Daily at 2:30 AM UTC (after macOS)

jobs:
    e2e-win:
        name: E2E Tests (Windows)
        runs-on: [self-hosted, windows]

        steps:
            - uses: actions/checkout@v4

            - name: Setup Node.js
              uses: actions/setup-node@v4
              with:
                  node-version-file: .nvmrc

            - name: Install dependencies
              run: npm ci

            - name: Run E2E tests
              run: npm run test:windows
              env:
                  TEST_ENV: ci
                  TEST_PLATFORM: windows

            - name: Generate Allure report
              if: always()
              run: npm run report:generate

            - name: Upload test results
              if: always()
              uses: actions/upload-artifact@v4
              with:
                  name: allure-results-windows
                  path: allure-results/
```

---

### **PHASE 3: Integration & Polish**

#### Step 3.1: Set Up Allure Report Publishing

**File:** `.github/workflows/publish-report.yml`

```yaml
name: Publish Allure Report

on:
    workflow_run:
        workflows: [E2E Tests (macOS), E2E Tests (Windows)]
        types: [completed]

jobs:
    publish:
        if: github.event.workflow_run.conclusion == 'success'
        runs-on: ubuntu-latest

        steps:
            - uses: actions/checkout@v4

            - name: Download artifacts
              uses: actions/download-artifact@v4
              with:
                  path: artifacts

            - name: Prepare Allure report
              run: |
                  mkdir -p allure-report
                  # Copy results to report directory
                  cp -r artifacts/allure-results*/* allure-report/ || true

            - name: Deploy to GitHub Pages
              uses: peaceiris/actions-gh-pages@v3
              with:
                  github_token: ${{ secrets.GITHUB_TOKEN }}
                  publish_dir: ./allure-report
```

#### Step 3.2: Configure GitHub Pages

```
GitHub Repo Settings:
1. Settings → Pages
2. Source: Deploy from a branch
3. Branch: main
4. Folder: / (root)
5. Click Save

Result:
Your Allure reports will be published to:
https://YOUR_ORG.github.io/Kept-QA-Automation/
```

#### Step 3.3: Add Slack Notifications (Optional)

```yaml
# Add to any workflow step:
- name: Notify Slack on failure
  if: failure()
  uses: slackapi/slack-github-action@v1.24.0
  with:
      webhook-url: ${{ secrets.SLACK_WEBHOOK }}
      payload: |
          {
            "text": "❌ E2E tests failed on main branch",
            "blocks": [
              {
                "type": "section",
                "text": {
                  "type": "mrkdwn",
                  "text": "❌ *E2E Tests Failed*\nBranch: main\nRun: ${{ github.server_url }}/${{ github.repository }}/actions/runs/${{ github.run_id }}"
                }
              }
            ]
          }
```

**To use Slack notifications:**

1. Create Slack incoming webhook (Slack → Apps → Incoming Webhooks)
2. Copy webhook URL
3. Add to GitHub Secrets: `SLACK_WEBHOOK`

---

## 🚀 Deployment Timeline

### **Week 1: Foundation**

```
Monday:
├─ [ ] Setup GitHub Pages
├─ [ ] Configure branch protection
└─ [ ] Add GitHub Secrets

Wednesday:
├─ [ ] Set up macOS runner
├─ [ ] Verify runner is online
└─ [ ] Create quality workflow

Friday:
├─ [ ] Test quality workflow
├─ [ ] Verify all checks pass
└─ [ ] Document any issues
```

### **Week 2: Testing**

```
Monday:
├─ [ ] Create macOS E2E workflow
└─ [ ] Manual test trigger

Wednesday:
├─ [ ] Verify test execution
├─ [ ] Check Allure reports
└─ [ ] Fine-tune timeouts

Friday:
├─ [ ] Create Windows workflow (optional)
└─ [ ] Configure scheduled runs
```

### **Week 3: Polish**

```
Monday:
├─ [ ] Set up Allure report publishing
└─ [ ] Configure GitHub Pages

Wednesday:
├─ [ ] Add Slack notifications (optional)
└─ [ ] Update documentation

Friday:
├─ [ ] Team training
├─ [ ] Monitor first week
└─ [ ] Gather feedback
```

---

## 📋 Configuration Files Reference

### **Files to Create/Modify**

```
.github/
├─ workflows/
│  ├─ quality.yml              [NEW] Quality checks
│  ├─ e2e-macos.yml            [NEW] macOS E2E tests
│  ├─ e2e-windows.yml          [NEW] Windows E2E tests (optional)
│  └─ publish-report.yml       [NEW] Allure reporting
│
├─ CODEOWNERS                  [OPTIONAL] PR review rules
└─ dependabot.yml              [OPTIONAL] Auto-update deps
```

### **Environment Variables Needed**

```yaml
# In workflow files, add:
env:
    NODE_OPTIONS: '--max-old-space-size=4096'
    TEST_TIMEOUT: 30000
    TEST_ENV: ci
```

### **Secrets to Configure**

```
GitHub Repo → Settings → Secrets and variables → Actions

OPENAI_API_KEY          (optional, for AI-powered analysis)
JIRA_API_TOKEN         (optional, for auto-ticket creation)
JIRA_EMAIL             (optional, for auto-ticket creation)
SLACK_WEBHOOK          (optional, for Slack notifications)
```

---

## 🎯 Success Metrics

### **What to Monitor After Implementation**

#### **Week 1 (Foundation Phase)**

```
✅ Checklist:
- [ ] All quality workflows running on every commit
- [ ] No false positives from linter/type-checker
- [ ] Self-hosted runners showing "Idle" status
- [ ] GitHub Pages publishing correctly
```

#### **Week 2 (Testing Phase)**

```
✅ Checklist:
- [ ] E2E tests execute successfully on macOS
- [ ] All 30 tests passing consistently
- [ ] Allure reports generating with screenshots
- [ ] Nightly runs completing without errors
```

#### **Week 3 (Optimization)**

```
✅ Checklist:
- [ ] Workflow execution time < 20 minutes
- [ ] No flaky tests (100% consistent passes)
- [ ] Team able to merge with confidence
- [ ] Zero production issues from CI/CD changes
```

---

## 🔍 Troubleshooting Guide

### **Common Issues & Solutions**

#### **Issue 1: Runner Goes Offline**

```
Problem:
GitHub shows runner with status "offline"

Solution:
1. SSH into runner machine
2. Check runner service: brew services list (macOS)
3. Restart: sudo ~/actions-runner/svc.sh restart
4. Check logs: tail ~/actions-runner/_diag/Runner_*.log
5. Verify network connectivity: ping github.com
```

#### **Issue 2: Workflow Times Out**

```
Problem:
Tests or workflow steps exceed time limit

Solution:
1. Increase job timeout:
   timeout-minutes: 60  # Add to job
2. Optimize slow tests:
   - Add explicit waits
   - Increase element detection timeout
   - Profile test execution
3. Run tests in parallel:
   - Split test suite across multiple jobs
   - Reduce total wall-clock time
```

#### **Issue 3: Flaky Tests (Pass sometimes, fail sometimes)**

```
Problem:
Tests pass in CI/CD one day, fail the next

Solution:
1. Add more explicit waits:
   browser.waitUntil(() => element.isDisplayed(), 5000)
2. Use robust selectors:
   - Avoid xpath when possible
   - Prefer data-testid attributes
3. Increase test retries:
   TEST_RETRY=3 npm test
4. Mark as flaky and investigate:
   Add @flaky tag to test
   Create GitHub issue to investigate
```

#### **Issue 4: Appium Connection Refused**

```
Problem:
"Error: Could not proxy command to the remote server"

Solution:
1. Verify Appium is installed:
   appium driver list
2. Check port not in use:
   lsof -i :4723 (macOS)
   netstat -ano | findstr :4723 (Windows)
3. Restart Appium:
   pkill appium (or stop service)
   npm run appium (manual)
```

#### **Issue 5: Artifacts Not Uploading**

```
Problem:
"Failed to upload artifact" error

Solution:
1. Check path exists:
   ls allure-results/ (before upload step)
2. Verify permissions:
   chmod -R 755 allure-results
3. Check GitHub Actions logs for exact error
4. Ensure artifact name is unique:
   name: allure-results-${{ matrix.os }}
```

---

## 📚 Documentation to Create

After implementation, create these docs:

### **For Your Team:**

```
1. CI/CD-QUICKSTART.md
   └─ How to run workflows
   └─ How to debug failures
   └─ Common commands

2. RUNNER-MAINTENANCE.md
   └─ How to maintain self-hosted runners
   └─ Troubleshooting guide
   └─ Emergency procedures

3. TEST-SELECTION.md
   └─ When to run what tests
   └─ Performance considerations
   └─ Cost optimization tips
```

### **For Management:**

```
1. CI-CD-STATUS-DASHBOARD.md
   └─ Key metrics to track
   └─ Cost analysis
   └─ ROI calculation
```

---

## 💰 Cost Analysis

### **GitHub Actions Pricing** (as of Nov 2024)

```
Cloud Runners (Ubuntu):
├─ Included: 2,000 minutes/month free
├─ Beyond: $0.008 per minute
└─ Your usage: ~20 min/week = ~80 min/month
   Cost: FREE ✅

Self-Hosted Runners:
├─ macOS runner: $1,000-2,000 (one-time hardware)
├─ Windows runner: $500-1,000 (one-time hardware)
├─ Electricity & maintenance: ~$50/month per runner
└─ GitHub Actions: FREE (self-hosted included)

GitHub Pages:
├─ Cost: FREE ✅
└─ Unlimited reports

Total Monthly Cost: ~$100-150 (electricity only after hardware)
```

### **ROI (Return on Investment)**

```
Before CI/CD:
- Manual testing: 2 hours/day × 5 days = 10 hours/week
- Cost: 10 hours × $50/hour = $500/week
- Bugs missed: ~15% of issues
- Production issues: ~5/month

After CI/CD:
- Manual testing: 30 min/day (review & spot-check only)
- Cost: 2.5 hours × $50/hour = $125/week
- Bugs caught early: 85% of issues
- Production issues: ~1/month
- Savings: $375/week = $1,500/month

Net Benefit:
- Annual savings: ~$18,000 (labor + production fix costs)
- Hardware one-time cost: ~$2,500
- Payback period: ~1.5 months
```

---

## ✅ Pre-Launch Checklist

Before going live with CI/CD, verify:

```
Infrastructure:
├─ [ ] macOS runner registered and online
├─ [ ] Windows runner registered and online
├─ [ ] GitHub Pages enabled
├─ [ ] All secrets configured
└─ [ ] Branch protection rules set

Workflows:
├─ [ ] quality.yml created and tested
├─ [ ] e2e-macos.yml created and tested
├─ [ ] e2e-windows.yml created and tested (optional)
├─ [ ] publish-report.yml created and tested
└─ [ ] All workflows show green ✅

Documentation:
├─ [ ] CI-CD-OVERVIEW.md updated
├─ [ ] CI-CD-VISUAL-GUIDE.md reviewed
├─ [ ] Team trained on new workflow
├─ [ ] Troubleshooting guide prepared
└─ [ ] Runbooks created for common issues

Monitoring:
├─ [ ] Dashboard set up for metrics
├─ [ ] Alerts configured for failures
├─ [ ] Slack notifications working
├─ [ ] Logs being collected properly
└─ [ ] Team knows how to escalate issues

Go-Live:
├─ [ ] Announce CI/CD is live to team
├─ [ ] Monitor first week closely
├─ [ ] Gather team feedback
├─ [ ] Fine-tune based on feedback
└─ [ ] Celebrate! 🎉
```

---

## 🎓 Team Training Plan

### **Training Session 1: Overview (30 min)**

```
What we're implementing:
- CI/CD pipeline overview
- Benefits & impact
- Timeline & phases

Attendees: Everyone
```

### **Training Session 2: Developer Workflow (45 min)**

```
For developers:
- How to trigger workflows
- How to debug failures
- Best practices for commits
- Common troubleshooting

Attendees: Dev + QA team
```

### **Training Session 3: Maintenance (30 min)**

```
For DevOps/Infrastructure:
- Runner maintenance
- Scaling runners
- Performance tuning
- Cost optimization

Attendees: Infrastructure team
```

---

## 📞 Support & Next Steps

### **Implementation Support**

If you need help implementing any step:

1. **GitHub Actions Docs:** https://docs.github.com/en/actions
2. **WebdriverIO CI/CD:** https://webdriver.io/docs/configuring-your-service
3. **Allure Reports:** https://docs.qameta.io/allure/
4. **Self-hosted Runners:** https://docs.github.com/en/actions/hosting-your-own-runners

### **After Implementation**

1. **Monitor for 2 weeks**
    - Track workflow execution times
    - Note any failures or issues
    - Gather team feedback

2. **Optimize**
    - Fine-tune timeouts
    - Parallelize test execution
    - Reduce resource usage

3. **Extend** (Phase 4)
    - Add performance benchmarking
    - Implement flaky test detection
    - Create release automation

---

## 🎯 Final Checklist

**Before Starting Implementation:**

- [ ] Team is aligned on benefits
- [ ] Runners are physically available/set up
- [ ] GitHub account has admin access
- [ ] Time allocated (3 hours/week for 3 weeks)
- [ ] Support plan in place for issues

**After Each Phase:**

- [ ] Demo to team
- [ ] Gather feedback
- [ ] Document any customizations
- [ ] Update runbooks

**Monthly Maintenance:**

- [ ] Review workflow execution metrics
- [ ] Update dependencies
- [ ] Optimize slow tests
- [ ] Audit and security review

---

**You're ready to implement! Start with Phase 1 this week. Good luck! 🚀**
