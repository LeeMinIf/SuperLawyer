# RBAC Quick Reference Guide

## Overview
This guide shows you how the folder structure makes it easy to enable/disable features by role and subscription.

---

## Current Folder Structure

```
src/app/dashboard/
├── page.tsx                    # Main dashboard (all roles)
├── layout.tsx                  # Dashboard layout
└── files/                      # ✅ BUILT - File management (shared)
    ├── page.tsx               # List all files
    ├── new/
    │   └── page.tsx          # Create new file
    └── [id]/
        ├── page.tsx          # View file details
        └── edit/
            └── page.tsx      # Edit file
```

---

## Future Structure (By Department/Module)

```
src/app/dashboard/
├── page.tsx
├── layout.tsx
│
├── (admin)/                    # 🔴 ADMIN MODULE
│   ├── users/
│   │   ├── page.tsx           # User list
│   │   ├── new/page.tsx       # Create user
│   │   └── [id]/
│   │       ├── page.tsx       # User details
│   │       └── edit/page.tsx  # Edit user
│   ├── companies/
│   │   ├── page.tsx           # Company list
│   │   └── [id]/page.tsx      # Company details
│   └── subscriptions/
│       └── page.tsx           # Manage subscriptions
│
├── (marketing)/                # 🟢 MARKETING MODULE (moduleMarketing)
│   ├── leads/
│   │   ├── page.tsx           # Lead tracking
│   │   └── [id]/page.tsx      # Lead details
│   ├── introducers/
│   │   ├── page.tsx           # Introducer list
│   │   └── [id]/page.tsx      # Introducer performance
│   └── reports/
│       ├── conversion/page.tsx    # Lead conversion
│       └── sources/page.tsx       # File source analytics
│
├── (pot-poc)/                  # 🟣 POT/POC MODULE (modulePOT)
│   ├── pot-files/
│   │   ├── page.tsx           # POT files specialized view
│   │   └── [id]/page.tsx      # POT file details
│   ├── poc-files/
│   │   ├── page.tsx           # POC files specialized view
│   │   └── [id]/page.tsx      # POC file details
│   └── property-perfection/
│       └── page.tsx           # Title perfection tracking
│
├── (litigation)/               # 🔴 LITIGATION MODULE (moduleLitigation)
│   ├── court-cases/
│   │   ├── page.tsx           # Court case list
│   │   ├── new/page.tsx       # Create case
│   │   └── [id]/
│   │       ├── page.tsx       # Case details
│   │       └── edit/page.tsx  # Edit case
│   ├── court-dates/
│   │   └── page.tsx           # Court calendar
│   └── case-documents/
│       └── page.tsx           # Document tracking
│
├── (accounts)/                 # 💰 ACCOUNTS MODULE (moduleAccounts)
│   ├── quotations/
│   │   ├── page.tsx           # Quotation list
│   │   ├── new/page.tsx       # Create quotation
│   │   └── [id]/
│   │       ├── page.tsx       # Quotation details
│   │       └── edit/page.tsx  # Edit quotation
│   ├── invoices/
│   │   ├── page.tsx           # Invoice list
│   │   └── [id]/page.tsx      # Invoice details
│   ├── payments/
│   │   ├── page.tsx           # Payment tracking
│   │   └── [id]/page.tsx      # Payment details
│   └── reports/
│       ├── revenue/page.tsx       # Revenue reports
│       └── outstanding/page.tsx   # Outstanding payments
│
├── (hr)/                       # 👥 HR MODULE (moduleHR)
│   ├── staff/
│   │   ├── page.tsx           # Staff list
│   │   ├── new/page.tsx       # Add staff
│   │   └── [id]/
│   │       ├── page.tsx       # Staff profile
│   │       └── edit/page.tsx  # Edit staff
│   ├── attendance/
│   │   └── page.tsx           # Attendance tracking
│   ├── leave/
│   │   ├── page.tsx           # Leave management
│   │   └── requests/page.tsx  # Leave requests
│   └── performance/
│       └── page.tsx           # Performance reviews
│
├── (co-tat)/                   # ⏱️ CO TAT MODULE (moduleCOTAT)
│   ├── tat-monitoring/
│   │   └── page.tsx           # TAT compliance dashboard
│   ├── stage-timeline/
│   │   └── page.tsx           # Stage timeline view
│   ├── overdue-stages/
│   │   └── page.tsx           # Overdue alerts
│   └── bottleneck-analysis/
│       └── page.tsx           # Process analysis
│
└── (shared)/                   # 📁 SHARED (All Departments)
    ├── files/                  # ✅ BUILT
    │   ├── page.tsx
    │   ├── new/page.tsx
    │   └── [id]/
    ├── clients/                # ⏳ TO BUILD
    │   ├── page.tsx
    │   ├── new/page.tsx
    │   └── [id]/
    ├── properties/             # ⏳ TO BUILD
    │   ├── page.tsx
    │   └── [id]/page.tsx
    └── stages/                 # ⏳ TO BUILD
        ├── page.tsx
        └── [id]/page.tsx
```

---

## How to Use RBAC Helper Functions

### 1. Check Module Access in Page

```tsx
// src/app/dashboard/(marketing)/leads/page.tsx
"use client"

import { useSession } from "next-auth/react"
import { canAccessModule } from "@/lib/rbac"
import { redirect } from "next/navigation"

export default function LeadsPage() {
  const { data: session } = useSession()

  // Check if user can access Marketing module
  if (!canAccessModule(session, "marketing")) {
    redirect("/dashboard/unauthorized")
  }

  return <div>Leads Page</div>
}
```

### 2. Filter Data by Department

