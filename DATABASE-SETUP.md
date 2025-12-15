# Database Setup Instructions

## Super Lawyer System - RUBIX + Asiah & Hisam

This guide will help you set up the database with seed data for RUBIX Corporation (system owner) and Asiah & Hisam (first client company).

---

## Quick Setup (Recommended)

Run these commands in order:

```bash
# 1. Navigate to project directory
cd "d:\laragon\www\Rubix\0 November 2025\super-lawyer"

# 2. Create database
mysql -u root -p -e "CREATE DATABASE IF NOT EXISTS super_lawyer CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"

# 3. Run schema
mysql -u root -p super_lawyer < database/schema.sql

# 4. Seed data (RUBIX + Asiah & Hisam)
mysql -u root -p super_lawyer < database/seed-ash.sql

# 5. Seed stage definitions (57 stages)
mysql -u root -p super_lawyer < database/seed-stages.sql
```

**Default MySQL Password**: (Your MySQL root password)

---

## What Gets Created

### Companies (2)
1. **RUBIX Corporation** (ID: 1) - System Owner
   - SuperAdmin access to ALL companies
   - No departments (SuperAdmin doesn't need them)

2. **Asiah & Hisam** (ID: 2) - First Client
   - 5 Departments: Marketing, Conveyancing, Litigation, Accounts, HR
   - 13 users (1 Admin + 10 Manager/PIC + 2 Front Desk Users)

### Users (14 total)

#### RUBIX Corporation
| Email | Password | Role | Access |
|-------|----------|------|--------|
| superadmin@rubix.com | SuperLawyer@2025! | SuperAdmin | ALL companies + system management |

#### Asiah & Hisam
| Email | Password | Role | Department | Notes |
|-------|----------|------|------------|-------|
| admin@ash.com | SuperLawyer@2025! | Admin | All departments | Company-wide access |
| manager.marketing@ash.com | SuperLawyer@2025! | Manager | Marketing | |
| pic.marketing@ash.com | SuperLawyer@2025! | PIC | Marketing | |
| manager.convey@ash.com | SuperLawyer@2025! | Manager | Conveyancing | |
| pic.convey@ash.com | SuperLawyer@2025! | PIC | Conveyancing | Updates file stages |
| user.convey@ash.com | SuperLawyer@2025! | User | Conveyancing | Front Desk - data entry only |
| manager.litigation@ash.com | SuperLawyer@2025! | Manager | Litigation | |
| pic.litigation@ash.com | SuperLawyer@2025! | PIC | Litigation | Updates file stages |
| user.litigation@ash.com | SuperLawyer@2025! | User | Litigation | Front Desk - data entry only |
| manager.accounts@ash.com | SuperLawyer@2025! | Manager | Accounts | |
| pic.accounts@ash.com | SuperLawyer@2025! | PIC | Accounts | |
| manager.hr@ash.com | SuperLawyer@2025! | Manager | HR | |
| pic.hr@ash.com | SuperLawyer@2025! | PIC | HR | |

**Note**: User/Front Desk role only exists in Conveyancing and Litigation departments (file-handling departments). Marketing, Accounts, and HR don't need front desk users.

### Sample Data
- **10 Clients** - Malaysian names and addresses
- **10 Properties** - Various types (Condominium, Terrace, Apartment, etc.)
- **10 Financial Records** - Mixed payment statuses
- **15 Files** - All types: SPA (4), LOAN (4), POT (2), POC (1), Developer (2), Litigation (3)

---

## Verification

After running the seed scripts, verify the data:

```sql
-- Check companies
SELECT * FROM companies;

-- Check user count
SELECT role, COUNT(*) as count FROM users GROUP BY role;

-- Check departments
SELECT * FROM departments;

-- Check files by type
SELECT fileType, COUNT(*) as count FROM files GROUP BY fileType;

-- Check login credentials
SELECT email, role, name FROM users ORDER BY id;
```

---

## Testing Login

### 1. Start Development Server
```bash
npm run dev
```

### 2. Test Login URLs
- **Login Page**: http://localhost:3000/login
- **Dashboard** (after login): http://localhost:3000/dashboard

### 3. Test Different Roles

**SuperAdmin** (RUBIX - System Owner):
```
Email: superadmin@rubix.com
Password: password123
Access: All companies, all features
Dashboard: /dashboard/superadmin
```

**Admin** (Asiah & Hisam):
```
Email: admin@ash.com
Password: password123
Access: All departments, company-wide
Dashboard: /dashboard
```

**Manager** (Conveyancing Department):
```
Email: manager.convey@ash.com
Password: password123
Access: Conveyancing department only
Dashboard: /dashboard
```

**PIC** (Person In Charge - Conveyancing):
```
Email: pic.convey@ash.com
Password: password123
Access: Assigned files only
Dashboard: /dashboard/my-files
```

**User** (Front Desk - Conveyancing):
```
Email: user.convey@ash.com
Password: password123
Access: Data entry, file creation
Dashboard: /dashboard
```

---

## Troubleshooting

### Database Connection Error
**Error**: "Can't connect to MySQL server"

**Solution**:
1. Check if MySQL is running in Laragon
2. Verify `.env.local` file exists with correct DATABASE_URL:
   ```
   DATABASE_URL="mysql://root:@localhost:3306/super_lawyer"
   ```
3. Update password if needed

### Seed Data Not Showing
**Error**: Tables are empty

**Solution**:
1. Check if you ran all 3 commands (schema, seed-ash, seed-stages)
2. Verify no errors in MySQL output
3. Run verification queries above

### Login Not Working
**Error**: "Invalid credentials"

**Solution**:
1. Ensure seed-ash.sql ran successfully
2. Check users table: `SELECT * FROM users;`
3. Password is exactly: `password123` (case-sensitive)
4. Email is lowercase (e.g., `admin@ash.com` not `Admin@ash.com`)

### Missing Stages
**Error**: No stages showing in file management

**Solution**:
1. Run: `mysql -u root -p super_lawyer < database/seed-stages.sql`
2. Verify: `SELECT COUNT(*) FROM stage_masters;` (should return 57)

---

## Reset Database

If you need to start over:

```bash
# Drop and recreate database
mysql -u root -p -e "DROP DATABASE IF EXISTS super_lawyer; CREATE DATABASE super_lawyer CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"

# Run all setup commands again
mysql -u root -p super_lawyer < database/schema.sql
mysql -u root -p super_lawyer < database/seed-ash.sql
mysql -u root -p super_lawyer < database/seed-stages.sql
```

---

## Next Steps

After database setup:

1. ✅ **Login Test**: Try logging in with different roles
2. ✅ **Create File**: Test file creation as User role
3. ✅ **View Dashboard**: Check statistics are showing
4. ✅ **Test RBAC**: Verify role permissions work correctly
5. ✅ **SuperAdmin**: Test company management

---

## Support

If you encounter issues:
1. Check MySQL error logs in Laragon
2. Check Next.js console output (`npm run dev`)
3. Verify `.env.local` configuration
4. Review `src/lib/db.ts` connection settings

---

## Database Structure

```
super_lawyer/
├── subscriptions (2)
├── companies (2)
├── departments (5) - Asiah & Hisam only
├── users (17)
├── clients (10)
├── properties (10)
├── financials (10)
├── files (15)
└── stage_masters (57) - From seed-stages.sql
```

**Total Records**: ~126 records across 16 tables
