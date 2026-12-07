# CI/CD Visual Guide - Kept QA Automation

## 🎬 Complete Visual Workflow

This guide shows **exactly** how your code flows through the CI/CD system with visual diagrams.

---

## Part 1: Developer's Local Work → Push → Automation

```
┌─────────────────────────────────────────────────────────────────────┐
│                        YOUR LOCAL MACHINE                           │
│                                                                     │
│  ┌────────────────────────────────────────────────────────────┐   │
│  │  $ git checkout -b feature/my-test                        │   │
│  │  $ # ... write test code ...                              │   │
│  │  $ npm run test:smoke         # Test locally (optional)   │   │
│  │  $ git add .                                               │   │
│  │  $ git commit -m "Add new E2E test"                       │   │
│  │  $ git push origin feature/my-test                        │   │
│  │                                                            │   │
│  │  ✅ Code pushed to GitHub                                │   │
│  └────────────────────────────────────────────────────────────┘   │
│                           │                                        │
└───────────────────────────┼────────────────────────────────────────┘
                            │
                    INTERNET │ PUSH
                            │
                            ▼
┌─────────────────────────────────────────────────────────────────────┐
│                    GITHUB REPOSITORY                                │
│                                                                     │
│  Branch: feature/my-test                                           │
│  Commit: a3f9d2 "Add new E2E test"                                │
│                                                                     │
│  ⚡ Webhook triggered → GitHub Actions starts                     │
└─────────────────────────────────────────────────────────────────────┘
                            │
                            ▼
              🤖 AUTOMATED PIPELINE STARTS 🤖
```

---

## Part 2: Quality Gate - Code Quality Checks (2-3 minutes)

```
╔════════════════════════════════════════════════════════════════════╗
║               GITHUB ACTIONS - UBUNTU RUNNER                       ║
║                      (Runs in Cloud)                               ║
╚════════════════════════════════════════════════════════════════════╝

                      PARALLEL EXECUTION
        ┌─────────────────┬─────────────────┬──────────────┐
        │                 │                 │              │
        ▼                 ▼                 ▼              ▼
   ┌─────────┐      ┌──────────┐     ┌──────────┐    ┌──────────┐
   │  LINT   │      │   TYPE   │     │ FORMAT   │    │  AUDIT   │
   │ ESLint  │      │ TypeScript    │ Prettier │    │npm audit │
   └────┬────┘      └──────┬───┘     └────┬─────┘    └────┬─────┘
        │                  │              │              │
        └──────────────────┼──────────────┼──────────────┘
                           │
                    ALL 4 CHECKS RUN
                    IN PARALLEL
                           │
                 ┌─────────┴─────────┐
                 │                   │
        ✅ ALL PASS           ❌ ANY FAILS
                 │                   │
                 ▼                   ▼
         ┌──────────────┐   ┌──────────────────┐
         │   Continue   │   │   Fail Build     │
         │   to Tests   │   │                  │
         │              │   │  Add comment:    │
         │   OR         │   │  ❌ Lint error   │
         │   to Merge   │   │  Line 45         │
         └──────────────┘   │                  │
                            │  Block PR merge  │
                            └──────────────────┘
                                    │
                                    ▼
                            Developer sees
                            red ❌ on GitHub

                            ⬇️ Fixes locally
                            ⬇️ Pushes again
                            ⬇️ Pipeline re-runs
```

---

## Part 3: Test Execution - Full E2E Suite (15-20 minutes)

### **Scenario: Developer Manually Triggers macOS E2E Tests**

