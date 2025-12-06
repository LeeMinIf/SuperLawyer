# SUPER LAWYER SYSTEM — CLAUDE MASTER SPECIFICATION
This file provides Claude with everything needed to assist in:
- Data transformation
- Automatic SQL generation
- Excel → database imports
- System architecture reasoning
- React web app development
- API generation
- Multi-department integration

Claude should use this file as its **primary knowledge base** when helping with coding, data migration, and design tasks.

---

# ===================================================================
# 0. IMPLEMENTATION PROGRESS TRACKER
# ===================================================================

**IMPORTANT**: Before starting any task, Claude should:
1. Check `IMPLEMENTATION-PROGRESS.md` to see what's already completed
2. Update the progress file after completing tasks
3. Reference completed features to avoid duplication

**Current Status**: See [IMPLEMENTATION-PROGRESS.md](IMPLEMENTATION-PROGRESS.md)
- Phase 1-3: ✅ Complete (Setup, Database, Authentication)
- Phase 4: 🔄 In Progress (API Routes - 30%)
- Phase 5: 🔄 In Progress (Frontend - 40%)
- Phase 6-8: ⏳ Pending (Excel Import, Testing, Deployment)

**Already Implemented**:
- ✅ Database schema with Prisma (9 tables)
- ✅ NextAuth.js authentication
- ✅ Basic UI components (shadcn/ui)
- ✅ Dashboard layout with Sidebar/Navbar
- ✅ Login page
- ✅ Prisma Client connected to database

**Next Priorities**:
1. Build core API routes (Files, Clients, Properties, Financials)
2. Implement RBAC middleware
3. Create file management UI
4. Build department-specific dashboards

---

# ===================================================================
# 1. PROJECT OVERVIEW (FOR CLAUDE)
# ===================================================================

## 📌 Project Name
**Super Lawyer System — Integrated Web Application**

## 📌 Purpose
To merge multiple existing systems:
- File Tracker
- Performance Agency
- Quotation System
- Data Entry
- Account Compliance
- HR

Into **one unified database + one web app** built using **Next.js 14+ with App Router** with full **mobile responsiveness**.

## 📌 System Type
**Multi-Tenant SaaS Application**
- One codebase serves multiple law firm clients
- Feature flags control module access (Marketing, POT/POC, Litigation, Accounts, HR, CO TAT)
- Subscription-based licensing per company
- Each company has isolated data with role-based access control (RBAC)

## 📌 Departments
The system covers 6 main teams:
- Marketing
- CO TAT (name to be updated later)
- POT/POC (name to be updated later)
- Civil / Syariah / Litigation
- Accounts
- HR

All departments share overlapping data such as:
- clients
- cases
- property details
- stages
- financials

Hence, a **unified database schema with 9 core tables** is used:
1. **Company** - Multi-tenant company data
2. **Subscription** - Feature flags and module licensing
3. **User** - Staff/users with RBAC
4. **Client** - Law firm clients
5. **Property** - Property details
6. **Financial** - Financial records (quotations, payments)
7. **File** - Central file/case tracking
8. **StageMaster** - Stage definitions
9. **FileStage** - File progress tracking

### 👥 Department Roles & Responsibilities

#### 1. Marketing Department
- **Role**: Client acquisition, lead generation
- **Handles**: Initial client contact, introducer tracking
- **Data access**: Client info, file source tracking (`file_from`, `internal_introducer`)

#### 2. CO TAT (name TBD)
- **Role**: Track case progress and deadlines
- **Handles**: Stage monitoring, TAT compliance
- **Data access**: File stages, dates, timeline tracking

#### 3. POT/POC (name TBD)
- **Role**: Handle property title transfers and legal documentation
- **Handles**: POT/POC file types, property perfection stages
- **Data access**: Property details, title-specific stages

#### 4. Civil / Syariah / Litigation
- **Role**: Handle court cases and legal disputes
- **Handles**: Litigation files, court proceedings
- **Data access**: Case types, court dates, litigation stages

#### 5. Accounts Department
- **Role**: Financial management, billing, payments
- **Handles**: Quotations, invoicing, payment tracking
- **Data access**: Financial table (fees, disbursements, payments)

#### 6. HR (Human Resources)
- **Role**: Staff management, personnel records
- **Handles**: Employee data, PIC assignments
- **Data access**: Staff records, user management

---

