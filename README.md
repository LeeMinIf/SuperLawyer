<p align="center">
  <img src="https://img.shields.io/badge/Next.js-14+-black?style=for-the-badge&logo=next.js" alt="Next.js" />
  <img src="https://img.shields.io/badge/TypeScript-5.0+-blue?style=for-the-badge&logo=typescript" alt="TypeScript" />
  <img src="https://img.shields.io/badge/MySQL-8.0+-orange?style=for-the-badge&logo=mysql&logoColor=white" alt="MySQL" />
  <img src="https://img.shields.io/badge/TailwindCSS-3.4+-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white" alt="TailwindCSS" />
  <img src="https://img.shields.io/badge/AWS-Amplify-FF9900?style=for-the-badge&logo=aws-amplify&logoColor=white" alt="AWS Amplify" />
</p>

<h1 align="center">⚖️ Super Lawyer System</h1>

<p align="center">
  <strong>Multi-Tenant SaaS Law Firm Management Platform</strong>
</p>

<p align="center">
  A unified, enterprise-grade web application for law firms built with Next.js 14 and native MySQL.<br/>
  Integrates Marketing, Conveyancing, Litigation, Accounts, and HR into one powerful platform.
</p>

<p align="center">
  <a href="#-features">Features</a> •
  <a href="#-tech-stack">Tech Stack</a> •
  <a href="#-quick-start">Quick Start</a> •
  <a href="#-modules">Modules</a> •
  <a href="#-documentation">Docs</a>
</p>

---

## 🌟 Features

<table>
<tr>
<td width="50%">

### 🏢 Multi-Tenant Architecture
- One codebase serves multiple law firms
- Complete data isolation per company
- Scalable to unlimited clients

### 🔐 Role-Based Access Control
- 6 user roles (SuperAdmin → User)
- Department-specific dashboards
- Granular permission system

### 📊 Executive Analytics
- Partner Dashboard with KPIs
- Real-time revenue tracking
- Performance metrics & charts

</td>
<td width="50%">

### 📁 Case Management
- 142 stage definitions
- File tracking across departments
- Automated workflow notifications

### 💰 Financial Management
- Quotation generation
- Payment tracking
- Collection monitoring

### 📱 Mobile-First Design
- Fully responsive UI
- Touch-friendly interface
- Works on any device

</td>
</tr>
</table>

---

## 🛠 Tech Stack

