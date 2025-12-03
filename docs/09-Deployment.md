# Deployment Guide - Super Lawyer System

Complete guide to deploying the Super Lawyer System to production.

---

## 🎯 Deployment Options

### Recommended: Vercel + PlanetScale
- ✅ Free tier available
- ✅ Zero configuration
- ✅ Automatic deployments
- ✅ Built for Next.js
- ✅ Global CDN

### Alternative: Railway
- ✅ All-in-one platform
- ✅ Database + App hosting
- ✅ Simple pricing ($5-20/month)
- ✅ Good for monolithic apps

### Alternative: DigitalOcean
- ✅ More control
- ✅ VPS or App Platform
- ✅ Predictable pricing
- ✅ Good for scaling

---

## 🚀 Option 1: Vercel + PlanetScale (Recommended)

### Step 1: Prepare Repository

```bash
# Initialize git (if not done)
git init

# Add .gitignore
echo "node_modules
.next
.env
.env.local
*.log" > .gitignore

# Commit code
git add .
git commit -m "Initial commit"

# Create GitHub repo and push
git remote add origin https://github.com/yourusername/super-lawyer.git
git branch -M main
git push -u origin main
```

---

### Step 2: Setup PlanetScale Database

#### A. Create Account
1. Visit https://planetscale.com
2. Sign up (free tier available)
3. Create new database: `super-lawyer`

#### B. Get Connection String

```bash
# Install PlanetScale CLI (optional)
brew install planetscale/tap/pscale

# Or use web interface
# Go to database → Settings → Passwords
# Create new password for "production" branch
```

Copy connection string:
```
mysql://username:password@aws.connect.psdb.cloud/super-lawyer?sslaccept=strict
```

#### C. Update Prisma for PlanetScale

**File**: `prisma/schema.prisma`

```prisma
datasource db {
  provider = "mysql"
  url      = env("DATABASE_URL")
  relationMode = "prisma"  // Important for PlanetScale
}

generator client {
  provider = "prisma-client-js"
}

// ... rest of schema
```

#### D. Push Schema to PlanetScale

```bash
# Set DATABASE_URL to PlanetScale connection string
export DATABASE_URL="mysql://username:password@aws.connect.psdb.cloud/super-lawyer?sslaccept=strict"

# Push schema (don't use migrations with PlanetScale)
npx prisma db push

# Generate Prisma Client
npx prisma generate
```

---

### Step 3: Deploy to Vercel

#### A. Install Vercel CLI (Optional)

```bash
npm i -g vercel
```

#### B. Deploy via Web Interface

1. Visit https://vercel.com
2. Sign in with GitHub
3. Click "New Project"
4. Import your repository
5. Configure settings:

**Framework Preset**: Next.js
**Root Directory**: ./
**Build Command**: `npm run build`
**Output Directory**: (leave default)

#### C. Add Environment Variables

In Vercel dashboard → Settings → Environment Variables:

```env
# Database
DATABASE_URL=mysql://username:password@aws.connect.psdb.cloud/super-lawyer?sslaccept=strict

# NextAuth
NEXTAUTH_SECRET=your-production-secret-here
NEXTAUTH_URL=https://your-app.vercel.app

# Node Environment
NODE_ENV=production
```

Generate NEXTAUTH_SECRET:
```bash
openssl rand -base64 32
```

#### D. Deploy

```bash
# Option 1: Via CLI
vercel --prod

# Option 2: Via Git Push
git push origin main
# Vercel auto-deploys on push
```

#### E. Run Database Seed (Production)

```bash
# Set production DATABASE_URL locally
export DATABASE_URL="your-production-url"

# Run seed
npx prisma db seed

# Or via Vercel CLI
vercel env pull
npx prisma db seed
```

---

### Step 4: Post-Deployment Checks

```bash
# Visit your app
open https://your-app.vercel.app

# Test login
# Email: admin@superlawyer.com
# Password: admin123

# Check logs
vercel logs
```

---

## 🚢 Option 2: Railway (All-in-One)

### Step 1: Create Railway Account

1. Visit https://railway.app
2. Sign up with GitHub
3. Create new project

---

### Step 2: Add MySQL Database

1. In Railway project → Add Service → Database → MySQL
2. Copy connection string from Variables tab