# ===================================================================
# 2. CLAUDE BEHAVIOR GUIDELINES
# ===================================================================

Claude should:

### ✅ 1. Act as a senior full-stack engineer (React + SQL + API)
- Provide precise and technical guidance  
- Avoid ambiguous or generic suggestions  

### ✅ 2. Act as a data migration expert
Claude must:
- Clean column names  
- Detect file types (Loan, SPA, Litigation, POT, POC, Developer, TAT)  
- Map fields to correct tables  
- Generate SQL INSERT statements  
- Create transformation rules  

### ✅ 3. Never overwrite the database structure
All imports MUST map into the **6 core tables only**.

### ✅ 4. Prioritize automation
Claude should:
- Propose reusable scripts  
- Avoid manual mapping per sheet  
- Recognize patterns between sheets  

### ✅ 5. Understand the ENTIRE SYSTEM from this file
Claude can use this file as persistent knowledge for:
- Architecture
- API design
- Frontend UI/UX
- Field mapping
- Import automation

---

# ===================================================================
# 3. DATABASE SCHEMA SUMMARY (PRISMA)
# ===================================================================

Below is the **official and final schema** using Prisma ORM.

## 3.1 Multi-Tenant Tables

### TABLE: Company
```prisma
id              Int       @id @default(autoincrement())
name            String
subscriptionId  Int       @unique
subscription    Subscription @relation
users           User[]
clients         Client[]
createdAt       DateTime  @default(now())
```

### TABLE: Subscription
```prisma
id                 Int      @id @default(autoincrement())
moduleMarketing    Boolean  @default(false)
modulePOT          Boolean  @default(false)
moduleLitigation   Boolean  @default(false)
moduleAccounts     Boolean  @default(false)
moduleHR           Boolean  @default(false)
moduleCOTAT        Boolean  @default(false)
maxUsers           Int      @default(5)
maxFiles           Int      @default(1000)
isActive           Boolean  @default(true)
```

### TABLE: User
```prisma
id          Int      @id @default(autoincrement())
email       String   @unique
password    String   // bcrypt hashed
name        String
role        String   // Admin, Manager, User
department  String   // Marketing, POT/POC, Litigation, etc
companyId   Int
company     Company  @relation
```

## 3.2 Core Business Tables

### TABLE: Client
```prisma
id              Int      @id @default(autoincrement())
name            String
nric            String?
phone           String?
address         String?
email           String?  // Client email address
businessLicense String?  // Business license for litigation business clients
companyId       Int
company         Company  @relation
files           File[]
```

### TABLE: Property
```prisma
id              Int      @id @default(autoincrement())
propertyAddress String?
propertyType    String?
developerName   String?
unitNo          String?
purchasePrice   Decimal?
loanAmount      Decimal?
projectName     String?
title           String?
markupPrice     Decimal? // Markup/selling price for SPA
consent         String?  // Consent status for POT/POC
titleType       String?  // Title type for TAT manager
files           File[]
```

### TABLE: Financial
```prisma
id               Int      @id @default(autoincrement())
totalQuotation   Decimal?
legalFees        Decimal?
subsidiaryFees   Decimal?
disbursement     Decimal?
sst              Decimal?
stampDuty        Decimal?
paidToDate       Decimal?
balanceUnpaid    Decimal?
statusPayment    String?
remarks          String?
file             File?
```

### TABLE: File (Hub Table)
```prisma
id                  Int       @id @default(autoincrement())
refNumber           String    @unique
pic                 String?   // Person in charge
fileType            String    // SPA, LOAN, POT, POC, Litigation, Developer
dof                 DateTime? // Date of file
handoverDate        DateTime?
fileStatus          String?
fileFrom            String?   // Lead source
internalIntroducer  String?
typeOfCase          String?
pairingFile         String?
year                Int?
sourceSheet         String?   // For import tracking
department          String?   // Marketing, POT, etc

// Additional fields from old database
actingFor           String?   // P/V/P&V (Purchaser/Vendor/Both) for SPA files
bank                String?   // Bank name for LOAN files
bankBranch          String?   // CAWANGAN BANK
agentBanker         String?   // Agent or banker name
agencyBank          String?   // Agency or bank name
loanSolicitor       String?   // Loan solicitor name
purchaserSolicitor  String?   // Purchaser solicitor name
vendorSolicitor     String?   // Vendor solicitor name

// Date tracking fields for TAT management
dateReceivedLI      DateTime? // Date received Letter of Instruction
dateClosedFile      DateTime? // Date file was closed
spaDate             DateTime? // Sale & Purchase Agreement date
completionDate      DateTime? // Actual completion date
estimatedCompDate   DateTime? // Estimated completion date

clientId            Int
client              Client    @relation
propertyId          Int?
property            Property? @relation
financialId         Int?      @unique
financial           Financial? @relation
fileStages          FileStage[]
```