```tsx
// API Route: src/app/api/files/route.ts
import { getAllowedFileTypes, canViewAllFiles } from "@/lib/rbac"

export async function GET(req: NextRequest) {
  const session = await requireAuth()

  // Get allowed file types for user's department
  const allowedTypes = getAllowedFileTypes(session)

  // Build query filter
  const where = {
    companyId: session.user.companyId,
    // Only show files user's department can see
    fileType: { in: allowedTypes }
  }

  // If user can't view all files, filter by department
  if (!canViewAllFiles(session)) {
    where.department = session.user.department
  }

  const files = await prisma.file.findMany({ where })
  return successResponse(files)
}
```

### 3. Conditional UI Elements

```tsx
// Navigation Component
import { getNavigationItems, canEditFinancial } from "@/lib/rbac"

export function Sidebar() {
  const { data: session } = useSession()
  const navItems = getNavigationItems(session)

  return (
    <nav>
      {navItems.map(item => (
        <NavLink key={item.href} href={item.href}>
          {item.label}
        </NavLink>
      ))}
    </nav>
  )
}

// File Details Page
export function FileDetails({ file }) {
  const { data: session } = useSession()
  const canEdit = canEditFinancial(session)

  return (
    <div>
      <h1>{file.refNumber}</h1>

      {/* Only Accounts can edit financial */}
      {canEdit && (
        <Button onClick={handleEditFinancial}>
          Edit Financial Details
        </Button>
      )}
    </div>
  )
}
```

### 4. Role-Based Dashboard Widgets

```tsx
// Dashboard Page
import { getDashboardWidgets } from "@/lib/rbac"

export default function DashboardPage() {
  const { data: session } = useSession()
  const widgets = getDashboardWidgets(session)

  return (
    <div className="grid grid-cols-3 gap-4">
      {widgets.includes("total-files") && <TotalFilesWidget />}
      {widgets.includes("lead-conversion") && <LeadConversionWidget />}
      {widgets.includes("total-revenue") && <RevenueWidget />}
      {widgets.includes("tat-compliance") && <TATWidget />}
    </div>
  )
}
```

---

## Subscription Flags (Database)

### Enable Module for Company

```sql
-- Enable Marketing Module for Company ID 1
UPDATE Subscription
SET moduleMarketing = true
WHERE id = (SELECT subscriptionId FROM Company WHERE id = 1);

-- Enable Multiple Modules
UPDATE Subscription
SET moduleMarketing = true,
    modulePOT = true,
    moduleAccounts = true
WHERE id = 1;
```

### Check Active Modules

```sql
-- See which modules are active for a company
SELECT
  c.name AS company_name,
  s.moduleMarketing,
  s.modulePOT,
  s.moduleLitigation,
  s.moduleAccounts,
  s.moduleHR,
  s.moduleCOTAT
FROM Company c
JOIN Subscription s ON c.subscriptionId = s.id
WHERE c.id = 1;
```

---

## RBAC Permission Matrix

| Feature | Admin | Marketing | POT/POC | Litigation | Accounts | HR | CO TAT |
|---------|-------|-----------|---------|------------|----------|----|----|
| View All Files | ✅ | ✅ | 🔸 POT/POC only | 🔸 Litigation only | ✅ | ✅ | ✅ |
| Create Files | ✅ | ✅ | ✅ | ✅ | ❌ | ❌ | ❌ |
| Delete Files | ✅ | ✅ (Manager) | ❌ | ❌ | ❌ | ❌ | ❌ |
| Edit Financial | ✅ | ❌ | ❌ | ❌ | ✅ | ❌ | ❌ |
| Update Stages | ✅ | 🔸 SE only | 🔸 POT stages | 🔸 Litigation stages | ❌ | ❌ | ✅ |
| Assign Files | ✅ | ✅ | ❌ | ❌ | ❌ | ✅ | ❌ |
| View Reports | ✅ | 🔸 Marketing | 🔸 POT/POC | 🔸 Litigation | 🔸 Financial | 🔸 HR | 🔸 TAT |
| Manage Users | ✅ | ❌ | ❌ | ❌ | ❌ | ✅ (Manager) | ❌ |
| Manage Subscriptions | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |

Legend:
- ✅ = Full access
- ❌ = No access
- 🔸 = Limited/filtered access

---

## Quick Commands

### Create New Module Feature

```bash
# Example: Create Marketing Leads feature
mkdir -p "src/app/dashboard/(marketing)/leads"
touch "src/app/dashboard/(marketing)/leads/page.tsx"
```

### Template for New Module Page

```tsx
"use client"

import { useSession } from "next-auth/react"
import { canAccessModule } from "@/lib/rbac"
import { redirect } from "next/navigation"

export default function NewFeaturePage() {
  const { data: session } = useSession()

  // Check module access
  if (!canAccessModule(session, "marketing")) {
    redirect("/dashboard/unauthorized")
  }

  return (
    <div className="container mx-auto py-6">
      <h1 className="text-3xl font-bold">Feature Name</h1>
      {/* Your content here */}
    </div>
  )
}
```

---

## Summary

✅ **What We Have:**
- RBAC helper functions in `src/lib/rbac.ts`
- Folder structure documentation in `docs/14-Folder-Structure-By-Role.md`
- File management module fully built
- Subscription-based feature flags in database

⏳ **Next Steps:**
1. Build remaining shared modules (Clients, Properties, Stages)
2. Create department-specific modules using route groups
3. Build Navigation component with dynamic menu
4. Implement middleware for route protection
5. Create department-specific dashboards

🎯 **Benefits:**
- Easy to enable/disable features per customer
- Clear separation of concerns
- Self-documenting code structure
- Scalable to unlimited modules
- Team can work on different modules simultaneously
