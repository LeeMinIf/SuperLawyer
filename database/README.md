# Super Lawyer Database - Seed Instructions

## 📁 File Structure

```
database/
├── schema.sql          # Database schema (16 tables)
├── seed.sql           # ⭐ MASTER SEED FILE (USE THIS ONE!)
├── cleanup_and_setup.sql  # Helper script
├── old-seeds/         # Archived old seed files (DO NOT USE)
│   ├── seed-all.sql
│   ├── seed-ash.sql
│   ├── seed-ash-part1.sql
│   ├── seed-ash-part2.sql
│   ├── seed-file-stages.sql
│   └── seed-stages.sql
└── README.md          # This file
```

---

## 🚀 Quick Start

### ⭐ NPM Seed Version (Recommended)

```bash
# First time setup (creates database, schema, and seed)
npm run seed:reset

# Re-seed existing database
npm run seed
```

**Configuration**: Edit `.env` file if you need custom database credentials:
```bash
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=
DB_NAME=super_lawyer
```

---

### 💻 SQL Direct Version

#### **First Time Setup:**
```bash
# Create Database
mysql -u root -p -e "CREATE DATABASE IF NOT EXISTS super_lawyer CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"

# Run Schema
mysql -u root -p super_lawyer < database/schema.sql

# Run Seed Data
mysql -u root -p super_lawyer < database/seed.sql
```

#### **Reset Database:**
```bash
# Drop and recreate database
mysql -u root -p -e "DROP DATABASE IF EXISTS super_lawyer;"
mysql -u root -p -e "CREATE DATABASE super_lawyer CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"

# Run schema
mysql -u root -p super_lawyer < database/schema.sql

# Run seed
mysql -u root -p super_lawyer < database/seed.sql
```

---

## 🔑 Login Credentials

**All users have the same password: `SuperLawyer@2025!`**

### SuperAdmin (Full Access):
- Email: `superadmin@rubix.com`
- Password: `SuperLawyer@2025!`

### Test Manager Accounts:
**Rubix:**
- Manager HR: `manager.hr@rubix.com`
- Manager Marketing: `manager.marketing@rubix.com`
- Manager Conveyancing: `manager.convey@rubix.com`
- Manager Litigation: `manager.litigation@rubix.com`
- Manager Accounts: `manager.accounts@rubix.com`

**Asiah & Hisam:**
- Manager HR: `manager.hr@ahs.com`
- Manager Marketing: `manager.marketing@ahs.com`
- Manager Conveyancing: `manager.convey@ahs.com`
- Manager Litigation: `manager.litigation@ahs.com`
- Manager Accounts: `manager.accounts@ahs.com`

### Test PIC Accounts:
**Rubix:**
- PIC HR: `pic.hr@rubix.com`
- PIC Marketing: `pic.marketing@rubix.com`
- PIC Conveyancing: `pic.convey@rubix.com`
- PIC Conveyancing 2: `pic.convey2@rubix.com`
- PIC Conveyancing 3: `pic.convey3@rubix.com`
- PIC Litigation: `pic.litigation@rubix.com`
- PIC Accounts: `pic.accounts@rubix.com`

**Asiah & Hisam:**
- PIC HR: `pic.hr@ahs.com`
- PIC Marketing: `pic.marketing@ahs.com`
- PIC Conveyancing: `pic.convey@ahs.com`
- PIC Litigation: `pic.litigation@ahs.com`
- PIC Accounts: `pic.accounts@ahs.com`

### Other Test Accounts:
- Admin Rubix: `admin@rubix.com`
- Admin Asiah & Hisam: `admin@ahs.com`
- Front Desk Rubix: `user.frontdesk@rubix.com`
- Front Desk AHS: `user.frontdesk@ahs.com`

---

## 📊 Seed Data Summary

### **Users: 27 Total**
- 1 SuperAdmin (access to all companies)
- 2 Admins (1 per company)
- 11 Managers (across all departments)
- 11 PICs (assigned to files)
- 2 Front Desk users

### **Companies: 2**
1. **Rubix** (Company ID 1)
2. **Asiah & Hisam** (Company ID 2)

### **Departments: 12 (6 per company - STANDARDIZED)**
Both companies have identical departments:
- HR
- Marketing
- Conveyancing
- Litigation
- Accounts
- Front Desk

### **Clients: 25**
- Rubix: 15 clients
- Asiah & Hisam: 10 clients

### **Properties: 20**
- Rubix: 15 properties (various types: Condos, Houses, Commercial)
- Asiah & Hisam: 5 properties

### **Financials: 25 records**
- Mix of Fully Paid, Partially Paid, and Unpaid statuses
- Total quotations ranging from RM 8,000 to RM 75,000

### **Files: 25 TOTAL - All File Types with PICs Assigned**

#### **RUBIX FILES (18 files)**
| File Type | Count | PICs Assigned |
|-----------|-------|---------------|
| SPA | 4 | Bob, Steven, Tina |
| LOAN | 3 | Bob, Steven, Tina |
| POT | 3 | Bob, Steven, Tina |
| POC | 2 | Tina, Bob |
| Developer | 3 | Steven, Tina, Bob |
| Litigation | 3 | Carol Litigation PIC |

**Status Distribution:**
- Active: 8 files
- In Progress: 5 files
- Completed: 2 files
- Pending: 3 files

#### **ASIAH & HISAM FILES (7 files)**
| File Type | Count | PIC Assigned |
|-----------|-------|--------------|
| SPA | 2 | Patricia Conveyancing PIC |
| LOAN | 1 | Patricia Conveyancing PIC |
| POT | 1 | Patricia Conveyancing PIC |
| POC | 1 | Patricia Conveyancing PIC |
| Developer | 1 | Patricia Conveyancing PIC |
| Litigation | 1 | Samuel Litigation PIC |

**Status Distribution:**
- Active: 4 files
- In Progress: 2 files
- Pending: 1 file

### **Stage Masters: 116 (58 per company)**
Following structure from `docs/stage.md`:
- Conveyancing: 17 stages
- POT/POC: 13 stages (12 main + 1 completed)
- Civil/Syariah: 1 placeholder
- Small Estate: 10 stages
- Order for Sale: 10 stages
- Letter of Demand: 7 stages

### **File Stages: Sample Progress Tracking**
- SPA-2024-001 (Rubix): 4 stages tracked
- POT-2024-001 (Rubix): 4 stages tracked
- POC-2024-001 (Rubix): **COMPLETED** - Full lifecycle (8 stages)
- LIT-2024-001 (Rubix): 1 stage tracked
- SPA-2024-001 (Asiah & Hisam): 3 stages tracked

---

## ✅ What You Can Test

### **For Manager Conveyancing:**
1. View all Conveyancing files (SPA, LOAN, POT, POC, Developer)
2. See files assigned to different PICs (Bob, Steven, Tina)
3. Track file progress through stages
4. Assign/reassign PICs to files
5. Monitor PIC workload
6. View financial status of files
7. Filter by file type and status

### **For Manager Litigation:**
1. View only Litigation files
2. See files assigned to Carol (Rubix) or Samuel (AHS)
3. Track litigation case progress
4. Manage litigation department files

### **For PICs:**
1. View files assigned to them
2. Track their workload
3. Update file progress
4. View client and property details

---

**Last Updated**: December 16, 2025
