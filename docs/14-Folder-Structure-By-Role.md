# Folder Structure by Role (RBAC)

## Overview
The dashboard is organized by **department/role** to make it easy to:
- Enable/disable features per subscription module
- Apply role-based access control (RBAC)
- Understand which features belong to which department
- Maintain clean separation of concerns

---

## Dashboard Folder Structure

```
src/app/dashboard/
├── page.tsx                          # Main dashboard (all roles)
├── layout.tsx                        # Dashboard layout with navigation
│
├── (admin)/                          # 🔴 ADMIN ONLY
│   ├── users/                        # User management
│   ├── companies/                    # Company management
│   ├── subscriptions/                # Subscription management
│   └── settings/                     # System settings
│
├── (marketing)/                      # 🟢 Marketing Module
│   ├── leads/                        # Lead tracking
│   ├── introducers/                  # Introducer management
│   └── reports/                      # Marketing reports
│
├── (pot-poc)/                        # 🟣 POT/POC Module
│   ├── pot-files/                    # POT files
│   ├── poc-files/                    # POC files
│   └── property-perfection/          # Title perfection tracking
│
├── (litigation)/                     # 🔴 Litigation Module
│   ├── court-cases/                  # Court case management
│   ├── court-dates/                  # Court calendar
│   └── case-documents/               # Case document tracking
│
├── (accounts)/                       # 💰 Accounts Module
│   ├── quotations/                   # Quotation management
│   ├── invoices/                     # Invoice generation
│   ├── payments/                     # Payment tracking
│   └── financial-reports/            # Financial reporting
│
├── (hr)/                             # 👥 HR Module
│   ├── staff/                        # Staff management
│   ├── attendance/                   # Attendance tracking
│   ├── leave/                        # Leave management
│   └── performance/                  # Performance reviews
│
├── (co-tat)/                         # ⏱️ CO TAT Module
│   ├── tat-monitoring/               # TAT compliance tracking
│   ├── stage-timeline/               # Stage timeline view
│   └── bottleneck-analysis/          # Process bottleneck analysis
│
└── (shared)/                         # 📁 Shared across departments
    ├── files/                        # All file types (current)
    ├── clients/                      # Client management
    ├── properties/                   # Property management
    └── stages/                       # Stage management
```

---

## Route Groups (Folders with parentheses)

Next.js route groups `(folder)` allow us to:
- Organize routes without affecting URL structure
- Apply layouts and middleware per group
- Make it clear which features belong to which module

**Example:**
- `src/app/dashboard/(marketing)/leads/page.tsx`
- URL: `/dashboard/leads` (parentheses removed from URL)
- Easy to identify: This is a Marketing module feature

---

## Feature Flag Implementation

### 1. Database (Subscription Table)
```prisma
model Subscription {
  moduleMarketing    Boolean  @default(false)  // 🟢 Marketing features
  modulePOT          Boolean  @default(false)  // 🟣 POT/POC features
  moduleLitigation   Boolean  @default(false)  // 🔴 Litigation features
  moduleAccounts     Boolean  @default(false)  // 💰 Accounts features
  moduleHR           Boolean  @default(false)  // 👥 HR features
  moduleCOTAT        Boolean  @default(false)  // ⏱️ CO TAT features
}
```

### 2. Navigation (Show/Hide Menu Items)
```tsx
// src/components/dashboard/Navigation.tsx
import { useSession } from "next-auth/react"

export function Navigation() {
  const { data: session } = useSession()
  const subscription = session.user.company.subscription

  return (
    <nav>
      {/* Always visible */}
      <NavItem href="/dashboard" icon={Home}>Dashboard</NavItem>
      <NavItem href="/dashboard/files" icon={FileText}>Files</NavItem>
      <NavItem href="/dashboard/clients" icon={Users}>Clients</NavItem>

      {/* Marketing Module */}
      {subscription.moduleMarketing && (
        <>
          <NavItem href="/dashboard/leads" icon={UserPlus}>Leads</NavItem>
          <NavItem href="/dashboard/introducers" icon={Users}>Introducers</NavItem>
        </>
      )}

      {/* POT/POC Module */}
      {subscription.modulePOT && (
        <>
          <NavItem href="/dashboard/pot-files" icon={Home}>POT Files</NavItem>
          <NavItem href="/dashboard/poc-files" icon={Home}>POC Files</NavItem>
        </>
      )}

      {/* Litigation Module */}
      {subscription.moduleLitigation && (
        <>
          <NavItem href="/dashboard/court-cases" icon={Scale}>Court Cases</NavItem>
          <NavItem href="/dashboard/court-dates" icon={Calendar}>Court Calendar</NavItem>
        </>
      )}

      {/* Accounts Module */}
      {subscription.moduleAccounts && (
        <>
          <NavItem href="/dashboard/quotations" icon={DollarSign}>Quotations</NavItem>
          <NavItem href="/dashboard/invoices" icon={Receipt}>Invoices</NavItem>
          <NavItem href="/dashboard/payments" icon={CreditCard}>Payments</NavItem>
        </>
      )}

      {/* HR Module */}
      {subscription.moduleHR && (
        <>
          <NavItem href="/dashboard/staff" icon={Users}>Staff</NavItem>
          <NavItem href="/dashboard/attendance" icon={Clock}>Attendance</NavItem>
        </>
      )}

      {/* CO TAT Module */}
      {subscription.moduleCOTAT && (
        <>
          <NavItem href="/dashboard/tat-monitoring" icon={TrendingUp}>TAT Monitoring</NavItem>
          <NavItem href="/dashboard/stage-timeline" icon={GitBranch}>Stage Timeline</NavItem>
        </>
      )}

      {/* Admin Only */}
      {session.user.role === "Admin" && (
        <>
          <NavItem href="/dashboard/users" icon={Shield}>Users</NavItem>
          <NavItem href="/dashboard/companies" icon={Building}>Companies</NavItem>
          <NavItem href="/dashboard/subscriptions" icon={CreditCard}>Subscriptions</NavItem>
        </>
      )}
    </nav>
  )
}
```

