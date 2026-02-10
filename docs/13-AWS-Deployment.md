# AWS Deployment Guide - Super Lawyer System

Complete guide to deploying the Super Lawyer System on AWS infrastructure.

---

## 🎯 AWS Architecture Overview

```
┌─────────────────────────────────────────────────────┐
│                    AWS Cloud                         │
├─────────────────────────────────────────────────────┤
│                                                      │
│  ┌──────────────────┐      ┌──────────────────┐   │
│  │  AWS Amplify     │      │    AWS RDS       │   │
│  │  (Frontend +     │─────▶│    (MySQL)       │   │
│  │   Backend)       │      │                  │   │
│  │                  │      │  - Multi-AZ      │   │
│  │  - Next.js App   │      │  - Auto Backup   │   │
│  │  - API Routes    │      │  - Encrypted     │   │
│  │  - SSR/SSG       │      │                  │   │
│  └──────────────────┘      └──────────────────┘   │
│           │                                         │
│           ▼                                         │
│  ┌──────────────────┐      ┌──────────────────┐   │
│  │  CloudFront CDN  │      │   S3 Bucket      │   │
│  │  (Global Cache)  │      │   (File Storage) │   │
│  └──────────────────┘      └──────────────────┘   │
│                                                      │
│  ┌──────────────────────────────────────────────┐  │
│  │  Route 53 (DNS)                              │  │
│  │  yourdomain.com → CloudFront → Amplify      │  │
│  └──────────────────────────────────────────────┘  │
│                                                      │
└─────────────────────────────────────────────────────┘
```

---

## 📦 AWS Services Used

| Service | Purpose | Cost (Estimate) |
|---------|---------|-----------------|
| **AWS Amplify** | Host Next.js app (frontend + backend) | ~$15-20/month |
| **AWS RDS MySQL** | Database (managed) | ~$15-30/month |
| **S3** | File storage (optional) | ~$1-5/month |
| **CloudFront** | CDN (auto with Amplify) | Included |
| **Route 53** | DNS management | $0.50/month |
| **Total** | | **~$30-55/month** |

---

## 🚀 Step-by-Step Deployment

### Phase 1: AWS Account Setup

#### 1. Create AWS Account
1. Go to https://aws.amazon.com
2. Click "Create an AWS Account"
3. Follow signup process
4. Add payment method
5. Choose **Free Tier** for 12 months

#### 2. Setup IAM User (Security Best Practice)
```bash
# Don't use root account for deployment
# Create IAM user with necessary permissions

1. Go to IAM Console
2. Create new user: "amplify-deployer"
3. Attach policies:
   - AdministratorAccess-Amplify
   - AmazonRDSFullAccess
   - AmazonS3FullAccess
4. Create access keys
5. Save credentials securely
```

---

### Phase 2: Database Setup (AWS RDS)

#### Step 1: Create RDS MySQL Instance

**Via AWS Console:**

1. **Go to RDS Console**
   - Services → Database → RDS

2. **Create Database**
   - Choose: MySQL
   - Version: 8.0.35 (or latest)
   - Template: **Free tier** (for testing) or **Production**

3. **Settings**
   ```
   DB Instance Identifier: super-lawyer-db
   Master Username: admin
   Master Password: [Create strong password]
   Confirm Password: [Same password]
   ```

4. **Instance Configuration**
   ```
   Free Tier: db.t3.micro (1 vCPU, 1 GB RAM)
   Production: db.t3.small (2 vCPU, 2 GB RAM)

   Storage: 20 GB (General Purpose SSD)
   Auto-scaling: Enable (max 100 GB)
   ```

5. **Connectivity**
   ```
   VPC: Default VPC
   Subnet: Default
   Public Access: Yes (for initial setup)
   VPC Security Group: Create new
   Security Group Name: super-lawyer-db-sg
   ```

6. **Database Authentication**
   ```
   Password authentication
   ```

7. **Additional Configuration**
   ```
   Initial Database Name: super_lawyer
   Backup Retention: 7 days
   Encryption: Enable
   ```

8. **Create Database** (takes 5-10 minutes)

#### Step 2: Configure Security Group

1. Go to **EC2 → Security Groups**
2. Find `super-lawyer-db-sg`
3. **Edit Inbound Rules:**
   ```
   Type: MySQL/Aurora
   Port: 3306
   Source:
     - Your IP (for testing)
     - Amplify CIDR (for production) - will add later
   ```

