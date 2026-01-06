# Adin Database - Setup Instructions

This folder contains the complete database schema and seed data for the Super Lawyer system, customized for Adin's development environment.

## Files Included

1. **`schema-adin.sql`** - Complete database schema with all 28 tables
2. **`seed-adin.sql`** - Full seed data with 2025 dates for both companies (Rubix & Asiah & Hisam)

## What's Included

### 📊 Complete Schema (28 Tables)
- ✅ Multi-tenant tables (Subscriptions, Companies, Law Firms, Branches)
- ✅ Core business tables (Clients, Properties, Financials, Files)
- ✅ Stage management (Stage Masters, File Stages, **Stage Submissions**)
- ✅ Marketing tables (Agencies, Agents, Challenges, Participants, Results)
- ✅ **NEW: Notifications table** (User notifications system)
- ✅ **NEW: Stage Submissions table** (PIC → Manager approval workflow)
- ✅ **NEW: Soft delete support** (deletedAt, deletedBy columns on clients & files)
- ✅ Supporting tables (File Metadata, Import/Export Logs, Activity Logs)

### 🎯 Full Seed Data
- **Companies**: Rubix & Asiah & Hisam (2 companies with full data)
- **Users**: 27 users across all roles and departments
- **Files**: 25 files (all 6 file types: SPA, LOAN, POT, POC, Developer, Litigation)
- **Marketing Data**: 8 agencies, 8 agents, 7 challenges with results
- **Stage Tracking**: 130 stage definitions + 100+ file stage entries
- **All dates updated to 2025**

## Setup Instructions

### Option 1: Command Line (Recommended)

```bash
# 1. Create database
mysql -u root -p -e "CREATE DATABASE super_lawyer CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"

# 2. Run schema
mysql -u root -p super_lawyer < database/adin_database/schema-adin.sql

# 3. Run seed data
mysql -u root -p super_lawyer < database/adin_database/seed-adin.sql
```

### Option 2: MySQL Workbench / phpMyAdmin

1. Open MySQL Workbench or phpMyAdmin
2. Create a new database named `super_lawyer`
3. Open and execute `schema-adin.sql`
4. Open and execute `seed-adin.sql`

### Option 3: Using npm scripts (if configured)

```bash
npm run db:reset    # Drop, create, schema, and seed
npm run db:setup    # Schema only
npm run db:seed     # Seed only
```

## Login Credentials

All users have the same password: **`SuperLawyer@2025!`**

### Key Accounts:

| Email | Role | Company | Access |
|-------|------|---------|--------|
| `superadmin@rubix.com` | SuperAdmin | All | Full access to all companies |
| `admin@rubix.com` | Admin | Rubix | Full access to Rubix |
| `admin@ahs.com` | Admin | Asiah & Hisam | Full access to AHS |
| `manager.marketing@rubix.com` | Manager | Rubix | Marketing department |
| `pic.convey@rubix.com` | PIC | Rubix | Conveyancing department |

**See all 27 users in the seed file**

## Data Summary

### Core Business Data
- **Subscriptions**: 2 (with module feature flags)
- **Companies**: 2 (Rubix, Asiah & Hisam)
- **Law Firms**: 3 (Rubix, AHS, Sanco)
- **Branches**: 6 (2 per law firm)
- **Departments**: 12 (6 per company - standardized)
- **Users**: 27 (across all roles)
- **Clients**: 25 (15 Rubix, 10 AHS)
- **Properties**: 20 (15 Rubix, 5 AHS)
- **Financials**: 25 records
- **Files**: 25 (18 Rubix, 7 AHS)

### Marketing Dashboard Data
- **Agencies**: 8 (5 Rubix, 3 AHS)
- **Agents**: 8 (5 Rubix, 3 AHS)
- **Challenges**: 7 (4 Rubix, 3 AHS)
- **Challenge Participants**: 18 entries
- **Challenge Results**: 18 entries with rankings

### Stage Management
- **Stage Masters**: 130 stages (65 per company)
  - CONVEYANCING: 17 stages
  - POT/POC: 12 stages
  - LITIGATION: 15 stages
  - SMALL_ESTATE: 10 stages
  - ORDER_FOR_SALE: 10 stages
  - LETTER_OF_DEMAND: 7 stages
- **File Stages**: 100+ progress tracking entries

## File Types Distribution

| Type | Rubix | AHS | Total |
|------|-------|-----|-------|
| SPA | 4 | 2 | 6 |
| LOAN | 3 | 1 | 4 |
| POT | 3 | 1 | 4 |
| POC | 2 | 1 | 3 |
| Developer | 3 | 1 | 4 |
| Litigation | 3 | 1 | 4 |
| **TOTAL** | **18** | **7** | **25** |

## Features Included

✅ Multi-tenant architecture (Company isolation)
✅ Complete file management (All 6 file types)
✅ Marketing dashboard (Agencies, Agents, Challenges)
✅ Stage tracking (130 stages across all categories)
✅ Law firm & branch management
✅ PIC assignment system (picId + legacy pic field)
✅ Financial tracking & payments
✅ Property management
✅ Client information system
✅ RBAC (Role-Based Access Control)
✅ Comprehensive audit logs structure

## Testing the System

### Test Scenarios:

1. **Multi-tenancy**:
   - Login as `admin@rubix.com` → Should only see Rubix data
   - Login as `admin@ahs.com` → Should only see AHS data
   - Login as `superadmin@rubix.com` → Should see ALL data

2. **Marketing Dashboard**:
   - Login as `manager.marketing@rubix.com`
   - View agencies, agents, challenges
   - Check challenge leaderboards and results

3. **File Management**:
   - Login as `pic.convey@rubix.com`
   - View assigned files (SPA, LOAN, POT, POC)
   - Check file stage progress

4. **Stage Tracking**:
   - File 3: Completed (all 17 CONVEYANCING stages)
   - File 9: Completed (all 12 POT/POC stages)
   - File 14: In Progress (8 LITIGATION stages)

5. **NEW: Notification System**:
   - Go to `/dashboard/notifications`
   - Delete a client and check notifications
   - Restore a client from trash and check notifications
   - Toast popups appear at bottom-right

6. **NEW: Soft Delete / History Bin**:
   - Go to `/dashboard/trash`
   - Deleted clients and files appear here
   - Can restore deleted items
   - Cascade delete/restore (client + files)

## Important Notes

1. **All dates are in 2025** (ready for production testing)
2. **Full data for both companies** (Rubix & Asiah & Hisam)
3. **Marketing tables included** (agencies, agents, challenges)
4. **Sequential stage tracking** (no stage skipping)
5. **Agency/Agent relationships** (files linked to introducers)

## Troubleshooting

### Issue: Foreign key constraint fails
**Solution**: Make sure to run `schema-adin.sql` first, then `seed-adin.sql`

### Issue: Table doesn't exist
**Solution**: Check that the database name is `super_lawyer` (not `super-lawyer`)

### Issue: Duplicate entry error
**Solution**: Run the TRUNCATE statements or drop and recreate the database

## Support

For issues or questions, contact the development team or refer to the main documentation in the `docs/` folder.

---

**Version**: Adin Custom Build
**Last Updated**: December 2025
**Status**: ✅ Ready for Testing
