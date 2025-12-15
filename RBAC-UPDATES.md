# RBAC UPDATES - December 13, 2025

## Summary of Changes to `src/lib/rbac.ts`

This document tracks all changes made to align the RBAC (Role-Based Access Control) system with the new 5-role, 5-department structure.

---

## 1. ROLE UPDATES

### Added New Role: `PIC` (Person In Charge)

**New Function:**
```typescript
export function isPIC(session: Session | null): boolean {
  return session?.user?.role === "PIC"
}
```

**PIC Role Permissions:**
- View files assigned to them (filtered by `pic = their name`)
- Edit their assigned files
- Update stages for their files
- Cannot delete files or manage users
- Limited to their department's module access

---

## 2. DEPARTMENT MAPPING UPDATES

### Old Department Names → New Department Names

| Old | New | Notes |
|-----|-----|-------|
| `POT/POC` | `Conveyancing` | Renamed to include all property files |
| `CO TAT` | *Removed* | Now part of Conveyancing department |
| `Convey` | `Conveyancing` | Standardized naming |

### Department Module Mapping (Updated)

**BEFORE:**
```typescript
const departmentModuleMap: Record<string, string[]> = {
  Marketing: ["marketing"],
  "POT/POC": ["pot"],
  Convey: ["convey"],
  Litigation: ["litigation"],
  Accounts: ["accounts"],
  HR: ["hr"],
  "CO TAT": ["cotat"],
}
```

**AFTER:**
```typescript
const departmentModuleMap: Record<string, string[]> = {
  Marketing: ["marketing"],
  Conveyancing: ["convey"], // Includes SPA, LOAN, POT, POC, Developer + CO TAT
  Litigation: ["litigation"],
  Accounts: ["accounts"],
  HR: ["hr"],
}
```

---

## 3. MODULE ACCESS UPDATES

### Module Type Definition (Updated)

**BEFORE:**
```typescript
module: "marketing" | "pot" | "convey" | "litigation" | "accounts" | "hr" | "cotat"
```

**AFTER:**
```typescript
module: "marketing" | "convey" | "litigation" | "accounts" | "hr"
```

**Removed:** `pot`, `cotat` (consolidated into `convey`)

---

## 4. FILE TYPE ACCESS UPDATES

### `getAllowedFileTypes()` Function

**BEFORE:**
```typescript
const departmentFileTypes: Record<string, string[]> = {
  "POT/POC": ["POT", "POC", "SPA", "LOAN", "Developer"],
  Convey: ["SPA", "LOAN", "Developer"],
  Litigation: ["Litigation"],
  Marketing: [...], // All types
  Accounts: [...], // All types
  "CO TAT": [...], // All types
  HR: [...], // All types
  "Front Desk": [...], // All types
}
```

**AFTER:**
```typescript
const departmentFileTypes: Record<string, string[]> = {
  Conveyancing: ["SPA", "LOAN", "POT", "POC", "Developer"], // All property files + CO TAT
  Litigation: ["Litigation"],
  Marketing: ["SPA", "LOAN", "POT", "POC", "Litigation", "Developer"], // All for lead tracking
  Accounts: ["SPA", "LOAN", "POT", "POC", "Litigation", "Developer"], // All for financial tracking
  HR: ["SPA", "LOAN", "POT", "POC", "Litigation", "Developer"], // All for workload tracking
}
```

**Note:** Conveyancing department now handles ALL property-related file types (SPA, LOAN, POT, POC, Developer) and includes CO TAT monitoring responsibilities.

---

## 5. STAGE CATEGORY UPDATES

### `getAllowedStageCategories()` Function

**BEFORE:**
```typescript
// Admin and CO TAT can update all stages
if (isAdmin(session) || session.user.department === "CO TAT") {
  return ["SE", "OFS", "LOD", "POT", "TAT", "Litigation"]
}

const departmentStages: Record<string, string[]> = {
  "POT/POC": ["SE", "OFS", "LOD", "POT"],
  Litigation: ["Litigation"],
  Marketing: ["SE"],
}
```

