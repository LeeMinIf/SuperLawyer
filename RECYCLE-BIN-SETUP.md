# Recycle Bin Setup Guide

## Overview
The Recycle Bin feature allows soft deletion of files with automatic permanent deletion after 90 days.

## Features
- ✅ Soft delete files (move to Recycle Bin)
- ✅ Restore files from Recycle Bin
- ✅ Permanent delete (Admin only)
- ✅ Auto-delete files after 90 days
- ✅ Visual countdown (days remaining)
- ✅ Company isolation (multi-tenant safe)

## Database Migration

Run this migration to add the `deletedAt` field:

```bash
# Option 1: Using mysql CLI
mysql -u root -p super_lawyer < database/migrations/003_add_deleted_at_to_files.sql

# Option 2: Using npm script (if configured)
npm run db:migrate
```

## API Endpoints

### 1. Soft Delete File
**DELETE** `/api/files/[id]`
- Moves file to Recycle Bin (sets `deletedAt` timestamp)
- File hidden from normal file lists
- Returns: `{ success: true, message: "File moved to Recycle Bin" }`

### 2. List Deleted Files
**GET** `/api/recycle-bin`
- Returns all deleted files for the user's company
- Includes metadata: `daysInBin`, `daysRemaining`, `willAutoDeleteOn`
- Response:
```json
{
  "success": true,
  "data": {
    "files": [...],
    "total": 5
  }
}
```

### 3. Restore File
**PUT** `/api/recycle-bin/[id]/restore`
- Restores file from Recycle Bin (sets `deletedAt` to NULL)
- File becomes visible in normal file lists again
- Returns: `{ success: true, message: "File restored successfully" }`

### 4. Permanent Delete
**DELETE** `/api/recycle-bin/[id]`
- **Admin only** - permanently deletes file from database
- Cannot be undone
- Requires double confirmation in UI
- Returns: `{ success: true, message: "File permanently deleted" }`

### 5. Auto-Delete Cron Job
**POST** `/api/cron/auto-delete-old-files`
- Requires API key authentication (`Bearer <CRON_API_KEY>`)
- Deletes files with `deletedAt` older than 90 days
- Should be called daily by cron job
- Response:
```json
{
  "success": true,
  "data": {
    "deleted": 3,
    "files": [...],
    "message": "Successfully auto-deleted 3 file(s)..."
  }
}
```

**GET** `/api/cron/auto-delete-old-files` (dry run)
- Check how many files are eligible for auto-delete
- Does not delete anything

## Cron Job Setup

### Option 1: Using Vercel Cron (Recommended for production)

Add to `vercel.json`:
```json
{
  "crons": [
    {
      "path": "/api/cron/auto-delete-old-files",
      "schedule": "0 2 * * *"
    }
  ]
}
```

### Option 2: Using External Cron Service

Use a service like **cron-job.org** or **EasyCron**:

**URL:** `https://your-domain.com/api/cron/auto-delete-old-files`
**Method:** POST
**Headers:**
```
Authorization: Bearer super-lawyer-cron-key-2024
Content-Type: application/json
```
**Schedule:** Daily at 2:00 AM
**Cron Expression:** `0 2 * * *`

### Option 3: Server Crontab (Self-hosted)

Add to crontab:
```bash
# Run daily at 2:00 AM
0 2 * * * curl -X POST -H "Authorization: Bearer super-lawyer-cron-key-2024" https://your-domain.com/api/cron/auto-delete-old-files
```

## Environment Variables

Add to `.env.local`:
```env
# Cron Job API Key (change in production!)
CRON_API_KEY=super-lawyer-cron-key-2024
```

## Security Notes

1. **API Key Protection**
   - Change `CRON_API_KEY` in production
   - Use strong, unique key
   - Never commit to git

2. **Role-Based Access**
   - Restore: All authenticated users
   - Permanent Delete: Admin & SuperAdmin only
   - Auto-delete cron: API key required

3. **Company Isolation**
   - Users can only see deleted files from their company
   - SuperAdmin can see all deleted files

## User Guide

### Deleting a File
1. Go to "View All Files"
2. Click delete button on any file
3. File moves to Recycle Bin (not permanently deleted)
4. Success message: "File moved to Recycle Bin"

### Viewing Deleted Files
1. Click user menu (top right)
2. Select "Recycle Bin"
3. See all deleted files with countdown timer

### Restoring a File
1. Go to Recycle Bin
2. Click "Restore" button
3. File restored to normal files list

### Permanently Deleting (Admin Only)
1. Go to Recycle Bin
2. Click "Permanent Delete" (red button)
3. Confirm twice (safety check)
4. File permanently removed from database

## Auto-Delete Policy

- Files in Recycle Bin for **90 days** are auto-deleted
- Visual countdown shows days remaining
- Color coding:
  - 🔴 Red: 7 days or less
  - 🟠 Orange: 8-30 days
  - 🟢 Green: 31-90 days

## Testing

### Test Soft Delete
```bash
curl -X DELETE http://localhost:3000/api/files/1 \
  -H "Cookie: next-auth.session-token=YOUR_SESSION"
```

### Test Restore
```bash
curl -X PUT http://localhost:3000/api/recycle-bin/1/restore \
  -H "Cookie: next-auth.session-token=YOUR_SESSION"
```

### Test Cron Job (Dry Run)
```bash
curl -X GET http://localhost:3000/api/cron/auto-delete-old-files \
  -H "Authorization: Bearer super-lawyer-cron-key-2024"
```

### Test Auto-Delete
```bash
curl -X POST http://localhost:3000/api/cron/auto-delete-old-files \
  -H "Authorization: Bearer super-lawyer-cron-key-2024"
```

## Troubleshooting

### Files not showing in Recycle Bin
- Check if migration ran successfully
- Verify `deletedAt` column exists in `files` table
- Check browser console for errors

### Restore not working
- Ensure user has permission
- Check if file belongs to user's company
- Verify file exists in database

### Cron job not running
- Check API key is correct
- Verify cron service is configured
- Check server logs for errors
- Test manually first

### Auto-delete not working
- Ensure files are actually 90+ days old
- Check `deletedAt` timestamp format
- Run dry-run GET endpoint to see eligible files

## Database Queries

### Check deleted files
```sql
SELECT id, refNumber, deletedAt,
       DATEDIFF(NOW(), deletedAt) as daysDeleted,
       90 - DATEDIFF(NOW(), deletedAt) as daysRemaining
FROM files
WHERE deletedAt IS NOT NULL;
```

### Manually restore file
```sql
UPDATE files SET deletedAt = NULL WHERE id = 123;
```

### Manually delete file permanently
```sql
DELETE FROM files WHERE id = 123;
```

### Find files eligible for auto-delete
```sql
SELECT * FROM files
WHERE deletedAt IS NOT NULL
  AND DATEDIFF(NOW(), deletedAt) >= 90;
```

## Future Enhancements

- [ ] Email notifications before auto-delete (7 days warning)
- [ ] Bulk restore/delete
- [ ] Export deleted files list
- [ ] Admin dashboard for Recycle Bin statistics
- [ ] Configurable auto-delete duration (instead of fixed 90 days)
