# PIC CONVEY SUBMISSION WORKFLOW

## Overview
This document describes the new PIC (Person In Charge) submission workflow for the Conveyancing department. The workflow ensures that PICs explicitly submit files after completing initial setup, before stages can be progressed.

---

## 📋 Workflow Steps

### 1. File Assignment
- **Who**: Manager/Admin assigns file to PIC
- **What**: File is created with `picId` field pointing to the PIC user
- **Status**: `submittedToPIC = FALSE` (default)

### 2. PIC Initial Work
- **Who**: PIC (Conveyancing role)
- **Where**: `/dashboard/my-files`
- **What**: PIC performs initial file setup tasks:
  - Review client information
  - Verify property details
  - Check financial quotations
  - Prepare necessary documents
- **Status**: File shows "Not Submitted" badge

### 3. PIC Submits File
- **Who**: PIC
- **Where**: `/dashboard/my-files`
- **Action**: Click "Submit File to Start Stages" button
- **What Happens**:
  1. File `submittedToPIC` field set to `TRUE`
  2. `submittedDate` recorded (timestamp)
  3. First stage automatically created as "In Progress"
  4. Activity log entry created
- **Status**: File shows "Submitted" badge with timestamp

### 4. Stage Progression
- **Who**: PIC
- **Where**: `/dashboard/update-stages`
- **Prerequisites**: File MUST be submitted first
- **What**: PIC can now complete stages sequentially
- **Validation**: System blocks stage completion if file not submitted

---

## 🗄️ Database Schema Changes

### Files Table - New Fields

```sql
-- PIC Convey submission tracking
submittedToPIC BOOLEAN DEFAULT FALSE COMMENT 'Whether file has been submitted by PIC after initial assignment'
submittedDate DATETIME COMMENT 'Date when PIC submitted the file'
picId INT COMMENT 'Reference to PIC user assigned to this file'

-- Foreign Key
FOREIGN KEY (picId) REFERENCES users(id) ON DELETE SET NULL

-- Indexes
INDEX idx_picId (picId)
INDEX idx_submittedToPIC (submittedToPIC)
```

### Migration Script
Location: `database/migrations/add-pic-submission-tracking.sql`

**To apply migration:**
```bash
mysql -u root -p super_lawyer < database/migrations/add-pic-submission-tracking.sql
```

---

## 🔌 API Endpoints

### POST `/api/files/[id]/submit`

**Purpose**: Submit a file to enable stage progression

**Authorization**: Only PIC role

**Request**: No body required

**Response**:
```json
{
  "success": true,
  "message": "File submitted successfully. Stage 1 is now in progress.",
  "data": {
    "fileId": 123,
    "submittedDate": "2024-12-26T10:30:00.000Z",
    "firstStage": {
      "stageCode": "SE01",
      "stageName": "Receive Documents"
    }
  }
}
```

**What it does**:
1. Validates PIC role
2. Checks file exists and belongs to company
3. Verifies file is assigned to requesting PIC
4. Checks if already submitted (prevents duplicate)
5. Updates file: `submittedToPIC = TRUE`, `submittedDate = NOW()`
6. Auto-creates first stage as "In Progress"
7. Logs activity

**Error Cases**:
- `401`: Not authenticated
- `403`: Not a PIC user OR file not assigned to this PIC
- `404`: File not found
- `400`: File already submitted

### GET `/api/files/[id]/submit`

**Purpose**: Check if file can be submitted (status check)

**Response**:
```json
{
  "success": true,
  "data": {
    "canSubmit": false,
    "isSubmitted": true,
    "submittedDate": "2024-12-26T10:30:00.000Z",
    "picId": 5
  }
}
```

---

## 🎨 UI Components

### 1. My Files Page (`/dashboard/my-files`)

**Component**: `FileCardWithSubmit.tsx`

**Features**:
- Displays all files assigned to PIC
- Shows submission status badge (top-right):
  - ✅ **Green "Submitted"** badge if submitted
  - ⚠️ **Yellow "Not Submitted"** badge if pending
