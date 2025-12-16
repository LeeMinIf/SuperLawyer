# 🗄️ DATABASE SEEDING GUIDE
## Super Lawyer System - Complete Database Population Instructions

---

## 📋 Quick Reference

Based on your HeidiSQL screenshot showing **stage_masters** is empty (0 rows), here's what you need to do:

---

## 🎯 STEP-BY-STEP SEEDING PROCESS

### **Step 1: Check Which Tables Are Empty**

In HeidiSQL, run this query:

```sql
USE super_lawyer;

SELECT
    'subscriptions' AS table_name,
    COUNT(*) AS row_count
FROM subscriptions
UNION ALL
SELECT 'companies', COUNT(*) FROM companies
UNION ALL
SELECT 'departments', COUNT(*) FROM departments
UNION ALL
SELECT 'users', COUNT(*) FROM users
UNION ALL
SELECT 'clients', COUNT(*) FROM clients
UNION ALL
SELECT 'properties', COUNT(*) FROM properties
UNION ALL
SELECT 'financials', COUNT(*) FROM financials
UNION ALL
SELECT 'files', COUNT(*) FROM files
UNION ALL
SELECT 'stage_masters', COUNT(*) FROM stage_masters
UNION ALL
SELECT 'file_stages', COUNT(*) FROM file_stages
UNION ALL
SELECT 'law_firms', COUNT(*) FROM law_firms
UNION ALL
SELECT 'branches', COUNT(*) FROM branches
UNION ALL
SELECT 'ref_number_config', COUNT(*) FROM ref_number_config
ORDER BY table_name;
```

---

## 📁 AVAILABLE SEED FILES (Use Existing Seeds)

### **Core Seed Files:**

| File | Purpose | Tables Populated |
|------|---------|------------------|
| `database/seed.sql` | **Main seed file** - Basic system data | subscriptions, companies, departments, users, clients, properties, financials, files |
| `database/seed-stages.sql` | **Stage definitions** - All workflow stages | stage_masters (52 stages across 5 categories) |
| `database/seed-all.sql` | **Complete dataset** - All tables with sample data | All tables |

### **New Seed Files (from testing4 branch):**

| File | Purpose | Tables Populated |
|------|---------|------------------|
| `database/seeds/001_law_firms_branches_safe.sql` | Law firms & branches setup | law_firms, branches, ref_number_config |
| `database/seeds/002_asiah_hisam_client.sql` | Asiah & Hisam client data | clients, properties, files, financials (for company 2) |
| `database/seeds/003_copy_stages_to_asiah_hisam.sql` | Copy stages to company 2 | stage_masters (for Asiah & Hisam) |

---

## 🚀 HOW TO RUN SEED FILES IN HeidiSQL

### **Method 1: Using File Menu (Recommended)**

1. Open HeidiSQL
2. Connect to `super_lawyer` database
3. Go to **File** → **Run SQL file...**
4. Navigate to the seed file you want to run
5. Select the file and click **Open**
6. The SQL will execute automatically

### **Method 2: Using Query Tab**

1. Open a new **Query** tab in HeidiSQL
2. Click **File** → **Load SQL file...**
3. Select the seed file
4. Click the **Execute** button (▶️ or F9)

### **Method 3: Copy-Paste**

1. Open the seed SQL file in a text editor
2. Copy all contents
3. Paste into HeidiSQL Query tab
4. Click **Execute** (▶️ or F9)

---

## 📊 SEEDING SCENARIOS

### **Scenario A: Only stage_masters is Empty**

**What you see in HeidiSQL:**
- `stage_masters`: 0 rows ❌
- Other tables have data ✅

**Solution:**
```sql
-- Run this file in HeidiSQL:
database/seed-stages.sql
```

**This will create:**
- ✅ 17 Conveyancing stages (SPA, LOAN)
- ✅ 12 POT/POC stages
- ✅ 10 Small Estate stages
- ✅ 10 Order for Sale stages
- ✅ 7 Letter of Demand stages
- ✅ 1 Litigation stage
- **Total: 57 stages for companyId = 1**

---

### **Scenario B: law_firms, branches, ref_number_config are Empty**

**What you see:**
- `law_firms`: 0 rows ❌
- `branches`: 0 rows ❌
- `ref_number_config`: 0 rows ❌

**Solution:**
```sql
-- Run this file in HeidiSQL:
database/seeds/001_law_firms_branches_safe.sql
```

**This will create:**
- ✅ 2 Law Firms (Asiah & Hisam, SANCO)
- ✅ 8 Branches (4 per law firm)
- ✅ 7 Reference number configs (SPA, LOAN, POT, POC, Developer, SE, LOD)

---

### **Scenario C: ALL Tables are Empty (Fresh Database)**

**What you see:**
- All tables: 0 rows ❌

**Solution - Option 1 (Basic Data):**
```sql
-- Run these files in order:
1. database/seed.sql                                    -- Basic data
2. database/seed-stages.sql                            -- Stages
3. database/seeds/001_law_firms_branches_safe.sql      -- Law firms
```

**Solution - Option 2 (Complete Dataset):**
```sql
-- Run this single file:
database/seed-all.sql                                  -- Everything
```

---

### **Scenario D: Need Asiah & Hisam Client Data**

**Solution:**
```sql
-- Run these files in order:
1. database/seeds/001_law_firms_branches_safe.sql      -- Law firms setup
2. database/seeds/002_asiah_hisam_client.sql           -- Client data
3. database/seeds/003_copy_stages_to_asiah_hisam.sql   -- Copy stages
```

---

## 🔍 VERIFICATION QUERIES

After seeding, verify the data:

