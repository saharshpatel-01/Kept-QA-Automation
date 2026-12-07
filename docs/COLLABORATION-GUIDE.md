# Git Collaboration Guide

## Repository Information

- **Repository:** Kept-QA-Automation
- **Owner:** saharshpatel-01
- **Type:** Public Repository
- **Platform:** GitHub

---

## For Repository Owner: How to Add Collaborators

### Quick Steps

1. **Go to Repository Settings**
    - Visit: https://github.com/saharshpatel-01/Kept-QA-Automation
    - Click **Settings** → **Collaborators and teams**

2. **Add Collaborator**
    - Click **Add people**
    - Enter their GitHub username or email
    - Click **Add [username] to repository**

3. **Set Permission Level**
    - **Read**: View and clone only (everyone has this for public repos)
    - **Write**: Can push code, create branches ✅ (recommended for team)
    - **Admin**: Full control including settings ⚠️ (careful)

4. **Collaborator Accepts Invitation**
    - They receive email notification
    - Must click "Accept invitation" to activate access

---

## For New Collaborators: Getting Started

### Step 1: Accept the Invitation

You'll receive an email from GitHub with an invitation link. Click it and accept.

Or check: https://github.com/saharshpatel-01/Kept-QA-Automation/invitations

### Step 2: Set Up Git and SSH

If you haven't already:

```bash
# Configure Git
git config --global user.name "Your Name"
git config --global user.email "your.email@example.com"

# Generate SSH key (if needed)
ssh-keygen -t ed25519 -C "your.email@example.com"

# Add to SSH agent
eval "$(ssh-agent -s)"
ssh-add ~/.ssh/id_ed25519

# Copy public key
cat ~/.ssh/id_ed25519.pub
# Add this to GitHub: Settings → SSH and GPG keys
```

### Step 3: Clone the Repository

```bash
# Clone with SSH (recommended)
git clone git@github.com:saharshpatel-01/Kept-QA-Automation.git

# Navigate to project
cd Kept-QA-Automation

# Install dependencies
npm install
```

### Step 4: Set Up Development Environment

Follow the complete setup guide in [SETUP.md](../SETUP.md)

---

## Team Workflow

### 1. Starting New Work

```bash
# Always start from main branch
git checkout main

# Pull latest changes
git pull origin main

# Create feature branch
git checkout -b feature/your-feature-name
```

### 2. Making Changes

```bash
# Make your changes to files

# Check what changed
git status
git diff

# Stage changes
git add path/to/changed-file.ts

# Commit with clear message
git commit -m "Add: clear description of changes"
```

### 3. Before Pushing - Run Quality Checks

```bash
# Run validation (type check + lint + format)
npm run validate

# Run smoke tests
npm run test:smoke

# Fix any issues before pushing
```

### 4. Push Your Branch

```bash
# Push to remote
git push origin feature/your-feature-name

# If first time pushing this branch
git push -u origin feature/your-feature-name
```

### 5. Create Pull Request

1. Go to: https://github.com/saharshpatel-01/Kept-QA-Automation
2. Click **Compare & pull request** (appears after push)
3. Fill in PR template:
    - **Title**: Clear, concise description
    - **Description**: What changed and why
    - **Testing**: What tests were run
4. Request review from team members
5. Address review comments
6. Wait for approval and merge

### 6. After Merge - Clean Up

```bash
# Switch to main
git checkout main

# Pull latest (includes your merged changes)
git pull origin main

# Delete local branch
git branch -d feature/your-feature-name

# Delete remote branch (if not auto-deleted)
git push origin --delete feature/your-feature-name
```

---

## Branch Naming Conventions

Use clear, descriptive branch names:

- `feature/add-login-test` - New features or tests
- `fix/broken-smoke-test` - Bug fixes
- `refactor/page-objects` - Code refactoring
- `chore/update-deps` - Maintenance tasks
- `docs/update-readme` - Documentation updates

---

## Commit Message Guidelines

### Format

```
Type: Brief description (50 chars or less)

Optional longer description explaining:
- What changed
- Why it changed
- Any breaking changes
```

### Types

- **Add**: New feature, test, or file
- **Fix**: Bug fix
- **Update**: Modify existing functionality
- **Remove**: Delete code or file
- **Refactor**: Code restructuring without changing behavior
- **Docs**: Documentation changes
- **Test**: Test-related changes
- **Chore**: Maintenance (deps, config, etc.)

### Examples

✅ **Good:**

