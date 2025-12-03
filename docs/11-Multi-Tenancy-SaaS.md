# Multi-Tenancy SaaS Architecture - Super Lawyer System

Complete guide to building a modular, multi-tenant SaaS product with feature flags and license management.

---

## 🎯 Overview

This guide transforms the Super Lawyer System from a single-company application into a **scalable SaaS product** that can serve multiple law firms, each with their own:
- ✅ Isolated data (multi-tenancy)
- ✅ Custom module licenses (feature flags)
- ✅ Flexible pricing tiers
- ✅ Instant upgrades/downgrades
- ✅ Usage analytics

---

## 🏗️ Architecture Changes

### From Single-Tenant to Multi-Tenant

**Before (Single Company):**
```
Database:
├── clients
├── files
├── properties
└── users

All data belongs to one company
```

**After (Multi-Tenant SaaS):**
```
Database:
├── companies (NEW)
├── subscriptions (NEW)
├── clients (+ companyId)
├── files (+ companyId via client)
├── properties (+ companyId via client)
└── users (+ companyId)

Each company's data is completely isolated
```

---

## 📊 Updated Database Schema

### New Tables

**File**: `prisma/schema.prisma` (additions)

```prisma
// =====================================================
// COMPANY / ORGANIZATION
// =====================================================
model Company {
  id              Int           @id @default(autoincrement())
  name            String        @db.VarChar(255)
  slug            String        @unique @db.VarChar(100) // URL-friendly name
  email           String        @db.VarChar(255)
  phone           String?       @db.VarChar(50)
  address         String?       @db.Text
  logo            String?       @db.VarChar(500) // URL to logo

  // License
  subscriptionId  Int           @unique
  subscription    Subscription  @relation(fields: [subscriptionId], references: [id])

  // Relations
  users           User[]
  clients         Client[]

  // Settings (JSON for flexibility)
  settings        Json?         // Custom settings per company

  // Timestamps
  createdAt       DateTime      @default(now())
  updatedAt       DateTime      @updatedAt

  @@index([slug])
  @@map("companies")
}

// =====================================================
// SUBSCRIPTION / LICENSE
// =====================================================
model Subscription {
  id              Int       @id @default(autoincrement())

  // Company relation
  company         Company?

  // Module Licenses (Feature Flags)
  moduleMarketing    Boolean @default(false)
  modulePOT          Boolean @default(false)
  modulePOC          Boolean @default(false)
  moduleLitigation   Boolean @default(false)
  moduleAccounts     Boolean @default(false)
  moduleHR           Boolean @default(false)
  moduleCOTAT        Boolean @default(false)

  // Plan Details
  planName        String    @db.VarChar(50)  // starter, professional, enterprise
  billingCycle    String    @db.VarChar(20)  // monthly, yearly, lifetime

  // Limits
  maxUsers        Int       @default(5)
  maxFiles        Int       @default(1000)
  maxStorage      Int       @default(5000)   // MB

  // Dates
  startDate       DateTime
  expiryDate      DateTime?
  trialEndsAt     DateTime?

  // Status
  isActive        Boolean   @default(true)
  isTrial         Boolean   @default(false)

  // Billing
  pricePerMonth   Decimal?  @db.Decimal(10, 2)
  currency        String    @default("MYR") @db.VarChar(3)

  // Payment
  paymentStatus   String?   @db.VarChar(50)  // paid, pending, failed, cancelled
  lastPaymentDate DateTime?
  nextPaymentDate DateTime?

  // Timestamps
  createdAt       DateTime  @default(now())
  updatedAt       DateTime  @updatedAt

  @@map("subscriptions")
}

// =====================================================
// USAGE TRACKING (Optional - for analytics)
// =====================================================
model UsageLog {
  id          Int      @id @default(autoincrement())
  companyId   Int
  company     Company  @relation(fields: [companyId], references: [id])

  // What was accessed
  module      String   @db.VarChar(50)  // Marketing, POT, etc
  action      String   @db.VarChar(100) // file_created, client_added

  // Who did it
  userId      Int
  user        User     @relation(fields: [userId], references: [id])

  // Details
  metadata    Json?    // Additional data

  createdAt   DateTime @default(now())

  @@index([companyId])
  @@index([module])
  @@index([createdAt])
  @@map("usage_logs")
}
```

---

### Updated Existing Tables