```
╔════════════════════════════════════════════════════════════════════╗
║               GITHUB ACTIONS - MACOS RUNNER                        ║
║                   (Self-Hosted Physical Mac)                       ║
╚════════════════════════════════════════════════════════════════════╝

Timeline: 0-20 minutes
═══════════════════════════════════════════════════════════════════

00:00 ──────────────────────────────────────────────────────────────
     │
     │ 🚀 Workflow starts
     │    ├─ Checks out code from git
     │    └─ Branch: feature/my-test
     │
     ▼

00:30 ──────────────────────────────────────────────────────────────
     │
     │ 📦 Install dependencies
     │    ├─ npm ci (clean install)
     │    ├─ Downloads @wdio packages
     │    ├─ Downloads Appium libraries
     │    ├─ Cache hit on node_modules
     │    └─ ✅ Ready
     │
     ▼

01:00 ──────────────────────────────────────────────────────────────
     │
     │ 🤖 Start Appium Server
     │    ├─ appium --base-path / --relaxed-security
     │    ├─ Listening on port 4723
     │    ├─ Mac2 driver ready
     │    └─ ✅ Appium ready
     │
     ▼

02:00 ──────────────────────────────────────────────────────────────
     │
     │ 🧪 TEST EXECUTION STARTS
     │
     │    Suite 1: SMOKE TESTS (5 tests)
     │    ├─ ✅ Launch app & readiness (45s)
     │    ├─ ✅ Echo verification (30s)
     │    ├─ ✅ Math question (30s)
     │    ├─ ✅ Conversation continuity (45s)
     │    └─ ✅ History display (30s)
     │
     │    Status: 5/5 ✅ PASS
     │
     ▼

05:00 ──────────────────────────────────────────────────────────────
     │
     │    Suite 2: ADVANCED TESTS (12 tests)
     │    ├─ ✅ Response quality validation (1m)
     │    ├─ ✅ Data grounding check (1m)
     │    ├─ ✅ Performance test (1.5m)
     │    ├─ ✅ Long prompt handling (1m)
     │    ├─ ✅ Special characters (45s)
     │    ├─ ✅ Context memory test (1.5m)
     │    └─ ... 6 more tests ...
     │
     │    Status: 12/12 ✅ PASS
     │
     ▼

12:00 ─────────────────────────────────────────────────────────────
     │
     │    Suite 3: UI TESTS (13 tests)
     │    ├─ ✅ Navigation flow (45s)
     │    ├─ ✅ Input field interactions (30s)
     │    ├─ ✅ Keyboard shortcuts (45s)
     │    ├─ ✅ Error messages (30s)
     │    └─ ... 9 more tests ...
     │
     │    Status: 13/13 ✅ PASS
     │
     │ 🎉 TOTAL: 30/30 TESTS PASSED
     │
     ▼

16:00 ─────────────────────────────────────────────────────────────
     │
     │ 📸 Collect Results
     │    ├─ Gather allure results
     │    ├─ Collect test logs
     │    ├─ Save screenshots
     │    └─ ✅ Results ready
     │
     ▼

17:00 ─────────────────────────────────────────────────────────────
     │
     │ 📊 Generate Allure Report
     │    ├─ Parse test results
     │    ├─ Create HTML dashboard
     │    ├─ Build charts & graphs
     │    └─ ✅ Report generated
     │
     ▼

18:00 ─────────────────────────────────────────────────────────────
     │
     │ 🛑 Stop Appium
     │    └─ Clean shutdown
     │
     ▼

20:00 ─────────────────────────────────────────────────────────────
     │
     │ ✅ WORKFLOW COMPLETE
     │    └─ All tests passed!
     │
     ▼
```

---

## Part 4: Results & Notifications

### **GitHub Pull Request Status Update**

```
┌───────────────────────────────────────────────────────────────────┐
│  Pull Request: Add new E2E test suite                            │
│  Author: John Dev  │  Commits: 1  │  Changed files: 2            │
└───────────────────────────────────────────────────────────────────┘

Checks (expand to see details):
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

✅ Quality (Lint, type-check, format)
   └─ All checks passed · 2 minutes ago

✅ E2E Tests (macOS) · Manual trigger
   └─ 30/30 tests passed · 20 minutes ago
   └─ View report: 📊 Allure Dashboard

📈 Code Coverage: 92% (+2% vs main)

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Review required from: @qa-lead

[👍 Approve]  [💬 Comment]  [📝 Request Changes]

                        ✅ Ready to merge
```

