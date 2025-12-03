# Tech Stack - Super Lawyer System

## 🎯 Confirmed Technology Stack

Based on project requirements and team preferences, here's the complete tech stack:

## Frontend

### Core Framework
- **Next.js 14+** (App Router)
  - React-based framework
  - Server-side rendering (SSR)
  - API routes included
  - File-based routing
  - Built-in optimization

### UI & Styling
- **TailwindCSS** - Utility-first CSS framework
- **shadcn/ui** - High-quality React components
  - Built on Radix UI primitives
  - Fully customizable
  - Accessible by default
  - Copy-paste components (not npm package)

### Form Handling
- **React Hook Form** - Performance-focused form library
- **Zod** - TypeScript-first schema validation

### Data Tables
- **TanStack Table (React Table)** - Headless table library
  - Sorting, filtering, pagination
  - Fully customizable

### Icons
- **Lucide React** - Beautiful, consistent icons

### Date Handling
- **date-fns** - Modern date utility library

---

## Backend

### Runtime & Framework
- **Next.js API Routes** (Option A - Recommended)
  - Built into Next.js
  - Same codebase as frontend
  - TypeScript support
  - Serverless-ready

- **Node.js + Express** (Option B - Separate)
  - Independent backend
  - More flexibility
  - Traditional REST API

### ORM (Object-Relational Mapping)
- **Prisma**
  - Type-safe database client
  - Auto-generated types
  - Migration system
  - Supports MySQL, PostgreSQL
  - Excellent developer experience

### Authentication
- **NextAuth.js v5** (Auth.js)
  - Session management
  - JWT support
  - Multiple providers support
  - Built for Next.js
  - Role-based access control (RBAC)

### Password Security
- **bcryptjs** - Password hashing

---

## Database

### Primary Database
- **MySQL 8.0+**
  - Relational database
  - Wide hosting support
  - Excellent performance
  - JSON field support

### Alternative (if preferred)
- **PostgreSQL 14+**
  - More advanced features
  - Better JSON support
  - JSONB fields
  - (Original spec was written for PostgreSQL)

### Database Hosting
**AWS RDS MySQL (Primary Choice)** ⭐
- **AWS RDS MySQL 8.0+** - Managed database service
  - Automated backups and point-in-time recovery
  - Multi-AZ deployment for high availability
  - Automatic scaling and monitoring
  - Security groups and encryption at rest
  - Free tier: 750 hours/month db.t3.micro for 12 months
  - Production: ~$15-30/month (db.t3.small instance)
  - Region: ap-southeast-1 (Singapore) recommended

---

## File Processing

### Excel Import/Export
- **xlsx (SheetJS)** - Excel file processing
  - Read .xlsx, .xls files
  - Convert to JSON
  - Generate Excel files

### CSV Handling
- Built into `xlsx` library
- Native Node.js support

---

## Development Tools

### Language
- **TypeScript** - Type-safe JavaScript
  - Better IDE support
  - Catch errors early
  - Self-documenting code

### Linting & Formatting
- **ESLint** - Code quality
- **Prettier** (optional) - Code formatting

### Version Control
- **Git** - Source control
- **GitHub** - Repository hosting

---

## Deployment & Hosting

### Primary Setup: AWS Infrastructure ⭐

**AWS Amplify + RDS (Recommended)**
```
Frontend/Backend: AWS Amplify (hosts Next.js app + API routes)
Database:         AWS RDS MySQL
File Storage:     AWS S3 (optional)
CDN:              CloudFront (auto-configured)
DNS:              Route 53 (optional)

Benefits:
- Full Next.js support (SSR, API routes, middleware)
- Managed infrastructure
- Auto-scaling
- Built-in monitoring
- Seamless AWS integration

Cost:
- Free Tier (12 months): ~$5-10/month
- Production: ~$30-55/month
```

**Architecture:**
```
Client Browser
     ↓
CloudFront CDN (global)
     ↓
AWS Amplify (Next.js app)
     ↓
AWS RDS MySQL (database)
     ↓
AWS S3 (file storage - optional)
```

### Alternative Deployment Options

**Option B: Railway (All-in-One)**
```
Frontend/Backend: Railway (Next.js app)
Database:         Railway MySQL
Cost:             $20-40/month
```

**Option C: Traditional VPS**
```
Frontend/Backend: VPS (DigitalOcean, Linode)
Database:         Managed MySQL or on same VPS
Cost:             $12 - $30/month
```