#### Step 3: Get Connection Details

```
Endpoint: super-lawyer-db.xxxxx.ap-southeast-1.rds.amazonaws.com
Port: 3306
Username: admin
Password: [your password]
Database: super_lawyer
```

**Connection String:**
```
mysql://admin:PASSWORD@super-lawyer-db.xxxxx.ap-southeast-1.rds.amazonaws.com:3306/super_lawyer
```

---

### Phase 3: Deploy Application (AWS Amplify)

#### Step 1: Prepare Your Code

```bash
# Ensure code is pushed to GitHub
git add .
git commit -m "feat: prepare for AWS deployment"
git push origin main
```

#### Step 2: Create Amplify App

1. **Go to AWS Amplify Console**
   - Services → AWS Amplify

2. **Get Started**
   - Click "Get Started" under Amplify Hosting

3. **Connect Repository**
   - Choose: GitHub
   - Authorize AWS Amplify
   - Select Repository: `your-org/super-lawyer`
   - Select Branch: `main`

4. **Configure Build Settings**

   Amplify will auto-detect Next.js. Verify this config:

   ```yaml
   version: 1
   frontend:
     phases:
       preBuild:
         commands:
           - npm ci --legacy-peer-deps
       build:
         commands:
           - npm run build
     artifacts:
       baseDirectory: .next
       files:
         - '**/*'
     cache:
       paths:
         - node_modules/**/*
         - .next/cache/**/*
   ```

   > **Note**: This project uses native MySQL with mysql2 driver (no Prisma ORM), so no `prisma generate` step is needed.

5. **Add Environment Variables**

   Click "Advanced Settings" → "Environment Variables"

   Add these:
   ```
   DATABASE_URL=mysql://admin:PASSWORD@super-lawyer-db.xxxxx.ap-southeast-1.rds.amazonaws.com:3306/super_lawyer

   NEXTAUTH_SECRET=[generate with: openssl rand -base64 32]

   NEXTAUTH_URL=https://main.xxxxx.amplifyapp.com (will update with custom domain)

   NODE_ENV=production
   ```

6. **Save and Deploy**
   - Review settings
   - Click "Save and Deploy"
   - Wait for deployment (5-10 minutes)

#### Step 3: Run Database Setup (Schema + Seed)

> **Note**: This project uses native MySQL with mysql2 driver (no Prisma ORM).
> Database setup is done via SQL files in `database/adin_database/`.

**Option A: Via MySQL Workbench (Recommended)**
```bash
1. Open MySQL Workbench
2. Connect to your AWS RDS instance:
   - Host: super-lawyer-db.xxxxx.ap-southeast-1.rds.amazonaws.com
   - Port: 3306
   - Username: admin
   - Password: [your password]

3. Run the schema file:
   - File → Open SQL Script
   - Open: database/adin_database/schema-adin.sql
   - Execute (⚡ button)

4. Run the seed file:
   - File → Open SQL Script
   - Open: database/adin_database/seed-adin-FIXED.sql
   - Execute (⚡ button)
```

**Option B: Via Command Line (mysql client)**
```bash
# Connect to RDS and run schema
mysql -h super-lawyer-db.xxxxx.ap-southeast-1.rds.amazonaws.com \
      -u admin -p super_lawyer < database/adin_database/schema-adin.sql

# Run seed data
mysql -h super-lawyer-db.xxxxx.ap-southeast-1.rds.amazonaws.com \
      -u admin -p super_lawyer < database/adin_database/seed-adin-FIXED.sql
```

**Option C: Via DBeaver or HeidiSQL**
```bash
1. Create new connection to AWS RDS MySQL
2. Open and execute schema-adin.sql
3. Open and execute seed-adin-FIXED.sql
```

---

### Phase 4: Configure Custom Domain (Optional)

#### With Route 53 (AWS DNS)

1. **Buy Domain in Route 53** (or transfer existing)
   - Route 53 → Domains → Register Domain
   - Example: `superlawyer.com`
   - Cost: ~$12/year

2. **Add Custom Domain in Amplify**
   - Amplify Console → Your App → Domain Management
   - Add Domain: `superlawyer.com`
   - Amplify auto-configures SSL certificate (free)
   - Wait for DNS propagation (5-30 minutes)

3. **Update Environment Variables**
   ```
   NEXTAUTH_URL=https://superlawyer.com
   ```