### Frontend
| Technology | Purpose |
|------------|---------|
| ![Next.js](https://img.shields.io/badge/Next.js_14-black?logo=next.js) | React Framework with App Router |
| ![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white) | Type Safety |
| ![TailwindCSS](https://img.shields.io/badge/TailwindCSS-38B2AC?logo=tailwind-css&logoColor=white) | Styling |
| ![shadcn/ui](https://img.shields.io/badge/shadcn/ui-000000?logo=shadcnui&logoColor=white) | UI Components |
| ![Recharts](https://img.shields.io/badge/Recharts-FF6384?logo=chart.js&logoColor=white) | Data Visualization |

### Backend
| Technology | Purpose |
|------------|---------|
| ![Next.js API](https://img.shields.io/badge/API_Routes-black?logo=next.js) | Serverless Backend |
| ![MySQL](https://img.shields.io/badge/MySQL_8.0-4479A1?logo=mysql&logoColor=white) | Database |
| ![NextAuth](https://img.shields.io/badge/NextAuth.js-black?logo=next.js) | Authentication |

### Infrastructure (AWS)
| Service | Purpose |
|---------|---------|
| ![Amplify](https://img.shields.io/badge/AWS_Amplify-FF9900?logo=aws-amplify&logoColor=white) | Hosting & CI/CD |
| ![RDS](https://img.shields.io/badge/AWS_RDS-527FFF?logo=amazon-rds&logoColor=white) | Managed MySQL |
| ![WAF](https://img.shields.io/badge/AWS_WAF-FF4F8B?logo=amazon-aws&logoColor=white) | Web Application Firewall |
| ![S3](https://img.shields.io/badge/AWS_S3-569A31?logo=amazon-s3&logoColor=white) | Document Storage |

---

## 🚀 Quick Start

### Prerequisites

```bash
# Required
Node.js 18+
MySQL 8.0+
Git
```

### Installation

```bash
# 1. Clone the repository
git clone https://github.com/your-org/super-lawyer-system.git
cd super-lawyer-system

# 2. Install dependencies
npm install

# 3. Setup environment
cp .env.example .env
```

### Environment Variables

```env
# Database
DATABASE_URL="mysql://user:password@localhost:3306/super_lawyer"
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your-password
DB_NAME=super_lawyer

# Authentication
NEXTAUTH_SECRET="your-secret-key"
NEXTAUTH_URL="http://localhost:3000"
AUTH_SECRET="your-secret-key"
AUTH_TRUST_HOST=true

# S3 Storage (Optional)
S3_BUCKET=your-bucket-name
S3_REGION=ap-southeast-5
S3_ACCESS_KEY_ID=your-access-key
S3_SECRET_ACCESS_KEY=your-secret-key
```

### Database Setup

```bash
# Create database
mysql -u root -p -e "CREATE DATABASE super_lawyer CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"

# Run schema
mysql -u root -p super_lawyer < database/adin_database/schema-adin.sql

# Seed data
mysql -u root -p super_lawyer < database/adin_database/seed-adin-FIXED.sql
```

### Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) 🎉

---

## 🔑 Demo Credentials

| Role | Email | Department |
|------|-------|------------|
| 👑 SuperAdmin | `superadmin@rubix.com` | All Access |
| 🔴 Admin | `admin@rubix.com` | General |
| 🟣 Partner | `partner@rubix.com` | Managing Partner |
| 🟢 Manager | `manager.convey@rubix.com` | Conveyancing |
| 🔵 PIC | `pic.convey@rubix.com` | Conveyancing |
| ⚪ User | `user.frontdesk@rubix.com` | Front Desk |

> **Password for all users:** `SuperLawyer@2025!`

---

## 📦 Modules

<table>
<tr>
<td align="center" width="33%">
<h3>📣 Marketing</h3>
<p>Lead tracking, client acquisition, agency/agent management, performance challenges</p>
</td>
<td align="center" width="33%">
<h3>🏠 Conveyancing</h3>
<p>Property transactions: SPA, LOAN, POT, POC, Developer files</p>
</td>
<td align="center" width="33%">
<h3>⚖️ Litigation</h3>
<p>Court cases: Civil, Syariah, Small Estate, Order for Sale</p>
</td>
</tr>
<tr>
<td align="center">
<h3>💰 Accounts</h3>
<p>Quotations, payments, billing, collection tracking</p>
</td>
<td align="center">
<h3>👥 HR</h3>
<p>Staff management, leave, training, payroll, KPI</p>
</td>
<td align="center">
<h3>⏱️ CO TAT</h3>
<p>Compliance monitoring, TAT tracking, stage monitoring</p>
</td>
</tr>
</table>

> Each module can be enabled/disabled per company via subscription flags

---

## 🔄 System Workflow

<details>
<summary><b>📋 Click to expand: Complete Workflow from Front Desk to End</b></summary>

### 🎯 Overview

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                        SUPER LAWYER SYSTEM WORKFLOW                         │
│                                                                             │
│   Front Desk → Manager → PIC → Manager (Approve) → Accounts → Complete     │
└─────────────────────────────────────────────────────────────────────────────┘
```

### Phase 1️⃣: File Creation (Front Desk)

```mermaid
flowchart LR
    A[👤 Front Desk] -->|Creates| B[📁 New File]
    B --> C{File Type?}
    C -->|Property| D[🏠 SPA/LOAN/POT/POC]
    C -->|Legal| E[⚖️ Litigation]
    C -->|Project| F[🏗️ Developer]
```

| Action | Who | What Happens |
|--------|-----|--------------|
| Create File | Front Desk (User) | New file with client, property, financial data |
| Auto-Generate | System | Reference number (e.g., `SPA-2024-001`) |
| Initial Status | System | File Status = `Active` |

**File Types:**
- 🏠 **SPA** - Sale & Purchase Agreement
- 💰 **LOAN** - Loan documentation
- 📋 **POT** - Perfection of Transfer
- 📋 **POC** - Perfection of Charge
- ⚖️ **Litigation** - Court cases
- 🏗️ **Developer** - Developer projects

---

### Phase 2️⃣: PIC Assignment (Manager/Admin)

```
┌──────────────┐         ┌──────────────┐         ┌──────────────┐
│   Manager    │────────▶│  Assign PIC  │────────▶│ Notification │
│   /Admin     │         │   to File    │         │  sent to PIC │
└──────────────┘         └──────────────┘         └──────────────┘
                                                         │
                                                         ▼
                                                  ┌──────────────┐
                                                  │  PIC sees in │
                                                  │  "My Files"  │
                                                  └──────────────┘
```

**Department → File Type Mapping:**

| Department | Handles |
|------------|---------|
| 🏠 Conveyancing | SPA, LOAN, POT, POC, Developer |
| ⚖️ Litigation | Litigation files only |
| 📣 Marketing | Client acquisition, leads |
| 💰 Accounts | Payment processing (no files) |
| 👥 HR | Staff management (independent) |

---

### Phase 3️⃣: Stage Workflow (PIC ↔ Manager)

```
┌─────────────────────────────────────────────────────────────────────────┐
│                          STAGE PROGRESSION                              │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│   ┌─────┐    ┌─────┐    ┌─────┐    ┌─────┐    ┌──────────┐            │
│   │ SE  │───▶│ OFS │───▶│ LOD │───▶│ POT │───▶│ COMPLETE │            │
│   └─────┘    └─────┘    └─────┘    └─────┘    └──────────┘            │
│                                                                         │
│   SE  = Solicitor Engagement                                           │
│   OFS = Offer & Finance Stage                                          │
│   LOD = Loan Origination Document                                      │
│   POT = Perfection of Transfer                                         │
└─────────────────────────────────────────────────────────────────────────┘
```

**Stage Submission & Approval Flow:**

```
         ┌────────────────────────────────────────────────────────┐
         │                                                        │
         ▼                                                        │
┌─────────────────┐     ┌─────────────────┐     ┌───────────────┐│
│  PIC Works on   │────▶│  PIC Submits    │────▶│    Manager    ││
│     Stage       │     │  for Approval   │     │    Reviews    ││
└─────────────────┘     └─────────────────┘     └───────┬───────┘│
                                                        │        │
                              ┌──────────────────┬──────┴────────┤
                              │                  │               │
                              ▼                  ▼               │
                        ┌──────────┐      ┌──────────┐          │
                        │ APPROVE  │      │  REJECT  │──────────┘
                        └────┬─────┘      └──────────┘
                             │                 Re-submit
                             ▼
                     ┌──────────────┐
                     │ PIC Completes│
                     │    Stage     │
                     └──────────────┘
                             │
                             ▼
                     ┌──────────────┐
                     │  Next Stage  │
                     └──────────────┘
```

| Step | Actor | Action |
|------|-------|--------|
| 1 | PIC | Starts working on stage |
| 2 | PIC | Uploads documents & submits |
| 3 | Manager | Reviews submission |
| 4a | Manager | ✅ Approves → PIC can complete |
| 4b | Manager | ❌ Rejects → PIC must re-submit |
| 5 | PIC | Marks stage complete |
| 6 | System | Unlocks next stage |

---

### Phase 4️⃣: Payment Request Flow

```
┌──────────────────────────────────────────────────────────────────────────┐
│                         PAYMENT REQUEST FLOW                             │
├──────────────────────────────────────────────────────────────────────────┤
│                                                                          │
│  ┌─────────┐    ┌─────────┐    ┌─────────┐    ┌─────────┐    ┌────────┐│
│  │   PIC   │───▶│ Manager │───▶│Accounts │───▶│Financial│───▶│  PAID  ││
│  │ Creates │    │Approves │    │Processes│    │ Updated │    │        ││
│  └─────────┘    └─────────┘    └─────────┘    └─────────┘    └────────┘│
│                                                                          │
│  Status:  Pending → Approved → Processing → Paid                        │
└──────────────────────────────────────────────────────────────────────────┘
```

**Payment Request Details:**

| Field | Description |
|-------|-------------|
| Request Number | Auto-generated (e.g., `PR-2024-001`) |
| Legal Fees | Professional fees |
| Disbursement | Out-of-pocket expenses |
| SST | Service tax (6%) |
| Stamp Duty | Government duty |
| Other Charges | Miscellaneous |

**Approval Chain:**

```
Step 1: PIC Creates Request
        │
        ├── Amount breakdown
        ├── Description
        └── Status: PENDING
                │
                ▼
Step 2: Manager Reviews
        │
        ├── ✅ APPROVE ──────────────────┐
        │   └── Status: APPROVED         │
        │   └── Notify Accounts          │
        │                                │
        └── ❌ REJECT                    │
            └── Status: REJECTED         │
            └── Reason provided          │
                                         │
                                         ▼
Step 3: Accounts Processes ◄─────────────┘
        │
        ├── Record payment date
        ├── Payment method (Cash/Bank/Cheque)
        ├── Reference number
        │
        └── Updates Financial Record:
            ├── paidToDate += amount
            ├── balanceUnpaid -= amount
            └── Status: PAID
```

---

### Phase 5️⃣: Litigation - Court Dates

```
┌─────────────────────────────────────────────────────────────────┐
│                     COURT DATE MANAGEMENT                       │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌───────────────┐                                             │
│  │ Create Court  │                                             │
│  │    Date       │                                             │
│  └───────┬───────┘                                             │
│          │                                                      │
│          ▼                                                      │
│  ┌───────────────┐    ┌───────────────┐    ┌───────────────┐  │
│  │   Reminder    │───▶│    Attend     │───▶│   Record      │  │
│  │  (7 days)     │    │    Court      │    │   Outcome     │  │
│  └───────────────┘    └───────────────┘    └───────────────┘  │
│                                                                 │
│  Date Types: Mention | Trial | Hearing | Filing Deadline       │
└─────────────────────────────────────────────────────────────────┘
```

**Court Date Fields:**
- Case Number
- Court Name & Type
- Date Type (Mention/Trial/Hearing)
- Scheduled Date & Time
- Judge Name
- Opposing Counsel
- Outcome (after hearing)

---

### Phase 6️⃣: Quotation (PIC Convey & PIC Litigation)

```
┌─────────────────────────────────────────────────────────────────┐
│                      QUOTATION WORKFLOW                         │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  WHO CAN ACCESS:                                                │
│  ├── PIC Conveyancing ✅                                       │
│  ├── PIC Litigation ✅                                         │
│  └── Accounts Department ✅                                    │
│                                                                 │
│  FEATURES:                                                      │
│  ├── Select Bill Items from Bill Listing                       │
│  ├── Add custom bill items                                     │
│  ├── Generate quotation for client                            │
│  └── Link quotation to file                                   │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

**Quotation Flow:**
```
PIC selects file → Choose bill items → Set quantities/prices → Generate Quotation
                                                                      │
                                                                      ▼
                                                              Send to client
```

---

### 🎯 Complete Flow Diagram

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                                                                             │
│  ┌──────────────┐                                                          │
│  │  FRONT DESK  │                                                          │
│  │ Create File  │                                                          │
│  └──────┬───────┘                                                          │
│         │                                                                   │
│         ▼                                                                   │
│  ┌──────────────┐                                                          │
│  │   MANAGER    │                                                          │
│  │  Assign PIC  │                                                          │
│  └──────┬───────┘                                                          │
│         │                                                                   │
│         ▼                                                                   │
│  ┌──────────────┐         ┌──────────────┐         ┌──────────────┐       │
│  │     PIC      │────────▶│   MANAGER    │────────▶│     PIC      │       │
│  │ Work Stages  │ Submit  │   Approves   │ Approve │  Completes   │       │
│  └──────────────┘         └──────────────┘         └──────┬───────┘       │
│                                                           │                │
│         ┌─────────────────────────────────────────────────┘                │
│         │                                                                   │
│         ▼                                                                   │
│  ┌──────────────┐         ┌──────────────┐         ┌──────────────┐       │
│  │     PIC      │────────▶│   MANAGER    │────────▶│   ACCOUNTS   │       │
│  │  Request $   │ Submit  │   Approves   │ Approve │  Processes   │       │
│  └──────────────┘         └──────────────┘         └──────┬───────┘       │
│                                                           │                │
│                                                           ▼                │
│                                                    ┌──────────────┐       │
│                                                    │  FINANCIAL   │       │
│                                                    │   Updated    │       │
│                                                    └──────────────┘       │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

</details>

<details>
<summary><b>🔐 Click to expand: Department Access Control</b></summary>

### Access Matrix by Role

| Feature | Front Desk | PIC Convey | PIC Litigation | Manager | Accounts | Admin |
|:--------|:----------:|:----------:|:--------------:|:-------:|:--------:|:-----:|
| Create Files | ✅ | ❌ | ❌ | ❌ | ❌ | ✅ |
| View Files | ✅ | 📁 Assigned | 📁 Assigned | 📁 Dept | ✅ All | ✅ All |
| View Property | ✅ | ✅ | ❌ | ❌ | ❌ | ✅ |
| Work on Stages | ❌ | ✅ | ✅ | ❌ | ❌ | ❌ |
| Submit Stages | ❌ | ✅ | ✅ | ❌ | ❌ | ❌ |
| Approve Stages | ❌ | ❌ | ❌ | ✅ | ❌ | ✅ |
| **Quotation** | ❌ | ✅ | ✅ | ❌ | ✅ | ✅ |
| Create Payment Req | ❌ | ✅ | ✅ | ❌ | ❌ | ❌ |
| Approve Payment Req | ❌ | ❌ | ❌ | ✅ | ❌ | ✅ |
| Process Payments | ❌ | ❌ | ❌ | ❌ | ✅ | ✅ |
| Assign PIC | ❌ | ❌ | ❌ | ✅ | ❌ | ✅ |

### Department Isolation

```
┌─────────────────────────────────────────────────────────────┐
│                    FILE TYPE ACCESS                         │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  Conveyancing Users:                                        │
│  └── SPA, LOAN, POT, POC, Developer                        │
│                                                             │
│  Litigation Users:                                          │
│  └── Litigation files ONLY                                 │
│                                                             │
│  Accounts Users:                                            │
│  └── All files (read-only, payment processing)             │
│                                                             │
│  Marketing Users:                                           │
│  └── All files (lead tracking, client acquisition)         │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

</details>

<details>
<summary><b>📊 Click to expand: Database Relationships</b></summary>

### Core Tables

```
┌──────────────────────────────────────────────────────────────────┐
│                      DATABASE RELATIONSHIPS                      │
├──────────────────────────────────────────────────────────────────┤
│                                                                  │
│   files ──┬── clients (1:1)        │   Key Foreign Keys:       │
│           ├── properties (1:1)      │   • files.clientId        │
│           ├── financials (1:1)      │   • files.propertyId      │
│           ├── file_stages (1:many)  │   • files.financialId     │
│           ├── payment_requests (1:M)│   • files.picId           │
│           └── court_dates (1:many)  │   • file_stages.stageId   │
│                                     │                            │
│   stage_submissions ── file_stages ── stage_masters             │
│                                                                  │
└──────────────────────────────────────────────────────────────────┘
```

### Key Tables

| Table | Purpose |
|-------|---------|
| `files` | Central file/case tracking |
| `clients` | Client information |
| `properties` | Property details |
| `financials` | Quotations, payments, fees |
| `file_stages` | File progress tracking |
| `stage_masters` | Stage definitions (142 stages) |
| `stage_submissions` | Submission & approval records |
| `payment_requests` | Payment request workflow |
| `court_dates` | Court scheduling (Litigation) |
| `activity_logs` | Audit trail |

</details>

---

## 👥 User Roles & Permissions

```
┌─────────────────────────────────────────────────────────────┐
│  👑 SuperAdmin     │  All companies, all features          │
├─────────────────────────────────────────────────────────────┤
│  🟣 Partner        │  Company-wide view, executive reports │
├─────────────────────────────────────────────────────────────┤
│  🔴 Admin          │  Full company access                  │
├─────────────────────────────────────────────────────────────┤
│  🟢 Manager        │  Department-specific access           │
├─────────────────────────────────────────────────────────────┤
│  🔵 PIC            │  Assigned files only                  │
├─────────────────────────────────────────────────────────────┤
│  ⚪ User           │  Read-only access                     │
└─────────────────────────────────────────────────────────────┘
```

### Permission Matrix

| Department | View Clients | Edit Financial | Update Stages | Assign Files |
|:-----------|:------------:|:--------------:|:-------------:|:------------:|
| Marketing | ✅ | ❌ | ❌ | ✅ |
| Accounts | ✅ | ✅ | ❌ | ❌ |
| Conveyancing | ✅ | ❌ | ✅ | ❌ |
| Litigation | ✅ | ❌ | ✅ | ❌ |
| HR | ✅ | ❌ | ❌ | ✅ |

### Quotation Access Rules

| Role | Department | Access Level |
|:-----|:-----------|:-------------|
| Admin | Any | All quotations in company |
| Manager | Any | All quotations in company |
| PIC | Conveyancing | Only their assigned files' quotations |
| PIC | Litigation | Only their assigned files' quotations |
| User | Accounts | All quotations in company |

> **Note**: PICs in Conveyancing and Litigation departments can only view quotations for files where they are assigned as the Person-In-Charge (picId). This ensures data isolation and file ownership control.

---

## 📁 Project Structure

```
super-lawyer-system/
├── 📂 src/
│   ├── 📂 app/                    # Next.js 14 App Router
│   │   ├── 📂 api/               # API routes
│   │   ├── 📂 dashboard/         # Dashboard pages
│   │   │   ├── 📂 partner/       # Partner dashboard
│   │   │   ├── 📂 marketing/     # Marketing module
│   │   │   ├── 📂 files/         # File management
│   │   │   └── 📂 clients/       # Client management
│   │   └── 📄 layout.tsx         # Root layout
│   ├── 📂 components/            # Reusable components
│   │   ├── 📂 ui/               # shadcn/ui components
│   │   ├── 📂 dashboard/        # Dashboard widgets
│   │   └── 📂 tables/           # Table components
│   ├── 📂 lib/                   # Utilities
│   │   ├── 📄 db.ts             # MySQL connection
│   │   ├── 📄 query-builder.ts  # SQL builder
│   │   └── 📄 auth.ts           # Auth config
│   └── 📂 types/                 # TypeScript types
├── 📂 database/                  # SQL schemas & seeds
├── 📂 docs/                      # Documentation (16+ files)
└── 📄 README.md
```

---

## 📚 Documentation

| Document | Description |
|----------|-------------|
| [📖 Tech Stack](docs/01-Tech-Stack.md) | Technology stack details |
| [🔧 Build Flow](docs/02-Build-Flow.md) | 8-phase build guide |
| [🗄️ Database Schema](docs/03-Database-Schema.md) | Full MySQL schema |
| [🔌 API Routes](docs/04-API-Routes.md) | API endpoints with RBAC |
| [🎨 Frontend Structure](docs/05-Frontend-Structure.md) | UI components |
| [🔐 Authentication](docs/06-Authentication.md) | NextAuth.js setup |
| [📊 Excel Import](docs/07-Excel-Import.md) | Data migration |
| [🏢 Multi-Tenancy](docs/11-Multi-Tenancy-SaaS.md) | SaaS architecture |
| [☁️ AWS Infrastructure](docs/15-AWS-Infrastructure-Guide.md) | AWS setup guide |

---

## ☁️ AWS Infrastructure

### Current Setup (Phase 2 - Production Ready)

| Service | Spec | Region |
|---------|------|--------|
| **RDS MySQL** | db.t3.large + Multi-AZ | Malaysia (ap-southeast-5) |
| **Amplify** | Next.js SSR Hosting | Singapore (ap-southeast-1) |
| **WAF** | Essential rules | Singapore (ap-southeast-1) |
| **S3** | Document storage | Malaysia (ap-southeast-5) |

> See [AWS Infrastructure Guide](docs/15-AWS-Infrastructure-Guide.md) for detailed setup

---

## 🔒 Security

- ✅ **Password Hashing** - bcryptjs with salt rounds
- ✅ **Authentication** - NextAuth.js with JWT
- ✅ **RBAC** - Enforced at API and UI levels
- ✅ **SQL Injection** - Parameterized queries
- ✅ **XSS Protection** - React auto-escaping
- ✅ **WAF** - AWS WAF with managed rules
- ✅ **Multi-Tenancy** - Complete data isolation

---

## 📈 Performance

- ⚡ **SSR/SSG** - Server-side rendering with Next.js
- ⚡ **Native SQL** - No ORM overhead (~10MB saved)
- ⚡ **Connection Pool** - mysql2 pooling
- ⚡ **CDN** - CloudFront edge delivery
- ⚡ **Lazy Loading** - Heavy components loaded on demand

---

## 🤝 Contributing

```bash
# 1. Create feature branch
git checkout -b feature/your-feature

# 2. Make changes and commit
git commit -m "Add your feature"

# 3. Push to branch
git push origin feature/your-feature

# 4. Open Pull Request
```

See [GitHub Workflow](docs/12-GitHub-Workflow.md) for team guidelines.

---

## 📋 Scripts

```bash
npm run dev      # Start development server
npm run build    # Build for production
npm run start    # Start production server
npm run lint     # Run ESLint
```

---

## 📄 License

**Proprietary** - All rights reserved © 2026

---

## 📌 Quick Reference

<details>
<summary><b>🚀 Common API Endpoints</b></summary>

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/files` | GET | List all files (filtered by role) |
| `/api/files` | POST | Create new file |
| `/api/files/[id]` | GET/PUT | Get/Update file |
| `/api/files/[id]/stages` | GET | Get file stages |
| `/api/stages/submit` | POST | Submit stage for approval |
| `/api/stages/[id]/approve` | POST | Approve/Reject stage |
| `/api/payment-requests` | GET/POST | List/Create payment requests |
| `/api/payment-requests/[id]/approve` | POST | Approve payment |
| `/api/payment-requests/[id]/reject` | POST | Reject payment |
| `/api/payment-requests/[id]/process-payment` | POST | Process payment (Accounts) |
| `/api/court-dates` | GET/POST | List/Create court dates |

</details>

<details>
<summary><b>📁 Key File Locations</b></summary>

| Type | Location |
|------|----------|
| **API Routes** | `src/app/api/` |
| **Dashboard Pages** | `src/app/dashboard/` |
| **UI Components** | `src/components/ui/` |
| **Database Helpers** | `src/lib/db.ts` |
| **Auth Config** | `src/lib/auth.ts` |
| **Activity Logger** | `src/lib/activity-logger.ts` |
| **SQL Schema** | `database/adin_database/schema-adin.sql` |
| **Seed Data** | `database/adin_database/seed-adin-FIXED.sql` |

</details>

<details>
<summary><b>🔑 Status Values</b></summary>

**File Status:**
- `Active` - File is being worked on
- `Pending` - Waiting for action
- `Completed` - File finished
- `Cancelled` - File cancelled

**Stage Status:**
- `Pending` - Not started
- `In Progress` - Currently working
- `Requires Approval` - Submitted, awaiting manager
- `Completed` - Stage done

**Payment Request Status:**
- `Pending` - Created, awaiting approval
- `Approved` - Manager approved
- `Rejected` - Manager rejected
- `Paid` - Accounts processed

**Court Date Status:**
- `Upcoming` - Scheduled
- `Completed` - Attended
- `Postponed` - Rescheduled
- `Cancelled` - Cancelled

</details>

<details>
<summary><b>🎨 UI Components Used</b></summary>

| Component | Package | Usage |
|-----------|---------|-------|
| Button, Card, Input | `shadcn/ui` | Core UI |
| Dialog, AlertDialog | `shadcn/ui` | Modals |
| Select, RadioGroup | `shadcn/ui` | Forms |
| Table | `shadcn/ui` | Data display |
| Tabs | `shadcn/ui` | Navigation |
| Toast | `sonner` | Notifications |
| Charts | `recharts` | Analytics |
| Icons | `lucide-react` | Icons |

</details>

---

<p align="center">
  <strong>Built with ❤️ by Rubix Technology (M) sdn. bhd.</strong>
</p>

<p align="center">
  <a href="docs/00-README.md">📖 Full Documentation</a> •
  <a href="docs/15-AWS-Infrastructure-Guide.md">☁️ AWS Guide</a> •
  <a href="docs/04-API-Routes.md">🔌 API Reference</a>
</p>