### 3. Middleware (Route Protection)
```tsx
// src/middleware.ts
import { NextResponse } from "next/server"
import { auth } from "@/lib/auth"

export async function middleware(request) {
  const session = await auth()

  if (!session) {
    return NextResponse.redirect(new URL("/login", request.url))
  }

  const path = request.nextUrl.pathname
  const subscription = session.user.company.subscription

  // Check module access
  if (path.startsWith("/dashboard/leads") && !subscription.moduleMarketing) {
    return NextResponse.redirect(new URL("/dashboard/unauthorized", request.url))
  }

  if (path.startsWith("/dashboard/pot-files") && !subscription.modulePOT) {
    return NextResponse.redirect(new URL("/dashboard/unauthorized", request.url))
  }

  if (path.startsWith("/dashboard/court-cases") && !subscription.moduleLitigation) {
    return NextResponse.redirect(new URL("/dashboard/unauthorized", request.url))
  }

  // ... more checks

  return NextResponse.next()
}

export const config = {
  matcher: ["/dashboard/:path*"],
}
```

### 4. Helper Function (Check Access)
```tsx
// src/lib/rbac.ts
import { Session } from "next-auth"

export function canAccessModule(session: Session, module: string): boolean {
  const subscription = session.user.company.subscription

  const moduleMap = {
    marketing: subscription.moduleMarketing,
    pot: subscription.modulePOT,
    litigation: subscription.moduleLitigation,
    accounts: subscription.moduleAccounts,
    hr: subscription.moduleHR,
    cotat: subscription.moduleCOTAT,
  }

  return moduleMap[module] ?? false
}

export function isAdmin(session: Session): boolean {
  return session.user.role === "Admin"
}

export function canAccessDepartment(session: Session, department: string): boolean {
  // Admin can access all
  if (isAdmin(session)) return true

  // Users can only access their own department
  return session.user.department === department
}
```

---

## Current Implementation Status

### ✅ Completed
- Files management (shared across all departments)
- Basic authentication and session management
- API routes with company isolation

### 🚧 To Be Built (by Module)

**Shared (All Users):**
- [ ] Main Dashboard with department-specific widgets
- [ ] Client management (CRUD)
- [ ] Property management (CRUD)
- [ ] Stage management

**Admin Module:**
- [ ] User management
- [ ] Company management
- [ ] Subscription management
- [ ] System settings

**Marketing Module:**
- [ ] Lead tracking
- [ ] Introducer management
- [ ] Lead conversion reports
- [ ] File source analytics

**POT/POC Module:**
- [ ] POT file specialized view
- [ ] POC file specialized view
- [ ] Property title perfection tracking
- [ ] POT/POC stage workflow

**Litigation Module:**
- [ ] Court case management
- [ ] Court date calendar
- [ ] Case document tracking
- [ ] Litigation stage workflow

**Accounts Module:**
- [ ] Quotation generation
- [ ] Invoice management
- [ ] Payment tracking
- [ ] Outstanding balance reports
- [ ] Revenue reports

**HR Module:**
- [ ] Staff management
- [ ] Attendance tracking
- [ ] Leave management
- [ ] Performance reviews
- [ ] Workload analysis (files per PIC)

**CO TAT Module:**
- [ ] TAT compliance dashboard
- [ ] Stage timeline visualization
- [ ] Overdue stage alerts
- [ ] Bottleneck analysis
- [ ] Process efficiency reports

---

## Benefits of This Structure

### 1. **Easy Feature Flagging**
```bash
# To enable Marketing module for a company:
UPDATE Subscription SET moduleMarketing = true WHERE id = 1;

# Navigation and routes automatically appear!
```

### 2. **Clear Code Organization**
- Developers instantly know which module a feature belongs to
- Easy to find and maintain department-specific code
- Reduces merge conflicts (teams work on separate folders)

### 3. **Scalable**
- Add new modules by creating new route groups
- No impact on existing modules
- Each module can have its own layout and middleware

### 4. **SaaS-Ready**
- Turn modules on/off per customer
- Different pricing tiers = different module combinations
- Easy to demo specific modules to prospects

### 5. **Team Workflow**
```
Marketing Team → Works in (marketing) folder
Accounts Team  → Works in (accounts) folder
POT Team       → Works in (pot-poc) folder
```

---

## Migration Guide

### Moving Existing Features

**Current:**
```
src/app/dashboard/files/
```

**Future (Department-Specific):**
```
src/app/dashboard/(shared)/files/          # General files (all departments)
src/app/dashboard/(pot-poc)/pot-files/     # POT-specific view
src/app/dashboard/(litigation)/court-cases/ # Litigation-specific view
```

**Benefit:**
- Shared files page shows ALL files (with department filtering)
- POT-specific page only shows POT/POC files with specialized fields
- Litigation page only shows court cases with litigation-specific data

---

## Next Steps

1. **Create route group folders** for each module
2. **Build shared components** (Navigation with feature flags)
3. **Implement middleware** for route protection
4. **Build department dashboards** showing relevant metrics
5. **Create module-specific pages** following this structure

This structure makes the codebase **self-documenting** and **easy to maintain** as the system grows!