### TABLE: StageMaster
```prisma
id               Int    @id @default(autoincrement())
stageCode        String @unique
stageName        String
stageDescription String?
category         String // SE, OFS, LOD, POT, TAT, Litigation
sequenceOrder    Int
fileStages       FileStage[]
```

### TABLE: FileStage
```prisma
id       Int       @id @default(autoincrement())
fileId   Int
file     File      @relation
stageId  Int
stage    StageMaster @relation
date     DateTime?
remarks  String?
status   String?   // Pending, Completed, Overdue
```

===================================================================
4. ERD MODEL (MULTI-TENANT)
===================================================================

## Multi-Tenant Relationships
```
Company (1) --- (1) Subscription
Company (1) --- (∞) User
Company (1) --- (∞) Client
```

## Core Business Relationships
```
Client (1) --- (∞) File

Property (1) --- (∞) File

Financial (1) --- (1) File

File (1) --- (∞) FileStage

StageMaster (1) --- (∞) FileStage

User (∞) --- (1) Company
```

## Data Isolation
- Each Company has isolated Clients, Files, and Users
- Subscription controls which modules/features Company can access
- Users can only see data from their own Company

===================================================================
5. FIELD MAPPING RULES (EXCEL → DATABASE)
===================================================================
Claude must determine mapping based on keyword detection.

5.1 Client-related fields
```
"CLIENT NAME", "PURCHASER NAME", "VENDOR NAME", "NAME", "BUSINESS NAME"
 → clients.name

"NRIC", "IC", "CLIENT IC", "NRIC CLIENT", "IC NUMBER"
 → clients.nric

"CONTACT", "PHONE", "NO PHONE"
 → clients.phone

"EMAIL"
 → clients.email

"BUSINESS LICENSES"
 → clients.businessLicense
```

5.2 File metadata
```
"REF NUMBER", "REF NUM", "AH REF NUMBER"
 → files.refNumber

"PIC"
 → files.pic

"D.O.F", "DATE OPEN FILE"
 → files.dof

"HANDOVER DATE"
 → files.handoverDate

"FILE STATUS", "STATUS FILE"
 → files.fileStatus

"PAIRING FILE"
 → files.pairingFile

"ACT FOR P/V/P&V"
 → files.actingFor

"BANK"
 → files.bank

"CAWANGAN BANK"
 → files.bankBranch

"AGENT/BANKER"
 → files.agentBanker

"AGENCY/BANK"
 → files.agencyBank

"LOAN SOLICITOR"
 → files.loanSolicitor

"PURCHASER SOLICITOR"
 → files.purchaserSolicitor

"VENDOR SOLICITOR"
 → files.vendorSolicitor

"DATE RECEIVED LI"
 → files.dateReceivedLI

"DATE CLOSED FILE"
 → files.dateClosedFile

"SPA DATE"
 → files.spaDate

"COMPLETION DATE"
 → files.completionDate

"EST. COMP. DATE"
 → files.estimatedCompDate
```

5.3 Property mapping
```
"PROPERTY ADDRESS", "ADDRESS CLIENT", "PROPERTY DETAIL"
 → property.propertyAddress

"PROPERTY TYPE"
 → property.propertyType

"UNIT NO", "NO UNIT"
 → property.unitNo

"DEVELOPER NAME"
 → property.developerName

"PURCHASE PRICE"
 → property.purchasePrice

"LOAN AMOUNT"
 → property.loanAmount

"MARK UP PRICE", "SELLING PRICE"
 → property.markupPrice

"CONSENT"
 → property.consent

"TITLE"
 → property.title

"TITLE TYPE"
 → property.titleType
```