**AFTER:**
```typescript
// SuperAdmin and Admin can update all stages
if (isSuperAdmin(session) || isAdmin(session)) {
  return ["CONVEYANCING", "POT_POC", "SMALL_ESTATE", "ORDER_FOR_SALE", "LETTER_OF_DEMAND", "LITIGATION"]
}

const departmentStages: Record<string, string[]> = {
  Conveyancing: ["CONVEYANCING", "POT_POC", "SMALL_ESTATE", "ORDER_FOR_SALE", "LETTER_OF_DEMAND"], // CO TAT monitors all
  Litigation: ["LITIGATION"],
  Marketing: [], // Marketing doesn't update stages
  Accounts: [], // Accounts doesn't update stages
  HR: [], // HR doesn't update stages
}
```

**Changes:**
1. Updated stage category names to match `stage.md` (CONVEYANCING, POT_POC, SMALL_ESTATE, etc.)
2. Conveyancing department can update all conveyancing-related stages (includes CO TAT monitoring)
3. Marketing, Accounts, HR departments don't update stages

---

## 6. STAGE UPDATE PERMISSIONS

### `canUpdateStages()` Function

**BEFORE:**
```typescript
export function canUpdateStages(session: Session | null): boolean {
  if (!session) return false

  // Admin can update all stages
  if (isAdmin(session)) return true

  // CO TAT can update all stages
  if (session.user.department === "CO TAT") return true

  // Department users can only update their own department's stages
  return true
}
```

**AFTER:**
```typescript
export function canUpdateStages(session: Session | null): boolean {
  if (!session) return false

  // SuperAdmin and Admin can update all stages
  if (isSuperAdmin(session) || isAdmin(session)) return true

  // Conveyancing department can update all conveyancing stages (includes CO TAT monitoring)
  if (session.user.department === "Conveyancing") return true

  // Manager, PIC, and User can update their department's stages
  return isManager(session) || isPIC(session) || isUser(session)
}
```

**Changes:**
1. Added `isSuperAdmin()` check
2. Changed `CO TAT` to `Conveyancing`
3. Added explicit permission for Manager, PIC, and User roles

---

## 7. FILE VISIBILITY UPDATES

### `canViewAllFiles()` Function

**BEFORE:**
```typescript
// These departments can view all files (cross-department visibility)
const allAccessDepartments = ["Marketing", "Accounts", "CO TAT", "HR"]

// Managers in these departments can view all files
if (isManager(session) && allAccessDepartments.includes(session.user.department)) {
  return true
}

// Regular users can only view their department's files
return false
```

**AFTER:**
```typescript
// These departments can view all files (cross-department visibility)
const allAccessDepartments = ["Marketing", "Accounts", "Conveyancing", "HR"]

// Managers in these departments can view all files
// Note: Conveyancing includes CO TAT monitoring (TAT compliance tracking)
if (isManager(session) && allAccessDepartments.includes(session.user.department)) {
  return true
}

// PIC can only view files assigned to them (pic = their name)
if (isPIC(session)) {
  return false // Will be filtered by pic field in queries
}

// Regular users can only view their department's files
return false
```

**Changes:**
1. Replaced `CO TAT` with `Conveyancing`
2. Added PIC role handling (files filtered by `pic` field)

---

## 8. DASHBOARD WIDGETS UPDATES

### `getDashboardWidgets()` Function

**BEFORE:**
```typescript
switch (session.user.department) {
  case "Admin":
    widgets.push("total-users", "total-companies", "system-health")
    break
  case "POT/POC":
    widgets.push("pot-files-progress", "title-perfection-stages")
    break
  case "CO TAT":
    widgets.push("tat-compliance", "overdue-stages", "bottleneck-analysis")
    break
  ...
}
```

**AFTER:**
```typescript
// Role-specific widgets
if (isSuperAdmin(session)) {
  widgets.push("total-users", "total-companies", "system-health")
  return widgets
}

switch (session.user.department) {
  case "Conveyancing":
    widgets.push(
      "conveyancing-files-progress",
      "pot-poc-stages",
      "tat-compliance", // CO TAT monitoring
      "overdue-stages",
      "bottleneck-analysis"
    )
    break
  ...
}
```

**Changes:**
1. Moved SuperAdmin widgets to role-based check
2. Merged `POT/POC` and `CO TAT` widgets into `Conveyancing`
3. Removed `Front Desk` case (returns empty array)

