# Database Migration Guide - Adding picId Field

## Overview
This migration adds a proper foreign key relationship between the `files` and `users` tables for PIC (Person In Charge) assignments. The existing `pic` VARCHAR field will be kept for backward compatibility.

## What's Changed

### Database Changes
- **New Field**: `picId INT` added to `files` table
- **Foreign Key**: Links to `users.id`
- **Backward Compatible**: Existing `pic` VARCHAR field retained
- **Auto-Migration**: Existing data will be migrated automatically

### Code Changes
- ✅ Updated `/api/files/assign-pic` to use picId
- ✅ Updated `/api/files/bulk-assign-pic` to use picId
- ✅ Created new "Assign PIC" page (unassigned files only)
- ✅ Created new "Edit PIC" page (reassign existing PICs)
- ✅ Fixed modal not opening issue
- ✅ Both pages added to File Management menu

## Migration Steps

### Step 1: Run the Database Migration

```bash
# Connect to MySQL
mysql -u root -p

# Run migration script
mysql -u root -p super_lawyer < database/migrations/add_picId_to_files.sql
```

### Step 2: Verify Migration

After running the migration, you should see:
- New `picId` column in the `files` table
- Existing `pic` names matched to `users.id` where possible
- Migration summary showing how many files were migrated

### Step 3: Check Migration Results

The migration script will output a summary:
- **total_files**: Total files in the system
- **files_with_pic_name**: Files with a PIC name in VARCHAR field
- **files_with_picId**: Files successfully linked to users table
- **orphaned_pics**: Files where PIC name doesn't match any user (needs manual review)

## How It Works

### Before Migration
```sql
files.pic = "Patricia Conveyancing PIC" (VARCHAR)
```

### After Migration
```sql
files.pic = "Patricia Conveyancing PIC" (VARCHAR - kept for compatibility)
files.picId = 22 (INT - links to users.id)
```

### API Behavior
When assigning a PIC, the API now:
1. Validates the PIC exists in the `users` table
2. Updates BOTH `picId` (user ID) and `pic` (user name)
3. Ensures data consistency

## Troubleshooting

### Issue: Orphaned PICs
If the migration shows orphaned PICs, it means some `pic` names in files don't match any user names.

**Solution:**
```sql
-- Find orphaned PICs
SELECT DISTINCT f.pic
FROM files f
LEFT JOIN users u ON f.pic = u.name AND u.role IN ('PIC', 'Manager')
WHERE f.pic IS NOT NULL AND f.pic != '' AND u.id IS NULL;

-- Manually fix (example)
UPDATE files
SET picId = (SELECT id FROM users WHERE name = 'Correct Name' LIMIT 1)
WHERE pic = 'Mismatched Name';
```

### Issue: PICSelector Not Showing Users
If the PIC dropdown is empty, check:
1. Users exist with role 'PIC' or 'Manager'
2. Users belong to the Conveyancing department
3. API endpoint `/api/conveyancing/pics` is working

### Issue: Modal Not Opening
✅ **FIXED** - The modal now uses the correct `isOpen` prop pattern.

## New Features

### 1. Assign PIC Page (`/dashboard/files/assign-pic`)
**Purpose**: Assign PIC to files that don't have one yet

**Features**:
- Shows only unassigned files by default
- Bulk selection with checkboxes
- Filters: Type, Status, Search
- Stats dashboard
- Reuses PICAssignmentModal component

**Access**: Manager/Admin from Conveyancing department

### 2. Edit PIC Page (`/dashboard/files/edit-pic`)
**Purpose**: Reassign PIC on files that already have one

**Features**:
- Shows only assigned files
- Filter by current PIC
- Bulk reassignment
- Tracks reason for reassignment
- Activity logging

**Access**: Manager/Admin from Conveyancing department

### 3. Navigation Menu
Both pages are now in the File Management dropdown:
```
📁 File Management
  ├─ All Files
  ├─ Assign PIC (new - for unassigned files)
  ├─ Edit PIC (new - for reassigning)
  └─ Stages
```

## Data Consistency

### How Assignment Works Now
1. User selects a PIC from dropdown (shows user name)
2. API validates user exists and has correct role
3. API updates:
   - `files.picId` = user's ID (for joins)
   - `files.pic` = user's name (for display/compatibility)
4. Activity log created with reason (if reassigning)

### Query Pattern (for developers)
```sql
-- Get files with PIC info (new way - using JOIN)
SELECT
  f.*,
  u.name as picName,
  u.email as picEmail,
  u.role as picRole
FROM files f
LEFT JOIN users u ON f.picId = u.id
WHERE f.companyId = ?

-- Fallback for old data (if picId is NULL)
-- Display: COALESCE(u.name, f.pic) as picDisplay
```

## Benefits

✅ **Data Integrity**: Foreign key ensures PIC must be a valid user
✅ **Performance**: Indexed joins faster than string matching
✅ **Flexibility**: Can get PIC email, role, department via JOIN
✅ **Backward Compatible**: Old `pic` field still works
✅ **Activity Tracking**: All assignments logged with reason
✅ **Workload Visibility**: PIC selector shows active file count

## Next Steps

After migration:
1. ✅ Test Assign PIC page with unassigned files
2. ✅ Test Edit PIC page with assigned files
3. ✅ Verify modal opens and works correctly
4. ✅ Check activity logs for PIC assignments
5. ✅ Review orphaned PICs (if any) and fix manually
6. Consider removing old `pic` VARCHAR field in future (after full migration)

## Support

If you encounter issues:
1. Check browser console for errors
2. Check server logs for API errors
3. Verify database migration completed successfully
4. Review activity_logs table for assignment history