---

## Part 5: Allure Report Dashboard

### **What Developers See in Test Report**

```
╔═══════════════════════════════════════════════════════════════════╗
║                  ALLURE TEST REPORT DASHBOARD                    ║
╚═══════════════════════════════════════════════════════════════════╝

┌───────────────────────────────────────────────────────────────────┐
│  📊 OVERVIEW                                                      │
│                                                                   │
│  Total Tests: 30          Pass Rate: 100% ━━━━━━━━━━━━━ 100%     │
│  Passed: 30              Duration: 18 minutes 23 seconds          │
│  Failed: 0              Started: 2024-11-21 14:23:00             │
│  Skipped: 0                                                       │
│                                                                   │
│  🟩 Pass  🟥 Fail  🟨 Skipped  🟦 Unknown                         │
└───────────────────────────────────────────────────────────────────┘

┌───────────────────────────────────────────────────────────────────┐
│  📈 TRENDS (Last 10 Runs)                                         │
│                                                                   │
│  Pass Rate Chart:                                                │
│  100% │ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■                                     │
│   95% │                                                           │
│   90% │                                                           │
│    0% └────────────────────────────────────────────────────       │
│        Run 1  2  3  4  5  6  7  8  9  10 (Latest)               │
│                                                                   │
│  Average Duration: 18m 15s                                        │
│  Trend: ↓ (improving)                                             │
└───────────────────────────────────────────────────────────────────┘

┌───────────────────────────────────────────────────────────────────┐
│  🧪 TEST BREAKDOWN                                                │
│                                                                   │
│  ✅ Smoke Tests (5)                                               │
│     ├─ Launch & readiness              ✅ 45s                     │
│     ├─ Echo verification               ✅ 30s                     │
│     ├─ Math question                   ✅ 30s                     │
│     ├─ Conversation continuity         ✅ 45s                     │
│     └─ History display                 ✅ 30s                     │
│                                                                   │
│  ✅ Advanced Tests (12)                                           │
│     ├─ Response quality validation     ✅ 1m 15s                  │
│     ├─ Data grounding check            ✅ 1m 10s                  │
│     ├─ Performance test                ✅ 1m 45s                  │
│     ├─ Long prompt handling            ✅ 1m 20s                  │
│     ├─ Special characters              ✅ 50s                     │
│     ├─ Context memory test             ✅ 1m 55s                  │
│     └─ ... 6 more tests ...            ✅                         │
│                                                                   │
│  ✅ UI Tests (13)                                                 │
│     ├─ Navigation flow                 ✅ 50s                     │
│     ├─ Input field interactions        ✅ 35s                     │
│     ├─ Keyboard shortcuts              ✅ 50s                     │
│     ├─ Error messages                  ✅ 35s                     │
│     └─ ... 9 more tests ...            ✅                         │
│                                                                   │
└───────────────────────────────────────────────────────────────────┘

┌───────────────────────────────────────────────────────────────────┐
│  📸 FAILED TEST DETAILS (if any)                                  │
│                                                                   │
│  Example of what you'd see on failure:                           │
│                                                                   │
│  ❌ Should respond to complex queries                             │
│     Status: FAILED                                               │
│     Duration: 2.3s                                               │
│     Error: Element not found: Send button                        │
│     Stacktrace:                                                  │
│       at keept.main.page.ts:123                                  │
│       at complex-query.spec.ts:45                                │
│                                                                   │
│     Screenshots:                                                 │
│     [Before] [After] [Error State]                              │
│                                                                   │
│     Logs:                                                        │
│     [appium.log] [wdio.log]                                      │
│                                                                   │
└───────────────────────────────────────────────────────────────────┘
```

---

## Part 6: Complete Timeline - From Push to Deployment