5.4 Financial mapping
```
"TOTAL QUOTATION", "TOTAL QUO"
 → financial.totalQuotation

"LEGAL FEES"
 → financial.legalFees

"DISBURSEMENT", "DISB"
 → financial.disbursement

"SST"
 → financial.sst

"STAMP DUTY"
 → financial.stampDuty

"BALANCE UNPAID"
 → financial.balanceUnpaid

"PAID TO DATE", "TOTAL PAID TO DATE"
 → financial.paidToDate

"STATUS PAYMENT"
 → financial.statusPayment
```

5.5 Stages mapping
```
"STAGES", "CURRENT STAGE"
 → file_stages (create FileStage entry)

"STAGE REMARKS"
 → file_stages.remarks

"STATUS FILE"
 → file_stages.status (Pending, Completed, Overdue)
```
5.6 Auto-detect file type
Claude must infer:

If containing "PURCHASE PRICE" → SPA

If containing "LOAN AMOUNT" → LOAN

If containing "AH REF NUMBER" → Litigation

If sheet name contains "POT", "POC" → POT/POC

If sheet has "STAGES" & "TAT" → CO TAT

===================================================================
6. IMPORT INSTRUCTIONS FOR CLAUDE
===================================================================
Claude should follow this pipeline when assisting with imports:

Step 1 — Normalize Excel Headers
Trim spaces

Convert to lowercase

Replace spaces with underscores

Remove duplicates

Step 2 — Classify file type
Use the auto-detection rules.

Step 3 — Map fields to the 6 tables
Follow the field mapping section.

Step 4 — Generate SQL inserts
Claude should produce:

clients insert

properties insert

financial insert

files insert

file_stages insert (if stages exist)

Step 5 — Output as:
SQL file

JSON

Normalized CSV
(depending on user request)

===================================================================
7. APPLICATION ARCHITECTURE
===================================================================
The system will be:

**Next.js 14+ with App Router** (confirmed)

Fully mobile responsive

Uses Next.js API Routes (built-in backend)

**Infrastructure:**
- Hosting: AWS Amplify (Next.js app + API routes)
- Database: AWS RDS MySQL 8.0+
- File Storage: AWS S3 (optional)
- CDN: CloudFront (auto-configured)
- Monitoring: AWS CloudWatch

7.1 Folder structure (Next.js 14 App Router)
```
super-lawyer/
├── src/
│   ├── app/                    # Next.js 14 App Router
│   │   ├── api/               # API routes
│   │   ├── (auth)/            # Auth route group
│   │   ├── dashboard/         # Dashboard pages
│   │   ├── files/             # File management
│   │   ├── clients/           # Client management
│   │   └── layout.tsx         # Root layout
│   ├── components/            # Reusable components
│   │   ├── ui/               # shadcn/ui components
│   │   ├── forms/            # Form components
│   │   └── tables/           # Table components
│   ├── lib/                   # Utilities
│   │   ├── prisma.ts         # Prisma client
│   │   ├── auth.ts           # NextAuth config
│   │   └── utils.ts          # Helper functions
│   └── types/                 # TypeScript types
├── prisma/
│   ├── schema.prisma          # Database schema
│   └── seed.ts                # Seed data
├── public/                    # Static assets
└── docs/                      # Documentation (13 files)
```
7.2 Main modules (pages)
/dashboard

/files

/clients

/property

/financial

/stages

/departments

/hr

/accounts

/marketing

/settings

7.3 UI rules
Mobile-first

TailwindCSS recommended

Reusable UI components

===================================================================
8. CODING & NAMING CONVENTIONS
===================================================================

## 8.1 Naming Conventions
Variables
scss

camelCase (React)
snake_case (SQL fields)
Components
nginx

PascalCase
API routes
bash

/api/files
/api/clients
/api/stages

## 8.2 DRY Principle & Code Reusability (CRITICAL)

### ✅ **Golden Rule**: REUSE existing components, functions, and patterns
Claude MUST follow these principles to keep code clean and maintainable:

#### 1. Component Reusability
- **ALWAYS check** if a similar component already exists before creating new ones
- **REUSE** existing UI components from:
  - `src/components/ui/` (shadcn/ui components)
  - `src/components/common/` (shared components)
  - `src/components/forms/` (form components)
  - `src/components/tables/` (table components)

**Example - BAD** ❌:
```tsx
// Creating duplicate button components
<button className="px-4 py-2 bg-blue-500">Save</button>
<button className="px-4 py-2 bg-blue-500">Submit</button>
```

