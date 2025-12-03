# GitHub Workflow & Team Collaboration

Complete guide to team-based development with Git branching strategy, pull requests, and collaboration workflows.

---

## 🎯 Overview

This guide establishes professional Git workflows for team collaboration on the Super Lawyer System, including:
- ✅ Branch strategy
- ✅ Pull request process
- ✅ Code review guidelines
- ✅ CI/CD automation
- ✅ Team roles and responsibilities

---

## 🌳 Branch Strategy (Git Flow)

### Main Branches

```
main (production)
  ↓
develop (staging/integration)
  ↓
feature/* (active development)
```

### Branch Types

| Branch Type | Naming | Purpose | Lifetime |
|------------|---------|---------|----------|
| `main` | `main` | Production-ready code | Permanent |
| `develop` | `develop` | Integration branch | Permanent |
| `feature/*` | `feature/login-page` | New features | Temporary |
| `bugfix/*` | `bugfix/file-upload-error` | Bug fixes | Temporary |
| `hotfix/*` | `hotfix/security-patch` | Urgent production fixes | Temporary |
| `release/*` | `release/v1.0.0` | Release preparation | Temporary |

---

## 🏗️ Branch Naming Convention

### Features
```bash
feature/module-description
feature/auth-system
feature/file-list-page
feature/excel-import
feature/dashboard-metrics
```

### Bug Fixes
```bash
bugfix/module-issue
bugfix/login-validation
bugfix/file-upload-error
bugfix/pdf-generation-crash
```

### Hotfixes
```bash
hotfix/critical-issue
hotfix/security-vulnerability
hotfix/data-leak
```

### Releases
```bash
release/v1.0.0
release/v1.1.0
release/v2.0.0
```

---

## 👥 Team Roles & Responsibilities

### 1. Project Lead
- Manages `main` and `develop` branches
- Reviews and merges pull requests
- Makes final deployment decisions
- Assigns tasks to team members

### 2. Frontend Developers
- Work on UI components
- Create feature branches from `develop`
- Focus on: pages, components, styling

### 3. Backend Developers
- Work on API routes
- Create feature branches from `develop`
- Focus on: API, database, business logic

### 4. Full-Stack Developers
- Work on both frontend and backend
- Can work on any feature
- Help coordinate between teams

---

## 🔄 Development Workflow

### Step-by-Step Process

#### 1. Start New Feature

```bash
# Update develop branch
git checkout develop
git pull origin develop

# Create feature branch
git checkout -b feature/login-page

# Verify you're on the right branch
git branch
```

#### 2. Work on Feature

```bash
# Make changes
# Edit files...

# Check status
git status

# Add files
git add .

# Commit with descriptive message
git commit -m "feat: add login page with validation"

# Push to remote
git push origin feature/login-page
```

#### 3. Create Pull Request

1. Go to GitHub repository
2. Click "Pull requests" → "New pull request"
3. Set base: `develop` ← compare: `feature/login-page`
4. Fill in PR template (see below)
5. Assign reviewers
6. Add labels (feature, bug, enhancement)
7. Create pull request

#### 4. Code Review

**Reviewer:**
- Reviews code changes
- Leaves comments/suggestions
- Approves or requests changes

**Developer:**
- Addresses feedback
- Pushes updates
- Responds to comments

#### 5. Merge Pull Request

**After approval:**
```bash
# Project lead merges via GitHub UI
# Or via command line:

git checkout develop
git merge feature/login-page --no-ff
git push origin develop

# Delete feature branch
git branch -d feature/login-page
git push origin --delete feature/login-page
```

---

## 📝 Commit Message Convention

### Format
```
type(scope): subject

body (optional)

footer (optional)
```

### Types
- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation only
- `style`: Formatting (no code change)
- `refactor`: Code refactoring
- `test`: Adding tests
- `chore`: Maintenance tasks

### Examples

```bash
# Good commits
git commit -m "feat(auth): add login page with form validation"
git commit -m "fix(files): resolve upload error for large files"
git commit -m "docs(readme): update installation instructions"
git commit -m "refactor(api): optimize database queries"

# Bad commits (avoid these)
git commit -m "update"
git commit -m "fix bug"
git commit -m "changes"
git commit -m "wip"
```

---

## 📋 Pull Request Template

Create file: `.github/pull_request_template.md`

