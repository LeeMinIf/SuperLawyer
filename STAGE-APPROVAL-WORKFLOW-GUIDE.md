# Stage Approval Workflow - Complete Guide

## 📋 **Overview**

This document explains the **new PIC-Manager approval workflow** for stage completion in the Conveyancing module.

---

## 🔄 **OLD vs NEW Flow**

### ❌ **OLD FLOW:**
```
PIC → Upload docs → Click "Complete Stage" → ✅ Stage completed immediately
```

**Problem:** No oversight from Manager. Stages completed without review.

---

### ✅ **NEW FLOW:**
```
PIC → Upload docs → Click "Submit for Approval" → ⏳ Pending approval
                                                        ↓
                                                Manager receives notification
                                                        ↓
                                                Manager reviews submission
                                                        ↓
                                          ✅ Approve OR ❌ Reject (with remarks)
                                                        ↓
                                          PIC receives notification
                                                        ↓
                          If approved → PIC can now complete the stage
                          If rejected → PIC must resubmit
```

**This flow repeats for EVERY stage in the file.**

---

## 🗂️ **Database Schema**

### 1. **stage_submissions** table
Tracks every submission by PIC for Manager approval.

```sql
CREATE TABLE stage_submissions (
  id INT PRIMARY KEY AUTO_INCREMENT,
  fileStageId INT NOT NULL,        -- Link to file_stages
  fileId INT NOT NULL,              -- Link to files (for easier querying)
  submittedBy INT NOT NULL,         -- PIC who submitted
  documentPath VARCHAR(500),        -- Uploaded document path
  submissionRemarks TEXT,           -- PIC's remarks
  status ENUM('pending', 'approved', 'rejected'),
  reviewedBy INT NULL,              -- Manager who reviewed
  reviewRemarks TEXT,               -- Manager's remarks
  reviewedAt DATETIME,              -- When reviewed
  companyId INT NOT NULL,
  createdAt DATETIME,
  updatedAt DATETIME
)
```

### 2. **notifications** table
Stores notifications for both PIC and Manager.

```sql
CREATE TABLE notifications (
  id INT PRIMARY KEY AUTO_INCREMENT,
  userId INT NOT NULL,              -- User who should see notification
  type VARCHAR(50),                 -- 'stage_submitted', 'stage_approved', 'stage_rejected'
  title VARCHAR(255),
  message TEXT,
  relatedEntityType VARCHAR(50),    -- 'stage_submission'
  relatedEntityId INT,              -- ID of submission
  actionUrl VARCHAR(500),           -- Link to action page
  isRead BOOLEAN DEFAULT FALSE,
  readAt DATETIME,
  createdBy INT,
  companyId INT NOT NULL,
  createdAt DATETIME
)
```

### 3. **file_stages** table (updated)
Added `requiresApproval` flag.

```sql
ALTER TABLE file_stages
ADD COLUMN requiresApproval BOOLEAN DEFAULT FALSE;
```

---

## 🔌 **API Endpoints**

### 1. **POST /api/stages/submit**
**Who:** PIC Convey
**Purpose:** Submit a stage for Manager approval

**Request:**
```javascript
FormData {
  fileStageId: number,
  fileId: number,
  submissionRemarks: string (optional),
  document: File (optional)
}
```

**Response:**
```json
{
  "success": true,
  "message": "Stage submitted successfully. Waiting for Manager approval.",
  "data": {
    "submissionId": 1,
    "status": "pending",
    "documentPath": "/uploads/stage-documents/stage-1-123456.pdf"
  }
}
```

**What it does:**
1. Validates PIC role
2. Checks for duplicate pending submissions
3. Uploads document (if provided) to `/public/uploads/stage-documents/`
4. Creates submission record with status='pending'
5. Sets `file_stages.requiresApproval = true`
6. Sends notification to all Manager Convey users

---

### 2. **GET /api/stages/pending**
**Who:** Manager Convey
**Purpose:** Get all pending stage submissions

