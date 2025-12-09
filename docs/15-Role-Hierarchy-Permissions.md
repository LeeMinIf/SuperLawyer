# Role Hierarchy & Permissions Guide
**Super Lawyer System - Complete RBAC Documentation**

---

## Table of Contents
1. [Role Hierarchy Overview](#role-hierarchy-overview)
2. [Role Definitions](#role-definitions)
3. [Permission Matrix](#permission-matrix)
4. [Department Access](#department-access)
5. [API Endpoint Permissions](#api-endpoint-permissions)
6. [Implementation Guidelines](#implementation-guidelines)

---

## Role Hierarchy Overview

The system uses a **4-tier role-based access control (RBAC)** system:

```
┌─────────────────────────────────────────────────────┐
│  1. SuperAdmin (RUBIX STAFF ONLY)                   │
│     - Full system control across ALL companies      │
│     - companyId = NULL                               │
└─────────────────────────────────────────────────────┘
                      ▼
┌─────────────────────────────────────────────────────┐
│  2. Admin (COMPANY-LEVEL)                            │
│     - Manage users/roles within their company       │
│     - View all departments in their company         │
│     - companyId = specific company                  │
└─────────────────────────────────────────────────────┘
                      ▼
┌─────────────────────────────────────────────────────┐
│  3. Manager (DEPARTMENT-LEVEL)                       │
│     - Manage data within their department           │
│     - Assign tasks within their department          │
│     - companyId = specific company                  │
└─────────────────────────────────────────────────────┘
                      ▼
┌─────────────────────────────────────────────────────┐
│  4. User (DATA ENTRY)                                │
│     - Input data in forms only                      │
│     - View data in their department                 │
│     - companyId = specific company                  │
└─────────────────────────────────────────────────────┘
```

---

## Role Definitions

### 1. SuperAdmin (RUBIX Staff Only)

**Who:** RUBIX Technology employees only
**Company:** No company (`companyId = NULL`)
**Access Level:** Complete system access

#### Capabilities:
✅ Manage all companies in the system
✅ Create, edit, delete users across all companies
✅ Assign any role (including SuperAdmin)
✅ View all data across all companies
✅ Access system-wide settings
✅ Override all permissions

#### Cannot:
❌ Belong to a specific company

#### Example Users:
- `superadmin@rubix.com.my` - RUBIX SuperAdmin

---

### 2. Admin (Company-Level Administrator)

**Who:** Company administrators
**Company:** Belongs to ONE specific company
**Access Level:** Full company access

#### Capabilities:
✅ Manage users within their company
✅ Assign roles (Admin, Manager, User) - **NOT SuperAdmin**
✅ View all departments within their company
✅ Access all modules (if enabled in subscription)
✅ Manage company settings
✅ Edit, delete, and manage all data in their company
✅ View financial data
✅ Assign files to users

#### Cannot:
❌ Create SuperAdmin users
❌ Access other companies' data
❌ Manage system-wide settings

#### Example Users:
- `admin@asiah.com` - Company Admin (Asiah Hisam & Co)
- `admin@lawfirm.com` - Company Admin (Another Law Firm)

---

### 3. Manager (Department-Level Manager)

**Who:** Department heads
**Company:** Belongs to ONE specific company
**Department:** Assigned to ONE department
**Access Level:** Department management

#### Capabilities:
✅ Manage data within their department
✅ Assign tasks/files within their department
✅ Edit and delete data in their department
✅ View reports for their department
✅ Approve/reject department-specific actions

#### Cannot:
❌ Manage users or change roles
❌ Access other departments (unless cross-department department like Marketing/Accounts)
❌ Change company settings
❌ Create or delete users

#### Cross-Department Access:
Managers in these departments can view all files:
- **Marketing** - Lead tracking requires visibility of all file types
- **Accounts** - Financial tracking across all departments
- **CO TAT** - TAT monitoring across all file types
- **HR** - Staff workload monitoring

#### Example Users:
- `manager.marketing@superlawyer.com` - Manager (Marketing)
- `manager.pot-poc@superlawyer.com` - Manager (POT/POC)

---

### 4. User (Data Entry Staff)

**Who:** Data entry clerks, junior staff
**Company:** Belongs to ONE specific company
**Department:** Assigned to ONE department
**Access Level:** Data entry only

#### Capabilities:
✅ Input data in forms (create new records)
✅ View data in their department
✅ Access read-only dashboards

#### Cannot:
❌ Edit existing data
❌ Delete data
❌ Assign files
❌ Manage users
❌ Access other departments
❌ View financial data (unless in Accounts department)

#### Example Users:
- `user.marketing@superlawyer.com` - User (Marketing)
- `user.litigation@superlawyer.com` - User (Litigation)

---

## Permission Matrix

| Permission                | SuperAdmin | Admin | Manager | User |
|---------------------------|------------|-------|---------|------|
| **User Management**       |            |       |         |      |
| Create users              | ✅ All     | ✅ Company | ❌ | ❌ |
| Edit user roles           | ✅ All     | ✅ Company | ❌ | ❌ |
| Delete users              | ✅ All     | ✅ Company | ❌ | ❌ |
| Assign SuperAdmin role    | ✅         | ❌    | ❌      | ❌   |
| **Data Management**       |            |       |         |      |
| Create data               | ✅         | ✅    | ✅      | ✅   |
| Edit data                 | ✅ All     | ✅ Company | ✅ Dept | ❌ |
| Delete data               | ✅ All     | ✅ Company | ✅ Dept | ❌ |
| View all files            | ✅ All     | ✅ Company | 🔸 Select* | ❌ |
| Assign files              | ✅         | ✅    | ✅ Dept | ❌   |
| **Financial**             |            |       |         |      |
| View financial data       | ✅ All     | ✅ Company | 🔸 Accounts** | ❌ |
| Edit financial data       | ✅ All     | ✅ Company | 🔸 Accounts** | ❌ |
| **Stages**                |            |       |         |      |
| Update stages             | ✅ All     | ✅ Company | ✅ Dept | ❌ |
| **Company Management**    |            |       |         |      |
| View all companies        | ✅         | ❌    | ❌      | ❌   |
| Manage subscriptions      | ✅         | 🔸 Own*** | ❌ | ❌   |
| **Departments**           |            |       |         |      |
| View all departments      | ✅ All     | ✅ Company | ❌ | ❌   |
| Access own department     | ✅         | ✅    | ✅      | ✅   |

**Legend:**
- ✅ = Full access
- ❌ = No access
- 🔸 = Conditional access

**Notes:**
- \* Managers in Marketing, Accounts, CO TAT, HR can view all files
- \*\* Only Accounts department managers
- \*\*\* Admin can view their own company's subscription

---

## Department Access

### Departments with Cross-Department Visibility

These departments need to see data across all other departments:

1. **Marketing**
   - Reason: Lead tracking and client acquisition
   - Can view: All file types

2. **Accounts**
   - Reason: Financial tracking and billing
   - Can view: All file types
   - Can edit: Financial data

3. **CO TAT (Turn-Around-Time Monitoring)**
   - Reason: TAT compliance monitoring
   - Can view: All file types and stages

4. **HR (Human Resources)**
   - Reason: Staff workload monitoring
   - Can view: All file types

### Department-Specific Access

These departments only see their file types:

1. **POT/POC**
   - File types: POT, POC, SPA, LOAN, Developer

2. **Convey**
   - File types: SPA, LOAN, Developer

3. **Litigation**
   - File types: Litigation only

---

## API Endpoint Permissions

### SuperAdmin Endpoints
**Base:** `/api/superadmin/*`
**Access:** SuperAdmin only

- `GET /api/superadmin/companies` - List all companies
- `GET /api/superadmin/users` - List all users across all companies
- `GET /api/superadmin/users/[id]` - Get user by ID
- `PUT /api/superadmin/users/[id]` - Update user (any company)

### Admin Endpoints
**Base:** `/api/admin/*`
**Access:** Admin only (company-scoped)

- `GET /api/admin/users` - List users in admin's company
- `POST /api/admin/users` - Create user in admin's company
- `GET /api/admin/users/[id]` - Get user in admin's company
- `PUT /api/admin/users/[id]` - Update user in admin's company
- `DELETE /api/admin/users/[id]` - Delete user in admin's company

### Manager Endpoints
**Base:** `/api/manager/*`
**Access:** Manager only (department-scoped)

- Coming soon: Department-specific management endpoints

### User/Public Endpoints
**Base:** `/api/*`
**Access:** All authenticated users (with appropriate filters)

- `GET /api/files` - Get files (filtered by department/role)
- `POST /api/files` - Create file
- `GET /api/clients` - Get clients (filtered by company)
- etc.

---

## Implementation Guidelines

### Frontend Usage

```typescript
import {
  isSuperAdmin,
  isAdmin,
  isManager,
  isUser,
  canManageUsers,
  canEditData,
  canDeleteFiles,
  isDataEntryOnly
} from "@/lib/rbac"

// Check role
if (isSuperAdmin(session)) {
  // Show SuperAdmin UI
}

if (isAdmin(session)) {
  // Show Admin UI (user management, settings)
}

if (isManager(session)) {
  // Show Manager UI (department management)
}

if (isDataEntryOnly(session)) {
  // Show data entry form only, hide edit/delete buttons
}

// Check permissions
if (canManageUsers(session)) {
  // Show user management menu
}

if (canEditData(session)) {
  // Show edit button
} else {
  // Hide edit button for data entry users
}
```

### Backend Usage

```typescript
import { canManageUsers, isAdmin, isSuperAdmin } from "@/lib/rbac"

export async function PUT(req: NextRequest) {
  const session = await getServerSession(authOptions)

  // SuperAdmin can edit all users
  if (isSuperAdmin(session)) {
    // Allow edit across all companies
  }

  // Admin can only edit users in their company
  if (isAdmin(session)) {
    // Check if user belongs to admin's company
    if (user.companyId !== session.user.companyId) {
      return unauthorized()
    }
  }

  // Manager and User cannot manage users
  if (!canManageUsers(session)) {
    return unauthorized()
  }
}
```

---

## Summary

### Quick Reference

| Role       | Scope      | Can Manage Users | Can Edit Data | Can Delete | Cross-Dept |
|------------|------------|------------------|---------------|------------|------------|
| SuperAdmin | All        | ✅ All           | ✅ All        | ✅ All     | ✅ All     |
| Admin      | Company    | ✅ Company       | ✅ Company    | ✅ Company | ✅ Company |
| Manager    | Department | ❌               | ✅ Dept       | ✅ Dept    | 🔸 Select  |
| User       | Department | ❌               | ❌            | ❌         | ❌         |

### Test Credentials

**Password for all users:** `SuperLawyer@2025!`

```
🔐 SuperAdmin:
- superadmin@rubix.com.my

👑 Admin (Company-Level):
- admin@ash.com (Asiah Hisam & Co)

👔 Manager (Department-Level):
- manager.marketing@ash.com
- manager.accounts@ash.com
- manager.pot-poc@ash.com
- manager.litigation@ash.com
- manager.co-tat@ash.com
- manager.hr@ash.com

👤 User (Data Entry):
- user.marketing@ash.com
- user.accounts@ash.com
- user.pot-poc@ash.com
- user.litigation@ash.com
- user.co-tat@ash.com
- user.hr@ash.com
```

---

**Document Version:** 1.0
**Last Updated:** 2025-12-09
**Developer:** RUBIX TECHNOLOGY (M) SDN. BHD.