```sql
-- Check stage_masters
SELECT COUNT(*) as total_stages, category
FROM stage_masters
WHERE companyId = 1
GROUP BY category;

-- Check law_firms
SELECT id, name, shortName, parentFirmId, isActive
FROM law_firms;

-- Check branches
SELECT b.id, b.name, b.code, lf.name as law_firm
FROM branches b
LEFT JOIN law_firms lf ON b.lawFirmId = lf.id;

-- Check ref_number_config
SELECT fileType, prefix, currentSequence, yearReset
FROM ref_number_config;

-- Check users
SELECT id, email, name, role, departmentId, companyId
FROM users
ORDER BY role, id;

-- Check companies
SELECT c.id, c.name, s.moduleMarketing, s.moduleConvey, s.moduleLitigation
FROM companies c
LEFT JOIN subscriptions s ON c.subscriptionId = s.id;
```

---

## 🎓 WHAT EACH SEED FILE CONTAINS

### **1. database/seed.sql** (Main Seed)
```
✅ 2 Subscriptions (Rubix, Asiah & Hisam)
✅ 2 Companies
✅ 12 Departments (6 per company)
✅ 22 Users (all roles: SuperAdmin, Admin, Manager, PIC, User)
✅ Sample clients, properties, files, financials
```

**User Credentials (All users):**
- Password: `SuperLawyer@2025!`
- Users: superadmin@rubix.com, admin@rubix.com, manager.hr@rubix.com, etc.

---

### **2. database/seed-stages.sql** (Stages)
```
✅ 17 Conveyancing stages (CONVEY-01 to CONVEY-17)
✅ 12 POT/POC stages (POT-01 to POT-15)
✅ 10 Small Estate stages (SE-01 to SE-10)
✅ 10 Order for Sale stages (OFS-01 to OFS-10)
✅ 7 Letter of Demand stages (LOD-01 to LOD-07)
✅ 1 Litigation stage (LIT-01)
```

**Stage Categories:**
- `CONVEYANCING` - For SPA, LOAN files
- `POT_POC` - For POT, POC files
- `SMALL_ESTATE` - For SE files
- `ORDER_FOR_SALE` - For OFS files
- `LETTER_OF_DEMAND` - For LOD files
- `LITIGATION` - For litigation cases

---

### **3. database/seeds/001_law_firms_branches_safe.sql**
```
✅ Law Firms:
   - Asiah & Hisam (main company)
   - SANCO (sub-company under AHS)

✅ Branches (8 total):
   Asiah & Hisam:
   - HQ Kuala Lumpur (KL-HQ)
   - Petaling Jaya (PJ-01)
   - Shah Alam (SA-01)
   - Klang (KL-01)

   SANCO:
   - HQ Kuala Lumpur (SANCO-HQ)
   - Petaling Jaya (SANCO-PJ)
   - Shah Alam (SANCO-SA)
   - Klang (SANCO-KL)

✅ Reference Number Config (7 file types):
   - SPA: AHS/SPA/2024/0001
   - LOAN: AHS/LOAN/2024/0001
   - POT: AHS/POT/2024/0001
   - POC: AHS/POC/2024/0001
   - Developer: AHS/DEV/2024/0001
   - SE: AHS/SE/2024/0001
   - LOD: AHS/LOD/2024/0001
```

---

## ⚠️ IMPORTANT NOTES

### **DO NOT:**
- ❌ Create new seed files (we have everything needed)
- ❌ Manually insert data (use existing seeds)
- ❌ Run seed files multiple times (may cause duplicates)
- ❌ Modify companyId values in production

### **DO:**
- ✅ Check table counts before seeding
- ✅ Use existing seed files
- ✅ Verify data after seeding
- ✅ Run seed files in the correct order (if multiple)

---

## 🐛 TROUBLESHOOTING

### **Error: "Duplicate entry for key 'PRIMARY'"**
**Cause:** Data already exists in the table
**Solution:** Skip that seed file or truncate the table first

```sql
-- Clear table (DANGER - deletes all data!)
SET FOREIGN_KEY_CHECKS = 0;
TRUNCATE TABLE stage_masters;
SET FOREIGN_KEY_CHECKS = 1;

-- Then run seed file
SOURCE database/seed-stages.sql;
```

---

### **Error: "Cannot add or update a child row: a foreign key constraint fails"**
**Cause:** Parent record doesn't exist (e.g., companyId = 1 not in companies)
**Solution:** Run seed files in the correct order:

```sql
1. database/seed.sql                  -- Creates companies first
2. database/seed-stages.sql           -- Then stages
3. database/seeds/001_law_firms_*.sql -- Then law firms
```

---

## 📞 QUICK HELP

**If you see:**
- `stage_masters: 0 rows` → Run `database/seed-stages.sql`
- `law_firms: 0 rows` → Run `database/seeds/001_law_firms_branches_safe.sql`
- `All tables: 0 rows` → Run `database/seed.sql` first

---

## ✅ COMPLETION CHECKLIST

After seeding, verify these tables have data:

- [ ] subscriptions (at least 2 rows)
- [ ] companies (at least 2 rows)
- [ ] departments (at least 12 rows)
- [ ] users (at least 22 rows)
- [ ] stage_masters (at least 52 rows)
- [ ] law_firms (at least 2 rows)
- [ ] branches (at least 8 rows)
- [ ] ref_number_config (at least 7 rows)

**Test Login:**
- URL: http://localhost:3000/auth/login
- Email: `admin@rubix.com`
- Password: `SuperLawyer@2025!`

---

## 🎉 You're Done!

Your database should now be fully populated with all necessary seed data!
