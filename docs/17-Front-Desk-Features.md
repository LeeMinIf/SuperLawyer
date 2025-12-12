# Front Desk Expanded Features Documentation

## Overview

This document describes the expanded features for Front Desk (User Role) including enhanced dashboard, file metadata editing, CSV import/export, and updated navigation.

---

## 🎯 Features

### 1. Enhanced Dashboard
- **Route**: `/dashboard/front-desk`
- **Purpose**: Centralized view of Front Desk activities and statistics

**Stats Displayed**:
- Total Files in system
- Today's file entries
- Files pending review
- Files completed this week
- CSV exports today
- CSV imports this week

**Components**:
- Recent files list (last 10)
- Quick action buttons
- Real-time statistics

---

### 2. File Metadata Editor
- **Component**: `FileMetadataEditor`
- **Location**: File details page
- **Purpose**: Edit file metadata without changing core file data

**Editable Fields**:
- Title (max 200 characters)
- Description (max 1000 characters)
- Tags (max 10 tags)
- Notes (max 2000 characters)

**Features**:
- Toggle edit mode
- Add/remove tags dynamically
- Character count validation
- Edit history tracking

---

### 3. CSV Import System
- **Route**: `/dashboard/front-desk/import`
- **Purpose**: Bulk import files from CSV

**Process**:
1. **Upload**: Drag & drop or select CSV file (max 10MB)
2. **Validate**: System validates each row
3. **Review**: See validation results (valid/errors)
4. **Import**: Import only valid rows

**Validation Rules**:
- Reference number required and unique
- Client name required
- File type must be valid (SPA, LOAN, POT, POC, Litigation, Developer)
- Creates clients automatically if they don't exist

**Sample CSV Format**:
```csv
refNumber,clientName,fileType,dof,fileStatus,department,typeOfCase
AHS/SPA/KB/01/12-24,Farah Aisyah,SPA,2024-12-15,Active,Marketing,Property Sale
AHS/POT/KB/02/01-25,Mohamad Azlan,POT,2025-01-02,Active,POT/POC,Title Transfer
```

---

### 4. CSV Export System
- **Route**: `/dashboard/front-desk/export`
- **Purpose**: Export files to CSV format

**Features**:
- Select export range (all files, filtered, selected)
- Choose fields to export
- Download as CSV
- Activity logging

**Safe Fields Only** (Financial data excluded):
- Reference Number
- Client Name
- File Type
- File Status
- Department
- Date Opened
- Property Address
- Property Type
- Notes
- Tags
- Type of Case
- Year

---

## 🔒 Security & Permissions

### Front Desk Permissions

| Feature | Permission | Notes |
|---------|-----------|-------|
| View Files | ✅ Allowed | Read-only access |
| Create Files | ✅ Allowed | Via intake form |
| Edit Metadata | ✅ Allowed | Title, tags, notes only |
| Edit Core Data | ❌ Blocked | Reference number, PIC, etc. |
| Edit Financial | ❌ Blocked | Cannot edit quotations, payments |
| Delete Files | ❌ Blocked | Security restriction |
| Reassign Files | ❌ Blocked | Cannot change PIC |
| Import CSV | ✅ Allowed | With validation |
| Export CSV | ✅ Allowed | Safe fields only |

### RBAC Implementation

All API routes check permissions using:
```typescript
import { isFrontDesk, canEditFileMetadata, canImportCSV, canExportCSV } from '@/lib/front-desk-rbac'

// Example
if (!canImportCSV(session)) {
  return errorResponse("Access denied", 403)
}
```

---

## 📊 Database Schema

### New Tables

#### FileMetadata
Stores editable metadata separate from core file data.

```prisma
model FileMetadata {
  id           Int       @id @default(autoincrement())
  fileId       Int       @unique
  file         File      @relation(fields: [fileId], references: [id])
  title        String?
  description  String?   @db.Text
  tags         String?   // JSON array
  notes        String?   @db.Text
  lastEditedBy Int?
  lastEditedAt DateTime?
  editCount    Int       @default(0)
  createdAt    DateTime  @default(now())
  updatedAt    DateTime  @updatedAt
}
```