```
┌─ Minute 0 ──────────────────────────────────────────────────────┐
│                                                                 │
│  Developer pushes code                                         │
│  $ git push origin feature/my-test                             │
│                                                                 │
│  ✅ CODE IN GITHUB                                             │
│  └─ Webhook sent to GitHub Actions                            │
└─────────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─ Minutes 1-3 ────────────────────────────────────────────────────┐
│                                                                  │
│  Quality checks run on Ubuntu                                   │
│  ✅ Lint                                                        │
│  ✅ Type-check                                                  │
│  ✅ Format validation                                           │
│  ✅ Security audit                                              │
│                                                                  │
│  ✅ QUALITY GATE PASSED                                         │
│  └─ PR status: 🟢 All checks passed                            │
└──────────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─ Minutes 4-24 ───────────────────────────────────────────────────┐
│  (If tests triggered manually or scheduled)                     │
│                                                                  │
│  E2E tests run on macOS (self-hosted)                           │
│  ├─ Install deps                                               │
│  ├─ Start Appium                                               │
│  ├─ Run 30 test cases                      (18 min)            │
│  ├─ Generate Allure report                                     │
│  └─ Upload artifacts                                           │
│                                                                  │
│  ✅ ALL TESTS PASSED (30/30)                                   │
│  └─ PR status: 🟢 E2E tests passed                             │
└──────────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─ Minute 25 ──────────────────────────────────────────────────────┐
│                                                                  │
│  Team review & approval                                        │
│  ✅ Code review approved                                       │
│  ✅ All required checks pass                                   │
│                                                                  │
│  Developer clicks: [MERGE PULL REQUEST]                        │
│                                                                  │
│  ✅ CODE MERGED TO DEV BRANCH                                  │
└──────────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─ Minute 26-28 ───────────────────────────────────────────────────┐
│                                                                  │
│  Post-merge workflow runs                                      │
│  ├─ Quality checks on dev branch                               │
│  └─ Optional: Smoke tests                                      │
│                                                                  │
│  ✅ MERGE SUCCESSFUL                                           │
│  └─ Code now on dev branch                                     │
└──────────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─ Day 1-5 ────────────────────────────────────────────────────────┐
│  (During normal development cycle)                              │
│                                                                  │
│  Other features merged to dev                                  │
│  Nightly regression tests run                                  │
│  Team accumulates features                                     │
│                                                                  │
│  ✅ DEV BRANCH STABLE                                           │
└──────────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─ Day 6 ──────────────────────────────────────────────────────────┐
│  Release Manager Decision                                       │
│                                                                  │
│  Release Manager merges dev → main                             │
│  $ git merge dev (creates PR to main)                          │
│                                                                  │
│  Workflow triggers again:                                      │
│  ✅ Quality checks on main                                     │
│  ✅ Full E2E suite runs                                        │
│  ✅ All tests pass                                             │
│                                                                  │
│  Release Manager merges PR                                     │
│  ✅ CODE ON MAIN BRANCH                                        │
└──────────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─ Day 7 ──────────────────────────────────────────────────────────┐
│  Deployment                                                    │
│                                                                  │
│  Release Manager creates GitHub Release                        │
│  → Deployment workflow triggered (optional)                    │
│  → Build artifact                                              │
│  → Deploy to production                                        │
│  → Run post-deployment smoke tests                             │
│                                                                  │
│  ✅ CODE IN PRODUCTION                                         │
│  └─ Your feature is live!                                     │
└──────────────────────────────────────────────────────────────────┘
```

---

## Part 7: Failure Scenario - What Happens When Tests Fail