```markdown
## Description
Brief description of what this PR does.

## Type of Change
- [ ] New feature
- [ ] Bug fix
- [ ] Breaking change
- [ ] Documentation update

## Related Issue
Closes #(issue number)

## Changes Made
- Added login page component
- Implemented form validation
- Connected to authentication API

## Testing
- [ ] Tested locally
- [ ] All tests passing
- [ ] Tested on mobile
- [ ] No console errors

## Screenshots (if applicable)
[Add screenshots here]

## Checklist
- [ ] Code follows project style guidelines
- [ ] Self-reviewed my code
- [ ] Commented complex code
- [ ] Updated documentation
- [ ] No new warnings
- [ ] Added tests (if applicable)

## Additional Notes
Any other information reviewers should know.
```

---

## 🔍 Code Review Guidelines

### For Reviewers

**What to Check:**
- ✅ Code works as intended
- ✅ Follows coding standards
- ✅ No security vulnerabilities
- ✅ Proper error handling
- ✅ Good variable/function names
- ✅ No duplicate code
- ✅ Comments where needed
- ✅ Tests included

**How to Review:**
```markdown
# Approve
✅ Looks good! Nice work on the validation logic.

# Request changes
❌ Please handle the error case when API fails.
Line 45: Consider using try-catch here.

# Comment
💡 Suggestion: Could we extract this into a reusable component?

# Ask questions
❓ Why did we choose this approach over X?
```

### For Developers

**Before Requesting Review:**
- [ ] Test your changes thoroughly
- [ ] Run `npm run build` - no errors
- [ ] Run `npm run lint` - no warnings
- [ ] Check mobile responsiveness
- [ ] Update documentation if needed
- [ ] Add comments to complex logic

---

## 🚀 Feature Assignment Strategy

### Module-Based Assignment

**Example Team Structure:**

```
Team Lead (You)
├── Frontend Team
│   ├── Developer A → Authentication Pages
│   ├── Developer B → Dashboard & Analytics
│   └── Developer C → File Management UI
│
└── Backend Team
    ├── Developer D → Authentication API
    ├── Developer E → File Management API
    └── Developer F → Excel Import System
```

### Feature Breakdown

**Sprint 1 (Weeks 1-2):**
```
Developer A:
- feature/login-page
- feature/register-page

Developer B:
- feature/dashboard-layout
- feature/sidebar-component

Developer C:
- feature/file-list-page
- feature/file-card-component

Developer D:
- feature/auth-api
- feature/user-management-api

Developer E:
- feature/files-api
- feature/clients-api

Developer F:
- feature/excel-parser
- feature/import-api
```

---

## 📊 GitHub Project Board

### Setup Kanban Board

**Columns:**
1. **Backlog** - Future tasks
2. **To Do** - Ready to start
3. **In Progress** - Currently working
4. **In Review** - Pull request open
5. **Done** - Merged to develop

**Example Cards:**
```
Card: Login Page
├── Assignee: Developer A
├── Labels: frontend, authentication, high-priority
├── Branch: feature/login-page
├── Due Date: Dec 10, 2024
└── Checklist:
    - [ ] Design component
    - [ ] Add form validation
    - [ ] Connect to API
    - [ ] Write tests
    - [ ] Create PR
```

---

## 🔐 Branch Protection Rules

### Setup in GitHub

**For `main` branch:**
```
Settings → Branches → Add rule

Branch name pattern: main

☑ Require pull request before merging
  ☑ Require approvals: 2
  ☑ Dismiss stale approvals

☑ Require status checks to pass
  ☑ build
  ☑ test
  ☑ lint

☑ Require conversation resolution
☑ Require signed commits (optional)
☑ Include administrators

☐ Allow force pushes (NEVER enable)
☐ Allow deletions (NEVER enable)
```

**For `develop` branch:**
```
Same as main, but:
☑ Require approvals: 1 (instead of 2)
```

---

## 🤖 Automated CI/CD

### GitHub Actions Workflow

**File**: `.github/workflows/ci.yml`