#### ImportLog
Tracks CSV import activities.

```prisma
model ImportLog {
  id          Int      @id @default(autoincrement())
  userId      Int
  user        User     @relation(fields: [userId], references: [id])
  totalRows   Int
  successRows Int
  failedRows  Int
  errors      String?  @db.Text
  fileName    String?
  fileSize    Int?
  createdAt   DateTime @default(now())
}
```

#### ExportLog
Tracks CSV export activities.

```prisma
model ExportLog {
  id         Int      @id @default(autoincrement())
  userId     Int
  user       User     @relation(fields: [userId], references: [id])
  totalRows  Int
  exportType String
  filters    String?  @db.Text
  createdAt  DateTime @default(now())
}
```

#### ActivityLog
General audit trail for all Front Desk activities.

```prisma
model ActivityLog {
  id         Int      @id @default(autoincrement())
  userId     Int
  user       User     @relation(fields: [userId], references: [id])
  action     String
  entityType String
  entityId   Int?
  details    String?  @db.Text
  ipAddress  String?
  userAgent  String?
  createdAt  DateTime @default(now())
}
```

---

## 🔧 API Endpoints

### Dashboard Stats
```
GET /api/front-desk/stats
```
Returns statistics for Front Desk dashboard.

**Response**:
```json
{
  "success": true,
  "data": {
    "totalFiles": 127,
    "todayFiles": 12,
    "pendingReviews": 8,
    "completedThisWeek": 45,
    "exportedToday": 3,
    "importedThisWeek": 2
  }
}
```

---

### Update File Metadata
```
PATCH /api/files/:id/metadata
```
Updates file metadata (Front Desk only).

**Request Body**:
```json
{
  "title": "Purchase Agreement - Condo Unit 12-03",
  "description": "Sale and purchase agreement for luxury condo",
  "tags": ["SPA", "Property", "Kelantan"],
  "notes": "Client requested expedited processing"
}
```

**Response**:
```json
{
  "success": true,
  "data": {
    "id": 1,
    "fileId": 123,
    "title": "Purchase Agreement - Condo Unit 12-03",
    "editCount": 3,
    "lastEditedAt": "2025-01-10T10:30:00Z"
  },
  "message": "Metadata updated successfully"
}
```

---

### Validate CSV
```
POST /api/front-desk/import/validate
```
Validates CSV data before import.

**Request Body**:
```json
{
  "rows": [
    {
      "row": 1,
      "refNumber": "AHS/SPA/KB/01/12-24",
      "clientName": "Farah Aisyah",
      "fileType": "SPA"
    }
  ]
}
```

**Response**:
```json
{
  "success": true,
  "data": {
    "results": [
      {
        "valid": true,
        "errors": [],
        "data": { ... }
      }
    ],
    "summary": {
      "total": 45,
      "valid": 42,
      "errors": 3
    }
  }
}
```

---

### Execute CSV Import
```
POST /api/front-desk/import/execute
```
Imports validated CSV data.

**Request Body**:
```json
{
  "validRows": [
    {
      "row": 1,
      "refNumber": "AHS/SPA/KB/01/12-24",
      "clientName": "Farah Aisyah",
      "fileType": "SPA",
      "dof": "2024-12-15"
    }
  ]
}
```

**Response**:
```json
{
  "success": true,
  "data": {
    "success": 42,
    "failed": 0,
    "errors": []
  },
  "message": "Successfully imported 42 files"
}
```

---

### Export to CSV
```
POST /api/front-desk/export
```
Exports files to CSV format.

**Request Body**:
```json
{
  "fields": ["refNumber", "clientName", "fileType", "fileStatus"],
  "filters": {
    "fileType": "SPA",
    "fileStatus": "Active"
  }
}
```