```
Developer writes new test with typo in element selector

                            │
                            ▼
              ┌─────────────────────────────┐
              │  Quality Checks: ✅ PASS    │
              │  (Code is valid)            │
              └─────────────────────────────┘
                            │
                            ▼
              ┌─────────────────────────────┐
              │  Run E2E Tests (manual)     │
              └─────────────────────────────┘
                            │
                            ▼
      ┌─────────────────────────────────────────┐
      │  Test Execution Starts on macOS         │
      │                                         │
      │  ✅ Smoke tests: 5/5 pass              │
      │  ✅ Advanced tests: 11/12 pass         │
      │                                         │
      │  ❌ TEST FAILURE:                      │
      │     "Should interact with text field"  │
      │     Error: Element not found           │
      │     Duration: 2.3s                     │
      │     ✅ Screenshot captured             │
      │     ✅ Logs collected                  │
      │                                         │
      └─────────────────────────────────────────┘
                            │
                            ▼
      ┌─────────────────────────────────────────┐
      │  WORKFLOW STOPS & Reports Failure       │
      └─────────────────────────────────────────┘
                            │
                            ▼
      ┌─────────────────────────────────────────┐
      │  GitHub PR Status Updated               │
      │                                         │
      │  ❌ E2E Tests (macOS) FAILED            │
      │     29/30 tests passed                  │
      │                                         │
      │  PR Comment Added:                      │
      │  ---                                    │
      │  Test "Should interact with text       │
      │  field" failed:                         │
      │  Element not found: .text-input        │
      │                                         │
      │  📸 Screenshots: [link]                 │
      │  📝 Logs: [link]                        │
      │  📊 Report: [link]                      │
      │                                         │
      │  ❌ CANNOT MERGE until fixed            │
      └─────────────────────────────────────────┘
                            │
                            ▼
      ┌─────────────────────────────────────────┐
      │  Developer Receives Notification        │
      │                                         │
      │  💬 GitHub notification                 │
      │  📧 Email alert                         │
      │  💬 Slack message (optional)            │
      │                                         │
      │  "E2E test failed in your PR"           │
      └─────────────────────────────────────────┘
                            │
                            ▼
      ┌─────────────────────────────────────────┐
      │  Developer Debugs                       │
      │                                         │
      │  1. Download artifacts                  │
      │     ├─ appium.log                       │
      │     ├─ screenshot.png                   │
      │     └─ detailed error log               │
      │                                         │
      │  2. Check Allure report                 │
      │     └─ See which element failed         │
      │                                         │
      │  3. Reproduce locally                   │
      │     $ npm run test:smoke                │
      │     → Reproduce same error              │
      │                                         │
      │  4. Use Appium Inspector                │
      │     └─ Find correct selector            │
      │                                         │
      │  5. Update test code                    │
      │     ".text-input" → ".text-field"       │
      │                                         │
      └─────────────────────────────────────────┘
                            │
                            ▼
      ┌─────────────────────────────────────────┐
      │  Developer Commits Fix                  │
      │                                         │
      │  $ git add .                            │
      │  $ git commit -m "Fix selector in test" │
      │  $ git push origin feature/my-test      │
      │                                         │
      └─────────────────────────────────────────┘
                            │
                            ▼
      ┌─────────────────────────────────────────┐
      │  Workflow Runs Again on Same PR         │
      │                                         │
      │  ✅ Quality checks: PASS                │
      │  ✅ E2E tests: 30/30 PASS               │
      │                                         │
      │  ✅ ALL CHECKS NOW PASS                 │
      │                                         │
      │  PR status: 🟢 Ready to merge           │
      │                                         │
      └─────────────────────────────────────────┘
                            │
                            ▼
      ┌─────────────────────────────────────────┐
      │  Developer Merges PR Successfully       │
      │                                         │
      │  ✅ Code now on dev branch              │
      │  🎉 Fix complete!                       │
      │                                         │
      └─────────────────────────────────────────┘
```

---

## Part 8: Nightly Scheduled Tests