### Why AWS Over Other Platforms?

#### Why AWS Instead of Vercel?
- **Full control**: You own the infrastructure
- **Cost predictability**: AWS pricing is more transparent
- **Integration**: Amplify + RDS + S3 work seamlessly together
- **Scalability**: Better for enterprise clients
- **Regional deployment**: Choose Singapore (ap-southeast-1) for better latency

#### Why NOT Netlify?
- Limited Next.js server feature support
- API routes have restrictions
- Not designed for full-stack Next.js apps
- Better suited for static sites only

#### Why NOT cPanel?
- cPanel designed for PHP/WordPress hosting
- Limited Node.js support
- No serverless capabilities
- Not suitable for modern React/Next.js frameworks

---

## Additional Services

### File Storage (Future)
If you need to store documents (PDFs, images):
- **AWS S3** ⭐ Recommended - Industry standard, integrates with Amplify
- **Cloudinary** - Image optimization and CDN
- **UploadThing** - Developer-friendly alternative

### Email (Future)
For notifications, reports:
- **Resend** - Modern email API
- **SendGrid** - Established service
- **Postmark** - Transaction emails

### Monitoring (Future)
- **AWS CloudWatch** ⭐ Recommended - Built-in AWS monitoring
- **Sentry** - Error tracking and performance monitoring
- **LogRocket** - Session replay and debugging

---

## Development Environment

### Required Software
```bash
Node.js: v18.17+ or v20+
npm: v9+ (or yarn, pnpm)
Git: Latest version
Code Editor: VS Code (recommended)
```

### VS Code Extensions (Recommended)
- ESLint
- Prisma
- Tailwind CSS IntelliSense
- TypeScript and JavaScript Language Features
- GitLens

---

## Package Manager

**Recommended: npm** (comes with Node.js)

Alternatives:
- **pnpm** - Faster, disk-efficient
- **yarn** - Facebook's package manager

---

## Final Recommended Stack

```yaml
Frontend:         Next.js 14 + React 18
Styling:          TailwindCSS + shadcn/ui
Backend:          Next.js API Routes
ORM:              Prisma
Database:         MySQL 8.0+
Auth:             NextAuth.js v5
Language:         TypeScript
Hosting:          AWS Amplify (app) + AWS RDS MySQL (database)
File Storage:     AWS S3 (optional)
CDN:              CloudFront (auto-configured)
File Processing:  xlsx (SheetJS)
Icons:            Lucide React
Forms:            React Hook Form + Zod
Tables:           TanStack Table
Monitoring:       AWS CloudWatch
```

### Why This Stack?

✅ **Modern**: Latest stable versions
✅ **Type-Safe**: TypeScript + Prisma
✅ **Fast Development**: Great DX, hot reload
✅ **Production-Ready**: Battle-tested tools
✅ **Cost-Effective**: Free tier available
✅ **Scalable**: Grows with your needs
✅ **Well-Documented**: Excellent community support
✅ **Mobile-First**: Responsive by default

---

## Cost Breakdown (Monthly)

### Development / Free Tier (First 12 Months)
- AWS Amplify: 1,000 build minutes/month free
- AWS RDS: 750 hours/month db.t3.micro free
- AWS S3: 5GB storage free
- GitHub: Free tier
**Total: ~$5-10/month** (minimal overages)

### Production (Small - Up to 100 users)
- AWS Amplify: ~$15/month (build minutes + hosting)
- AWS RDS MySQL: ~$15/month (db.t3.micro)
- AWS S3: ~$5/month (storage)
- CloudFront: Included with Amplify
**Total: ~$30-40/month**

### Production (Medium - Up to 1,000 users)
- AWS Amplify: ~$20/month
- AWS RDS MySQL: ~$30/month (db.t3.small)
- AWS S3: ~$10/month
- CloudWatch: ~$5/month
**Total: ~$60-70/month**

---

## Next Steps

1. Read [02-Build-Flow.md](02-Build-Flow.md) for setup instructions
2. Review [03-Database-Schema.md](03-Database-Schema.md) for database design
3. Check [10-Environment-Setup.md](10-Environment-Setup.md) for configuration

---

**Note**: This stack is flexible. You can swap MySQL for PostgreSQL, use separate Node.js backend instead of Next.js API routes, or choose different hosting. The core architecture remains the same.
