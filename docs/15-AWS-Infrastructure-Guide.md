# AWS Infrastructure Guide - Super Lawyer System

## Overview

Dokumen ini mengandungi maklumat lengkap tentang AWS infrastructure untuk Super Lawyer System, termasuk setup, pricing, dan upgrade roadmap.

---

## Current Setup (As of February 2026)

| Service | Current Spec | Region |
|---------|--------------|--------|
| AWS Amplify | Hosting (Next.js SSR) | Singapore (ap-southeast-1) |
| AWS RDS MySQL | db.t3.micro | Malaysia (ap-southeast-5) |
| Database | super_lawyer | - |

**App URL:** `https://main.d2g5l8kxcet1fl.amplifyapp.com`

**RDS Endpoint:** `super-lawyer-db.c3ss6saoubf3.ap-southeast-5.rds.amazonaws.com`

---

## Phase Roadmap (Malaysia Focus)

> **Note:** Setup ini optimized untuk users di Malaysia sahaja.
> - Database: Malaysia (ap-southeast-5) - latency rendah untuk MY users
> - Amplify + WAF: Singapore (ap-southeast-1) - nearest available region
> - Tidak perlu CDN global kerana users semua di Malaysia

---

### Phase 1: Development/Testing
**Cost: ~RM 65/month**

| Service | Spec | Region | Monthly Cost |
|---------|------|--------|--------------|
| RDS MySQL | db.t3.micro (1GB RAM) | Malaysia | ~RM 65 |
| Amplify Hosting | Free tier | Singapore | RM 0 |
| **Total** | | | **~RM 65** |

**Limitations:**
- Single AZ (no auto-failover)
- Limited concurrent connections (~60)
- No WAF protection
- Suitable for: Testing, demo, <20 users

---

### Phase 2: Production Ready (RECOMMENDED)
**Cost: ~RM 1,100-1,200/month**

| Service | Spec | Region | Monthly Cost |
|---------|------|--------|--------------|
| RDS MySQL | db.t3.large (8GB RAM) | Malaysia | ~RM 520 |
| Multi-AZ | Standby replica | Malaysia | ~RM 520 |
| Amplify Hosting | Pay as you go | Singapore | ~RM 45-90 |
| AWS WAF | Essential rules | Singapore | ~RM 45-90 |
| S3 Storage | 50GB documents | Malaysia | ~RM 10 |
| **Total** | | | **~RM 1,100-1,200** |

**Benefits:**
- ✅ Auto-failover (Multi-AZ) - minimal downtime
- ✅ WAF protection against attacks (SQL injection, DDoS, etc.)
- ✅ S3 for document storage
- ✅ High concurrent connections (~300)
- ✅ Low latency for Malaysia users
- Suitable for: 1-10 companies, 100-500 users, 500+ clients

**Current Setup:**
- 500 clients
- 80+ staff (1 company)
- Akan expand ke company lain (100+ staff each)

---

### Phase 3: Enterprise Scale (Optional - Bila Perlu)
**Cost: ~RM 1,600-1,800/month**

| Service | Spec | Region | Monthly Cost |
|---------|------|--------|--------------|
| Semua Phase 2 | | | ~RM 1,150 |
| + Read Replica | For read-heavy queries | Malaysia | +~RM 520 |
| + CloudWatch Full | Alerts & monitoring | Singapore | +~RM 50-90 |
| **Total** | | | **~RM 1,600-1,800** |

**Bila perlu upgrade ke Phase 3:**
- Database CPU consistently >70%
- Response time >500ms
- 10+ companies dengan 500+ concurrent users

---

### Phase 4: Reserved Instances (Cost Optimization)
**Savings: 30-40% dari on-demand pricing**

Bila sudah stable dan confirm long-term:
- Commit 1 atau 3 tahun untuk RDS
- Phase 2 cost boleh turun ke ~RM 750-850/month
- Phase 3 cost boleh turun ke ~RM 1,100-1,300/month

---

## Detailed Service Breakdown

### 1. AWS RDS MySQL

**Instance Types Comparison:**

| Instance | vCPU | RAM | Max Connections | Price/month | Use Case |
|----------|------|-----|-----------------|-------------|----------|
| db.t3.micro | 2 | 1GB | ~60 | $15 | Testing |
| db.t3.small | 2 | 2GB | ~90 | $30 | Small production |
| db.t3.medium | 2 | 4GB | ~150 | $60 | **Recommended** |
| db.t3.large | 2 | 8GB | ~300 | $120 | High traffic |
| db.r5.large | 2 | 16GB | ~600 | $200 | Enterprise |