```
Every Day at 2:00 AM UTC

┌─ 2:00 AM ─────────────────────────────────────────────────────────┐
│                                                                   │
│  Scheduled Workflow Triggers Automatically                       │
│                                                                   │
│  $ cron: '0 2 * * *'  (daily at 2 AM UTC)                       │
│                                                                   │
│  ✅ Triggers workflow_schedule event                             │
│                                                                   │
└───────────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─ 2:01 AM ─────────────────────────────────────────────────────────┐
│                                                                   │
│  Parallel Test Runs Start                                        │
│                                                                   │
│  ┌────────────────────────┐  ┌────────────────────────┐         │
│  │  macOS Runner Start    │  │  Windows Runner Start  │         │
│  │                        │  │                        │         │
│  │  ├─ Checkout code      │  │  ├─ Checkout code      │         │
│  │  ├─ Install deps       │  │  ├─ Install deps       │         │
│  │  └─ Start Appium       │  │  └─ Start Appium       │         │
│  │                        │  │                        │         │
│  └────────────────────────┘  └────────────────────────┘         │
│                                                                   │
└───────────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─ 2:02-2:17 AM ───────────────────────────────────────────────────┐
│  (15 min on each platform in parallel)                           │
│                                                                   │
│  ┌─────────────────────────────┐  ┌──────────────────────────┐  │
│  │   macOS: Running E2E Tests   │  │  Windows: Running E2E    │  │
│  │                             │  │                         │  │
│  │  Smoke Tests: 5/5 ✅       │  │  Smoke Tests: 5/5 ✅    │  │
│  │  Advanced: 12/12 ✅        │  │  Advanced: 12/12 ✅     │  │
│  │  UI Tests: 13/13 ✅        │  │  UI Tests: 13/13 ✅     │  │
│  │                             │  │                         │  │
│  │  Duration: 15 min           │  │  Duration: 15 min        │  │
│  │                             │  │                         │  │
│  └─────────────────────────────┘  └──────────────────────────┘  │
│                                                                   │
└───────────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─ 2:17-2:20 AM ───────────────────────────────────────────────────┐
│                                                                   │
│  Results Processing                                              │
│                                                                   │
│  ├─ macOS: ✅ 30/30 tests passed                                │
│  ├─ Windows: ✅ 30/30 tests passed                              │
│  ├─ Generate Allure reports (both platforms)                   │
│  └─ Update GitHub Pages history                                │
│                                                                   │
│  Overall Result: ✅ ALL TESTS PASSED                           │
│                                                                   │
└───────────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─ 2:20-2:25 AM ───────────────────────────────────────────────────┐
│                                                                   │
│  Notifications Sent to Team                                     │
│                                                                   │
│  Slack #qa-automation channel:                                  │
│  ✅ Nightly tests passed!                                       │
│  📊 30/30 tests (macOS)                                        │
│  📊 30/30 tests (Windows)                                      │
│  📈 Report: [link to Allure dashboard]                         │
│  ⏱️ Duration: 18 min                                            │
│                                                                   │
│  Email to QA Team:                                              │
│  Subject: ✅ Nightly Test Results - Nov 21 2024               │
│  - All tests passed                                            │
│  - No regressions detected                                     │
│  - Performance baseline maintained                             │
│                                                                   │
└───────────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─ 2:30 AM ────────────────────────────────────────────────────────┐
│                                                                   │
│  Complete ✅                                                     │
│                                                                   │
│  Team can now see:                                              │
│  ├─ All overnight tests passed                                  │
│  ├─ No production issues overnight                              │
│  ├─ Ready for business hours                                    │
│  └─ Allure report with 30-day history                           │
│                                                                   │
│  While team was sleeping, automation worked! 🤖✨               │
│                                                                   │
└───────────────────────────────────────────────────────────────────┘
```

---

## Part 9: Status Badges & Visibility

### **What Team Members See**