4. **Redeploy**
   - Amplify auto-redeploys on env var change

---

### Phase 5: Setup File Storage (S3) - Optional

**For file uploads (PDFs, documents):**

#### Step 1: Create S3 Bucket

```bash
1. Go to S3 Console
2. Create Bucket
   Name: super-lawyer-files-[random-id]
   Region: ap-southeast-1 (same as RDS)

3. Block Public Access:
   - Uncheck "Block all public access"
   - Only for specific files

4. Bucket Versioning: Enable

5. Encryption: Enable (SSE-S3)

6. Create Bucket
```

#### Step 2: Configure CORS

```json
[
  {
    "AllowedHeaders": ["*"],
    "AllowedMethods": ["GET", "PUT", "POST", "DELETE"],
    "AllowedOrigins": ["https://superlawyer.com"],
    "ExposeHeaders": ["ETag"]
  }
]
```

#### Step 3: Add IAM Policy for Amplify

Create policy to allow Amplify to upload to S3:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": [
        "s3:PutObject",
        "s3:GetObject",
        "s3:DeleteObject"
      ],
      "Resource": "arn:aws:s3:::super-lawyer-files-*/*"
    }
  ]
}
```

#### Step 4: Add to Environment Variables

```
AWS_S3_BUCKET=super-lawyer-files-[random-id]
AWS_REGION=ap-southeast-1
AWS_ACCESS_KEY_ID=[from IAM]
AWS_SECRET_ACCESS_KEY=[from IAM]
```

---

## 🔒 Security Configuration

### 1. Database Security

**Update RDS Security Group:**
```
Remove: Your IP (after testing)
Add: Amplify IP ranges

Get Amplify IPs:
- Check Amplify deployment logs for egress IPs
- Or use VPC peering (advanced)
```

### 2. Enable SSL for RDS

```typescript
// Update DATABASE_URL
DATABASE_URL="mysql://admin:PASSWORD@endpoint:3306/super_lawyer?ssl-mode=REQUIRED"
```

### 3. Secrets Manager (Recommended)

Instead of env vars, use AWS Secrets Manager:

```bash
1. Create Secret in AWS Secrets Manager
   Name: super-lawyer/prod
   Secret Type: Other
   Key-Value:
     DATABASE_URL: [connection string]
     NEXTAUTH_SECRET: [secret]

2. Update Amplify to use Secrets Manager
   (requires additional IAM permissions)
```

---

## 📊 Monitoring & Logging

### CloudWatch Logs

1. **Amplify Logs**
   - Amplify Console → Your App → Monitoring
   - Build logs, deploy logs, runtime logs

2. **RDS Monitoring**
   - RDS Console → Your DB → Monitoring
   - CPU, connections, storage

### Set Up Alarms

```bash
CloudWatch → Alarms → Create Alarm

Monitor:
- RDS CPU > 80%
- RDS Storage < 10%
- Amplify 5xx errors
- Database connections
```

---

## 💰 Cost Optimization

### Free Tier (First 12 Months)

```
RDS: 750 hours/month (db.t3.micro)
Amplify: 1000 build minutes, 15 GB storage
S3: 5 GB storage, 20,000 GET requests
CloudFront: 1 TB data transfer

Estimated: $5-10/month
```

### Production (After Free Tier)

```
RDS (db.t3.small): ~$25/month
Amplify: ~$15/month
S3: ~$2/month
Route 53: $0.50/month