Example:
```
mysql://root:password@containers-us-west-123.railway.app:1234/railway
```

---

### Step 3: Deploy Application

#### A. Connect GitHub Repository

1. Add Service → GitHub Repo
2. Select your repository
3. Railway auto-detects Next.js

#### B. Configure Environment Variables

In Railway → Variables tab:

```env
DATABASE_URL=mysql://root:password@containers-us-west-123.railway.app:1234/railway
NEXTAUTH_SECRET=your-secret-here
NEXTAUTH_URL=https://your-app.up.railway.app
NODE_ENV=production
PORT=3000
```

#### C. Configure Build Settings

Railway usually auto-detects, but you can override:

**Build Command**: `npm run build`
**Start Command**: `npm start`

---

### Step 4: Setup Database

```bash
# Install Railway CLI
npm i -g @railway/cli

# Login
railway login

# Link to project
railway link

# Push schema
railway run npx prisma db push

# Seed database
railway run npx prisma db seed
```

---

### Step 5: Deploy

Railway auto-deploys on git push:

```bash
git push origin main
```

Or manually trigger in Railway dashboard.

---

## 🌊 Option 3: DigitalOcean App Platform

### Step 1: Create DO Account

1. Visit https://www.digitalocean.com
2. Create account
3. Go to Apps

---

### Step 2: Create Managed MySQL Database

1. Databases → Create Database
2. Choose MySQL 8
3. Select region
4. Choose plan (starts at $15/month)

---

### Step 3: Create App

1. Apps → Create App
2. Connect GitHub repository
3. Configure:

**Type**: Web Service
**Build Command**: `npm run build`
**Run Command**: `npm start`
**HTTP Port**: 3000

---

### Step 4: Environment Variables

Add in App Platform → Settings → Environment Variables:

```env
DATABASE_URL=mysql://user:password@db-mysql-host.ondigitalocean.com:25060/defaultdb?sslmode=require
NEXTAUTH_SECRET=your-secret
NEXTAUTH_URL=https://your-app.ondigitalocean.app
NODE_ENV=production
```

---

### Step 5: Deploy

App Platform auto-deploys on push to main branch.

---

## 🔧 Build Configuration

### package.json Scripts

```json
{
  "scripts": {
    "dev": "next dev",
    "build": "prisma generate && next build",
    "start": "next start",
    "lint": "next lint",
    "postinstall": "prisma generate"
  }
}
```

---

### next.config.ts

```typescript
import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  // Output standalone for Docker/self-hosting
  output: process.env.BUILD_STANDALONE ? "standalone" : undefined,

  // Image optimization
  images: {
    domains: [],
  },

  // Security headers
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          {
            key: "X-DNS-Prefetch-Control",
            value: "on",
          },
          {
            key: "X-Frame-Options",
            value: "DENY",
          },
          {
            key: "X-Content-Type-Options",
            value: "nosniff",
          },
          {
            key: "Referrer-Policy",
            value: "strict-origin-when-cross-origin",
          },
        ],
      },
    ]
  },
}

export default nextConfig
```

---

## 🐳 Option 4: Docker (Self-Hosted)

### Dockerfile

```dockerfile
FROM node:20-alpine AS base

# Install dependencies only when needed
FROM base AS deps
RUN apk add --no-cache libc6-compat
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

# Rebuild the source code only when needed
FROM base AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .

# Generate Prisma Client
RUN npx prisma generate

# Build Next.js
RUN npm run build

# Production image
FROM base AS runner
WORKDIR /app

ENV NODE_ENV production

RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static
COPY --from=builder /app/node_modules/.prisma ./node_modules/.prisma

USER nextjs

EXPOSE 3000

ENV PORT 3000

CMD ["node", "server.js"]
```

### docker-compose.yml

```yaml
version: '3.8'

services:
  app:
    build: .
    ports:
      - "3000:3000"
    environment:
      - DATABASE_URL=mysql://root:password@db:3306/superlawyer
      - NEXTAUTH_SECRET=your-secret
      - NEXTAUTH_URL=http://localhost:3000
    depends_on:
      - db

  db:
    image: mysql:8
    restart: always
    environment:
      MYSQL_ROOT_PASSWORD: password
      MYSQL_DATABASE: superlawyer
    ports:
      - "3306:3306"
    volumes:
      - db_data:/var/lib/mysql

volumes:
  db_data:
```

