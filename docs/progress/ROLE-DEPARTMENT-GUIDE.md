# 📘 RBX SUPER LAWYER - ROLE & DEPARTMENT GUIDE

**System:** RBX Super Lawyer System
**Developer:** RUBIX TECHNOLOGY (M) SDN. BHD.
**Type:** Multi-Tenant Law Firm SaaS Platform

---

## 🎯 ROLE vs DEPARTMENT - Key Differences

### **ROLE** (Permission Level)
Roles define **WHAT a user can do** in the system - their permission level and system access rights.

| Role | Description | Capabilities |
|------|-------------|-------------|
| **Admin** | System Administrator | • Full system access<br>• Manage all users<br>• Access all modules<br>• System settings & configuration<br>• View all companies (multi-tenant admin) |
| **Manager** | Department Manager | • Cross-department data access<br>• Generate reports<br>• Manage team members<br>• Approve/reject actions<br>• Limited system settings |
| **User** | Standard Staff | • Department-specific access<br>• View & edit assigned files<br>• Limited reporting<br>• No user management |

---

### **DEPARTMENT** (Module Assignment)
Departments define **WHERE a user works** - which module/area they are assigned to.

| Department | Module | Primary Responsibilities |
|-----------|--------|-------------------------|
| **Marketing** | Lead Generation | • Track lead sources<br>• Client acquisition<br>• Introducer management<br>• Conversion tracking |
| **POT/POC** | Property Transfers | • Property title transfers<br>• POT/POC file management<br>• Property perfection stages |
| **Litigation** | Court Cases | • Court case management<br>• Litigation tracking<br>• Case status updates |
| **Accounts** | Financial | • Quotations & invoicing<br>• Payment tracking<br>• Financial reports<br>• Outstanding balances |
| **HR** | Human Resources | • Staff management<br>• User administration<br>• PIC workload tracking |
| **CO TAT** | TAT Compliance | • Turnaround time monitoring<br>• Stage progress tracking<br>• Deadline compliance |

---

## 🔐 USER PERMISSION MATRIX

| Role + Department | Example | Access Level | Can Do |
|-------------------|---------|--------------|--------|
| **Admin + Marketing** | Marketing Director | Full Marketing Module | Manage marketing team, view all leads, system config |
| **Manager + Accounts** | Accounts Manager | All Accounts Data | Manage finance team, approve payments, view all financials |
| **User + POT/POC** | POT Officer | Own POT/POC Files Only | Update POT/POC files, view property details |
| **User + Litigation** | Litigation Clerk | Own Litigation Files Only | Update court dates, manage litigation files |
| **Admin + HR** | HR Director | Full HR Module | Manage all users, view staff performance |

---

## 📊 USER TABLE SCHEMA

### Updated Schema (with new fields)

```prisma
model User {
  id         Int      @id @default(autoincrement())
  email      String   @unique
  password   String   // bcrypt hashed
  name       String

  // Permission & Assignment
  role       String   // Admin, Manager, User - Permission level
  department String   // Marketing, POT/POC, Litigation, CO TAT, Accounts, HR

  // Status
  isActive   Boolean  @default(true) // NEW: Account active/inactive

  // Relations
  companyId  Int
  company    Company  @relation(fields: [companyId], references: [id], onDelete: Cascade)

  // Timestamps
  createdAt  DateTime @default(now())
  updatedAt  DateTime @updatedAt

  // Indexes for performance
  @@index([companyId])
  @@index([email])
  @@index([role])       // NEW: Fast role filtering
  @@index([department]) // NEW: Fast department filtering
  @@map("users")
}
```

### New Fields Added:
1. **`isActive`** (Boolean) - Account status (active/inactive)
2. **`@@index([role])`** - Database index for faster role-based queries
3. **`@@index([department])`** - Database index for faster department-based queries

---

## 🔄 COMMON USER SCENARIOS

### Scenario 1: Marketing User
```javascript
{
  name: "Sarah Marketing",
  email: "marketing@superlawyer.com",
  role: "User",
  department: "Marketing",
  isActive: true
}
```
**Access:** Can only view/edit Marketing module, track leads, manage introducers.

---

### Scenario 2: Accounts Manager
```javascript
{
  name: "John Accounts",
  email: "accounts@superlawyer.com",
  role: "Manager",
  department: "Accounts",
  isActive: true
}
```
**Access:** Can manage entire Accounts team, view all financial data, generate reports.

---

### Scenario 3: System Admin
```javascript
{
  name: "Admin User",
  email: "admin@superlawyer.com",
  role: "Admin",
  department: "Marketing", // Can be any department
  isActive: true
}
```
**Access:** Full system access regardless of department assignment.

---

## 📝 SEEDED TEST USERS

The system comes with 8 pre-configured test users:

| Email | Role | Department | Password |
|-------|------|------------|----------|
| admin@superlawyer.com | Admin | Marketing | SuperLawyer@2025! |
| marketing@superlawyer.com | User | Marketing | SuperLawyer@2025! |
| pot@superlawyer.com | User | POT/POC | SuperLawyer@2025! |
| litigation@superlawyer.com | User | Litigation | SuperLawyer@2025! |
| accounts@superlawyer.com | Manager | Accounts | SuperLawyer@2025! |
| hr@superlawyer.com | Manager | HR | SuperLawyer@2025! |
| cotat@superlawyer.com | User | CO TAT | SuperLawyer@2025! |
| manager@superlawyer.com | Manager | Marketing | SuperLawyer@2025! |

---

## 🚀 MULTI-TENANT ARCHITECTURE

### Company Isolation
Each company has:
- **Separate subscription** with module flags
- **Isolated users** (users can only see their company's data)
- **Isolated clients & files**
- **Custom stage definitions**

### Subscription Modules
Companies can enable/disable modules:
```prisma
{
  moduleMarketing: true,   // Enable Marketing module
  modulePOT: true,         // Enable POT/POC module
  moduleLitigation: false, // Disable Litigation module
  moduleAccounts: true,    // Enable Accounts module
  moduleHR: false,         // Disable HR module
  moduleCOTAT: true,       // Enable CO TAT module
}
```

---

## 🎨 BRANDING & CUSTOMIZATION

### Current Branding
- **System Name:** RBX Super Lawyer System
- **Developer:** RUBIX TECHNOLOGY (M) SDN. BHD.
- **Type:** Multi-Tenant Law Firm SaaS Platform

### White-Label Ready
The system is designed to support multiple law firms:
- **Asiah Hisam & Co** (First client)
- Future law firms can be added as new companies
- Each company can have custom branding (future feature)

---

## 📞 SUPPORT

**Developer:** RUBIX TECHNOLOGY (M) SDN. BHD.
**System:** RBX Super Lawyer
**Version:** 1.0.0
**License:** Commercial Multi-Tenant SaaS

---

© 2024-2025 RUBIX TECHNOLOGY (M) SDN. BHD. All rights reserved.