- **Submit Button** (only shown if not submitted):
  - Text: "Submit File to Start Stages"
  - Icon: Send icon
  - Color: Primary (blue)
  - Disabled during submission (shows spinner)
- **Submission Info** (shown after submit):
  - "Submitted on [date] at [time]"
  - Green checkmark icon

**User Flow**:
1. PIC sees file card with "Not Submitted" status
2. Clicks "Submit File to Start Stages" button
3. Loading spinner appears
4. Success toast notification
5. Badge changes to "Submitted" with timestamp
6. Page refreshes to show Stage 1 as "In Progress"

### 2. Update Stages Page (`/dashboard/update-stages`)

**Features**:
- **Selected File Details Card** shows:
  - Submission Status section
  - Green "Submitted" badge with timestamp OR
  - Yellow "Not Submitted" badge with warning
  - Warning message: "⚠️ You must submit this file from 'My Files' page before you can complete stages."

- **Complete Stage Button**:
  - **Disabled** if file not submitted
  - Shows "Submit File First" text with alert icon
  - Warning text below: "⚠️ Go to 'My Files' and click 'Submit File' before completing stages"
  - **Enabled** only after file is submitted

**Validation**:
- Frontend: Button disabled + warning message
- Backend: API blocks stage completion if `submittedToPIC = FALSE`

---

## ✅ Business Logic

### Submission Rules

1. **Who can submit?**
   - Only users with `role = 'PIC'`
   - Only if file is assigned to them (`files.picId = user.id`)

2. **When to submit?**
   - After completing initial file setup
   - Before attempting to complete any stages

3. **What happens on submit?**
   - `submittedToPIC` → `TRUE`
   - `submittedDate` → Current timestamp
   - `picId` → Current user ID (if not already set)
   - First stage auto-created as "In Progress"
   - Activity log entry created

4. **Can it be un-submitted?**
   - No, submission is one-way
   - Prevents accidental resets
   - Manager can manually reset in database if needed

### Stage Progression Rules

**BEFORE Submission**:
- ❌ Cannot complete stages
- ❌ Cannot create new stages
- ⚠️ Warning shown on Update Stages page
- 🔒 Complete button disabled

**AFTER Submission**:
- ✅ Can complete stages sequentially
- ✅ First stage already "In Progress"
- ✅ Stage completion auto-creates next stage
- 📝 Activity logs tracked

---

## 🧪 Testing Checklist

### Database Migration
- [ ] Run migration SQL script
- [ ] Verify new fields exist: `submittedToPIC`, `submittedDate`, `picId`
- [ ] Verify foreign key constraint on `picId`
- [ ] Verify indexes created
- [ ] Check existing files have `submittedToPIC = FALSE`

### API Testing
- [ ] POST `/api/files/[id]/submit` - Success case
- [ ] POST `/api/files/[id]/submit` - Already submitted (should fail)
- [ ] POST `/api/files/[id]/submit` - Non-PIC user (should fail)
- [ ] POST `/api/files/[id]/submit` - Wrong PIC (should fail)
- [ ] GET `/api/files/[id]/submit` - Returns correct status

### UI Testing - My Files Page
- [ ] File shows "Not Submitted" badge initially
- [ ] Submit button appears for unsubmitted files
- [ ] Click submit button → shows loading spinner
- [ ] Success toast appears after submission
- [ ] Badge changes to "Submitted" with timestamp
- [ ] Submit button disappears after submission
- [ ] Page refresh shows updated status
- [ ] Stage 1 appears as "In Progress" in latest stage section

### UI Testing - Update Stages Page
- [ ] Unsubmitted file shows warning in Selected File Details
- [ ] Complete Stage button disabled for unsubmitted files
- [ ] Button shows "Submit File First" text
- [ ] Warning message displayed below button
- [ ] After submission, button becomes enabled
- [ ] After submission, warning disappears
- [ ] Submission status shows green "Submitted" badge
- [ ] Timestamp displayed correctly