```
GitHub Repository Home Page:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Kept QA Automation

[📗 README]  [📋 Issues] [🔀 Pull Requests] [⚙️ Settings]

Status Badges (from CI/CD):
╔════════════════════════════════════════════════════════════════╗
║  ✅ CI/CD Status: Passing                                    ║
║  ✅ Quality Checks: Passing                                  ║
║  ✅ E2E Tests: Passing                                       ║
║  📊 Code Coverage: 92%                                       ║
║  📈 Test Count: 30 tests                                     ║
║  ⏱️ Last Run: 2 hours ago                                    ║
╚════════════════════════════════════════════════════════════════╝

About this repo:
└─ Cross-platform desktop automation for Kept using Appium

Latest commits:
├─ ✅ a3f9d2 - Add vocabulary E2E tests (Merged 2 hours ago)
├─ ✅ b2e1c3 - Fix AI assistant test selectors (Merged 1 day ago)
└─ ✅ c5d7f8 - Add performance benchmarking (Merged 2 days ago)

Contributing:
Everything is green! ✅ All tests passing on main branch.
Feel free to create new feature branches.
```

---

## Part 10: Developer Quick Reference

### **What Happens Based on Your Actions**

```
ACTION 1: Create a new branch
─────────────────────────────────────────────────────────────
$ git checkout -b feature/my-test
└─ No CI/CD triggered yet (branch doesn't exist on GitHub)

ACTION 2: Push branch to GitHub
─────────────────────────────────────────────────────────────
$ git push origin feature/my-test
└─ ⚡ Quality checks run automatically (2-3 min)
   ✅ Lint, Type-check, Format, Audit
   └─ Results show on branch page

ACTION 3: Create Pull Request
─────────────────────────────────────────────────────────────
GitHub UI: [Create Pull Request]
└─ ⚡ Quality checks run again (already passing)
   └─ PR marked as "All checks passed"
   └─ Ready for review

ACTION 4: Trigger E2E tests manually
─────────────────────────────────────────────────────────────
GitHub Actions tab: [Run workflow] → E2E Tests (macOS)
└─ ⚡ Full E2E suite runs (15-20 min)
   ✅ 30 test cases executed
   📊 Allure report generated
   └─ Results linked in PR

ACTION 5: Get code review & approval
─────────────────────────────────────────────────────────────
Team lead reviews & clicks [Approve]
└─ No CI/CD triggered
   └─ Ready for merge (all checks pass)

ACTION 6: Merge Pull Request
─────────────────────────────────────────────────────────────
PR page: [Merge pull request] → Confirm
└─ ⚡ Quality checks run on dev branch (2-3 min)
   ✅ All checks pass
   ✅ Code now on dev branch
   └─ Feature merged!

ACTION 7: Code reaches main (Release time)
─────────────────────────────────────────────────────────────
Release Manager merges dev → main (via PR)
└─ ⚡ Quality checks run (2-3 min)
   ✅ All checks pass
   ⚡ Full E2E suite runs (15-20 min)
   ✅ All tests pass
   ✅ Code now on main branch
   └─ Ready for production!
```

---

## Summary: The Complete Picture

```
┌─────────────────────────────────────────────────────────────────┐
│                     YOUR WORKFLOW                              │
└─────────────────────────────────────────────────────────────────┘

Local                GitHub              Automation          Results
─────────────────────────────────────────────────────────────────

Write Code ──→  Push to GitHub  ──→  Quality Checks  ──→  ✅/❌ Status
                                      ├─ Lint
                                      ├─ Type-check
                                      ├─ Format
                                      └─ Audit

(Optional)                             E2E Tests      ──→  🧪 Report
Manual                                 ├─ macOS
Trigger                                └─ Windows

Review & ──→  Merge to Branch  ──→  Post-Merge Checks  ──→  ✅ Merged
Approve       (dev, main)           (quality + tests)       Ready

                                      Nightly Suite  ──→  📊 Trends
                                      (Auto @ 2 AM)       Historical
                                                          Data

─────────────────────────────────────────────────────────────────

BENEFITS:
✅ Automated validation
✅ Faster development (no manual testing)
✅ Early bug detection
✅ Team visibility
✅ Production confidence
✅ Historical metrics
```

---

**This CI/CD system ensures your code is always tested, always validated, and always ready for production. No manual work needed. Just push code and let automation handle the rest!** 🚀
