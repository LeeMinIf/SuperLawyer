# SEED DATA FILES

This folder contains individual seed files for each table, allowing you to seed tables one-by-one or all at once.

## 📁 FILE STRUCTURE

```
database/
├── seeds/                    # Individual seed files (view one-by-one)
│   ├── 01-subscriptions.sql
│   ├── 02-companies.sql
│   ├── 03-departments.sql
│   ├── 04-users.sql
│   ├── 05-clients.sql
│   ├── 06-properties.sql
│   ├── 07-financials.sql
│   └── 08-files.sql
├── seed-all.sql             # Combined seed file (seed everything at once)
└── seed-stages.sql          # Stage masters (57 stages from stage.md)
```

## 🚀 USAGE

### Option 1: Seed ALL tables at once (Recommended)

```bash
mysql -u root -p super_lawyer < database/seed-all.sql
```

### Option 2: Seed tables one-by-one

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

### Option 3: Seed stage masters

```bash
mysql -u root -p super_lawyer < database/seed-stages.sql
```

## 📊 DATA SUMMARY

| Table | Records | Description |
|-------|---------|-------------|
| **subscriptions** | 3 | Enterprise, Professional, Starter plans |
| **companies** | 3 | Ace Law Firm, Legal Solutions, Justice Partners |
| **departments** | 15 | 5 departments per company (HR, Marketing, Accounts, Conveyancing, Litigation) |
| **users** | 20 | 1 SuperAdmin (RUBIX), 12 users (Company 1), 5 users (Company 2), 3 users (Company 3) |
| **clients** | 10 | 5 clients (Company 1), 3 clients (Company 2), 2 clients (Company 3) |
| **properties** | 7 | Property details linked to files |
| **financials** | 7 | Financial records (1-to-1 with files) |
| **files** | 7 | 4 files (Company 1), 2 files (Company 2), 1 file (Company 3) |
| **stage_masters** | 57 | Stage definitions from stage.md |

## 👤 LOGIN CREDENTIALS

All users have password: **password123**

### SuperAdmin (RUBIX)
- Email: `superadmin@rubix.com`
- Role: SuperAdmin
- Access: All companies, all modules

### Ace Law Firm (Company 1 - Enterprise Plan)
- `admin@acelaw.com` - Admin
- `manager.hr@acelaw.com` - Manager (HR)
- `manager.marketing@acelaw.com` - Manager (Marketing)
- `manager.accounts@acelaw.com` - Manager (Accounts)
- `manager.convey@acelaw.com` - Manager (Conveyancing)
- `manager.litigation@acelaw.com` - Manager (Litigation)
- `pic.convey1@acelaw.com` - PIC (Conveyancing)
- `pic.convey2@acelaw.com` - PIC (Conveyancing)
- `pic.litigation@acelaw.com` - PIC (Litigation)
- `user.marketing@acelaw.com` - User (Marketing)
- `user.accounts@acelaw.com` - User (Accounts)

### Legal Solutions (Company 2 - Professional Plan)
- `admin@legalsolutions.com` - Admin
- `manager.marketing@legalsolutions.com` - Manager (Marketing)
- `manager.convey@legalsolutions.com` - Manager (Conveyancing)
- `pic.convey@legalsolutions.com` - PIC (Conveyancing)
- `user.accounts@legalsolutions.com` - User (Accounts)

### Justice Partners (Company 3 - Starter Plan)
- `admin@justicepartners.com` - Admin
- `manager.convey@justicepartners.com` - Manager (Conveyancing)
- `pic.convey@justicepartners.com` - PIC (Conveyancing)

## 🏢 COMPANY STRUCTURE

### Company 1: Ace Law Firm (Enterprise - All 5 Modules)
- **Subscription**: Enterprise Plan
- **Modules**: Marketing, Conveyancing, Litigation, Accounts, HR
- **Users**: 12 (1 Admin, 5 Managers, 3 PICs, 2 Users)
- **Files**: 4 (SPA, LOAN, POT, Litigation)
- **Clients**: 5

### Company 2: Legal Solutions Sdn Bhd (Professional - 3 Modules)
- **Subscription**: Professional Plan
- **Modules**: Marketing, Conveyancing, Accounts (No Litigation, No HR)
- **Users**: 5 (1 Admin, 2 Managers, 1 PIC, 1 User)
- **Files**: 2 (SPA, LOAN)
- **Clients**: 3

### Company 3: Justice Partners (Starter - 2 Modules)
- **Subscription**: Starter Plan
- **Modules**: Marketing, Conveyancing (No Litigation, No Accounts, No HR)
- **Users**: 3 (1 Admin, 1 Manager, 1 PIC)
- **Files**: 1 (SPA)
- **Clients**: 2

## 🔑 KEY CONCEPTS

### RUBIX is NOT a Company
- RUBIX is the **SuperAdmin organization**
- SuperAdmin users have `companyId = NULL`
- SuperAdmin can access ALL companies and ALL modules
- Regular companies are isolated by `companyId`

### Multi-Tenant Data Isolation
All business data is isolated by `companyId`:
- ✅ `users.companyId` - Users belong to a company (NULL for SuperAdmin)
- ✅ `clients.companyId` - Clients belong to a company
- ✅ `files.companyId` - Files belong to a company
- ✅ `departments.companyId` - Departments belong to a company

### File Relationships
The `files` table is the **central hub** that links:
- Client (`clientId` → `clients.id`)
- Property (`propertyId` → `properties.id`)
- Financial (`financialId` → `financials.id`)
- Company (`companyId` → `companies.id`)
- Stage Master (`currentStageId` → `stage_masters.id`)

## 📝 NOTES

- **Foreign key dependencies**: Seed in order (01, 02, 03, etc.)
- **Password hash**: Uses bcrypt with salt rounds = 10
- **Date format**: MySQL DATETIME format (YYYY-MM-DD HH:MM:SS)
- **Decimal precision**: Financial values use DECIMAL(15, 2)
- **Character encoding**: UTF8MB4 (supports emojis and special characters)

## 🔄 RESET DATABASE

To completely reset and re-seed:

```bash
# Drop and recreate database
mysql -u root -p -e "DROP DATABASE IF EXISTS super_lawyer; CREATE DATABASE super_lawyer CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"

# Run schema
mysql -u root -p super_lawyer < database/schema.sql

# Seed all data
mysql -u root -p super_lawyer < database/seed-all.sql

# Seed stage masters
mysql -u root -p super_lawyer < database/seed-stages.sql
```

---

**Last Updated**: December 13, 2025
**Purpose**: Multi-tenant SaaS seed data for development and testing