### Workflow Testing
1. **New File Flow**:
   - [ ] Manager assigns file to PIC
   - [ ] PIC logs in, goes to My Files
   - [ ] File appears with "Not Submitted" status
   - [ ] PIC clicks Submit → Success
   - [ ] File now shows "Submitted"
   - [ ] PIC goes to Update Stages
   - [ ] Stage 1 already "In Progress"
   - [ ] PIC can complete Stage 1
   - [ ] Stage 2 auto-created as "In Progress"

2. **Blocked Stage Completion**:
   - [ ] New file assigned to PIC
   - [ ] PIC goes directly to Update Stages
   - [ ] Selects file → sees "Not Submitted" warning
   - [ ] Complete button disabled
   - [ ] PIC tries to submit form → validation blocks it
   - [ ] Toast error: "File Not Submitted"
   - [ ] PIC goes to My Files → submits file
   - [ ] Returns to Update Stages → button now enabled
   - [ ] Can complete stages successfully

3. **Multi-PIC Scenario**:
   - [ ] File assigned to PIC A
   - [ ] PIC B logs in
   - [ ] PIC B tries to submit file → 403 error
   - [ ] Only PIC A can submit

---

## 📊 Activity Logging

**Action**: `submit_file`

**Entity Type**: `file`

**Entity ID**: File ID

**Details** (JSON):
```json
{
  "refNumber": "SPA-2024-001"
}
```

**Query to view submission logs**:
```sql
SELECT
  al.*,
  u.name AS userName,
  u.email,
  f.refNumber
FROM activity_logs al
INNER JOIN users u ON al.userId = u.id
INNER JOIN files f ON al.entityId = f.id
WHERE al.action = 'submit_file'
ORDER BY al.createdAt DESC;
```

---

## 🔍 Troubleshooting

### Issue: Submit button not appearing
**Check**:
- User role is 'PIC'
- File `picId` matches logged-in user ID
- File `submittedToPIC` is FALSE
- Component rendering correctly

### Issue: Stage completion still blocked after submission
**Check**:
- File `submittedToPIC` in database is TRUE
- Frontend state updated (try refresh)
- API response successful
- Browser cache cleared

### Issue: First stage not auto-created
**Check**:
- Stage masters exist for file category
- Category mapping correct (SPA → Conveyancing, etc.)
- API submission response shows `firstStage` data
- Database query: `SELECT * FROM file_stages WHERE fileId = ?`

### Issue: Wrong PIC can submit file
**Check**:
- API validation checking `file.picId === userId`
- Frontend hiding submit button for non-assigned files
- Database constraint on `picId` foreign key

---

## 📝 Future Enhancements

1. **Bulk Submission**
   - Allow PIC to submit multiple files at once
   - Checkbox selection on My Files page
   - "Submit Selected Files" button

2. **Submission Reminder**
   - Email notification to PIC after 24h if file not submitted
   - Dashboard widget showing unsubmitted file count

3. **Manager Override**
   - Allow Manager to submit file on behalf of PIC
   - Audit trail showing who submitted

4. **Submission Requirements Checklist**
   - Define mandatory fields before submission
   - Validate client info, property details, etc.
   - Block submission if requirements not met

5. **Submission Notes**
   - Allow PIC to add notes when submitting
   - Store in `file_metadata` or separate field
   - Display on file details page

---

## 📚 Related Documentation

- [Database Schema](../database/schema.sql)
- [API Routes Documentation](./04-API-Routes.md)
- [Frontend Structure](./05-Frontend-Structure.md)
- [RBAC Implementation](./09-RBAC-Implementation.md)
- [Activity Logging](./15-Activity-Logging.md)

---

**Last Updated**: 2024-12-26
**Version**: 1.0
**Author**: Claude Code
**Status**: ✅ Implemented
