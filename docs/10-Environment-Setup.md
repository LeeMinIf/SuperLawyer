# Environment Setup - Super Lawyer System

Complete guide to environment variables and configuration for all environments.

---

## 📋 Environment Files

### File Structure
```
.env                    # Local development (gitignored)
.env.local             # Local overrides (gitignored)
.env.example           # Template for developers (committed)
.env.production        # Production values (never commit)
```

---

## 🔧 .env.example

**File**: `.env.example`

Create this file in your repository root (safe to commit):

```env
# ============================================
# DATABASE
# ============================================
# Development: Local MySQL
# Production: PlanetScale, Railway, or DigitalOcean
DATABASE_URL="mysql://username:password@localhost:3306/super_lawyer"

# For PlanetScale (production):
# DATABASE_URL="mysql://username:password@aws.connect.psdb.cloud/super_lawyer?sslaccept=strict"

# For PostgreSQL (if using instead of MySQL):
# DATABASE_URL="postgresql://username:password@localhost:5432/super_lawyer"


# ============================================
# NEXTAUTH (AUTHENTICATION)
# ============================================
# Generate a secret: openssl rand -base64 32
NEXTAUTH_SECRET="your-super-secret-key-min-32-chars"

# Application URL
# Development: http://localhost:3000
# Production: https://yourdomain.com
NEXTAUTH_URL="http://localhost:3000"


# ============================================
# APPLICATION
# ============================================
NODE_ENV="development"
PORT="3000"


# ============================================
# OPTIONAL: EMAIL (Future feature)
# ============================================
# SMTP_HOST="smtp.gmail.com"
# SMTP_PORT="587"
# SMTP_USER="your-email@gmail.com"
# SMTP_PASSWORD="your-app-password"


# ============================================
# OPTIONAL: FILE STORAGE (Future feature)
# ============================================
# AWS_ACCESS_KEY_ID="your-access-key"
# AWS_SECRET_ACCESS_KEY="your-secret-key"
# AWS_REGION="ap-southeast-1"
# AWS_S3_BUCKET="super-lawyer-files"


# ============================================
# OPTIONAL: MONITORING
# ============================================
# SENTRY_DSN="https://xxx@xxx.ingest.sentry.io/xxx"
# SENTRY_AUTH_TOKEN="your-sentry-token"
```

---

## 🔐 .env (Development)

**File**: `.env`

Your actual development environment file (never commit):

```env
# Database - Local MySQL
DATABASE_URL="mysql://root:password@localhost:3306/super_lawyer"

# NextAuth
NEXTAUTH_SECRET="dev-secret-change-in-production"
NEXTAUTH_URL="http://localhost:3000"

# App
NODE_ENV="development"
```

---

## 🚀 Environment-Specific Values

### Local Development

```env
DATABASE_URL="mysql://root:password@localhost:3306/super_lawyer"
NEXTAUTH_SECRET="any-random-string-for-dev"
NEXTAUTH_URL="http://localhost:3000"
NODE_ENV="development"
```

---

### Staging/Preview

```env
DATABASE_URL="mysql://user:pass@staging-db.railway.app:3306/super_lawyer"
NEXTAUTH_SECRET="strong-random-secret-for-staging"
NEXTAUTH_URL="https://staging.yourdomain.com"
NODE_ENV="production"
```

---

### Production

```env
DATABASE_URL="mysql://user:pass@aws.connect.psdb.cloud/super_lawyer?sslaccept=strict"
NEXTAUTH_SECRET="very-strong-random-secret-for-production"
NEXTAUTH_URL="https://yourdomain.com"
NODE_ENV="production"
```

---

## 🔑 Generating Secrets

### NEXTAUTH_SECRET

**Method 1: OpenSSL**
```bash
openssl rand -base64 32
```

**Method 2: Node.js**
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

**Method 3: Online**
Visit: https://generate-secret.vercel.app/32

**Example output:**
```
xK9mP3nR7qT5wV8yA1bC4dE6fG8hJ0kL2mN5oP7qR9sT
```

---

## 🗄️ Database Connection Strings

### MySQL (Local)
```env
DATABASE_URL="mysql://username:password@localhost:3306/database_name"
```

### MySQL (PlanetScale)
```env
DATABASE_URL="mysql://username:password@aws.connect.psdb.cloud/database_name?sslaccept=strict"
```

### MySQL (Railway)
```env
DATABASE_URL="mysql://root:password@containers-us-west-123.railway.app:1234/railway"
```