---

## 9. NAVIGATION ITEMS UPDATES

### `getNavigationItems()` Function

**BEFORE:**
```typescript
// POT/POC Module
if (dept === "POT/POC" || isAdmin(session)) {
  items.push(
    { label: "POT Files", href: "/dashboard/pot-files", icon: "Home", module: "pot" },
    { label: "POC Files", href: "/dashboard/poc-files", icon: "Home", module: "pot" }
  )
}

// CO TAT Module
if (dept === "CO TAT" || isAdmin(session)) {
  items.push(
    { label: "TAT Monitoring", href: "/dashboard/tat-monitoring", icon: "TrendingUp", module: "cotat" },
    { label: "Stage Timeline", href: "/dashboard/stage-timeline", icon: "GitBranch", module: "cotat" }
  )
}
```

**AFTER:**
```typescript
// Conveyancing Module (includes POT/POC + CO TAT)
if (dept === "Conveyancing" || isAdmin(session)) {
  items.push(
    { label: "SPA Files", href: "/dashboard/spa-files", icon: "FileText", module: "convey" },
    { label: "LOAN Files", href: "/dashboard/loan-files", icon: "DollarSign", module: "convey" },
    { label: "POT Files", href: "/dashboard/pot-files", icon: "Home", module: "convey" },
    { label: "POC Files", href: "/dashboard/poc-files", icon: "Home", module: "convey" },
    { label: "TAT Monitoring", href: "/dashboard/tat-monitoring", icon: "TrendingUp", module: "convey" },
    { label: "Stage Timeline", href: "/dashboard/stage-timeline", icon: "GitBranch", module: "convey" }
  )
}
```

**Changes:**
1. Merged `POT/POC` and `CO TAT` modules into `Conveyancing`
2. Added SPA and LOAN file navigation
3. Changed all modules to `"convey"`

---

## 10. PERMISSION FUNCTIONS UPDATES

### Functions Updated to Include PIC Role

1. **`canAccessModule()`** - Added `isPIC(session)` check
2. **`canCreateFile()`** - Added `isPIC(session)` to allowed roles
3. **`canUpdateStages()`** - Added `isPIC(session)` permission
4. **`canViewAllFiles()`** - Added PIC-specific logic (filtered by `pic` field)

---

## 11. SUMMARY OF RBAC CHANGES

### Roles (5 Total)
- ✅ SuperAdmin
- ✅ Admin
- ✅ Manager
- ✅ **PIC** (NEW)
- ✅ User

### Departments (5 Total)
- ✅ HR
- ✅ Marketing
- ✅ Accounts
- ✅ **Conveyancing** (replaces POT/POC, includes CO TAT)
- ✅ Litigation

### Modules (5 Total)
- ✅ `marketing`
- ✅ `convey` (replaces `pot` and `cotat`)
- ✅ `litigation`
- ✅ `accounts`
- ✅ `hr`

### Key Changes
1. ✅ Added `isPIC()` helper function
2. ✅ Updated all department references from `POT/POC` → `Conveyancing`
3. ✅ Removed `CO TAT` department (now part of Conveyancing)
4. ✅ Updated module types (removed `pot`, `cotat`)
5. ✅ Updated stage categories to match `stage.md`
6. ✅ Consolidated navigation items under Conveyancing module
7. ✅ Added PIC role permissions across all relevant functions

---

## 12. TESTING CHECKLIST

After deploying these changes, test:

- [ ] SuperAdmin can access all companies and all modules
- [ ] Admin can manage users within their company
- [ ] Manager can view all files in their department
- [ ] **PIC can only see files assigned to them** (`pic = their name`)
- [ ] User can create and edit files
- [ ] Conveyancing department can:
  - [ ] View SPA, LOAN, POT, POC, Developer files
  - [ ] Update all conveyancing stage categories
  - [ ] Access TAT monitoring dashboard
- [ ] Litigation department can only see Litigation files
- [ ] Marketing/Accounts/HR departments can see all file types
- [ ] Navigation menu shows correct items per department
- [ ] Dashboard widgets display correctly per department

---

**Last Updated**: December 13, 2025
**File**: `src/lib/rbac.ts`
**Status**: ✅ Complete
