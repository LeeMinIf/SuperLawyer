# SEED DATA STRUCTURE - December 13, 2025

## ✅ COMPLETED CHANGES

### 1. **RUBIX is NOT a Company**

**OLD Structure (WRONG):**
```
companies table:
- (1, 'RUBIX Corporation', subscriptionId: 1)
- (2, 'Ace Law Firm', subscriptionId: 2)
- (3, 'Legal Solutions', subscriptionId: 3)
```

**NEW Structure (CORRECT):**
```
companies table:
- (1, 'Ace Law Firm', subscriptionId: 1)
- (2, 'Legal Solutions Sdn Bhd', subscriptionId: 2)
- (3, 'Justice Partners', subscriptionId: 3)

SuperAdmin user:
- email: superadmin@rubix.com
- companyId: NULL  ← SuperAdmin has NO company
- role: 'SuperAdmin'
```

**Key Points:**
- ✅ RUBIX is the SuperAdmin organization, NOT a law firm company
- ✅ SuperAdmin users have `companyId = NULL`
- ✅ SuperAdmin can access ALL companies and ALL data
- ✅ Regular companies (Ace Law Firm, Legal Solutions, Justice Partners) are isolated by `companyId`

---

## 2. **Seed Data Files Created**

### Individual Seed Files (View One-by-One)
Created in `database/seeds/` folder:

1. **01-subscriptions.sql** - 3 subscription plans
2. **02-companies.sql** - 3 law firm companies
3. **03-departments.sql** - 15 departments (5 per company)
4. **04-users.sql** - 20 users (1 SuperAdmin + 19 company users)
5. **05-clients.sql** - 10 clients
6. **06-properties.sql** - 7 properties
7. **07-financials.sql** - 7 financial records
8. **08-files.sql** - 7 files (central hub table)

### Combined Seed File (Seed All at Once)
- **seed-all.sql** - Contains ALL seed data in one file

### Stage Masters
- **seed-stages.sql** - 57 stage masters from stage.md (already exists)

---

## 3. **Data Summary**

### 🏢 **3 Companies** (RUBIX is NOT included)

| ID | Company Name | Subscription | Modules | Users | Files | Clients |
|----|-------------|--------------|---------|-------|-------|---------|
| 1 | Ace Law Firm | Enterprise | All 5 | 12 | 4 | 5 |
| 2 | Legal Solutions Sdn Bhd | Professional | 3 (Marketing, Conveyancing, Accounts) | 5 | 2 | 3 |
| 3 | Justice Partners | Starter | 2 (Marketing, Conveyancing) | 3 | 1 | 2 |

### 👤 **20 Users** (1 SuperAdmin + 19 company users)

**SuperAdmin (RUBIX):**
- 1 user: `superadmin@rubix.com` (companyId = NULL)

**Ace Law Firm (Company 1):**
- 1 Admin
- 5 Managers (HR, Marketing, Accounts, Conveyancing, Litigation)
- 3 PICs (2 Conveyancing, 1 Litigation)
- 2 Users (Marketing, Accounts)
- **Total: 12 users**

**Legal Solutions (Company 2):**
- 1 Admin
- 2 Managers (Marketing, Conveyancing)
- 1 PIC (Conveyancing)
- 1 User (Accounts)
- **Total: 5 users**

**Justice Partners (Company 3):**
- 1 Admin
- 1 Manager (Conveyancing)
- 1 PIC (Conveyancing)
- **Total: 3 users**

### 📊 **5 Roles Represented**

1. **SuperAdmin** (1 user) - RUBIX staff only
2. **Admin** (3 users) - One per company
3. **Manager** (8 users) - Department managers
4. **PIC** (5 users) - Person In Charge (file handlers)
5. **User** (3 users) - Data entry staff

### 🏛️ **5 Departments per Company**

Each company has the same 5 departments:
1. **HR** - Human Resources
2. **Marketing** - Client acquisition
3. **Accounts** - Financial management
4. **Conveyancing** - Property transactions (SPA, LOAN, POT, POC, Developer) + CO TAT
5. **Litigation** - Court cases

**Total: 15 departments** (5 × 3 companies)

---

## 4. **Multi-Tenant Data Isolation**

### ✅ All Tables Properly Linked with `companyId`

| Table | companyId Field | Purpose |
|-------|----------------|---------|
| **users** | ✅ Yes | Users belong to a company (NULL for SuperAdmin) |
| **departments** | ✅ Yes | Departments belong to a company |
| **clients** | ✅ Yes | Clients belong to a company |
| **files** | ✅ Yes | Files belong to a company (central hub) |
| **properties** | ❌ No | Linked via `files.propertyId` (company isolation via file) |
| **financials** | ❌ No | Linked via `files.financialId` (company isolation via file) |
| **stage_masters** | ✅ Yes | Stage definitions per company |

**Important:** Properties and Financials don't need direct `companyId` because they're always accessed through the `files` table, which HAS `companyId`.

---

## 5. **File Relationships (Central Hub)**

The `files` table links everything together:

```
files table:
├── clientId → clients (who is the client?)
├── propertyId → properties (what property?)
├── financialId → financials (what are the fees?)
├── companyId → companies (which law firm?)
└── currentStageId → stage_masters (current stage?)
```

**Example Query (Company-Isolated Files):**
```sql
SELECT
  f.refNumber,
  f.fileType,
  c.name AS client_name,
  p.propertyAddress,
  fin.totalQuotation,
  comp.name AS company_name
FROM files f
JOIN clients c ON f.clientId = c.id
LEFT JOIN properties p ON f.propertyId = p.id
LEFT JOIN financials fin ON f.financialId = fin.id
JOIN companies comp ON f.companyId = comp.id
WHERE f.companyId = 1; -- Only Ace Law Firm files
```

