# DATABASE STRUCTURE - FINAL (December 13, 2025)

## ✅ CONFIRMED STRUCTURE

Based on comprehensive codebase analysis and user requirements.

---

## 1. USER ROLES (5 Roles)

| Role | Level | Description | Access Scope |
|------|-------|-------------|--------------|
| **SuperAdmin** | System-wide | RUBIX staff only | All companies, all modules, all data |
| **Admin** | Company-wide | Company administrator | All departments within their company |
| **Manager** | Department-wide | Department head/manager | Their department only |
| **PIC** | File-level | Person In Charge | Individual files assigned to them |
| **User** | Data entry | Front desk / Data entry staff | Create & edit files, limited delete |

### Role Permissions Matrix

| Permission | SuperAdmin | Admin | Manager | PIC | User |
|-----------|-----------|-------|---------|-----|------|
| Manage all companies | ✅ | ❌ | ❌ | ❌ | ❌ |
| Manage users (CRUD) | ✅ | ✅ (own company) | ❌ | ❌ | ❌ |
| View all files | ✅ | ✅ (own company) | ✅ (own dept) | ❌ (assigned only) | ❌ (own dept) |
| Create files | ✅ | ✅ | ✅ | ✅ | ✅ |
| Edit files | ✅ | ✅ | ✅ | ✅ | ✅ |
| Delete files | ✅ | ✅ | ✅ (own dept) | ❌ | ❌ |
| Assign files | ✅ | ✅ | ✅ (own dept) | ❌ | ❌ |
| Edit financial data | ✅ | ✅ | ✅ (Accounts only) | ❌ | ❌ |
| Update stages | ✅ | ✅ | ✅ | ✅ | ✅ |
| Manage departments | ✅ | ✅ (own company) | ❌ | ❌ | ❌ |

---

## 2. DEPARTMENTS (5 Departments)

| ID | Department | Description | Handles | File Types |
|----|-----------|-------------|---------|------------|
| 1 | **HR** | Human Resources | Staff management, user records | All (for workload tracking) |
| 2 | **Marketing** | Client Acquisition | Lead generation, introducers | All (for lead tracking) |
| 3 | **Accounts** | Financial Management | Quotations, billing, payments | All (for financial tracking) |
| 4 | **Conveyancing** | Property Transactions + CO TAT | SPA, LOAN, POT, POC, Developer + TAT compliance | SPA, LOAN, POT, POC, Developer |
| 5 | **Litigation** | Court Cases | Litigation files, court dates | Litigation |

### Department Details

#### 1. HR (Human Resources)
- **Purpose**: Manage staff, track PIC workload
- **Access**: All file types (to monitor staff performance)
- **Key Features**: User management, workload distribution

#### 2. Marketing
- **Purpose**: Client acquisition, lead tracking
- **Access**: All file types (to track lead conversion)
- **Key Features**: Lead sources (`fileFrom`), introducers (`internalIntroducer`)

#### 3. Accounts
- **Purpose**: Financial management
- **Access**: All file types (to track payments)
- **Key Features**: Financial table access (totalQuotation, paidToDate, balanceUnpaid)
- **Special Permission**: Only Accounts Manager can edit financial data

#### 4. Conveyancing
- **Purpose**: Property transactions (SPA, LOAN, POT, POC, Developer)
- **Sub-team**: **CO TAT** (Compliance Officer Turn Around Time)
  - CO TAT = Part of Conveyancing department
  - POT = Perfection of Transfer
  - POC = Perfection of Charge
  - Monitors stage progress and TAT compliance
- **Access**: SPA, LOAN, POT, POC, Developer file types
- **Key Features**:
  - Property details (propertyAddress, purchasePrice, loanAmount)
  - Stage tracking (17 conveyancing stages, 11 POT/POC stages)
  - TAT monitoring (date tracking: dof, spaDate, completionDate, estimatedCompDate)