**Query Params:**
- `status` (optional): 'pending' | 'approved' | 'rejected' (default: 'pending')

**Response:**
```json
{
  "success": true,
  "data": {
    "submissions": [
      {
        "id": 1,
        "fileId": 10,
        "refNumber": "SPA-2024-001",
        "fileType": "SPA",
        "stageName": "Receive Documents from Client",
        "stageNumber": 1,
        "submittedByName": "Ahmad PIC",
        "submittedByEmail": "ahmad@example.com",
        "submissionRemarks": "All documents received",
        "documentPath": "/uploads/stage-documents/stage-1-123456.pdf",
        "status": "pending",
        "createdAt": "2025-12-30T10:00:00Z",
        "daysWaiting": 2,
        "isUrgent": false
      }
    ],
    "total": 5,
    "counts": {
      "pending": 5,
      "approved": 10,
      "rejected": 2
    }
  }
}
```

---

### 3. **PUT /api/stages/[id]/approve**
**Who:** Manager Convey
**Purpose:** Approve a stage submission

**Request:**
```json
{
  "reviewRemarks": "Good work! Approved."
}
```

**Response:**
```json
{
  "success": true,
  "message": "Stage submission approved successfully",
  "data": {
    "submissionId": 1,
    "status": "approved",
    "reviewedBy": "Manager Ahmad",
    "reviewedAt": "2025-12-30T11:00:00Z"
  }
}
```

**What it does:**
1. Validates Manager role
2. Checks submission exists and is pending
3. Updates submission status to 'approved'
4. Records reviewer and review time
5. Sends notification to PIC: "Your submission has been approved. You can now complete the stage."

---

### 4. **GET /api/notifications**
**Who:** All users
**Purpose:** Get user notifications

**Query Params:**
- `unreadOnly` (optional): 'true' | 'false'
- `limit` (optional): number (default: 50)

**Response:**
```json
{
  "success": true,
  "data": {
    "notifications": [
      {
        "id": 1,
        "type": "stage_approved",
        "title": "Stage Submission Approved",
        "message": "Manager Ahmad approved your submission...",
        "relatedEntityType": "stage_submission",
        "relatedEntityId": 1,
        "actionUrl": "/dashboard/files/10",
        "isRead": false,
        "createdAt": "2025-12-30T11:00:00Z"
      }
    ],
    "unreadCount": 3
  }
}
```

---

### 5. **PATCH /api/notifications** (existing)
**Who:** All users
**Purpose:** Mark notifications as read

**Request:**
```json
{
  "notificationIds": [1, 2, 3]
}
// OR
{
  "markAllAsRead": true
}
```

---

## 🎨 **UI Changes**

### 1. **PIC Convey - Update Stages Page**
**File:** `/dashboard/update-stages/page.tsx`

**Changes:**
- ✅ Replace "Complete Stage" button with "Submit for Approval"
- ✅ Add document upload field
- ✅ Show submission status for each stage:
  - ⏳ **Pending Approval** - Yellow badge
  - ✅ **Approved** - Green badge (can complete)
  - ❌ **Rejected** - Red badge (must resubmit)
- ✅ Show "Complete Stage" button only for approved submissions
- ✅ Disable submit button if submission is already pending

**Example UI:**
```
┌─────────────────────────────────────────────┐
│ Stage 1: Receive Documents from Client     │
│ Status: ⏳ Pending Approval (2 days ago)   │
│ Remarks: "Waiting for manager review"      │
│ Document: [📄 view document]                │
│ [Button disabled: Already submitted]       │
└─────────────────────────────────────────────┘

┌─────────────────────────────────────────────┐
│ Stage 2: Prepare Sale & Purchase Agreement │
│ Status: ✅ Approved by Manager Ahmad        │
│ Remarks: "Good work! You can complete now" │
│ [✅ Complete Stage]                         │
└─────────────────────────────────────────────┘
```

---

### 2. **Manager Convey - Pending Approvals Dashboard**
**New Page:** `/dashboard/manager-convey/pending-approvals`

