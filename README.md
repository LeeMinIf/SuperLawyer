# Super Lawyer System

A unified, multi-tenant SaaS web application for law firms, built with Next.js 14 and native MySQL. This system integrates multiple departments (Marketing, Conveyancing, Litigation, Accounts, HR) into one comprehensive case management platform.

## Overview

The Super Lawyer System consolidates multiple legacy systems into a single, powerful platform:
- File Tracker
- Performance Agency
- Quotation System
- Data Entry
- Account Compliance
- HR Management

### Key Features

- **Multi-Tenant Architecture** - One codebase serves multiple law firm clients
- **Modular Licensing** - Subscribe to only the modules you need
- **Role-Based Access Control (RBAC)** - Department-specific permissions and dashboards
- **Mobile-First Design** - Fully responsive UI built with TailwindCSS
- **Excel Import System** - Automated data migration from legacy systems
- **Stage Tracking** - Monitor case progress across departments (142 stages)
- **Financial Management** - Quotations, payments, and billing
- **Partner Dashboard** - Executive-level analytics and board reports

## Technology Stack

### Frontend
- **Next.js 14+** with App Router
- **React 18** with TypeScript
- **TailwindCSS** + **shadcn/ui** components
- **React Hook Form** + **Zod** for validation
- **TanStack Table** for data grids
- **Recharts** for data visualization

### Backend
- **Next.js API Routes** (serverless)
- **Native MySQL with mysql2** driver (no ORM overhead)
- **NextAuth.js v5** for authentication
- **bcryptjs** for password security

### Database
- **MySQL 8.0+** (AWS RDS or local)
- 40+ tables with multi-tenant isolation
- Native SQL queries with query builder utilities

### Infrastructure (AWS)
- **AWS Amplify** - Hosting
- **AWS RDS MySQL** - Database
- **CloudFront** - CDN
- **S3** - File storage (optional)
- **CloudWatch** - Monitoring

## Project Structure

```
super-lawyer-system/
├── src/
│   ├── app/                    # Next.js 14 App Router
│   │   ├── api/               # API routes
│   │   ├── (auth)/            # Auth pages
│   │   ├── dashboard/         # Dashboard pages
│   │   │   ├── partner/       # Partner dashboard
│   │   │   ├── marketing/     # Marketing dashboard
│   │   │   ├── files/         # File management
│   │   │   └── clients/       # Client management
│   │   └── layout.tsx         # Root layout
│   ├── components/            # Reusable components
│   │   ├── ui/               # shadcn/ui components
│   │   ├── dashboard/        # Dashboard widgets
│   │   ├── forms/            # Form components
│   │   └── tables/           # Table components
│   ├── lib/                   # Utilities
│   │   ├── db.ts             # MySQL connection pool
│   │   ├── query-builder.ts  # SQL query builder
│   │   ├── db-helpers.ts     # Database helpers
│   │   ├── auth.ts           # NextAuth config
│   │   └── utils.ts          # Helper functions
│   └── types/                 # TypeScript types
├── database/
│   ├── adin_database/
│   │   ├── schema-adin.sql   # MySQL database schema
│   │   └── seed-adin-FIXED.sql # Seed data (FIXED version)
├── docs/                      # Full documentation (16+ files)
├── public/                    # Static assets
└── README.md
```

## Getting Started

### Prerequisites

- Node.js 18+ and npm
- MySQL 8.0+ database
- Git

### Installation

1. Clone the repository:
```bash
git clone https://github.com/your-org/super-lawyer-system.git
cd super-lawyer-system
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp .env.example .env
```

Edit `.env` with your configuration:
```env
DATABASE_URL="mysql://user:password@localhost:3306/super_lawyer"
NEXTAUTH_SECRET="your-secret-key"
NEXTAUTH_URL="http://localhost:3000"
```

4. Initialize the database:
```bash
# Create database
mysql -u root -p -e "CREATE DATABASE super_lawyer CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"

# Run schema
mysql -u root -p super_lawyer < database/adin_database/schema-adin.sql

# Seed data
mysql -u root -p super_lawyer < database/adin_database/seed-adin-FIXED.sql
```

5. Run the development server:
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the application.

### Default Login Credentials

| Email | Role | Company |
|-------|------|---------|
| superadmin@rubix.com | SuperAdmin | All companies |
| admin@rubix.com | Admin | Rubix |
| partner@rubix.com | Partner | Rubix |
| manager.convey@rubix.com | Manager | Rubix (Conveyancing) |
| pic.convey@rubix.com | PIC | Rubix (Conveyancing) |

**Password for all users:** `SuperLawyer@2025!`

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint

## Database Schema

The system uses 40+ tables organized by module:

### Core Tables
- **companies** - Multi-tenant company data
- **subscriptions** - Feature flags and module licensing
- **users** - Staff with RBAC
- **departments** - Department management
- **law_firms** - Law firm details
- **branches** - Branch offices

### Business Tables
- **clients** - Law firm clients
- **properties** - Property details
- **financials** - Quotations and payments (linked via `financials.fileId`)
- **files** - Central case/file tracking
- **stage_masters** - Stage definitions (142 stages)
- **file_stages** - File progress tracking

