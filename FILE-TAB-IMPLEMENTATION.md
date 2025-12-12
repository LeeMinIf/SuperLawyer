# 📂 FILE TAB MANAGEMENT SYSTEM

## Overview

The File Tab Management System allows users to track and manage document tabs/attachments associated with each file in the Super Lawyer System. This feature provides a complete document tracking workflow from pending to verified status.

---

## 🎯 Key Features

1. **Add Document Tabs** - Create new document tabs with comprehensive metadata
2. **Edit Tab Details** - Update tab information, status, and notes
3. **Delete Tabs** - Remove tabs (Admin/Manager only)
4. **Status Tracking** - Monitor document workflow (Pending → Received → Verified)
5. **Tag System** - Categorize documents with custom tags
6. **Required Documents** - Mark critical documents as required
7. **File Downloads** - Download documents directly from file URL
8. **Status Dashboard** - View summary of tab statuses at a glance

---

## 📊 Database Schema

### FileTab Table

```prisma
model FileTab {
  id            Int       @id @default(autoincrement())
  fileId        Int
  file          File      @relation(fields: [fileId], references: [id], onDelete: Cascade)

  // Tab Details
  tabName       String    // e.g., "SPA Agreement", "NRIC Copy", "Property Deed"
  tabType       String?   // e.g., "Agreement", "Identification", "Property", "Court", "Payment"
  description   String?   @db.Text

  // Document Info
  fileName      String?   // Original filename
  fileUrl       String?   @db.Text // S3 URL or file path
  fileSize      Int?      // in bytes
  mimeType      String?   // e.g., "application/pdf", "image/jpeg"

  // Status & Tracking
  status        String?   @default("Pending") // Pending, Received, Verified, Missing, N/A
  isRequired    Boolean   @default(false)
  receivedDate  DateTime?
  verifiedDate  DateTime?
  verifiedBy    Int?      // User ID who verified

  // Metadata
  pageCount     Int?
  notes         String?   @db.Text
  tags          String?   // JSON array

  // Ordering
  displayOrder  Int       @default(0)

  createdAt     DateTime  @default(now())
  updatedAt     DateTime  @updatedAt

  @@index([fileId])
  @@index([tabType])
  @@index([status])
  @@map("file_tabs")
}
```

**Relationship:**
```prisma
model File {
  // ... existing fields ...
  fileTabs  FileTab[]
}
```

---

## 🔌 API Routes

### 1. GET /api/files/:id/tabs
Fetch all tabs for a specific file.

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "fileId": 123,
      "tabName": "SPA Agreement",
      "tabType": "Agreement",
      "status": "Verified",
      "isRequired": true,
      ...
    }
  ]
}
```

### 2. POST /api/files/:id/tabs
Create a new tab for a file.

**Request Body:**
```json
{
  "tabName": "SPA Agreement",
  "tabType": "Agreement",
  "description": "Sale and Purchase Agreement document",
  "status": "Pending",
  "isRequired": true,
  "fileName": "spa_agreement.pdf",
  "fileUrl": "https://...",
  "notes": "Received from client",
  "tags": ["legal", "agreement", "SPA"]
}
```

**Response:**
```json
{
  "success": true,
  "data": { ... },
  "message": "Tab created successfully"
}
```

### 3. PATCH /api/files/:id/tabs/:tabId
Update an existing tab.

**Request Body:** (all fields optional)
```json
{
  "status": "Verified",
  "verifiedDate": "2025-12-10",
  "notes": "Document verified by legal team"
}
```

**Response:**
```json
{
  "success": true,
  "data": { ... },
  "message": "Tab updated successfully"
}
```

### 4. DELETE /api/files/:id/tabs/:tabId
Delete a tab (Admin/Manager only).

**Response:**
```json
{
  "success": true,
  "message": "Tab deleted successfully"
}
```

---

## 🎨 Frontend Components

### 1. FileTabManager
**Location:** `src/components/file-tabs/FileTabManager.tsx`

Main container component that displays all tabs for a file.

**Props:**
- `fileId: number` - ID of the file
- `userRole: string` - User's role for permission checks

**Features:**
- Fetches all tabs on mount
- Displays status summary (Total, Pending, Verified, Missing)
- Add new tab button
- Grid layout of tab cards
- Handles edit/delete actions

### 2. FileTabCard
**Location:** `src/components/file-tabs/FileTabCard.tsx`

Individual tab display card with all tab information.

**Props:**
- `tab: FileTab` - Tab data
- `onEdit: (tab) => void` - Edit callback
- `onDelete: (tabId) => void` - Delete callback
- `canDelete: boolean` - Permission flag

**Features:**
- Status badge with color coding
- File information display
- Required badge
- Tags display
- Download button (if fileUrl exists)
- Edit/Delete buttons

### 3. FileTabForm
**Location:** `src/components/file-tabs/FileTabForm.tsx`

Form component for creating/editing tabs.

**Props:**
- `fileId: number` - File ID
- `existingTab: FileTab | null` - Tab to edit (null for create)
- `onClose: () => void` - Close callback
- `onSuccess: () => void` - Success callback

**Features:**
- All fields from FileTab model
- Tag input with add/remove
- Status dropdown
- Required checkbox
- Date inputs for received/verified
- Form validation
- Create/Update mode

---

## 🎨 UI Design

### Status Colors

| Status | Color | Icon |
|--------|-------|------|
| Pending | Yellow | Clock |
| Received | Blue | FileText |
| Verified | Green | CheckCircle |
| Missing | Red | AlertCircle |
| N/A | Gray | XCircle |

### Tab Types

Available tab types:
- Agreement
- Identification
- Property
- Court
- Payment
- Other

### Layout

**Status Summary Cards:**
```
┌─────────────┬─────────────┬─────────────┬─────────────┐
│ Total Tabs  │   Pending   │  Verified   │   Missing   │
│     12      │      3      │      8      │      1      │
└─────────────┴─────────────┴─────────────┴─────────────┘
```

**Tab Grid:**
```
┌──────────────┬──────────────┬──────────────┐
│  Tab Card 1  │  Tab Card 2  │  Tab Card 3  │
│              │              │              │
│  [Edit] [Del]│  [Edit] [Del]│  [Edit] [Del]│
└──────────────┴──────────────┴──────────────┘
```

---

## 🔐 Security & Permissions

### Role-Based Access Control

| Action | All Users | Admin/Manager |
|--------|-----------|---------------|
| View Tabs | ✅ Yes | ✅ Yes |
| Add Tab | ✅ Yes | ✅ Yes |
| Edit Tab | ✅ Yes | ✅ Yes |
| Delete Tab | ❌ No | ✅ Yes |

### Data Isolation

- Users can only access tabs for files in their company
- All API routes check company ownership
- File verification enforced at API level

---

## 📍 Integration

### File Details Page

The FileTabManager component is integrated into the file details page:

**Location:** `src/app/dashboard/files/[id]/page.tsx`

**Position:** After the File Stages section

**Code:**
```tsx
<FileTabManager fileId={file.id} userRole={session.user.role as string} />
```

---

## 🚀 Usage Examples

### Create a New Tab

1. Navigate to file details page
2. Scroll to "Document Tabs" section
3. Click "Add Tab" button
4. Fill in form fields:
   - Tab Name (required)
   - Tab Type
   - Description
   - Status
   - Mark as required (checkbox)
   - File URL
   - Notes
   - Tags
5. Click "Create Tab"

### Update Tab Status

1. Find the tab card
2. Click "Edit" button
3. Change status dropdown (e.g., Pending → Verified)
4. Add verified date
5. Click "Update Tab"

### Mark Document as Verified

1. Edit the tab
2. Set status to "Verified"
3. Set verifiedDate to today
4. Set verifiedBy to current user ID
5. Save changes

---

## 🔧 Workflow Example

### Document Verification Workflow

```
1. Front Desk creates tab → Status: "Pending"
   ↓
