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

<p align="center">
  <strong>Built with ❤️ by Rubix Solutions</strong>
</p>

<p align="center">
  <a href="docs/00-README.md">📖 Full Documentation</a> •
  <a href="docs/15-AWS-Infrastructure-Guide.md">☁️ AWS Guide</a> •
  <a href="docs/04-API-Routes.md">🔌 API Reference</a>
</p>