### Marketing Tables
- **agencies** - External law firms/introducers
- **agents** - Internal staff introducers
- **challenges** - Marketing challenges
- **challenge_participants** - Challenge enrollments
- **challenge_results** - Performance tracking

### HR Module Tables
- **employees** - Employee records
- **leave_types** - Leave type definitions
- **leave_balances** - Employee leave balances
- **leave_applications** - Leave requests
- **training_programs** - Training management
- **salary_components** - Payroll data
- **kpi_metrics** - KPI definitions
- **performance_reviews** - Employee reviews

See [docs/03-Database-Schema.md](docs/03-Database-Schema.md) for full schema details.

## Modules

The system offers 6 modules:

| Module | Description | Key Features |
|--------|-------------|--------------|
| **Marketing** | Lead tracking, client acquisition | Agency/Agent management, Challenges, Performance tracking |
| **Conveyancing** | Property transactions | SPA, LOAN, POT, POC, Developer files |
| **Litigation** | Court cases | Civil, Syariah, Small Estate, Order for Sale |
| **Accounts** | Financial management | Quotations, Payments, Collection tracking |
| **HR** | Staff management | Leave, Training, Payroll, KPI |
| **CO TAT** | Compliance monitoring | TAT tracking, Stage monitoring |

Each module can be enabled/disabled per company via the `subscriptions` table.

## User Roles

| Role | Description | Access Level |
|------|-------------|--------------|
| **SuperAdmin** | System administrator | All companies, all features |
| **Partner** | Managing Partner | Company-wide view, executive dashboards |
| **Admin** | Company administrator | Full company access |
| **Manager** | Department manager | Department-specific access |
| **PIC** | Person In Charge | Assigned files only |
| **User** | Basic user | Read-only access |

## Documentation

Comprehensive documentation is available in the [docs/](docs/) folder:

- [00-README.md](docs/00-README.md) - Documentation index
- [01-Tech-Stack.md](docs/01-Tech-Stack.md) - Technology stack details
- [02-Build-Flow.md](docs/02-Build-Flow.md) - 8-phase build guide
- [03-Database-Schema.md](docs/03-Database-Schema.md) - Full MySQL schema
- [04-API-Routes.md](docs/04-API-Routes.md) - API endpoints with RBAC
- [05-Frontend-Structure.md](docs/05-Frontend-Structure.md) - UI components
- [06-Authentication.md](docs/06-Authentication.md) - NextAuth.js setup
- [07-Excel-Import.md](docs/07-Excel-Import.md) - Excel import system
- [08-Seed-Data.md](docs/08-Seed-Data.md) - Database seeding
- [14-Folder-Structure-By-Role.md](docs/14-Folder-Structure-By-Role.md) - RBAC folder structure
- [11-Multi-Tenancy-SaaS.md](docs/11-Multi-Tenancy-SaaS.md) - SaaS architecture
- [12-GitHub-Workflow.md](docs/12-GitHub-Workflow.md) - Git workflow
- [13-AWS-Deployment.md](docs/13-AWS-Deployment.md) - AWS infrastructure

## Deployment

### AWS Amplify (Recommended)

1. Push code to GitHub
2. Connect repository to AWS Amplify
3. Configure environment variables
4. Deploy automatically

See [docs/13-AWS-Deployment.md](docs/13-AWS-Deployment.md) for detailed AWS setup instructions.

## Role-Based Access Control

Each department has specific permissions:

| Department | View Clients | Edit Financial | Update Stages | Assign Files |
|-----------|--------------|----------------|---------------|--------------|
| Marketing | ✓ | ✗ | ✗ | ✓ |
| Accounts | ✓ | ✓ | ✗ | ✗ |
| Conveyancing | ✓ | ✗ | ✓ | ✗ |
| Litigation | ✓ | ✗ | ✓ (Lit only) | ✗ |
| HR | ✓ | ✗ | ✗ | ✓ |

## Contributing

1. Create a feature branch: `git checkout -b feature/your-feature`
2. Commit changes: `git commit -m "Add your feature"`
3. Push to branch: `git push origin feature/your-feature`
4. Open a Pull Request

See [docs/12-GitHub-Workflow.md](docs/12-GitHub-Workflow.md) for team workflow guidelines.

## License

Proprietary - All rights reserved

## Support

For issues and questions, contact the development team or refer to the comprehensive documentation in the [docs/](docs/) folder.

## System Requirements

- Node.js 18 or higher
- MySQL 8.0 or higher
- Modern web browser (Chrome, Firefox, Safari, Edge)
- 2GB RAM minimum
- 10GB disk space

## Security

- All passwords are hashed with bcryptjs
- NextAuth.js handles authentication
- RBAC enforced at API and UI levels
- Company data isolation via multi-tenancy
- SQL injection prevention via parameterized queries

## Performance

- Server-side rendering (SSR) with Next.js
- Static generation (SSG) where applicable
- Optimized native SQL queries (no ORM overhead)
- CDN delivery via CloudFront
- Lazy loading for heavy components
- Connection pooling with mysql2