```bash
git commit -m "Add: login page object with self-healing selectors"
git commit -m "Fix: accessibility selector in Kept main page"
git commit -m "Update: environment config to support staging"
```

❌ **Bad:**

```bash
git commit -m "changes"
git commit -m "fixed stuff"
git commit -m "wip"
```

---

## Code Review Guidelines

### As PR Author

- ✅ Keep PRs small and focused (< 500 lines)
- ✅ Write clear description and testing notes
- ✅ Run all quality checks before requesting review
- ✅ Respond to review comments promptly
- ✅ Update PR based on feedback

### As Reviewer

- ✅ Review within 24 hours
- ✅ Test the changes locally if needed
- ✅ Check for:
    - Code quality and style
    - Test coverage
    - Breaking changes
    - Security issues
- ✅ Be constructive and respectful
- ✅ Approve when satisfied

---

## Handling Merge Conflicts

If you see "This branch has conflicts that must be resolved":

```bash
# Make sure your changes are committed
git status

# Update main branch
git checkout main
git pull origin main

# Go back to your branch
git checkout feature/your-feature-name

# Merge main into your branch
git merge main

# Git will mark conflicts in files
# Open each conflicted file and look for:
# <<<<<<< HEAD
# your changes
# =======
# their changes
# >>>>>>> main

# Resolve manually, then:
git add path/to/resolved-file.ts

# Complete the merge
git commit

# Push updated branch
git push origin feature/your-feature-name
```

---

## Protecting Main Branch (For Owner)

To prevent direct pushes to main:

1. Go to **Settings** → **Branches**
2. Click **Add rule** under "Branch protection rules"
3. Branch name pattern: `main`
4. Enable:
    - ✅ Require a pull request before merging
    - ✅ Require approvals (set to 1 or 2)
    - ✅ Require status checks to pass (if CI is set up)
    - ✅ Require conversation resolution before merging
5. Click **Create** or **Save changes**

Now all changes must go through pull requests!

---

## Managing Collaborator Permissions

### View Current Collaborators

1. Go to: https://github.com/saharshpatel-01/Kept-QA-Automation/settings/access
2. See list of all collaborators and their access levels

### Change Permissions

1. Find the collaborator in the list
2. Click the dropdown next to their name
3. Select new permission level:
    - **Write** - Can push and create branches
    - **Admin** - Full control

### Remove Collaborator

1. Find the collaborator in the list
2. Click **Remove** button
3. Confirm removal

---

## Useful Git Commands

### Checking Status

```bash
# See current branch and changed files
git status

# See commit history
git log --oneline --graph

# See who made what changes
git blame path/to/file.ts

# See all branches
git branch -a
```

### Syncing with Remote

```bash
# Fetch changes without merging
git fetch origin

# Pull and merge changes
git pull origin main

# Push all tags
git push --tags
```

### Undoing Changes

```bash
# Discard uncommitted changes in file
git checkout -- path/to/file.ts

# Undo last commit (keep changes)
git reset --soft HEAD~1

# Undo last commit (discard changes) ⚠️
git reset --hard HEAD~1

# Discard all local changes ⚠️
git reset --hard origin/main
```

### Cleaning Up

```bash
# Delete local branch
git branch -d feature/old-branch

# Force delete if not merged
git branch -D feature/old-branch

# Delete remote branch
git push origin --delete feature/old-branch

# Clean up deleted remote branches
git fetch --prune
```

---

## Getting Help

### When You're Stuck

1. **Check status**: `git status`
2. **Check logs**: `git log --oneline`
3. **Ask the team**: Slack/Teams/Email
4. **GitHub Discussions**: Use repo discussions tab
5. **Git Documentation**: https://git-scm.com/doc

### Common Questions

**Q: Can I work on main directly?**
A: No, always create a feature branch. Direct pushes to main should be blocked.

**Q: How often should I commit?**
A: Commit frequently with logical chunks of work. Each commit should represent a complete, working change.

**Q: Should I squash commits before merging?**
A: Discuss with team. Some prefer squashing for clean history, others prefer keeping all commits.

**Q: What if I accidentally pushed to main?**
A: Contact repo admin immediately. They can revert or reset if needed.

---

## Resources

- **Project Setup**: [SETUP.md](../SETUP.md)
- **Contributing Guide**: [CONTRIBUTING.md](../CONTRIBUTING.md)
- **Available Commands**: [COMMANDS.md](../COMMANDS.md)
- **Git Documentation**: https://git-scm.com/doc
- **GitHub Guides**: https://guides.github.com/

---

**Questions? Contact the repository owner or team lead!**