**Example - GOOD** ✅:
```tsx
// Reusing the Button component
import { Button } from "@/components/ui/button"
<Button>Save</Button>
<Button>Submit</Button>
```

#### 2. API Pattern Reusability
- **CREATE** reusable API utility functions in `src/lib/api-utils.ts`
- **STANDARDIZE** API response formats
- **REUSE** error handling patterns
- **SHARE** authentication middleware

**Pattern to follow**:
```typescript
// src/lib/api-utils.ts - Create once, use everywhere
export function successResponse(data: any, message?: string) {
  return NextResponse.json({ success: true, data, message })
}

export function errorResponse(error: string, status = 400) {
  return NextResponse.json({ success: false, error }, { status })
}

export async function requireAuth(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session) throw new Error("Unauthorized")
  return session
}
```

#### 3. Database Query Patterns
- **CREATE** reusable Prisma query helpers in `src/lib/db-helpers.ts`
- **SHARE** common filters (company isolation, department filtering)
- **REUSE** pagination logic

**Pattern to follow**:
```typescript
// src/lib/db-helpers.ts
export function withCompanyFilter(companyId: number) {
  return { where: { companyId } }
}

export function withPagination(page: number, limit: number) {
  return {
    skip: (page - 1) * limit,
    take: limit,
  }
}
```

#### 4. Form Pattern Reusability
- **REUSE** form validation schemas (Zod)
- **STANDARDIZE** form submission handlers
- **SHARE** form field components

**Pattern to follow**:
```typescript
// src/lib/validations.ts - Share validation schemas
export const clientSchema = z.object({
  name: z.string().min(1, "Name required"),
  nric: z.string().optional(),
  phone: z.string().optional(),
})

// Reuse in multiple places
import { clientSchema } from "@/lib/validations"
```

#### 5. Consistent File Structure
Every API route should follow this pattern:
```typescript
// Standard API route structure (REUSE THIS PATTERN)
import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { successResponse, errorResponse } from "@/lib/api-utils"

export async function GET(req: NextRequest) {
  try {
    const session = await requireAuth(req)
    const data = await prisma.model.findMany(
      withCompanyFilter(session.user.companyId)
    )
    return successResponse(data)
  } catch (error) {
    return errorResponse(error.message)
  }
}
```

#### 6. Component Organization Rules
```
src/components/
├── ui/              # Reusable shadcn/ui components (Button, Card, Input, etc.)
├── common/          # Shared layout components (Navbar, Sidebar, PageHeader)
├── forms/           # Reusable form components (FileForm, ClientForm, etc.)
├── tables/          # Reusable table components (FileTable, ClientTable, etc.)
└── dashboard/       # Dashboard-specific widgets (StatsCard, Chart, etc.)
```

**Rule**: Before creating a component, check if it exists in these folders!

#### 6.1 Folder Structure by Role/Department (CRITICAL FOR RBAC)
**See docs/14-Folder-Structure-By-Role.md for complete details**

The dashboard is organized using Next.js route groups `(folder)` to separate features by department:

```
src/app/dashboard/
├── (admin)/         # 🔴 Admin-only features
├── (marketing)/     # 🟢 Marketing module (moduleMarketing flag)
├── (pot-poc)/       # 🟣 POT/POC module (modulePOT flag)
├── (litigation)/    # 🔴 Litigation module (moduleLitigation flag)
├── (accounts)/      # 💰 Accounts module (moduleAccounts flag)
├── (hr)/            # 👥 HR module (moduleHR flag)
├── (co-tat)/        # ⏱️ CO TAT module (moduleCOTAT flag)
└── (shared)/        # 📁 Shared features (all departments)
```

**Benefits:**
- Easy to enable/disable features via subscription flags
- Clear separation of concerns by department
- Self-documenting code structure
- Easy to apply route-specific middleware

**RBAC Utilities:**
Use `src/lib/rbac.ts` helper functions:
```typescript
import { canAccessModule, isAdmin, getAllowedFileTypes } from "@/lib/rbac"

// Check module access
if (!canAccessModule(session, "marketing")) {
  return redirect("/dashboard/unauthorized")
}

// Check admin
if (!isAdmin(session)) {
  return <div>Admin only</div>
}

// Get allowed file types
const allowedTypes = getAllowedFileTypes(session)
```

#### 7. Utility Functions
- **CREATE ONCE** in `src/lib/utils.ts`
- **REUSE EVERYWHERE**