**Features:**
- ✅ List all pending submissions
- ✅ Filter by status (Pending/Approved/Rejected)
- ✅ Show file details, PIC name, stage name
- ✅ Days waiting indicator (urgent if >3 days)
- ✅ Preview uploaded documents
- ✅ Approve/Reject with remarks
- ✅ Search by file ref number
- ✅ Stats cards: Total Pending, Approved Today, Rejected

**Example UI:**
```
┌────────────────────────────────────────────────────────┐
│ Pending Stage Approvals                          (5)   │
├────────────────────────────────────────────────────────┤
│ SPA-2024-001 | Stage 1 | Ahmad PIC | 2 days ago  [🔴] │
│ "All documents received and verified"                  │
│ Document: [📄 view]                                    │
│ [✅ Approve] [❌ Reject]                               │
├────────────────────────────────────────────────────────┤
│ LOAN-2024-015 | Stage 3 | Siti PIC | 1 day ago   [🟢] │
│ "Loan agreement signed by client"                      │
│ [✅ Approve] [❌ Reject]                               │
└────────────────────────────────────────────────────────┘
```

---

### 3. **Navbar - Notification Badge**
**File:** `src/components/common/Navbar.tsx`

**Changes:**
- ✅ Add notification bell icon with unread count badge
- ✅ Dropdown showing recent notifications
- ✅ Click notification to navigate to action URL
- ✅ "Mark all as read" button
- ✅ Real-time updates (refetch on interval)

**Example UI:**
```
[🔔 3]  <-- Bell icon with badge

Dropdown:
┌────────────────────────────────────────────┐
│ 🔔 Notifications               [Mark all read] │
├────────────────────────────────────────────┤
│ ✅ Stage Submission Approved               │
│    Manager Ahmad approved Stage 2...       │
│    2 minutes ago                           │
├────────────────────────────────────────────┤
│ ⏳ New Stage Submission                    │
│    PIC Siti submitted Stage 1...           │
│    10 minutes ago                          │
└────────────────────────────────────────────┘
```

---

## 🧪 **Testing Workflow**

### Test Scenario 1: PIC Submits Stage
1. Login as **PIC Convey**
2. Go to `/dashboard/update-stages`
3. Select a file
4. Select a stage
5. Upload document (optional)
6. Add remarks: "All documents received"
7. Click "Submit for Approval"
8. ✅ Expect: Success message "Stage submitted successfully"
9. ✅ Expect: Stage shows "Pending Approval" badge
10. ✅ Expect: Submit button is disabled

### Test Scenario 2: Manager Receives Notification
1. Login as **Manager Convey**
2. Check notification bell
3. ✅ Expect: Unread count badge shows "1"
4. Click bell
5. ✅ Expect: Notification: "PIC Ahmad submitted Stage 1..."
6. Click notification
7. ✅ Expect: Navigate to pending approvals page

### Test Scenario 3: Manager Approves Submission
1. On pending approvals page
2. See submission from PIC Ahmad
3. Review document (if uploaded)
4. Add remarks: "Good work! Approved."
5. Click "Approve"
6. ✅ Expect: Success message
7. ✅ Expect: Submission moves to "Approved" tab
8. ✅ Expect: Notification sent to PIC

### Test Scenario 4: PIC Completes Stage After Approval
1. Login as **PIC Convey**
2. Check notification bell
3. ✅ Expect: "Your submission for Stage 1 has been approved"
4. Go to `/dashboard/update-stages`
5. Select the file
6. ✅ Expect: Stage shows "Approved" badge
7. ✅ Expect: "Complete Stage" button is now enabled
8. Click "Complete Stage"
9. ✅ Expect: Stage marked as completed
10. ✅ Expect: Next stage can now be submitted

---

## 🔒 **Security & Permissions**

### Role-Based Access Control (RBAC)

