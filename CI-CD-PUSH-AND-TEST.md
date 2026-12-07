# Quick Guide: Push & Test CI/CD Workflows

## 🚀 Push Code to GitHub (Trigger Workflows)

Your changes are committed locally but need to be pushed to GitHub to trigger the workflows.

### **Step 1: Check Current Status**

```bash
cd /Users/saharshpatel/Kept-QA-Automation

# See what commits are ahead of origin
git status
# Output: "Your branch is ahead of 'origin/main' by 1 commit"

# See the commit you created
git log --oneline -1
# Output: "d92be11 (HEAD -> main) refactor: Enhance CI/CD workflows..."
```

### **Step 2: Push to GitHub**

```bash
git push origin main
```

**What this does:**

- Sends your local commits to GitHub
- Triggers the GitHub Actions workflow automatically
- Workflow starts running in the cloud

**If you get authentication prompt:**

- Choose SSH key (press Enter)
- Or use GitHub personal access token

### **Step 3: Watch the Workflow Run**

Go to GitHub and watch in real-time:

```
GitHub.com → Your Repository
→ Actions tab
→ Click "CI - Quality Checks"
→ See the workflow running live
```

**What you'll see:**

- 🔵 Blue = Running
- ✅ Green = Passed
- ❌ Red = Failed
- ⏭️ Gray = Skipped

---

## 📊 Expected Workflow Execution Timeline

### **Within 30 seconds:**

✅ Workflow started on GitHub Actions
✅ You'll see "in progress" status

### **Within 1 minute:**

✅ Code checked out from GitHub
✅ Node.js environment set up
✅ Dependencies being installed

### **Within 2 minutes:**

✅ Type-check running
✅ Linting running
✅ Format checking running

### **Within 3 minutes:**

✅ Security audit running

### **Within 3-5 minutes total:**

✅ ALL CHECKS COMPLETE
✅ Green checkmark appears

---

## 🔍 How to View the Results

### **Option 1: GitHub Actions Dashboard**

```
GitHub → Actions tab
→ Workflows list (left sidebar)
→ Click "CI - Quality Checks"
→ See all runs
→ Click the latest run
→ Expand each job to see details
```

### **Option 2: Commit View**

```
GitHub → Code tab
→ Find your commit
→ Click commit hash (e.g., d92be11)
→ See status checks at top of page
```

### **Option 3: Pull Request**

If you created a PR (instead of pushing to main):

```
GitHub → Pull Requests
→ Find your PR
→ Scroll to "Checks" section
→ See all status checks
```

---

## ✅ Verification Checklist

### **After Pushing:**

- [ ] Go to GitHub Actions
- [ ] See "CI - Quality Checks" workflow running
- [ ] Wait 3-5 minutes
- [ ] See all steps complete
- [ ] See green ✅ checkmark
- [ ] Check commit shows "All checks passed"

### **If All Green:**

✅ **SUCCESS!** Your CI/CD is working!

### **If Red:**

❌ See troubleshooting below

---

## 🐛 Troubleshooting

### **Problem: Workflow Not Starting**

**Possible Causes:**

1. Push might not have completed
2. GitHub taking time to process
3. Workflow file has syntax error

**Solution:**

1. Wait 30 seconds and refresh
2. Check `.github/workflows/ci.yml` exists
3. Try pushing a small change: `echo "# test" >> README.md`

### **Problem: Workflow Fails**

**Common Failure Points:**

**Type-check failed:**

- Some TypeScript type error in code
- Solution: `npm run type-check` locally to fix

**Lint failed:**

- Code style issue detected
- Solution: `npm run lint:fix` locally

**Format check failed:**

- Code formatting issue
- Solution: `npm run format` locally

**Solution for any failure:**

1. See which step failed
2. Run that command locally
3. Fix the issue
4. Commit and push again

### **Problem: Can't Push (SSH Issues)**

If you get SSH key prompts:

```bash
# Try HTTPS instead
git remote set-url origin https://github.com/YOUR_USERNAME/Kept-QA-Automation.git
git push origin main
```

---

## 📸 Screenshots: What to Expect

### **GitHub Actions Dashboard**

```
┌─────────────────────────────────────────┐
│ All workflows                           │
│ ✅ CI - Quality Checks                  │
│    └─ Code Quality Validation    ✅    │
│                                         │
│ Total execution time: 3 min 45 sec     │
└─────────────────────────────────────────┘
```