#### 5. Litigation
- **Purpose**: Court cases and legal disputes
- **Access**: Litigation file type only (department-filtered)
- **Key Features**:
  - Court case tracking (typeOfCase)
  - Litigation-specific stages

---

## 3. SUBSCRIPTION MODULES (5 Modules)

Removed old flags: `modulePOT`, `moduleCOTAT` (consolidated into `moduleConvey`)

| Module Flag | Controls Department | Description |
|------------|---------------------|-------------|
| `moduleMarketing` | Marketing | Lead tracking, client acquisition |
| `moduleConvey` | Conveyancing | SPA, LOAN, POT, POC, Developer + CO TAT |
| `moduleLitigation` | Litigation | Court cases, litigation tracking |
| `moduleAccounts` | Accounts | Financial management, billing |
| `moduleHR` | HR | Staff management, user records |

### Subscription Plans

```sql
-- Enterprise Plan (All 5 modules)
moduleMarketing: TRUE
moduleConvey: TRUE
moduleLitigation: TRUE
moduleAccounts: TRUE
moduleHR: TRUE

-- Professional Plan (Marketing + Conveyancing + Accounts)
moduleMarketing: TRUE
moduleConvey: TRUE
moduleLitigation: FALSE
moduleAccounts: TRUE
moduleHR: FALSE

-- Starter Plan (Marketing + Conveyancing only)
moduleMarketing: TRUE
moduleConvey: TRUE
moduleLitigation: FALSE
moduleAccounts: FALSE
moduleHR: FALSE
```

---

## 4. FILE TYPES (6 Types)

| File Type | Full Name | Department | Stages |
|-----------|-----------|------------|--------|
| **SPA** | Sale & Purchase Agreement | Conveyancing | 17 CONVEYANCING stages |
| **LOAN** | Loan Agreement | Conveyancing | 17 CONVEYANCING stages |
| **POT** | Perfection of Transfer | Conveyancing | 11 POT_POC stages |
| **POC** | Perfection of Charge | Conveyancing | 11 POT_POC stages |
| **Developer** | Developer File | Conveyancing | TBD |
| **Litigation** | Court Case | Litigation | 1 LITIGATION stage (default) |

**Additional File Types (from stage.md):**
- **SE** - Small Estate (Pusaka Kecil) - 10 stages
- **OFS** - Order for Sale (Perintah Jualan) - 10 stages
- **LOD** - Letter of Demand (Surat Tuntutan) - 7 stages

---

## 5. STAGE CATEGORIES (6 Categories)

Based on [seed-stages.sql](database/seed-stages.sql):

| Category | File Types | Total Stages | Description |
|----------|-----------|--------------|-------------|
| **CONVEYANCING** | SPA, LOAN | 17 | Property transaction stages |
| **POT_POC** | POT, POC | 11 | Title perfection stages |
| **SMALL_ESTATE** | SE | 10 | Small estate / Pusaka Kecil |
| **ORDER_FOR_SALE** | OFS | 10 | Order for sale court proceedings |
| **LETTER_OF_DEMAND** | LOD | 7 | Legal demand letters |
| **LITIGATION** | Litigation | 1 (default) | Court case stages |

**Total: 57 stages** defined in seed-stages.sql

---

## 6. DATABASE SCHEMA UPDATES

