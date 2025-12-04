# Super Lawyer System

A unified, multi-tenant SaaS web application for law firms, built with Next.js 14 and Prisma ORM. This system integrates multiple departments (Marketing, POT/POC, Litigation, Accounts, HR, CO TAT) into one comprehensive case management platform.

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
- **Stage Tracking** - Monitor case progress across departments
- **Financial Management** - Quotations, payments, and billing

## Technology Stack

### Frontend
- **Next.js 14+** with App Router
- **React 18** with TypeScript
- **TailwindCSS** + **shadcn/ui** components
- **React Hook Form** + **Zod** for validation
- **TanStack Table** for data grids

### Backend
- **Next.js API Routes** (serverless)
- **Prisma ORM** with MySQL
- **NextAuth.js v5** for authentication
- **bcryptjs** for password security

### Database
- **MySQL 8.0+** (AWS RDS)
- 9 core tables with multi-tenant isolation

### Infrastructure (AWS)
- **AWS Amplify** - Hosting
- **AWS RDS MySQL** - Database
- **CloudFront** - CDN
- **S3** - File storage (optional)
- **CloudWatch** - Monitoring

## Project Structure

```
super-lawyer/
├── src/
│   ├── app/              # Next.js 14 App Router
│   │   ├── api/         # API routes
│   │   ├── (auth)/      # Auth pages
│   │   ├── dashboard/   # Dashboard
│   │   ├── files/       # File management
│   │   └── clients/     # Client management
│   ├── components/       # Reusable components
│   │   ├── ui/          # shadcn/ui components
│   │   ├── forms/       # Form components
│   │   └── tables/      # Table components
│   ├── lib/             # Utilities
│   │   ├── prisma.ts    # Prisma client
│   │   ├── auth.ts      # Auth config
│   │   └── utils.ts     # Helpers
│   └── types/           # TypeScript types
├── prisma/
│   ├── schema.prisma    # Database schema
│   └── seed.ts          # Seed data
├── docs/                # Full documentation (13 files)
├── public/              # Static assets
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
DATABASE_URL="mysql://user:password@localhost:3306/superlawyer"
NEXTAUTH_SECRET="your-secret-key"
NEXTAUTH_URL="http://localhost:3000"
```

4. Initialize the database:
```bash
npx prisma generate
npx prisma db push
npx prisma db seed
```

5. Run the development server:
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the application.

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint
- `npx prisma studio` - Open Prisma Studio (database GUI)
- `npx prisma db push` - Push schema changes to database
- `npx prisma db seed` - Seed database with sample data

## Database Schema

The system uses 9 core tables:

1. **Company** - Multi-tenant company data
2. **Subscription** - Feature flags and module licensing
3. **User** - Staff with RBAC
4. **Client** - Law firm clients
5. **Property** - Property details
6. **Financial** - Quotations and payments
7. **File** - Central case/file tracking
8. **StageMaster** - Stage definitions
9. **FileStage** - File progress tracking

See [docs/03-Database-Schema.md](docs/03-Database-Schema.md) for full schema details.

## Modules

The system offers 6 modules:

- **Marketing Module** - Lead tracking, client acquisition
- **POT/POC Module** - Property title transfers
- **Litigation Module** - Court cases, litigation tracking
- **Accounts Module** - Financial management, billing
- **HR Module** - Staff management
- **CO TAT Module** - TAT compliance, stage monitoring

Each module can be enabled/disabled per company via the Subscription table.

## Documentation

Comprehensive documentation is available in the [docs/](docs/) folder:

- [00-README.md](docs/00-README.md) - Documentation index
- [01-Tech-Stack.md](docs/01-Tech-Stack.md) - Technology stack details
- [02-Build-Flow.md](docs/02-Build-Flow.md) - 8-phase build guide
- [03-Database-Schema.md](docs/03-Database-Schema.md) - Full Prisma schema
- [04-API-Routes.md](docs/04-API-Routes.md) - API endpoints with RBAC
- [05-Frontend-Structure.md](docs/05-Frontend-Structure.md) - UI components
- [06-Authentication.md](docs/06-Authentication.md) - NextAuth.js setup
- [07-Excel-Import.md](docs/07-Excel-Import.md) - Excel import system
- [08-Seed-Data.md](docs/08-Seed-Data.md) - Database seeding
- [09-Deployment.md](docs/09-Deployment.md) - Deployment guide
- [10-Environment-Setup.md](docs/10-Environment-Setup.md) - Environment variables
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
| CO TAT | ✓ | ✗ | ✓ | ✗ |
| POT/POC | ✓ | ✗ | ✓ (POT only) | ✗ |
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
- SQL injection prevention via Prisma ORM

## Performance

- Server-side rendering (SSR) with Next.js
- Static generation (SSG) where applicable
- Optimized database queries with Prisma
- CDN delivery via CloudFront
- Lazy loading for heavy components