Total: ~$42/month
```

### Cost Savings Tips

1. **Use Reserved Instances** (1-3 year commitment)
   - Save 30-60% on RDS

2. **Enable S3 Lifecycle Policies**
   - Move old files to Glacier

3. **Use CloudFront Caching**
   - Reduce Amplify bandwidth costs

4. **Auto-scaling RDS**
   - Only pay for what you use

---

## 🔄 CI/CD Pipeline

### Automatic Deployments

Amplify auto-deploys on:
- Push to `main` branch → Production
- Push to `develop` branch → Staging (if configured)
- Pull requests → Preview environments

### Branch Strategy

```bash
main branch → https://superlawyer.com (production)
develop branch → https://dev.xxxxx.amplifyapp.com (staging)
feature/* → Preview URLs
```

---

## 🔧 Backup Strategy

### RDS Automated Backups

```
Retention: 7 days (free tier: 1 day)
Backup Window: 03:00-04:00 UTC
Maintenance Window: Mon 04:00-05:00 UTC
```

### Manual Snapshots

```bash
RDS Console → Your DB → Actions → Take Snapshot
Name: super-lawyer-backup-2024-12-02
```

### Database Export

```bash
# Export to S3 (for long-term storage)
mysqldump -h endpoint -u admin -p super_lawyer > backup.sql
aws s3 cp backup.sql s3://super-lawyer-backups/
```

---

## 🚨 Troubleshooting

### Issue 1: Can't Connect to RDS

**Check:**
```bash
1. Security Group allows your IP
2. Database is publicly accessible
3. Correct endpoint and port
4. Credentials are correct

Test connection:
mysql -h super-lawyer-db.xxxxx.rds.amazonaws.com -u admin -p
```

### Issue 2: Amplify Build Fails

**Common Causes:**
```bash
1. Missing environment variables
2. Prisma generation fails
3. TypeScript errors

Check: Amplify Console → Build Logs
```

### Issue 3: Next.js API Routes Don't Work

**Solution:**
```bash
Ensure Next.js version 14+
Check amplify.yml has correct build commands
Verify environment variables are set
```

---

## 📋 Deployment Checklist

### Pre-Deployment
- [ ] Code pushed to GitHub
- [ ] Database schema finalized
- [ ] Environment variables prepared
- [ ] DNS domain ready (optional)

### AWS Setup
- [ ] AWS account created
- [ ] IAM user configured
- [ ] RDS MySQL instance created
- [ ] RDS security group configured
- [ ] Connection string tested

### Amplify Deployment
- [ ] Amplify app created
- [ ] Repository connected
- [ ] Environment variables added
- [ ] Build settings verified
- [ ] Initial deployment successful

### Database
- [ ] Migrations run
- [ ] Seed data loaded
- [ ] Connection from Amplify works
- [ ] Backups enabled

### Post-Deployment
- [ ] Custom domain configured (if applicable)
- [ ] SSL certificate active
- [ ] Login works
- [ ] All pages load correctly
- [ ] API routes functional
- [ ] File upload works (if using S3)

### Monitoring
- [ ] CloudWatch alarms set
- [ ] Logs accessible
- [ ] Backup strategy in place
- [ ] Cost monitoring enabled

---

## 🎓 Learning Resources

### AWS Documentation
- [AWS Amplify Docs](https://docs.amplify.aws/)
- [AWS RDS MySQL Guide](https://docs.aws.amazon.com/rds/mysql/)
- [Next.js on AWS Amplify](https://docs.amplify.aws/guides/hosting/nextjs/)

### Video Tutorials
- AWS Amplify Getting Started
- RDS MySQL Setup Guide
- Next.js Deployment on AWS

---

## 💡 Pro Tips

1. **Use Staging Environment**
   - Create separate RDS for staging
   - Use `develop` branch for testing

2. **Monitor Costs**
   - Set up AWS Budget alerts
   - Review monthly bills

3. **Security First**
   - Rotate database passwords regularly
   - Use IAM roles instead of access keys
   - Enable MFA on AWS account

4. **Performance**
   - Use CloudFront for static assets
   - Enable RDS read replicas for scaling
   - Implement database connection pooling

---

## 🔄 Update & Maintenance

### Update Application
```bash
# Push to GitHub
git push origin main

# Amplify auto-deploys
# Check Amplify Console for status
```

### Update Database Schema
```bash
# Modify schema-adin.sql with your changes
# Then apply to production RDS:
mysql -h your-rds-endpoint -u admin -p super_lawyer < database/adin_database/schema-adin.sql

# For incremental changes, run ALTER statements directly
# Or use a migration tool like Flyway or Liquibase
```

### Scale RDS
```bash
# Modify instance class
RDS Console → Modify
Change: db.t3.micro → db.t3.small
Apply: Immediately or During maintenance window
```

---

## 📞 Getting Help

### AWS Support
- **Free Tier**: Forum support only
- **Developer**: $29/month (12-hour response)
- **Business**: $100/month (1-hour response)

### Community
- AWS Forums
- Stack Overflow (tag: aws-amplify)
- GitHub Issues

---

**Related Documentation:**
- Multi-tenancy: [11-Multi-Tenancy-SaaS.md](11-Multi-Tenancy-SaaS.md)
- Environment setup: [10-Environment-Setup.md](10-Environment-Setup.md)
- Build flow: [02-Build-Flow.md](02-Build-Flow.md)