### Subscriptions Table (UPDATED)
```sql
CREATE TABLE subscriptions (
  id INT PRIMARY KEY AUTO_INCREMENT,
  moduleMarketing BOOLEAN DEFAULT FALSE COMMENT 'Marketing department access',
  moduleConvey BOOLEAN DEFAULT FALSE COMMENT 'Conveyancing department (SPA, LOAN, POT, POC, Developer + CO TAT)',
  moduleLitigation BOOLEAN DEFAULT FALSE COMMENT 'Litigation department access',
  moduleAccounts BOOLEAN DEFAULT FALSE COMMENT 'Accounts department access',
  moduleHR BOOLEAN DEFAULT FALSE COMMENT 'HR department access',
  maxUsers INT DEFAULT 5,
  maxFiles INT DEFAULT 1000,
  isActive BOOLEAN DEFAULT TRUE,
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

### Users Table (UPDATED)
```sql
CREATE TABLE users (
  id INT PRIMARY KEY AUTO_INCREMENT,
  email VARCHAR(255) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL COMMENT 'bcrypt hashed',
  name VARCHAR(255) NOT NULL,
  role VARCHAR(50) NOT NULL COMMENT 'SuperAdmin, Admin, Manager, PIC, User', -- UPDATED
  departmentId INT NULL,
  isActive BOOLEAN DEFAULT TRUE,
  companyId INT NULL COMMENT 'NULL for SuperAdmin (RUBIX staff)',
  lastActivity DATETIME NULL,
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (departmentId) REFERENCES departments(id),
  FOREIGN KEY (companyId) REFERENCES companies(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

### Departments Table (UPDATED)
```sql
-- Department names: HR, Marketing, Accounts, Conveyancing, Litigation
-- CO TAT is part of Conveyancing department (not separate)
```

---

## 7. VALIDATION ENUMS (UPDATED)

### File Schema (validations.ts)
```typescript
department: z.enum(["Marketing", "Conveyancing", "Litigation", "Accounts", "HR"]).optional()
```

### User Schema (validations.ts)
```typescript
role: z.enum(["SuperAdmin", "Admin", "Manager", "PIC", "User"])
department: z.enum(["Marketing", "Conveyancing", "Litigation", "Accounts", "HR"])
```

### Stage Master Schema (validations.ts)
```typescript
category: z.enum(["CONVEYANCING", "POT_POC", "SMALL_ESTATE", "ORDER_FOR_SALE", "LETTER_OF_DEMAND", "LITIGATION"])
```

---

## 8. RBAC CHANGES REQUIRED

### Module Access Mapping (rbac.ts)
**BEFORE:**
```typescript
"POT/POC": ["pot"],
Convey: ["convey"],
"CO TAT": ["cotat"],
```

**AFTER:**
```typescript
Conveyancing: ["convey"], // Includes SPA, LOAN, POT, POC, Developer + CO TAT
```

### Department File Type Mapping
```typescript
const departmentFileTypes: Record<string, string[]> = {
  Conveyancing: ["SPA", "LOAN", "POT", "POC", "Developer"], // All conveyancing file types
  Litigation: ["Litigation"],
  Marketing: ["SPA", "LOAN", "POT", "POC", "Litigation", "Developer"], // All for lead tracking
  Accounts: ["SPA", "LOAN", "POT", "POC", "Litigation", "Developer"], // All for financial tracking
  HR: ["SPA", "LOAN", "POT", "POC", "Litigation", "Developer"], // All for workload tracking
}
```

### Stage Category Mapping
```typescript
const departmentStages: Record<string, string[]> = {
  Conveyancing: ["CONVEYANCING", "POT_POC", "SMALL_ESTATE", "ORDER_FOR_SALE", "LETTER_OF_DEMAND"],
  Litigation: ["LITIGATION"],
  Marketing: [], // Marketing doesn't update stages
  Accounts: [], // Accounts doesn't update stages
  HR: [], // HR doesn't update stages
}
```

---

## 9. SEED DATA SUMMARY

### Subscriptions (3 plans)
1. Enterprise - All 5 modules
2. Professional - Marketing, Conveyancing, Accounts
3. Starter - Marketing, Conveyancing

### Companies (3 companies)
1. RUBIX Corporation (Enterprise)
2. Ace Law Firm (Professional)
3. Legal Solutions Sdn Bhd (Starter)

### Departments (15 total = 5 per company)
- Each company has: HR, Marketing, Accounts, Conveyancing, Litigation

### Users (14 users total)
1. SuperAdmin (RUBIX staff, companyId = NULL)
2. RUBIX Corporation (6 users): Admin, Manager (Marketing), Manager (Conveyancing), PIC (Conveyancing), PIC (Litigation), User (Accounts)
3. Ace Law Firm (4 users): Admin, Manager, PIC, User
4. Legal Solutions (3 users): Admin, PIC, User

### Clients (8 clients)
- 4 for RUBIX Corporation
- 2 for Ace Law Firm
- 2 for Legal Solutions

### Files (6 files)
- 4 for RUBIX: SPA, LOAN, POT, Litigation
- 1 for Ace Law: SPA
- 1 for Legal Solutions: LOAN

### Stage Masters (57 stages from seed-stages.sql)
- CONVEYANCING: 17 stages
- POT_POC: 11 stages
- SMALL_ESTATE: 10 stages
- ORDER_FOR_SALE: 10 stages
- LETTER_OF_DEMAND: 7 stages
- LITIGATION: 1 stage

---

## 10. FILES TO UPDATE

### ✅ Already Updated:
1. `database/schema.sql` - Subscription table updated
2. `database/seed.sql` - Departments and users updated
3. `src/lib/validations.ts` - Role and department enums updated

### ⏳ Need to Update:
1. `src/lib/rbac.ts` - Update department mappings (POT/POC → Conveyancing, remove CO TAT)
2. `src/lib/auth.ts` - Ensure PIC role is recognized
3. `src/app/dashboard/page.tsx` - Update department checks
4. All API routes - Replace "POT/POC" with "Conveyancing", add "PIC" role checks
5. All frontend components - Update department filters

---

## 11. CRITICAL CHANGES SUMMARY

| Item | Old Value | New Value |
|------|-----------|-----------|
| **Roles** | Admin, Manager, User, Agent | SuperAdmin, Admin, Manager, **PIC**, User |
| **Departments** | Marketing, POT/POC, Litigation, Accounts, HR, CO TAT (6) | Marketing, **Conveyancing**, Litigation, Accounts, HR (5) |
| **Subscription Flags** | modulePOT, moduleConvey, moduleCOTAT (7 flags) | moduleConvey (5 flags total) |
| **CO TAT** | Separate department | **Part of Conveyancing** department |
| **POT/POC** | Department name | **Renamed to Conveyancing** |
| **Agent Role** | Referenced in dashboard | **Replaced with PIC role** |

---

## 12. LOGIN CREDENTIALS (After Migration)

| Email | Password | Role | Department | Company |
|-------|----------|------|------------|---------|
| superadmin@rubix.com | password123 | SuperAdmin | HR | NULL (RUBIX staff) |
| admin@rubix.com | password123 | Admin | HR | RUBIX Corporation |
| manager.marketing@rubix.com | password123 | Manager | Marketing | RUBIX Corporation |
| manager.convey@rubix.com | password123 | Manager | Conveyancing | RUBIX Corporation |
| pic.convey@rubix.com | password123 | PIC | Conveyancing | RUBIX Corporation |
| pic.litigation@rubix.com | password123 | PIC | Litigation | RUBIX Corporation |
| user.accounts@rubix.com | password123 | User | Accounts | RUBIX Corporation |
| admin@acelaw.com | password123 | Admin | HR | Ace Law Firm |
| admin@legalsolutions.com | password123 | Admin | HR | Legal Solutions |

---

## 13. NEXT STEPS

1. ✅ Update RBAC file (rbac.ts) - Replace all "POT/POC", "CO TAT", "Convey" with "Conveyancing"
2. ✅ Run database migration with new schema and seed data
3. ⏳ Update all API routes to recognize "PIC" role
4. ⏳ Update dashboard to handle "Conveyancing" department
5. ⏳ Update all frontend filters and dropdowns
6. ⏳ Test login with new credentials
7. ⏳ Test RBAC permissions for all 5 roles
8. ⏳ Test department filtering for all 5 departments

---

**Last Updated**: December 13, 2025
**Migration Status**: Schema and Seed Data Ready
**Validation Status**: Enums Updated
**RBAC Status**: Pending Update