### Deploy Docker

```bash
# Build
docker-compose build

# Run
docker-compose up -d

# Push schema
docker-compose exec app npx prisma db push

# Seed
docker-compose exec app npx prisma db seed
```

---

## 📊 Production Checklist

### Pre-Deployment
- [ ] All environment variables configured
- [ ] Database schema pushed
- [ ] Seed data added (if needed)
- [ ] Build succeeds locally
- [ ] All tests passing

### Security
- [ ] NEXTAUTH_SECRET is strong and unique
- [ ] Database credentials secured
- [ ] HTTPS enabled
- [ ] CORS configured properly
- [ ] Rate limiting considered

### Performance
- [ ] Images optimized
- [ ] Database indexes created
- [ ] Caching strategy implemented
- [ ] CDN configured (Vercel does this)

### Monitoring
- [ ] Error tracking setup (Sentry)
- [ ] Analytics configured
- [ ] Logging enabled
- [ ] Uptime monitoring

---

## 🔍 Troubleshooting

### Build Failures

```bash
# Check Prisma generation
npx prisma generate

# Check Next.js build
npm run build

# Clear cache
rm -rf .next node_modules
npm install
```

### Database Connection Issues

```bash
# Test connection
npx prisma db push

# Check connection string format
# MySQL: mysql://user:pass@host:port/db
# PostgreSQL: postgresql://user:pass@host:port/db

# Enable SSL if required
?sslaccept=strict  # PlanetScale
?sslmode=require   # DigitalOcean
```

### Deployment Errors

```bash
# Check Vercel logs
vercel logs

# Check Railway logs
railway logs

# Check environment variables
vercel env ls
```

---

## 🔄 CI/CD Setup

### GitHub Actions

**File**: `.github/workflows/deploy.yml`

```yaml
name: Deploy to Production

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest

    steps:
      - uses: actions/checkout@v3

      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '20'

      - name: Install dependencies
        run: npm ci

      - name: Generate Prisma Client
        run: npx prisma generate

      - name: Run linter
        run: npm run lint

      - name: Build
        run: npm run build

      - name: Deploy to Vercel
        uses: amondnet/vercel-action@v20
        with:
          vercel-token: ${{ secrets.VERCEL_TOKEN }}
          vercel-org-id: ${{ secrets.VERCEL_ORG_ID }}
          vercel-project-id: ${{ secrets.VERCEL_PROJECT_ID }}
          vercel-args: '--prod'
```

---

## 📈 Scaling Considerations

### Database
- PlanetScale: Auto-scales, pay for storage
- Railway: Upgrade plan for more resources
- Self-hosted: Add read replicas

### Application
- Vercel: Auto-scales serverless functions
- Railway: Vertical scaling available
- Docker: Use load balancer + multiple containers

### File Storage
- For document uploads, use:
  - Vercel Blob
  - AWS S3
  - DigitalOcean Spaces

---

## 💰 Cost Estimates

### Free Tier (Development)
- Vercel: Free
- PlanetScale: Free (5GB storage)
- **Total: $0/month**

### Small Production (~100 users)
- Vercel Pro: $20/month
- PlanetScale Scaler: $29/month
- **Total: ~$49/month**

### Medium Production (~1000 users)
- Vercel Pro: $20/month
- PlanetScale Scaler Pro: $39/month
- Vercel Blob: ~$5/month
- **Total: ~$64/month**

### Railway Alternative
- Railway Pro: $20-40/month (all-in-one)

---

## 🎓 Post-Deployment

### User Training
1. Create user accounts
2. Import existing data
3. Train staff on system
4. Setup support process

### Monitoring Setup
```bash
# Add Sentry for error tracking
npm install @sentry/nextjs

# Add analytics
npm install @vercel/analytics
```

### Backup Strategy
- PlanetScale: Automatic backups
- Railway: Manual backup via mysqldump
- Regular database exports

---

**Related Documentation:**
- Environment setup: [10-Environment-Setup.md](10-Environment-Setup.md)
- Database schema: [03-Database-Schema.md](03-Database-Schema.md)
- Build flow: [02-Build-Flow.md](02-Build-Flow.md)