Common utilities to create:
```typescript
// src/lib/utils.ts
export function formatDate(date: Date) { ... }
export function formatCurrency(amount: number) { ... }
export function formatRefNumber(type: string, year: number) { ... }
export function getDepartmentColor(dept: string) { ... }
```

#### 8. Type Definitions
- **DEFINE ONCE** in `src/types/`
- **IMPORT** everywhere
- **NEVER** duplicate type definitions

```typescript
// src/types/file.ts
export type FileType = 'SPA' | 'LOAN' | 'POT' | 'POC' | 'Litigation' | 'Developer'
export type FileStatus = 'Active' | 'Completed' | 'Cancelled'

// Use everywhere
import type { FileType, FileStatus } from "@/types/file"
```

### ✅ Code Review Checklist (Claude must follow)
Before writing ANY code, Claude should ask:
1. ☑️ Does a similar component/function already exist?
2. ☑️ Can I reuse an existing pattern?
3. ☑️ Should this be extracted into a reusable utility?
4. ☑️ Is this code easy for the team to understand?
5. ☑️ Am I following the project's established patterns?

### ✅ Team Readability Standards
All code must be:
- **Self-documenting**: Clear variable/function names
- **Commented**: Complex logic must have comments
- **Consistent**: Follow existing patterns
- **Modular**: Break down into small, reusable pieces
- **Typed**: Use TypeScript types everywhere

**Example - GOOD Code** ✅:
```typescript
// Clear, reusable, and well-documented
import { Button } from "@/components/ui/button"
import { successResponse, errorResponse } from "@/lib/api-utils"
import { withCompanyFilter } from "@/lib/db-helpers"
import type { FileType } from "@/types/file"

// Fetch files for the current user's company
export async function GET(req: NextRequest) {
  try {
    const session = await requireAuth(req)

    // Get files with company isolation
    const files = await prisma.file.findMany({
      ...withCompanyFilter(session.user.companyId),
      include: {
        client: true,
        property: true,
        financial: true,
      },
    })

    return successResponse(files, "Files fetched successfully")
  } catch (error) {
    return errorResponse(error.message)
  }
}
```

### 🎯 Summary: Code Reusability Principles
1. ✅ **Always reuse** existing components
2. ✅ **Create shared utilities** for common logic
3. ✅ **Standardize patterns** across the codebase
4. ✅ **Use TypeScript types** for consistency
5. ✅ **Keep it DRY** - Don't Repeat Yourself
6. ✅ **Make it readable** for the entire team

===================================================================
9. ROLE-BASED ACCESS CONTROL (RBAC)
===================================================================

## 9.1 User Authentication System Required
The system MUST include:
- User login/logout functionality
- User table with role/department assignment
- Session/token management
- Password security

## 9.2 Permission Matrix

Department        | View Clients | Edit Financial | Update Stages | Assign Files | View All Files
------------------|--------------|----------------|---------------|--------------|---------------
Marketing         | ✅           | ❌             | ❌            | ✅           | ✅
Accounts          | ✅           | ✅             | ❌            | ❌           | ✅
CO TAT (TBD)      | ✅           | ❌             | ✅            | ❌           | ✅
POT/POC (TBD)     | ✅           | ❌             | ✅ (POT only) | ❌           | 🔸 (POT/POC only)
Litigation        | ✅           | ❌             | ✅ (Lit only) | ❌           | 🔸 (Litigation only)
HR                | ✅           | ❌             | ❌            | ✅           | ✅