**Response**:
```json
{
  "success": true,
  "data": {
    "data": [
      {
        "refNumber": "AHS/SPA/KB/01/12-24",
        "clientName": "Farah Aisyah",
        "fileType": "SPA",
        "fileStatus": "Active"
      }
    ],
    "totalRows": 45,
    "fields": ["refNumber", "clientName", "fileType", "fileStatus"]
  }
}
```

---

## 🎨 Component Architecture

### Component Hierarchy

```
FrontDeskDashboard (Page)
├── FrontDeskStatsCard × 6
├── QuickActions
└── RecentFilesList

CSVImporter (Page)
├── FileUploader
├── CSVValidationTable
└── ImportActions

CSVExporter (Page)
├── ExportRangeSelector
├── FieldSelector
└── ExportActions

FileMetadataEditor (Component)
├── MetadataForm
│   ├── TitleInput
│   ├── DescriptionTextarea
│   ├── TagManager
│   └── NotesTextarea
└── EditActions
```

---

## 📱 Navigation

### Front Desk Sidebar Menu

```
Dashboard
├── 📊 Dashboard (/dashboard/front-desk)
├── 📁 View Files (/dashboard/files)
├── 📝 File Intake Form (/dashboard/front-desk-intake)
├── 📥 Import CSV (/dashboard/front-desk/import)
└── 📤 Export CSV (/dashboard/front-desk/export)
```

---

## 🧪 Testing

### Test Credentials

**Front Desk User**:
- Email: `frontdesk@ahs.com`
- Password: `SuperLawyer@2025!`

### Test Scenarios

#### 1. Dashboard Stats
1. Login as Front Desk user
2. Navigate to `/dashboard/front-desk`
3. Verify all 6 stat cards display
4. Check recent files list shows data

#### 2. Metadata Editing
1. Navigate to any file details page
2. Scroll to "File Metadata" section
3. Click "Edit Metadata"
4. Add title, tags, notes
5. Save changes
6. Verify data persists

#### 3. CSV Import
1. Navigate to `/dashboard/front-desk/import`
2. Upload `sample-import.csv`
3. Click "Validate CSV"
4. Review validation results
5. Click "Import Valid Rows"
6. Verify files created in database

#### 4. CSV Export
1. Navigate to `/dashboard/front-desk/export`
2. Select fields to export
3. Click "Download CSV"
4. Verify downloaded file contains data
5. Verify no financial fields present

---

## 🐛 Troubleshooting

### Common Issues

**1. Prisma Client Error**
- **Issue**: File lock error during `npx prisma generate`
- **Fix**: Restart development server
- **Workaround**: Database schema was pushed successfully

**2. CSV Import Fails**
- **Check**: CSV format matches template
- **Check**: Reference numbers are unique
- **Check**: File types are valid

**3. Export Returns Empty**
- **Check**: User has files in their company
- **Check**: Filters are not too restrictive

**4. Metadata Not Saving**
- **Check**: User is Front Desk role
- **Check**: File belongs to user's company
- **Check**: Network tab for API errors

---

## 📚 Related Documentation

- [Main Documentation](../CLAUDE.md)
- [RBAC Quick Reference](./RBAC-QUICK-REFERENCE.md)
- [Implementation Progress](../IMPLEMENTATION-PROGRESS.md)
- [Front Desk Implementation Summary](../FRONT-DESK-IMPLEMENTATION.md)

---

## ✅ Implementation Checklist

- [x] Database schema updated
- [x] API routes created
- [x] Helper functions implemented
- [x] RBAC security enforced
- [x] Frontend components created
- [x] Pages implemented
- [x] Sidebar navigation updated
- [x] Sample CSV template created
- [x] Documentation written
- [ ] Testing completed
- [ ] Production deployment

---

**Last Updated**: December 10, 2025
**Status**: ✅ Implementation Complete