| Action                    | PIC Convey | Manager Convey | Admin | SuperAdmin |
|---------------------------|------------|----------------|-------|------------|
| Submit stage              | ✅         | ❌             | ❌    | ❌         |
| View pending submissions  | ❌         | ✅             | ✅    | ✅         |
| Approve submission        | ❌         | ✅             | ✅    | ✅         |
| Reject submission         | ❌         | ✅             | ✅    | ✅         |
| Complete approved stage   | ✅         | ❌             | ❌    | ❌         |

### Company Isolation
- ✅ Users can only see submissions from their own company
- ✅ `companyId` filter applied to all queries
- ✅ SuperAdmin can see all submissions across companies

---

## 📁 **File Structure**

```
database/
├── migrations/
│   └── 004_add_stage_approval_workflow.sql

src/
├── app/
│   ├── api/
│   │   ├── stages/
│   │   │   ├── submit/route.ts           (NEW)
│   │   │   ├── pending/route.ts          (NEW)
│   │   │   └── [id]/approve/route.ts     (NEW)
│   │   └── notifications/route.ts        (EXISTING - Enhanced)
│   └── dashboard/
│       ├── update-stages/page.tsx        (MODIFIED)
│       └── manager-convey/
│           └── pending-approvals/page.tsx (NEW)
└── components/
    └── common/
        └── Navbar.tsx                     (MODIFIED - Add notification badge)
```

---

## 🚀 **Deployment Steps**

### 1. Run Database Migration
```bash
mysql -u root -p super_lawyer < database/migrations/004_add_stage_approval_workflow.sql
```

### 2. Verify Tables Created
```sql
DESCRIBE stage_submissions;
DESCRIBE notifications;
SHOW COLUMNS FROM file_stages WHERE Field = 'requiresApproval';
```

### 3. Create Upload Directory
```bash
mkdir -p public/uploads/stage-documents
chmod 755 public/uploads/stage-documents
```

### 4. Test API Endpoints
```bash
# Test submit endpoint
curl -X POST http://localhost:3000/api/stages/submit \
  -H "Cookie: next-auth.session-token=YOUR_SESSION" \
  -F "fileStageId=1" \
  -F "fileId=10" \
  -F "submissionRemarks=Test submission"

# Test pending endpoint
curl http://localhost:3000/api/stages/pending \
  -H "Cookie: next-auth.session-token=YOUR_SESSION"
```

### 5. Deploy to Production
- Push code to GitHub
- AWS Amplify auto-deploys
- Verify migration ran on production DB

---

## 🐛 **Troubleshooting**

### Issue: "Stage already has pending submission"
**Cause:** PIC tried to submit same stage twice
**Solution:** Complete or reject the first submission first

### Issue: Notifications not showing
**Cause:** `notifications` table not created
**Solution:** Run migration step 1

### Issue: Document upload fails
**Cause:** Upload directory doesn't exist or no permissions
**Solution:** Create directory and set permissions (step 3)

### Issue: Manager can't see pending submissions
**Cause:** User role is not "Manager Convey"
**Solution:** Update user role in database

---

## 📊 **Future Enhancements**

- [ ] **Rejection workflow** - Allow Manager to reject with reasons
- [ ] **Resubmission** - PIC can resubmit rejected stages
- [ ] **Email notifications** - Send email when stage approved/rejected
- [ ] **Auto-reminders** - Remind Manager if submission pending >3 days
- [ ] **Batch approval** - Manager can approve multiple submissions at once
- [ ] **Stage comments** - Thread-based discussion on submissions
- [ ] **Audit log** - Track all submission changes

---

## ✅ **Summary**

This approval workflow ensures:
1. ✅ **Quality control** - Manager reviews all stage completions
2. ✅ **Documentation** - All submissions tracked with documents
3. ✅ **Accountability** - Clear audit trail of who approved what
4. ✅ **Communication** - Real-time notifications keep everyone informed
5. ✅ **Flexibility** - Repeats for every stage in the file lifecycle

**Next step: User nak buat rejection part lepas ni!** 🚀
