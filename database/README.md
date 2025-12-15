# Super Lawyer Database - Setup & Migrations

## Overview
This directory contains the database schema, migrations, and seed data for the Super Lawyer system.

## Directory Structure
```
database/
├── schema.sql                    # Main database schema (all tables)
├── seed.sql                      # Initial seed data (users, companies, etc.)
├── migrations/                   # Database migrations
│   └── 001_law_firms_branches_refconfig.sql
└── seeds/                        # Additional seed data
    └── 001_law_firms_branches.sql
```

## Initial Setup (Fresh Installation)

### 1. Create Database
```bash
mysql -u root -p -e "CREATE DATABASE super_lawyer CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
```

### 2. Run Main Schema
```bash
mysql -u root -p super_lawyer < database/schema.sql
```

### 3. Run Initial Seed Data
```bash
mysql -u root -p super_lawyer < database/seed.sql
```

### 4. Run Migrations
```bash
mysql -u root -p super_lawyer < database/migrations/001_law_firms_branches_refconfig.sql
```

### 5. Run Migration Seed Data
```bash
mysql -u root -p super_lawyer < database/seeds/001_law_firms_branches.sql
```

## Or Use NPM Scripts (if configured)
```bash
npm run db:setup    # Create database and run schema
npm run db:seed     # Run seed data
npm run db:migrate  # Run all migrations
npm run db:reset    # Drop, create, setup, seed, and migrate
```

## Migration 001: Law Firms, Branches, and Reference Numbers

### What This Migration Adds

#### 1. **law_firms** table
Stores law firm/company information with hierarchical structure support.

**Sample Data:**
- **Asiah & Hisam** (Main company, shortName: AHS)
- **SANCO** (Sub-company under Asiah & Hisam)

**Features:**
- Parent-child relationship (for sub-companies)
- Multi-tenant isolation by companyId
- Active/inactive status
- Full contact information

#### 2. **branches** table
Stores branch information for each law firm.

**Sample Data:**
- **Asiah & Hisam Branches:**
  - Kuala Lumpur - Head Office (KL-HQ)
  - Johor Bahru (JB)
  - Penang (PG)

- **SANCO Branches:**
  - Petaling Jaya (PJ)
  - Shah Alam (SA)

**Features:**
- Linked to law firms
- Branch codes for easy reference
- Manager information
- Multi-tenant isolation

#### 3. **ref_number_config** table
Configures reference number format per file type.

**Sample Data:**
All 7 file types configured with:
- Auto-generate enabled
- Format: `AHS/{TYPE}/{NUM:03}/{MONTH}-{YEAR:2}/AUTO`
- Monthly reset
- Example: `AHS/SPA/001/12-24/AUTO`

**Features:**
- Auto-generate vs manual toggle
- Customizable format templates
- Reset period (YEARLY, MONTHLY, NEVER)
- Sequential number tracking

#### 4. **files** table updates
Added two new columns:
- `lawFirmId` - Links file to a law firm
- `branchId` - Links file to a branch

## Verifying Migration Success

### Check Tables Were Created
```sql
SHOW TABLES LIKE '%law_firms%';
SHOW TABLES LIKE '%branches%';
SHOW TABLES LIKE '%ref_number_config%';
```

### View Law Firms
```sql
SELECT
  lf.id,
  lf.name,
  lf.shortName,
  IFNULL(parent.name, 'N/A') AS parentFirm,
  lf.isActive
FROM law_firms lf
LEFT JOIN law_firms parent ON lf.parentFirmId = parent.id;
```

### View Branches
```sql
SELECT
  b.id,
  lf.name AS lawFirm,
  b.name AS branchName,
  b.code,
  b.managerName
FROM branches b
JOIN law_firms lf ON b.lawFirmId = lf.id
ORDER BY lf.name, b.name;
```

### View Reference Number Config
```sql
SELECT
  fileType,
  prefix,
  format,
  autoGenerate,
  nextNumber,
  resetPeriod
FROM ref_number_config
ORDER BY fileType;
```

### Check Files Table Columns
```sql
DESCRIBE files;
-- Should show lawFirmId and branchId columns
```

## Rollback (If Needed)

If you need to undo this migration:

```sql
-- Remove columns from files table
ALTER TABLE files
  DROP FOREIGN KEY fk_files_law_firm,
  DROP FOREIGN KEY fk_files_branch,
  DROP COLUMN lawFirmId,
  DROP COLUMN branchId;

-- Drop tables (in reverse order due to foreign keys)
DROP TABLE IF EXISTS ref_number_config;
DROP TABLE IF EXISTS branches;
DROP TABLE IF EXISTS law_firms;
```

## Next Steps After Migration

### 1. Admin Management Pages (To Be Created)
- `/dashboard/admin/law-firms` - Manage law firms
- `/dashboard/admin/branches` - Manage branches
- `/dashboard/admin/ref-config` - Configure reference numbers

### 2. API Routes (To Be Created)
- `GET/POST /api/admin/law-firms` - Law firms CRUD
- `GET/POST /api/admin/branches` - Branches CRUD
- `GET/PUT /api/admin/ref-config` - Ref number config

### 3. Form Updates (To Be Done)
- Update `FileIntakeForm.tsx` to:
  - Fetch law firms from API
  - Show company dropdown
  - Show branch dropdown (filtered by selected law firm)
  - Support both auto and manual reference numbers

### 4. File Intake API Updates (To Be Done)
- Update `/api/files/intake` to:
  - Accept `lawFirmId` and `branchId`
  - Generate reference number based on config
  - Save law firm and branch data

## Database Relationships

```
companies (1) --- (∞) law_firms
law_firms (1) --- (∞) law_firms (parent-child)
law_firms (1) --- (∞) branches
law_firms (1) --- (∞) files
branches (1) --- (∞) files
companies (1) --- (∞) ref_number_config
```

## Notes

- All tables are multi-tenant isolated by `companyId`
- Law firms support hierarchical structure (parent-child)
- Reference number configuration is per company and per file type
- Admin users can manage law firms, branches, and ref number config
- Front desk users will see dropdowns populated from these tables

## Support

For issues or questions, check:
- `CLAUDE.md` - Main system documentation
- `docs/03-Database-Schema.md` - Database schema details
- `docs/04-API-Routes.md` - API endpoints