### MySQL (DigitalOcean)
```env
DATABASE_URL="mysql://username:password@db-mysql-sgp1-12345.ondigitalocean.com:25060/defaultdb?sslmode=require"
```

### PostgreSQL (Supabase)
```env
DATABASE_URL="postgresql://postgres:password@db.xxxx.supabase.co:5432/postgres"
```

### PostgreSQL (Neon)
```env
DATABASE_URL="postgresql://username:password@ep-xxx.us-east-2.aws.neon.tech/neondb?sslmode=require"
```

---

## 🏗️ Platform-Specific Setup

### Vercel

#### Via Dashboard
1. Project Settings → Environment Variables
2. Add each variable
3. Select environment (Production, Preview, Development)

#### Via CLI
```bash
# Add secret
vercel env add NEXTAUTH_SECRET production

# Pull variables to local
vercel env pull .env.local

# List all variables
vercel env ls
```

---

### Railway

#### Via Dashboard
1. Project → Variables tab
2. Add Raw Editor or one-by-one

#### Via CLI
```bash
# Set variable
railway variables set DATABASE_URL="mysql://..."

# Link to project
railway link

# Pull variables
railway variables
```

---

### DigitalOcean App Platform

#### Via Dashboard
1. App Settings → App-Level Environment Variables
2. Add variables
3. Encrypt sensitive values

#### Via CLI
```bash
# Update app spec
doctl apps update <app-id> --spec app.yaml
```

---

### Docker Compose

**File**: `docker-compose.yml`

```yaml
version: '3.8'

services:
  app:
    build: .
    environment:
      - DATABASE_URL=${DATABASE_URL}
      - NEXTAUTH_SECRET=${NEXTAUTH_SECRET}
      - NEXTAUTH_URL=${NEXTAUTH_URL}
    env_file:
      - .env
```

Or use `.env` file automatically:

```bash
docker-compose --env-file .env.production up
```

---

## 🔍 Accessing Environment Variables

### Server Components (Recommended)
```typescript
// Direct access (server-side only)
const dbUrl = process.env.DATABASE_URL
const authSecret = process.env.NEXTAUTH_SECRET
```

### API Routes
```typescript
export async function GET(request: Request) {
  const dbUrl = process.env.DATABASE_URL
  // Use variables
}
```

### Client Components (Public Variables Only)
```typescript
// Must prefix with NEXT_PUBLIC_
// In .env:
// NEXT_PUBLIC_API_URL="https://api.example.com"

// In component:
const apiUrl = process.env.NEXT_PUBLIC_API_URL
```

**⚠️ Warning**: Never expose secrets in client components!

---

## ✅ Environment Variable Validation

### Runtime Validation

**File**: `src/lib/env.ts`

```typescript
// Validate required environment variables
const requiredEnvVars = [
  'DATABASE_URL',
  'NEXTAUTH_SECRET',
  'NEXTAUTH_URL',
] as const

for (const envVar of requiredEnvVars) {
  if (!process.env[envVar]) {
    throw new Error(`Missing required environment variable: ${envVar}`)
  }
}

// Export typed env object
export const env = {
  DATABASE_URL: process.env.DATABASE_URL!,
  NEXTAUTH_SECRET: process.env.NEXTAUTH_SECRET!,
  NEXTAUTH_URL: process.env.NEXTAUTH_URL!,
  NODE_ENV: process.env.NODE_ENV || 'development',
} as const

// Type-safe access
// import { env } from '@/lib/env'
// const dbUrl = env.DATABASE_URL
```

### Using Zod (Advanced)

```typescript
import { z } from 'zod'

const envSchema = z.object({
  DATABASE_URL: z.string().url(),
  NEXTAUTH_SECRET: z.string().min(32),
  NEXTAUTH_URL: z.string().url(),
  NODE_ENV: z.enum(['development', 'production', 'test']),
})

export const env = envSchema.parse(process.env)
```

---

## 🔒 Security Best Practices

### 1. Never Commit Secrets
```bash
# .gitignore should include:
.env
.env.local
.env.production
.env*.local
```

### 2. Rotate Secrets Regularly
```bash
# Generate new NEXTAUTH_SECRET
openssl rand -base64 32

# Update in all environments
```

### 3. Use Different Secrets Per Environment
```
Development:  dev-secret-xxx
Staging:      staging-secret-xxx
Production:   prod-secret-xxx
```