```yaml
name: CI/CD Pipeline

on:
  push:
    branches: [develop, main]
  pull_request:
    branches: [develop, main]

jobs:
  # Lint and Type Check
  lint:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3

      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '20'
          cache: 'npm'

      - name: Install dependencies
        run: npm ci

      - name: Run ESLint
        run: npm run lint

      - name: TypeScript check
        run: npx tsc --noEmit

  # Build
  build:
    runs-on: ubuntu-latest
    needs: lint
    steps:
      - uses: actions/checkout@v3

      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '20'
          cache: 'npm'

      - name: Install dependencies
        run: npm ci

      - name: Generate Prisma Client
        run: npx prisma generate

      - name: Build application
        run: npm run build

      - name: Upload build artifacts
        uses: actions/upload-artifact@v3
        with:
          name: build
          path: .next

  # Test (if you add tests later)
  test:
    runs-on: ubuntu-latest
    needs: lint
    steps:
      - uses: actions/checkout@v3

      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '20'
          cache: 'npm'

      - name: Install dependencies
        run: npm ci

      - name: Run tests
        run: npm test
        continue-on-error: true

  # Auto-deploy to Vercel (develop branch)
  deploy-preview:
    if: github.ref == 'refs/heads/develop'
    runs-on: ubuntu-latest
    needs: [build]
    steps:
      - uses: actions/checkout@v3

      - name: Deploy to Vercel Preview
        uses: amondnet/vercel-action@v20
        with:
          vercel-token: ${{ secrets.VERCEL_TOKEN }}
          vercel-org-id: ${{ secrets.VERCEL_ORG_ID }}
          vercel-project-id: ${{ secrets.VERCEL_PROJECT_ID }}
          scope: ${{ secrets.VERCEL_ORG_ID }}

  # Auto-deploy to production (main branch)
  deploy-production:
    if: github.ref == 'refs/heads/main'
    runs-on: ubuntu-latest
    needs: [build]
    steps:
      - uses: actions/checkout@v3

      - name: Deploy to Vercel Production
        uses: amondnet/vercel-action@v20
        with:
          vercel-token: ${{ secrets.VERCEL_TOKEN }}
          vercel-org-id: ${{ secrets.VERCEL_ORG_ID }}
          vercel-project-id: ${{ secrets.VERCEL_PROJECT_ID }}
          vercel-args: '--prod'
          scope: ${{ secrets.VERCEL_ORG_ID }}
```

---

## 📅 Sprint Planning

### 2-Week Sprint Example

**Week 1:**
```
Monday:
- Sprint planning meeting
- Assign tasks from backlog
- Create feature branches

Tuesday-Thursday:
- Development
- Daily standups (15 min)
- Code reviews

Friday:
- PR reviews
- Merge approved features
- Demo to stakeholders
```

**Week 2:**
```
Monday-Wednesday:
- Continue development
- Address PR feedback
- Bug fixes

Thursday:
- Feature freeze
- Final testing
- Documentation updates

Friday:
- Sprint review
- Retrospective
- Plan next sprint
```

---

## 🗣️ Daily Standup Format

**Each team member answers:**
1. What did I do yesterday?
2. What will I do today?
3. Any blockers?

**Example:**
```
Developer A:
Yesterday: Completed login page UI
Today: Will add form validation and connect API
Blockers: Need API endpoint from Developer D

Developer D:
Yesterday: Created auth API structure
Today: Will finish auth endpoints for Developer A
Blockers: None
```

---

## 🔥 Handling Conflicts

### Merge Conflicts

```bash
# Update your branch with latest develop
git checkout feature/your-feature
git fetch origin
git merge origin/develop

# If conflicts occur:
# 1. Open conflicted files
# 2. Resolve conflicts manually
# 3. Mark as resolved
git add .
git commit -m "fix: resolve merge conflicts"
git push origin feature/your-feature
```

### Resolving Conflicts in VS Code
```
Your changes
Their changes

Choose:
- Accept Current Change (yours)
- Accept Incoming Change (theirs)
- Accept Both Changes
- Compare Changes
```

---

## 🎯 Quick Command Reference

### Common Git Commands

```bash
# Clone repository
git clone https://github.com/your-org/super-lawyer.git

# Check current branch
git branch

# Create and switch to new branch
git checkout -b feature/new-feature

# Switch to existing branch
git checkout develop

# Update current branch
git pull origin develop

# Add all changes
git add .

# Add specific file
git add src/app/page.tsx

# Commit changes
git commit -m "feat: add new feature"

# Push to remote
git push origin feature/new-feature

# Merge develop into your branch
git merge develop

# Delete local branch
git branch -d feature/old-feature

# Delete remote branch
git push origin --delete feature/old-feature

# View commit history
git log --oneline --graph

# Undo last commit (keep changes)
git reset --soft HEAD~1

# Discard all local changes
git reset --hard HEAD

# Stash changes temporarily
git stash
git stash pop
```

---

## 📦 Release Process

### Creating a Release