---

## 6. **Login Credentials**

**Password for ALL users:** `password123`

### SuperAdmin (RUBIX)
```
Email: superadmin@rubix.com
Password: password123
Role: SuperAdmin
Access: All companies, all modules
```

### Ace Law Firm (Company 1)
```
admin@acelaw.com - Admin
manager.hr@acelaw.com - Manager (HR)
manager.marketing@acelaw.com - Manager (Marketing)
manager.accounts@acelaw.com - Manager (Accounts)
manager.convey@acelaw.com - Manager (Conveyancing)
manager.litigation@acelaw.com - Manager (Litigation)
pic.convey1@acelaw.com - PIC (Conveyancing)
pic.convey2@acelaw.com - PIC (Conveyancing)
pic.litigation@acelaw.com - PIC (Litigation)
user.marketing@acelaw.com - User (Marketing)
user.accounts@acelaw.com - User (Accounts)
```

### Legal Solutions (Company 2)
```
admin@legalsolutions.com - Admin
manager.marketing@legalsolutions.com - Manager (Marketing)
manager.convey@legalsolutions.com - Manager (Conveyancing)
pic.convey@legalsolutions.com - PIC (Conveyancing)
user.accounts@legalsolutions.com - User (Accounts)
```

### Justice Partners (Company 3)
```
admin@justicepartners.com - Admin
manager.convey@justicepartners.com - Manager (Conveyancing)
pic.convey@justicepartners.com - PIC (Conveyancing)
```

---

## 7. **How to Seed the Database**

### Option 1: Seed Everything at Once (Recommended)
```bash
# Reset database
mysql -u root -p -e "DROP DATABASE IF EXISTS super_lawyer; CREATE DATABASE super_lawyer CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"

# Run schema
mysql -u root -p super_lawyer < database/schema.sql

# Seed all data
mysql -u root -p super_lawyer < database/seed-all.sql

# Seed stage masters
mysql -u root -p super_lawyer < database/seed-stages.sql
```

### Option 2: Seed Tables One-by-One
```bash
# Seed in order (respects foreign key dependencies)
mysql -u root -p super_lawyer < database/seeds/01-subscriptions.sql
mysql -u root -p super_lawyer < database/seeds/02-companies.sql
mysql -u root -p super_lawyer < database/seeds/03-departments.sql
mysql -u root -p super_lawyer < database/seeds/04-users.sql
mysql -u root -p super_lawyer < database/seeds/05-clients.sql
mysql -u root -p super_lawyer < database/seeds/06-properties.sql
mysql -u root -p super_lawyer < database/seeds/07-financials.sql
mysql -u root -p super_lawyer < database/seeds/08-files.sql
```

---

## 8. **Folder Structure**

```
database/
├── schema.sql                # Database schema (16 tables)
├── seed-all.sql             # Combined seed file (all tables)
├── seed-stages.sql          # Stage masters (57 stages)
└── seeds/                   # Individual seed files
    ├── README.md            # Seed documentation
    ├── 01-subscriptions.sql
    ├── 02-companies.sql
    ├── 03-departments.sql
    ├── 04-users.sql
    ├── 05-clients.sql
    ├── 06-properties.sql
    ├── 07-financials.sql
    └── 08-files.sql
```

---

## 9. **Key Differences from OLD Structure**

| Aspect | OLD (Wrong) | NEW (Correct) |
|--------|-------------|---------------|
| **RUBIX** | Was a company in `companies` table | SuperAdmin organization (NOT a company) |
| **SuperAdmin companyId** | Had `companyId = 1` (RUBIX) | Has `companyId = NULL` |
| **Number of companies** | 3 companies (including RUBIX) | 3 companies (RUBIX excluded) |
| **SuperAdmin access** | Limited to RUBIX company | Access to ALL companies |
| **Seed files** | Single monolithic file | Separated by table + combined option |
| **Documentation** | Minimal | Comprehensive README + SEED-DATA-STRUCTURE.md |

---

## 10. **Testing Checklist**

After seeding, verify:

- [ ] SuperAdmin can login with `superadmin@rubix.com`
- [ ] SuperAdmin user has `companyId = NULL`
- [ ] SuperAdmin can access all 3 companies' data
- [ ] Company 1 (Ace Law Firm) has 12 users, 4 files, 5 clients
- [ ] Company 2 (Legal Solutions) has 5 users, 2 files, 3 clients
- [ ] Company 3 (Justice Partners) has 3 users, 1 file, 2 clients
- [ ] Each company has exactly 5 departments (HR, Marketing, Accounts, Conveyancing, Litigation)
- [ ] All files have valid `companyId` foreign key
- [ ] All clients have valid `companyId` foreign key
- [ ] All users (except SuperAdmin) have valid `companyId` foreign key
- [ ] All 5 roles are represented (SuperAdmin, Admin, Manager, PIC, User)

---

## 11. **Next Steps**

1. ✅ **Run database migration** with new seed data
2. ⏳ **Test login** with all user credentials
3. ⏳ **Verify RBAC** permissions for each role
4. ⏳ **Test company isolation** (users can only see their company's data)
5. ⏳ **Update API routes** to properly filter by `companyId`
6. ⏳ **Update frontend** to display correct company name
7. ⏳ **Test SuperAdmin** can switch between companies

---

**Last Updated**: December 13, 2025
**Status**: ✅ Seed data structure complete
**Files Created**: 9 seed files + 2 documentation files