2. Client submits document → Status: "Received"
   ↓
3. Legal team reviews → Status: "Verified"
   ↓
4. File processing continues
```

### Required Document Tracking

```
1. Create tab with isRequired = true
   ↓
2. System highlights missing required docs
   ↓
3. Track when received (receivedDate)
   ↓
4. Track when verified (verifiedDate)
   ↓
5. Complete file when all required docs verified
```

---

## 📝 Field Descriptions

| Field | Type | Purpose |
|-------|------|---------|
| `tabName` | String | Display name of the tab/document |
| `tabType` | String | Category of document |
| `description` | Text | Detailed description |
| `fileName` | String | Original file name |
| `fileUrl` | Text | URL to download document |
| `fileSize` | Int | File size in bytes |
| `mimeType` | String | Document MIME type |
| `status` | String | Current status in workflow |
| `isRequired` | Boolean | Is document required? |
| `receivedDate` | DateTime | When document was received |
| `verifiedDate` | DateTime | When document was verified |
| `verifiedBy` | Int | User ID who verified |
| `pageCount` | Int | Number of pages |
| `notes` | Text | Additional notes |
| `tags` | String | JSON array of tags |
| `displayOrder` | Int | Sort order in list |

---

## ✅ Testing Checklist

- [ ] Can create new tab
- [ ] Can edit tab details
- [ ] Can delete tab (Admin/Manager only)
- [ ] Can add/remove tags
- [ ] Can mark tab as required
- [ ] Can update status workflow
- [ ] Can download document from URL
- [ ] Status summary shows correct counts
- [ ] Empty state displays properly
- [ ] Form validation works
- [ ] Company isolation enforced
- [ ] Only Admin/Manager can delete

---

## 🎯 Future Enhancements

1. **File Upload Integration**
   - Direct file upload to S3
   - Auto-populate fileName, fileSize, mimeType
   - Generate signed URLs

2. **Document Preview**
   - In-app PDF viewer
   - Image preview for photos

3. **Notifications**
   - Alert when required documents missing
   - Notify on status changes

4. **Audit Trail**
   - Track all changes to tabs
   - Show who made changes and when

5. **Batch Operations**
   - Bulk status update
   - Export all documents as ZIP

6. **Templates**
   - Predefined tab templates by file type
   - Auto-create required tabs

7. **Document Expiry**
   - Track document expiration dates
   - Alert before expiry

---

## 📚 Related Documentation

- Database Schema: `prisma/schema.prisma`
- Components Checklist: `COMPONENTS-CHECKLIST.md`
- API Documentation: `docs/04-API-Routes.md`
- Frontend Structure: `docs/05-Frontend-Structure.md`

---

## ✨ Summary

The File Tab Management System is now fully implemented and provides:

✅ Complete CRUD operations for document tabs
✅ Status tracking workflow
✅ Role-based permissions
✅ Tag system for categorization
✅ Required document flagging
✅ Status summary dashboard
✅ Integrated into file details page

**Status:** Ready to use! 🚀