```bash
# 1. Create release branch from develop
git checkout develop
git pull origin develop
git checkout -b release/v1.0.0

# 2. Update version in package.json
# Edit package.json: "version": "1.0.0"

# 3. Commit version bump
git commit -am "chore: bump version to 1.0.0"

# 4. Merge to main
git checkout main
git merge release/v1.0.0 --no-ff
git tag -a v1.0.0 -m "Release version 1.0.0"
git push origin main --tags

# 5. Merge back to develop
git checkout develop
git merge release/v1.0.0 --no-ff
git push origin develop

# 6. Delete release branch
git branch -d release/v1.0.0
```

---

## 🏷️ Semantic Versioning

```
v1.2.3
│ │ │
│ │ └─ PATCH: Bug fixes
│ └─── MINOR: New features (backwards compatible)
└───── MAJOR: Breaking changes

Examples:
v1.0.0 → Initial release
v1.1.0 → Added Excel import feature
v1.1.1 → Fixed upload bug
v2.0.0 → Complete UI redesign (breaking)
```

---

## 📝 Issue Templates

**File**: `.github/ISSUE_TEMPLATE/feature_request.md`

```markdown
---
name: Feature Request
about: Suggest a new feature
title: '[FEATURE] '
labels: enhancement
assignees: ''
---

## Feature Description
Clear description of the feature

## Problem it Solves
What problem does this address?

## Proposed Solution
How should this work?

## Alternatives Considered
What other approaches did you consider?

## Additional Context
Screenshots, mockups, etc.
```

**File**: `.github/ISSUE_TEMPLATE/bug_report.md`

```markdown
---
name: Bug Report
about: Report a bug
title: '[BUG] '
labels: bug
assignees: ''
---

## Bug Description
Clear description of the bug

## Steps to Reproduce
1. Go to '...'
2. Click on '...'
3. See error

## Expected Behavior
What should happen?

## Actual Behavior
What actually happens?

## Screenshots
If applicable

## Environment
- Browser: [e.g. Chrome 120]
- OS: [e.g. Windows 11]
- Version: [e.g. v1.0.0]

## Additional Context
Any other relevant information
```

---

## ✅ Team Onboarding Checklist

### New Developer Setup

```markdown
## Getting Started
- [ ] Clone repository
- [ ] Install Node.js 20+
- [ ] Install VS Code (recommended)
- [ ] Install VS Code extensions:
  - [ ] ESLint
  - [ ] Prettier
  - [ ] Prisma
  - [ ] GitLens

## Project Setup
- [ ] Run `npm install`
- [ ] Copy `.env.example` to `.env`
- [ ] Setup local database
- [ ] Run `npx prisma generate`
- [ ] Run `npx prisma db push`
- [ ] Run `npx prisma db seed`
- [ ] Run `npm run dev`

## GitHub Setup
- [ ] Join GitHub organization
- [ ] Clone repository
- [ ] Create test branch
- [ ] Create test PR
- [ ] Get added to team project board

## Documentation
- [ ] Read all docs in /docs folder
- [ ] Understand branching strategy
- [ ] Review code style guide
- [ ] Join team communication channel

## First Task
- [ ] Assigned first small task
- [ ] Created feature branch
- [ ] Submitted first PR
- [ ] Participated in code review
```

---

## 🎓 Best Practices Summary

### DOs ✅
- Commit early and often
- Write descriptive commit messages
- Create small, focused PRs
- Review code thoroughly
- Test before creating PR
- Keep branches up to date
- Communicate with team
- Ask questions when stuck

### DON'Ts ❌
- Don't commit to `main` directly
- Don't force push to shared branches
- Don't commit large files
- Don't commit secrets/passwords
- Don't create huge PRs (>500 lines)
- Don't ignore PR feedback
- Don't skip code reviews
- Don't commit commented code

---

## 📞 Getting Help

### If You're Stuck
1. Check documentation
2. Search existing issues
3. Ask team in standup
4. Create issue with questions
5. Request pair programming session

### Communication Channels
- **Daily Standups**: Quick updates
- **Slack/Discord**: Real-time chat
- **GitHub Issues**: Feature requests, bugs
- **Pull Requests**: Code discussions
- **Email**: Formal communication

---

## 📈 Success Metrics

Track team performance:
- PR merge time (target: <24 hours)
- Code review participation
- Test coverage
- Build success rate
- Sprint velocity

---

**Related Documentation:**
- Multi-tenancy setup: [11-Multi-Tenancy-SaaS.md](11-Multi-Tenancy-SaaS.md)
- Build flow: [02-Build-Flow.md](02-Build-Flow.md)
- Deployment: [09-Deployment.md](09-Deployment.md)