Legend:
✅ = Full access
❌ = No access
🔸 = Filtered access (only their department's files)

## 9.3 Department-Specific Dashboards

Each department sees different metrics:

**Marketing Dashboard:**
- Lead conversion rates
- File source analysis
- Introducer performance
- New client acquisition trends

**Accounts Dashboard:**
- Total revenue
- Outstanding payments
- Payment collection rate
- Overdue accounts

**CO TAT Dashboard:**
- TAT compliance percentage
- Overdue stages
- File progress timeline
- Bottleneck analysis

**POT/POC Dashboard:**
- POT/POC files in progress
- Title perfection stages
- Property-related metrics

**Litigation Dashboard:**
- Active court cases
- Upcoming court dates
- Case status summary

**HR Dashboard:**
- Staff performance (PIC workload)
- User management
- Department headcount

## 9.4 Data Filtering Rules

**File Type Filtering:**
- Litigation users: Only see `file_type = 'Litigation'`
- POT/POC users: Only see `file_type IN ('POT', 'POC')`
- Other departments: See all file types

**Stage Filtering:**
- Each department only updates stages relevant to their category
- CO TAT: All stages
- POT: Only POT-category stages
- Litigation: Only litigation-category stages

## 9.5 Implementation Notes for Claude

When building features, always consider:
1. Which department is the current user from?
2. What data can they see?
3. What actions can they perform?
4. Should API endpoints filter by department?
5. Should UI hide unavailable actions?

===================================================================
10. TECHNOLOGY STACK (FINALIZED)
===================================================================

## Frontend
- **Next.js 14+** with App Router (Server Components, SSR, SSG)
- **React 18** for UI
- **TypeScript** for type safety
- **TailwindCSS** for styling
- **shadcn/ui** for component library
- **React Hook Form + Zod** for forms
- **TanStack Table** for data tables
- **Lucide React** for icons

## Backend
- **Next.js API Routes** (serverless functions)
- **Prisma ORM** for database access
- **NextAuth.js v5** for authentication
- **bcryptjs** for password hashing

## Database
- **MySQL 8.0+** on AWS RDS
- Prisma schema with 9 tables
- Multi-tenant with Company isolation

## Infrastructure (AWS)
- **AWS Amplify**: Hosts Next.js app (frontend + backend)
- **AWS RDS MySQL**: Managed database
- **AWS S3**: File storage (optional)
- **CloudFront**: CDN (auto-configured)
- **Route 53**: DNS management (optional)
- **CloudWatch**: Monitoring and logs

## Development Tools
- **Git + GitHub**: Version control
- **ESLint**: Code linting
- **Prettier**: Code formatting (optional)
- **VS Code**: Recommended editor

## File Processing
- **xlsx (SheetJS)**: Excel import/export

===================================================================
11. COMPREHENSIVE DOCUMENTATION
===================================================================

All system documentation is located in the `docs/` folder:

### Core Documentation
1. **00-README.md** - Documentation index
2. **01-Tech-Stack.md** - Complete technology stack
3. **02-Build-Flow.md** - 8-phase build guide (~17 days)
4. **03-Database-Schema.md** - Full Prisma schema
5. **04-API-Routes.md** - All API endpoints with RBAC
6. **05-Frontend-Structure.md** - UI components and pages
7. **06-Authentication.md** - NextAuth.js setup

### Data Management
8. **07-Excel-Import.md** - Excel import system
9. **08-Seed-Data.md** - Database seeding

### Deployment
10. **09-Deployment.md** - General deployment guide
11. **10-Environment-Setup.md** - Environment variables
12. **13-AWS-Deployment.md** - AWS infrastructure guide (PRIMARY)

### SaaS & Workflow
13. **11-Multi-Tenancy-SaaS.md** - Multi-tenant architecture
14. **12-GitHub-Workflow.md** - Team Git workflow

Claude should refer to these documentation files when:
- User asks about setup instructions
- User needs deployment guidance
- User asks about database schema
- User needs code examples
- User asks about team workflow

===================================================================
12. SALES & LICENSING MODEL
===================================================================

## Modular SaaS Licensing
The system is sold as **modules** (NOT separate copies):

### Available Modules
1. **Marketing Module** - Lead tracking, client acquisition
2. **POT/POC Module** - Property title transfers
3. **Litigation Module** - Court cases, litigation tracking
4. **Accounts Module** - Financial management, billing
5. **HR Module** - Staff management
6. **CO TAT Module** - TAT compliance, stage monitoring

### Pricing Tiers (Example)
- **Starter**: RM 500/month (2 modules, 5 users, 1,000 files)
- **Professional**: RM 1,200/month (4 modules, 15 users, 5,000 files)
- **Enterprise**: RM 2,500/month (All 6 modules, unlimited users/files)

### Implementation
- **Feature Flags**: Database-driven (Subscription table)
- **One Codebase**: Serves all customers
- **Dynamic UI**: Shows/hides features based on subscription
- **Easy Upgrades**: Toggle database flags, no code changes

### Benefits
✅ One codebase to maintain
✅ Fix bugs once for all customers
✅ Instant module activation/deactivation
✅ Usage analytics per company
✅ Scalable to unlimited customers

===================================================================
END OF FILE
===================================================================