**Multi-AZ:**
- Cost: Same as primary instance (doubles the cost)
- Benefit: Automatic failover, zero data loss
- Downtime: <60 seconds during failover

**Storage:**
- Type: gp3 (General Purpose SSD)
- Price: $0.115/GB/month
- Recommended: Start with 20GB, auto-scale enabled

**Backup:**
- Automated backup: Free (up to 100% of DB storage)
- Retention: 7-35 days (recommend 7 days)
- Manual snapshots: $0.095/GB/month

---

### 2. AWS Amplify Hosting

**Pricing:**
| Resource | Free Tier | Price After |
|----------|-----------|-------------|
| Build minutes | 1000/month | $0.01/minute |
| Data storage | 5GB | $0.023/GB |
| Data transfer | 15GB | $0.15/GB |
| SSR requests | 500K | $0.0000002/request |

**Typical Monthly Cost:**
- Low traffic (<10K users): $5-15
- Medium traffic (10-50K users): $20-50
- High traffic (50K+ users): $50-100+

---

### 3. AWS WAF (Web Application Firewall)

**Pricing:**
| Resource | Cost |
|----------|------|
| Web ACL | $5/month |
| Rules | $1/rule/month |
| Requests | $0.60/million requests |

**Recommended Rules:**
1. AWS Managed Rules - Common Rule Set ($0)
2. AWS Managed Rules - SQL Database ($0)
3. Rate limiting rule ($1/month)
4. IP reputation list ($0)

**Typical Cost:** $10-20/month

**Protection Against:**
- SQL injection
- Cross-site scripting (XSS)
- DDoS attacks
- Bot attacks
- Brute force login attempts

---

### 4. AWS S3 (Document Storage)

**Pricing:**
| Storage Class | Price/GB/month | Use Case |
|---------------|----------------|----------|
| S3 Standard | $0.023 | Frequently accessed |
| S3 Standard-IA | $0.0125 | Infrequent access |
| S3 Glacier | $0.004 | Archive |

**Data Transfer:**
- Upload: Free
- Download: $0.09/GB (first 10TB)

**Recommended Setup:**
- Active documents: S3 Standard
- Old documents (>1 year): S3 Standard-IA
- Archived files: S3 Glacier

---

### 5. Amazon CloudFront (CDN)

**Pricing:**
| Region | Price/GB |
|--------|----------|
| Asia Pacific | $0.14 |
| First 10TB | $0.085 |

**Benefits:**
- Faster loading for users worldwide
- Reduced load on origin server
- DDoS protection included
- HTTPS included

**Typical Cost:** $20-50/month for medium traffic

---

### 6. Amazon CloudWatch (Monitoring)

**Pricing:**
| Resource | Free Tier | Price After |
|----------|-----------|-------------|
| Metrics | 10 custom | $0.30/metric |
| Dashboards | 3 | $3/dashboard |
| Alarms | 10 | $0.10/alarm |
| Logs | 5GB | $0.50/GB |

**Recommended Alarms:**
1. CPU Utilization > 80%
2. Database connections > 80%
3. Free storage < 20%
4. 5XX errors > 10/minute

**Typical Cost:** $5-20/month

---

## Security Configuration

### RDS Security Group

**Inbound Rules:**
| Type | Port | Source | Description |
|------|------|--------|-------------|
| MySQL/Aurora | 3306 | Amplify Security Group | App access |
| MySQL/Aurora | 3306 | Office IP | Admin access |

**⚠️ NEVER use 0.0.0.0/0 in production!**

### Environment Variables (Amplify)

Required variables:
```
DATABASE_URL=mysql://user:pass@host:3306/database
NEXTAUTH_URL=https://your-domain.com
NEXTAUTH_SECRET=your-secret-key
AUTH_SECRET=your-secret-key
AUTH_TRUST_HOST=true
NODE_ENV=production
```

---

## Maintenance Schedule

### Recommended Windows (Malaysia Time)

| Task | Window | Frequency |
|------|--------|-----------|
| RDS Maintenance | Sunday 2:00-4:00 AM | When needed |
| RDS Backup | Daily 3:00-4:00 AM | Daily |
| Amplify Deploy | Anytime (zero downtime) | On push |