### **Workflow Run Details**

```
┌─────────────────────────────────────────┐
│ CI - Quality Checks (Latest run)        │
│                                         │
│ Jobs:                                  │
│ ✅ Code Quality Validation - 3m 45s   │
│    ├─ ✅ Checkout code                 │
│    ├─ ✅ Setup Node.js                 │
│    ├─ ✅ Install dependencies          │
│    ├─ ✅ Run type-check                │
│    ├─ ✅ Run linting                   │
│    ├─ ✅ Check formatting              │
│    └─ ⚠️ Security audit (warnings OK)  │
│                                         │
│ Conclusion: SUCCESS ✅                 │
└─────────────────────────────────────────┘
```

---

## 🎯 Test Scenarios

### **Test 1: Normal Quality Check Pass** ✅

**Goal:** See workflow pass with clean code

**Steps:**

1. Code is already clean, just push it
2. Workflow will pass all checks
3. You'll see green ✅

**Expected:**

```
✅ All quality checks passed in ~3 minutes
```

### **Test 2: Intentional Failure** (Optional)

**Goal:** See what happens when tests fail

**Steps:**

```bash
# Add a type error
echo "const x: string = 123;" >> src/main.ts

git add .
git commit -m "test: Type error"
git push origin main
```

**Expected:**

```
❌ Type-check will fail
❌ Workflow marked as FAILED
❌ Error message shows what's wrong
```

**Then Fix It:**

```bash
# Remove the bad line
git revert HEAD
git push origin main
```

**Expected:**

```
✅ Workflow passes again
✅ Shows error was fixed
```

---

## 📝 Commands Quick Reference

```bash
# Navigate to project
cd /Users/saharshpatel/Kept-QA-Automation

# See what will be pushed
git log --oneline -5

# Push to GitHub (triggers workflow)
git push origin main

# Check local tests (before pushing)
npm run type-check
npm run lint
npm run format:check
```

---

## ⏱️ Time Expectations

| Step                 | Duration    | Notes                  |
| -------------------- | ----------- | ---------------------- |
| Push to GitHub       | Instant     | Completes immediately  |
| Workflow starts      | < 30 sec    | Visible in Actions tab |
| Dependencies install | 1 min       | Cached for speed       |
| Quality checks       | 1 min       | Type, lint, format     |
| Security audit       | 1 min       | Checks vulnerabilities |
| **Total**            | **3-5 min** | Usually 3 min          |

---

## ✨ Success Indicators

### **Green checkmark ✅ means:**

- ✅ All type-checks passed
- ✅ No linting errors
- ✅ Code is properly formatted
- ✅ No new vulnerabilities found
- ✅ Your code is production-ready

### **Red X ❌ means:**

- ❌ Type error found
- ❌ Linting issue found
- ❌ Formatting issue found
- ❌ Security vulnerability found
- ❌ Fix before merging

---

## 🎉 After Successful Push

Once you see the green checkmark:

1. **Your workflows are live** ✅
2. **Quality checks are automated** ✅
3. **Code is validated automatically** ✅
4. **Team benefits immediately** ✅

### **Next Steps:**

**When ready for Phase 2:**

- Read `CI-CD-IMPLEMENTATION-PLAN.md`
- Add E2E test automation
- Setup Allure reporting
- Configure team notifications

---

## 💡 Tips

**Tip 1: Check locally first**

```bash
npm run type-check
npm run lint
npm run format:check
```

This prevents workflow failures.

**Tip 2: Use auto-fix**

```bash
npm run lint:fix
npm run format
```

These auto-fix many issues.

**Tip 3: Clear cache if stuck**
GitHub → Settings → Actions → Caches → Delete all caches

**Tip 4: Re-run failed workflow**
GitHub → Actions → Failed run → "Re-run jobs"

---

## 🔗 Links

- **Your Repository Actions:** https://github.com/[YOUR_ORG]/Kept-QA-Automation/actions
- **Workflow File:** `.github/workflows/ci.yml`
- **Documentation:** Read `CI-CD-IMPLEMENTATION-COMPLETE.md`

---

**You're all set! Push your code and watch CI/CD work! 🚀**