```prisma
// Update User model
model User {
  id         Int      @id @default(autoincrement())
  email      String   @unique @db.VarChar(255)
  password   String   @db.VarChar(255)
  name       String   @db.VarChar(255)
  department String   @db.VarChar(100)
  role       String   @db.VarChar(50)
  isActive   Boolean  @default(true)

  // ADD THIS:
  companyId  Int
  company    Company  @relation(fields: [companyId], references: [id])

  createdAt  DateTime @default(now())
  updatedAt  DateTime @updatedAt

  @@index([email])
  @@index([companyId])
  @@map("users")
}

// Update Client model
model Client {
  id        Int      @id @default(autoincrement())
  name      String   @db.VarChar(255)
  nric      String?  @db.VarChar(50)
  phone     String?  @db.VarChar(50)
  address   String?  @db.Text

  // ADD THIS:
  companyId Int
  company   Company  @relation(fields: [companyId], references: [id])

  files     File[]

  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  @@index([name])
  @@index([companyId])
  @@map("clients")
}

// Property and Financial stay the same
// They're linked to Company via File → Client → Company
```

---

## 🔧 Feature Flag System

### Feature Check Library

**File**: `src/lib/features.ts`

```typescript
import { prisma } from '@/lib/prisma'

export type Module =
  | 'Marketing'
  | 'POT/POC'
  | 'Litigation'
  | 'Accounts'
  | 'HR'
  | 'CO TAT'

export type ModuleFlag =
  | 'moduleMarketing'
  | 'modulePOT'
  | 'modulePOC'
  | 'moduleLitigation'
  | 'moduleAccounts'
  | 'moduleHR'
  | 'moduleCOTAT'

// Map departments to subscription flags
const MODULE_MAP: Record<Module, ModuleFlag> = {
  'Marketing': 'moduleMarketing',
  'POT/POC': 'modulePOT', // Could check both POT and POC
  'Litigation': 'moduleLitigation',
  'Accounts': 'moduleAccounts',
  'HR': 'moduleHR',
  'CO TAT': 'moduleCOTAT',
}

/**
 * Check if a company has access to a specific module
 */
export async function hasModuleAccess(
  companyId: number,
  module: Module
): Promise<boolean> {
  const company = await prisma.company.findUnique({
    where: { id: companyId },
    include: { subscription: true }
  })

  if (!company?.subscription) {
    return false
  }

  const subscription = company.subscription

  // Check if subscription is active
  if (!subscription.isActive) {
    return false
  }

  // Check if expired
  if (subscription.expiryDate && subscription.expiryDate < new Date()) {
    return false
  }

  // Check if trial expired
  if (subscription.isTrial && subscription.trialEndsAt) {
    if (subscription.trialEndsAt < new Date()) {
      return false
    }
  }

  // Check module flag
  const flagName = MODULE_MAP[module]
  return subscription[flagName] as boolean
}

/**
 * Get all enabled modules for a company
 */
export async function getEnabledModules(companyId: number): Promise<Module[]> {
  const company = await prisma.company.findUnique({
    where: { id: companyId },
    include: { subscription: true }
  })

  if (!company?.subscription || !company.subscription.isActive) {
    return []
  }

  const sub = company.subscription
  const modules: Module[] = []

  if (sub.moduleMarketing) modules.push('Marketing')
  if (sub.modulePOT || sub.modulePOC) modules.push('POT/POC')
  if (sub.moduleLitigation) modules.push('Litigation')
  if (sub.moduleAccounts) modules.push('Accounts')
  if (sub.moduleHR) modules.push('HR')
  if (sub.moduleCOTAT) modules.push('CO TAT')

  return modules
}

/**
 * Check usage limits (files, users, storage)
 */
export async function checkUsageLimits(companyId: number) {
  const company = await prisma.company.findUnique({
    where: { id: companyId },
    include: {
      subscription: true,
      users: true,
      clients: {
        include: {
          files: true
        }
      }
    }
  })

  if (!company?.subscription) {
    return {
      canAddUser: false,
      canAddFile: false,
      userCount: 0,
      userLimit: 0,
      fileCount: 0,
      fileLimit: 0,
    }
  }

  const userCount = company.users.length
  const userLimit = company.subscription.maxUsers
  const fileCount = company.clients.reduce((sum, client) => sum + client.files.length, 0)
  const fileLimit = company.subscription.maxFiles

  return {
    canAddUser: userCount < userLimit,
    canAddFile: fileCount < fileLimit,
    userCount,
    userLimit,
    fileCount,
    fileLimit,
    usersRemaining: userLimit - userCount,
    filesRemaining: fileLimit - fileCount,
  }
}

/**
 * Log usage for analytics
 */
export async function logUsage(
  companyId: number,
  userId: number,
  module: string,
  action: string,
  metadata?: any
) {
  await prisma.usageLog.create({
    data: {
      companyId,
      userId,
      module,
      action,
      metadata: metadata || {}
    }
  })
}
```