### UTC Conversion
- Malaysia (UTC+8) 2:00 AM = UTC 18:00 (previous day)
- Malaysia (UTC+8) 3:00 AM = UTC 19:00 (previous day)

---

## Disaster Recovery

### Backup Strategy

| Data | Backup Method | Retention | RTO | RPO |
|------|---------------|-----------|-----|-----|
| Database | RDS Automated | 7 days | <1 hour | 5 minutes |
| Documents | S3 Versioning | 30 days | <1 hour | 0 |
| Code | GitHub | Forever | <30 mins | 0 |

**RTO** = Recovery Time Objective (how fast to recover)
**RPO** = Recovery Point Objective (how much data loss acceptable)

### Recovery Procedures

**Database Recovery:**
1. Go to RDS Console
2. Select database
3. Actions → Restore to point in time
4. Choose restore time
5. Launch new instance
6. Update Amplify DATABASE_URL

**S3 Recovery:**
1. Go to S3 Console
2. Enable "Show versions"
3. Select previous version
4. Restore

---

## Cost Optimization Tips

### 1. Reserved Instances (Save 30-40%)
- Commit to 1 or 3 years
- Best for stable workloads
- Pay upfront for maximum savings

### 2. Right-sizing
- Monitor CPU/Memory usage
- Downgrade if consistently <30% usage
- Upgrade if consistently >70% usage

### 3. Storage Optimization
- Enable S3 Intelligent Tiering
- Delete unused snapshots
- Archive old data to Glacier

### 4. Data Transfer
- Use CloudFront to reduce origin data transfer
- Keep database and app in same region when possible

---

## Monitoring Dashboard

### Key Metrics to Monitor

**Database:**
- CPU Utilization (target: <70%)
- Database Connections (target: <80% of max)
- Free Storage Space (alert: <20%)
- Read/Write IOPS
- Replica Lag (if using read replica)

**Application:**
- Response Time (target: <500ms)
- Error Rate (target: <1%)
- Request Count
- 4XX/5XX Errors

**Security:**
- WAF Blocked Requests
- Failed Login Attempts
- Unusual Traffic Patterns

---

## Upgrade Checklist

### From Phase 1 to Phase 2

- [ ] Upgrade RDS instance to db.t3.medium
- [ ] Enable Multi-AZ deployment
- [ ] Set up AWS WAF
- [ ] Create S3 bucket for documents
- [ ] Configure CloudWatch alarms
- [ ] Update Security Group (remove 0.0.0.0/0)
- [ ] Set maintenance window
- [ ] Set backup window
- [ ] Test failover
- [ ] Update documentation

### From Phase 2 to Phase 3

- [ ] Upgrade RDS instance to db.t3.large
- [ ] Add Read Replica
- [ ] Set up CloudFront CDN
- [ ] Enable AWS Shield Advanced
- [ ] Configure auto-scaling
- [ ] Set up cross-region backup
- [ ] Performance testing
- [ ] Update documentation

---

## Support & Contacts

### AWS Support Plans

| Plan | Cost | Response Time | Features |
|------|------|---------------|----------|
| Basic | Free | None | Documentation only |
| Developer | $29/month | 12-24 hours | Email support |
| Business | $100+/month | 1-4 hours | 24/7 phone/chat |
| Enterprise | $15,000+/month | 15 mins | TAM, concierge |

**Recommendation:** Developer plan for Phase 2, Business plan for Phase 3+

---

## Appendix

### Useful AWS CLI Commands

```bash
# Check RDS status
aws rds describe-db-instances --db-instance-identifier super-lawyer-db

# Create manual snapshot
aws rds create-db-snapshot --db-instance-identifier super-lawyer-db --db-snapshot-identifier manual-backup-$(date +%Y%m%d)

# List S3 buckets
aws s3 ls

# Check Amplify app status
aws amplify list-apps
```

### Useful Links

- [AWS RDS Pricing](https://aws.amazon.com/rds/mysql/pricing/)
- [AWS Amplify Pricing](https://aws.amazon.com/amplify/pricing/)
- [AWS WAF Pricing](https://aws.amazon.com/waf/pricing/)
- [AWS S3 Pricing](https://aws.amazon.com/s3/pricing/)
- [AWS Calculator](https://calculator.aws/)

---

## Document History

| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 1.0 | Feb 2026 | Claude | Initial documentation |

---

*Last Updated: February 2026*
