# 🔧 Fix Instructions - PIC Assignment Not Working

## Problem
The PIC assignment features are not working because:
1. The `picId` column doesn't exist in the `files` table yet
2. The database needs to be migrated to add the foreign key relationship

## ✅ Solution (3 Simple Steps)

### Step 1: Open phpMyAdmin
1. Open your browser and go to: `http://localhost/phpmyadmin`
2. Login (usually no password for Laragon)
3. Click on `super_lawyer` database in the left sidebar

### Step 2: Run the SQL Migration
1. Click on the **SQL** tab at the top
2. Open the file: `database/QUICK-FIX.sql`
3. Copy ALL the SQL code from that file
4. Paste it into the SQL text area in phpMyAdmin
5. Click **"Go"** button at the bottom right

### Step 3: Verify It Worked
After running the SQL, you should see a result table showing:
```
Status: Migration Complete!
total_files: 25
files_with_pic_name: 25
files_with_picId_linked: 25
orphaned_pics: 0
```

**Important**: If `orphaned_pics` is NOT 0, it means some PIC names in your files don't match any user names in the users table. You'll need to fix those manually.

### Step 4: Test the Features
1. Refresh your browser (Ctrl+F5)
2. Go to **File Management → Assign PIC**
3. Select some files
4. Click "Assign PIC" button
5. Choose a PIC from the dropdown
6. Click submit
7. ✅ Should work now!

---

## What Changed?

### Database Changes
- ✅ Added `picId` column to `files` table (INT, nullable)
- ✅ Added foreign key from `files.picId` → `users.id`
- ✅ Added index on `picId` for performance
- ✅ Migrated existing `pic` VARCHAR values to `picId` based on user names

### Code Changes
- ✅ Fixed PICSelector to send user **ID** instead of **name**
- ✅ API routes now validate PIC exists in users table
- ✅ Both `picId` (ID) and `pic` (name) are updated for compatibility
- ✅ Modal now opens correctly with proper props

---

## Troubleshooting

### Error: "Column 'picId' already exists"
✅ **Good!** This means you already ran the migration. Skip to Step 4 to test.

### Error: "Invalid PIC selected"
This means:
1. The PIC dropdown is sending an invalid ID
2. Or the user doesn't have role 'PIC' or 'Manager'

**Solution**:
```sql
-- Check which users are PICs
SELECT id, name, email, role, departmentId
FROM users
WHERE role IN ('PIC', 'Manager')
AND isActive = TRUE;
```

### Modal Not Opening
1. Check browser console (F12) for errors
2. Make sure you refreshed the page (Ctrl+F5)
3. Try clearing browser cache

### Orphaned PICs (pic names don't match users)
If you see orphaned_pics > 0, run this to see which ones:

```sql
SELECT DISTINCT f.pic as 'Orphaned PIC Name', COUNT(*) as file_count
FROM files f
LEFT JOIN users u ON f.pic = u.name AND u.role IN ('PIC', 'Manager')
WHERE f.pic IS NOT NULL AND f.pic != '' AND u.id IS NULL
GROUP BY f.pic;
```

**To fix orphaned PICs manually**:
```sql
-- Example: Update files with mismatched PIC name
UPDATE files
SET picId = (SELECT id FROM users WHERE name = 'Bob Conveyancing PIC' LIMIT 1)
WHERE pic = 'Bob Conv PIC'; -- the mismatched name
```

---

## Alternative: Command Line Method

If you prefer using MySQL command line:

```bash
# Navigate to your project folder
cd "d:\laragon\www\Rubix\0 November 2025\super-lawyer"

# Run the migration
mysql -u root -p super_lawyer < database/QUICK-FIX.sql

# If no password (Laragon default)
mysql -u root super_lawyer < database/QUICK-FIX.sql
```

---

## File Locations

**Migration SQL**:
- `database/QUICK-FIX.sql` ← **Run this first!**
- `database/migrations/add_picId_to_files.sql` (detailed version)

**Updated Files**:
- `src/components/conveyancing/PICSelector.tsx` (now sends user ID)
- `src/app/api/files/assign-pic/route.ts` (validates against users table)
- `src/app/api/files/bulk-assign-pic/route.ts` (validates against users table)

**New Pages**:
- `src/app/dashboard/files/assign-pic/page.tsx` (assign PIC to unassigned files)
- `src/app/dashboard/files/edit-pic/page.tsx` (reassign existing PICs)

---

## Expected Behavior After Fix

### Assign PIC Page
- Shows only files WITHOUT a PIC assigned
- You can select multiple files
- Choose PIC from dropdown (shows workload)
- Click "Assign PIC" → Success!

### Edit PIC Page
- Shows only files WITH a PIC assigned
- Filter by current PIC
- Select files to reassign
- Choose new PIC + reason
- Click "Reassign PIC" → Success!

### Database
```sql
-- Before:
files.pic = "Bob Conveyancing PIC" (VARCHAR)
files.picId = NULL

-- After assignment:
files.pic = "Bob Conveyancing PIC" (VARCHAR)
files.picId = 11 (INT, links to users.id)
```

---

## Need Help?

1. Check browser console for JavaScript errors (F12 → Console tab)
2. Check server logs for API errors
3. Verify migration ran successfully in phpMyAdmin
4. Make sure users table has users with role 'PIC' or 'Manager'

---

## Summary

**Before you can use Assign/Edit PIC features**:
1. ✅ Run `database/QUICK-FIX.sql` in phpMyAdmin
2. ✅ Refresh browser
3. ✅ Test assignment

That's it! 🎉