---

## 🛡️ Middleware Protection

**File**: `src/lib/middleware/moduleAccess.ts`

```typescript
import { NextResponse } from "next/server"
import { hasModuleAccess, Module } from "@/lib/features"

export async function requireModule(
  companyId: number,
  module: Module
): Promise<NextResponse | null> {
  const hasAccess = await hasModuleAccess(companyId, module)

  if (!hasAccess) {
    return NextResponse.json(
      {
        error: "Module not licensed",
        message: `Your subscription doesn't include the ${module} module. Please upgrade your plan.`,
        upgradeUrl: "/settings/billing"
      },
      { status: 403 }
    )
  }

  return null // Access granted
}
```

---

## 🔌 API Implementation

### Example: Protected Financial API

**File**: `src/app/api/financial/route.ts`

```typescript
import { NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { requireModule } from "@/lib/middleware/moduleAccess"
import { logUsage } from "@/lib/features"

export async function GET(request: Request) {
  const session = await auth()
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const companyId = session.user.companyId

  // Check if company has Accounts module
  const accessDenied = await requireModule(companyId, 'Accounts')
  if (accessDenied) return accessDenied

  // Fetch financial data scoped to company
  const financialRecords = await prisma.financial.findMany({
    where: {
      file: {
        client: {
          companyId: companyId
        }
      }
    },
    include: {
      file: {
        include: {
          client: true,
          property: true
        }
      }
    }
  })

  // Log usage
  await logUsage(companyId, parseInt(session.user.id), 'Accounts', 'financial_list_viewed')

  return NextResponse.json(financialRecords)
}
```

---

## 🎨 Frontend: Dynamic Navigation

**File**: `src/components/layout/Sidebar.tsx`

```typescript
"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Module } from "@/lib/features"
import {
  LayoutDashboard, FileText, Users, Building,
  DollarSign, ListChecks, Upload, Settings
} from "lucide-react"

interface NavItem {
  name: string
  href: string
  icon: any
  module: Module | null // null = always visible
}

export default function Sidebar({ user }: any) {
  const pathname = usePathname()
  const [enabledModules, setEnabledModules] = useState<Module[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/company/modules')
      .then(res => res.json())
      .then(data => {
        setEnabledModules(data.modules || [])
        setLoading(false)
      })
  }, [])

  // All possible navigation items
  const allNavigation: NavItem[] = [
    { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard, module: null },
    { name: 'Files', href: '/files', icon: FileText, module: null },
    { name: 'Clients', href: '/clients', icon: Users, module: null },
    { name: 'Properties', href: '/properties', icon: Building, module: null },

    // Module-gated items
    { name: 'Financial', href: '/financial', icon: DollarSign, module: 'Accounts' },
    { name: 'Stages', href: '/stages', icon: ListChecks, module: 'CO TAT' },
    { name: 'Import', href: '/import', icon: Upload, module: 'Marketing' },
    { name: 'HR', href: '/hr', icon: Users, module: 'HR' },

    { name: 'Settings', href: '/settings', icon: Settings, module: null },
  ]

  // Filter based on enabled modules
  const navigation = allNavigation.filter(item => {
    if (!item.module) return true // Core features always visible
    return enabledModules.includes(item.module)
  })

  if (loading) {
    return <aside className="...">Loading...</aside>
  }

  return (
    <aside className="hidden md:flex md:flex-col w-64 bg-white border-r">
      {/* ... header ... */}

      <nav className="flex-1 px-4 py-4 space-y-1">
        {navigation.map(item => (
          <Link
            key={item.name}
            href={item.href}
            className={pathname === item.href ? "active" : ""}
          >
            <item.icon className="h-5 w-5" />
            {item.name}
          </Link>
        ))}
      </nav>

      {/* Upgrade prompt if missing modules */}
      {enabledModules.length < 6 && (
        <div className="p-4 border-t">
          <Link href="/settings/billing" className="btn-upgrade">
            Unlock More Features
          </Link>
        </div>
      )}
    </aside>
  )
}
```

---

## 🎯 Module Access API

**File**: `src/app/api/company/modules/route.ts`

```typescript
import { NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { getEnabledModules } from "@/lib/features"

export async function GET() {
  const session = await auth()

  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const companyId = session.user.companyId
  const modules = await getEnabledModules(companyId)

  return NextResponse.json({ modules })
}
```

---

## 👑 Admin Panel: License Management

**File**: `src/app/(admin)/companies/page.tsx`

```typescript
import { prisma } from "@/lib/prisma"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import Link from "next/link"

export default async function CompaniesPage() {
  const companies = await prisma.company.findMany({
    include: {
      subscription: true,
      users: true,
      clients: {
        include: {
          files: true
        }
      }
    },
    orderBy: { createdAt: 'desc' }
  })

  return (
    <div className="p-8 space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Company Management</h1>
        <Button asChild>
          <Link href="/admin/companies/new">Add Company</Link>
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-6">
        {companies.map(company => {
          const fileCount = company.clients.reduce((sum, c) => sum + c.files.length, 0)
          const subscription = company.subscription

          return (
            <Card key={company.id}>
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle>{company.name}</CardTitle>
                    <p className="text-sm text-gray-600">{company.email}</p>
                  </div>
                  <Badge variant={subscription.isActive ? "default" : "secondary"}>
                    {subscription.isActive ? "Active" : "Inactive"}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                  <div>
                    <p className="text-sm text-gray-600">Plan</p>
                    <p className="font-semibold">{subscription.planName}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Users</p>
                    <p className="font-semibold">
                      {company.users.length} / {subscription.maxUsers}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Files</p>
                    <p className="font-semibold">
                      {fileCount} / {subscription.maxFiles}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Expires</p>
                    <p className="font-semibold">
                      {subscription.expiryDate
                        ? new Date(subscription.expiryDate).toLocaleDateString()
                        : 'Never'
                      }
                    </p>
                  </div>
                </div>

                <div className="space-y-2">
                  <p className="text-sm font-semibold">Active Modules:</p>
                  <div className="flex flex-wrap gap-2">
                    {subscription.moduleMarketing && <Badge>Marketing</Badge>}
                    {subscription.modulePOT && <Badge>POT</Badge>}
                    {subscription.modulePOC && <Badge>POC</Badge>}
                    {subscription.moduleLitigation && <Badge>Litigation</Badge>}
                    {subscription.moduleAccounts && <Badge>Accounts</Badge>}
                    {subscription.moduleHR && <Badge>HR</Badge>}
                    {subscription.moduleCOTAT && <Badge>CO TAT</Badge>}
                  </div>
                </div>

                <div className="mt-4 flex gap-2">
                  <Button asChild size="sm">
                    <Link href={`/admin/companies/${company.id}/edit`}>
                      Edit License
                    </Link>
                  </Button>
                  <Button asChild variant="outline" size="sm">
                    <Link href={`/admin/companies/${company.id}/usage`}>
                      View Usage
                    </Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>
    </div>
  )
}
```

---

## 💰 Pricing Tiers

### Recommended Packages

```typescript
export const PRICING_TIERS = {
  starter: {
    name: 'Starter',
    price: 500,
    currency: 'MYR',
    billingCycle: 'monthly',
    modules: {
      moduleMarketing: true,
      modulePOT: false,
      modulePOC: false,
      moduleLitigation: false,
      moduleAccounts: true,
      moduleHR: false,
      moduleCOTAT: false,
    },
    limits: {
      maxUsers: 5,
      maxFiles: 500,
      maxStorage: 5000, // 5GB
    },
    features: [
      'Client Management',
      'Basic File Tracking',
      'Marketing Tools',
      'Financial Management',
      '5 User Accounts',
      '500 Files',
    ]
  },

  professional: {
    name: 'Professional',
    price: 1200,
    currency: 'MYR',
    billingCycle: 'monthly',
    modules: {
      moduleMarketing: true,
      modulePOT: true,
      modulePOC: true,
      moduleLitigation: true,
      moduleAccounts: true,
      moduleHR: false,
      moduleCOTAT: true,
    },
    limits: {
      maxUsers: 15,
      maxFiles: 2000,
      maxStorage: 20000, // 20GB
    },
    features: [
      'Everything in Starter',
      'POT & POC Management',
      'Litigation Tracking',
      'Stage Management',
      'Excel Import',
      '15 User Accounts',
      '2000 Files',
    ]
  },

  enterprise: {
    name: 'Enterprise',
    price: 2500,
    currency: 'MYR',
    billingCycle: 'monthly',
    modules: {
      moduleMarketing: true,
      modulePOT: true,
      modulePOC: true,
      moduleLitigation: true,
      moduleAccounts: true,
      moduleHR: true,
      moduleCOTAT: true,
    },
    limits: {
      maxUsers: -1, // unlimited
      maxFiles: -1, // unlimited
      maxStorage: -1, // unlimited
    },
    features: [
      'Everything in Professional',
      'HR Management',
      'Unlimited Users',
      'Unlimited Files',
      'Priority Support',
      'Custom Integrations',
    ]
  }
}
```

---

## 🔄 Migration Script

**File**: `prisma/migrations/add-multi-tenancy.ts`

```typescript
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function migrate() {
  console.log('🚀 Starting multi-tenancy migration...')

  // 1. Create default company for existing data
  const defaultCompany = await prisma.company.create({
    data: {
      name: 'Default Law Firm',
      slug: 'default-law-firm',
      email: 'admin@lawfirm.com',
      subscription: {
        create: {
          planName: 'enterprise',
          billingCycle: 'lifetime',
          moduleMarketing: true,
          modulePOT: true,
          modulePOC: true,
          moduleLitigation: true,
          moduleAccounts: true,
          moduleHR: true,
          moduleCOTAT: true,
          maxUsers: -1,
          maxFiles: -1,
          maxStorage: -1,
          startDate: new Date(),
          isActive: true,
        }
      }
    }
  })

  console.log(`✅ Created default company: ${defaultCompany.id}`)

  // 2. Update all existing users
  await prisma.user.updateMany({
    data: {
      companyId: defaultCompany.id
    }
  })

  console.log('✅ Updated all users')

  // 3. Update all existing clients
  await prisma.client.updateMany({
    data: {
      companyId: defaultCompany.id
    }
  })

  console.log('✅ Updated all clients')

  console.log('🎉 Migration complete!')
}

migrate()
  .catch(console.error)
  .finally(() => prisma.$disconnect())
```

---

## 📊 Usage Analytics

**File**: `src/app/api/admin/analytics/route.ts`

```typescript
import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const companyId = searchParams.get('companyId')

  if (!companyId) {
    return NextResponse.json({ error: "companyId required" }, { status: 400 })
  }

  // Usage by module
  const usageByModule = await prisma.usageLog.groupBy({
    by: ['module'],
    where: { companyId: parseInt(companyId) },
    _count: { id: true },
  })

  // Usage over time (last 30 days)
  const thirtyDaysAgo = new Date()
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)

  const usageOverTime = await prisma.usageLog.groupBy({
    by: ['createdAt'],
    where: {
      companyId: parseInt(companyId),
      createdAt: { gte: thirtyDaysAgo }
    },
    _count: { id: true },
  })

  // Most active users
  const activeUsers = await prisma.usageLog.groupBy({
    by: ['userId'],
    where: { companyId: parseInt(companyId) },
    _count: { id: true },
    orderBy: { _count: { id: 'desc' } },
    take: 10
  })

  return NextResponse.json({
    usageByModule,
    usageOverTime,
    activeUsers
  })
}
```

---

## 🎓 Implementation Checklist

### Phase 1: Database
- [ ] Add Company and Subscription models
- [ ] Add companyId to User and Client
- [ ] Run migration
- [ ] Create default company for existing data

### Phase 2: Feature Flags
- [ ] Implement `hasModuleAccess()` function
- [ ] Implement `getEnabledModules()` function
- [ ] Create middleware for module protection
- [ ] Update all API routes with module checks

### Phase 3: Frontend
- [ ] Update Sidebar with dynamic navigation
- [ ] Add upgrade prompts for locked features
- [ ] Show usage limits in settings
- [ ] Create billing/subscription page

### Phase 4: Admin Panel
- [ ] Company management page
- [ ] License editing interface
- [ ] Usage analytics dashboard
- [ ] Billing management

### Phase 5: Testing
- [ ] Test multi-tenant data isolation
- [ ] Test feature flag toggling
- [ ] Test usage limits
- [ ] Test upgrade/downgrade flows

---

## 🚀 Benefits Summary

| Benefit | Impact |
|---------|--------|
| **One Codebase** | Fix bugs once, deploy once |
| **Instant Activation** | Toggle modules in seconds |
| **Flexible Pricing** | Multiple tiers, easy upsell |
| **Data Isolation** | Complete security per company |
| **Easy Scaling** | Serve 1 or 1000 clients |
| **Usage Analytics** | Data-driven decisions |
| **Trial Support** | Easy onboarding |

---

**Next Steps:**
- Team collaboration: [12-GitHub-Workflow.md](12-GitHub-Workflow.md)
- Start implementation: [02-Build-Flow.md](02-Build-Flow.md)