### 4. Encrypt Sensitive Values
- Use platform encryption (Vercel, Railway)
- Use secret management (AWS Secrets Manager, HashiCorp Vault)

### 5. Limit Access
- Only give access to required team members
- Use role-based access control on platform

---

## 🧪 Testing Environment Setup

### Test if Variables are Loaded
```typescript
// src/app/api/test-env/route.ts
import { NextResponse } from "next/server"

export async function GET() {
  return NextResponse.json({
    DATABASE_URL: !!process.env.DATABASE_URL,
    NEXTAUTH_SECRET: !!process.env.NEXTAUTH_SECRET,
    NEXTAUTH_URL: process.env.NEXTAUTH_URL,
    NODE_ENV: process.env.NODE_ENV,
  })
}
```

Visit: `http://localhost:3000/api/test-env`

---

## 🔧 Common Issues

### Issue 1: Variables Not Loading

**Solution:**
```bash
# Restart dev server
npm run dev

# Or use dotenv explicitly
# Add to next.config.ts:
import dotenv from 'dotenv'
dotenv.config()
```

---

### Issue 2: Database Connection Failed

**Check:**
```bash
# Test connection string format
# MySQL:
mysql://user:pass@host:port/db

# PostgreSQL:
postgresql://user:pass@host:port/db

# Test connection
npx prisma db push
```

---

### Issue 3: NEXTAUTH_SECRET Missing

**Error:**
```
[next-auth][error] NO_SECRET
```

**Solution:**
```bash
# Generate secret
openssl rand -base64 32

# Add to .env
NEXTAUTH_SECRET="generated-secret-here"
```

---

### Issue 4: Wrong NEXTAUTH_URL

**Symptoms:**
- Redirects fail
- Auth doesn't work in production

**Solution:**
```env
# Development
NEXTAUTH_URL="http://localhost:3000"

# Production (no trailing slash!)
NEXTAUTH_URL="https://yourdomain.com"
```

---

## 📋 Environment Checklist

### Development Setup
- [ ] `.env` file created
- [ ] `DATABASE_URL` points to local database
- [ ] `NEXTAUTH_SECRET` generated
- [ ] `NEXTAUTH_URL` set to `http://localhost:3000`
- [ ] Can connect to database
- [ ] Can login to app

### Production Setup
- [ ] All environment variables added to hosting platform
- [ ] `DATABASE_URL` points to production database
- [ ] Strong `NEXTAUTH_SECRET` generated
- [ ] `NEXTAUTH_URL` set to production domain
- [ ] `NODE_ENV` set to `production`
- [ ] Database schema pushed
- [ ] Seed data added (if needed)
- [ ] App builds successfully
- [ ] Can login to production app

---

## 📝 Quick Reference

### Required Variables
```env
DATABASE_URL         # Database connection string
NEXTAUTH_SECRET      # Auth secret (min 32 chars)
NEXTAUTH_URL         # App URL
NODE_ENV             # development | production
```

### Optional Variables
```env
PORT                 # Server port (default: 3000)
SMTP_HOST           # Email server (future)
SMTP_PORT           # Email port (future)
AWS_ACCESS_KEY_ID   # File storage (future)
SENTRY_DSN          # Error tracking (future)
```

---

## 🔄 Updating Environment Variables

### Local Development
```bash
# Edit .env file
nano .env

# Restart dev server
npm run dev
```

### Vercel
```bash
# Via CLI
vercel env rm VARIABLE_NAME production
vercel env add VARIABLE_NAME production

# Via dashboard
# Settings → Environment Variables → Edit
```

### Railway
```bash
# Via CLI
railway variables set VARIABLE_NAME="new-value"

# Via dashboard
# Variables tab → Edit
```

---

## 📚 Additional Resources

- [Next.js Environment Variables Docs](https://nextjs.org/docs/app/building-your-application/configuring/environment-variables)
- [NextAuth.js Configuration](https://next-auth.js.org/configuration/options)
- [Prisma Connection URLs](https://www.prisma.io/docs/reference/database-reference/connection-urls)
- [Vercel Environment Variables](https://vercel.com/docs/concepts/projects/environment-variables)

---

**Related Documentation:**
- Deployment guide: [09-Deployment.md](09-Deployment.md)
- Build flow: [02-Build-Flow.md](02-Build-Flow.md)
- Database setup: [03-Database-Schema.md](03-Database-Schema.md)
