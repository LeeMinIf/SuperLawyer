# Database Entity Relationship Diagram

## Visual Overview

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                         SUPER LAWYER DATABASE SCHEMA                         │
│                        Law Firms & Branches Feature                          │
└─────────────────────────────────────────────────────────────────────────────┘

┌──────────────────┐
│   companies      │
│──────────────────│
│ id (PK)          │────┐
│ name             │    │
│ subscriptionId   │    │
└──────────────────┘    │
                        │ companyId (FK)
                        ├──────────────────────────────────────┐
                        ↓                                      ↓
                ┌──────────────────┐                 ┌──────────────────┐
                │   law_firms      │                 │ ref_number_config│
                │──────────────────│                 │──────────────────│
                │ id (PK)          │────┐            │ id (PK)          │
                │ name             │    │            │ companyId (FK)   │
                │ shortName        │    │            │ fileType         │
                │ parentFirmId (FK)│←───┘            │ prefix           │
                │ address          │  Self-reference │ format           │
                │ phone            │  (parent-child) │ autoGenerate     │
                │ email            │                 │ nextNumber       │
                │ companyId (FK)   │                 │ resetPeriod      │
                │ isActive         │                 └──────────────────┘
                └──────────────────┘
                         │
                         │ lawFirmId (FK)
                         ↓
                ┌──────────────────┐
                │    branches      │
                │──────────────────│
                │ id (PK)          │
                │ lawFirmId (FK)   │
                │ name             │
                │ code             │
                │ address          │
                │ phone            │
                │ email            │
                │ managerName      │
                │ companyId (FK)   │
                │ isActive         │
                └──────────────────┘
                         │
                         │ branchId (FK)
                         ↓
                ┌──────────────────┐
                │      files       │
                │──────────────────│
                │ id (PK)          │
                │ refNumber        │
                │ fileType         │
                │ lawFirmId (FK)   │◄──── NEW
                │ branchId (FK)    │◄──── NEW
                │ clientId (FK)    │
                │ propertyId (FK)  │
                │ financialId (FK) │
                │ ...              │
                └──────────────────┘
```

---

## Relationships

### 1. **companies** → **law_firms** (One-to-Many)
- Each company can have multiple law firms
- Multi-tenant isolation: Each company manages their own law firms

### 2. **law_firms** → **law_firms** (Self-Reference / Parent-Child)
- Law firms can have sub-companies
- Example: SANCO is a sub-company under Asiah & Hisam
- `parentFirmId` points to parent law firm

### 3. **law_firms** → **branches** (One-to-Many)
- Each law firm can have multiple branches
- Example: Asiah & Hisam has 3 branches (KL, JB, PG)

### 4. **companies** → **ref_number_config** (One-to-Many)
- Each company configures reference number format per file type
- 7 configurations per company (one for each file type)

### 5. **law_firms** → **files** (One-to-Many)
- Each file is handled by one law firm
- Tracks which law firm is responsible for the file

### 6. **branches** → **files** (One-to-Many)
- Each file is handled by one branch
- Tracks which branch is responsible for the file

---

## Sample Data Flow

### Example: Creating a new SPA file

```
User selects:
┌─────────────────────────────────────────────┐
│ File Type: SPA                               │
│ Company: Asiah & Hisam (lawFirmId = 1)      │
│ Branch: Kuala Lumpur - HQ (branchId = 1)    │
│ Clients: [Client 1, Client 2]               │
│ Property: Address, Price, etc.              │
└─────────────────────────────────────────────┘
                    ↓
System generates reference number:
┌─────────────────────────────────────────────┐
│ Query ref_number_config:                    │
│ - fileType = 'SPA'                          │
│ - companyId = 1                             │
│                                              │
│ Result:                                      │
│ - format: "{PREFIX}/{TYPE}/{NUM}/{MONTH}-   │
│            {YEAR}/AUTO"                      │
│ - autoGenerate: TRUE                         │
│ - nextNumber: 45                             │
│                                              │
│ Generated: AHS/SPA/045/12-24/AUTO           │
│                                              │
│ Update nextNumber to 46                      │
└─────────────────────────────────────────────┘
                    ↓
Create records:
┌─────────────────────────────────────────────┐
│ INSERT INTO clients (...)                   │
│ → clientId = 123, 124                       │
│                                              │
│ INSERT INTO properties (...)                │
│ → propertyId = 456                          │
│                                              │
│ INSERT INTO financials (...)                │
│ → financialId = 789                         │
│                                              │
│ INSERT INTO files (                         │
│   refNumber = 'AHS/SPA/045/12-24/AUTO',    │
│   fileType = 'SPA',                         │
│   lawFirmId = 1,  ◄── Asiah & Hisam        │
│   branchId = 1,   ◄── KL Branch            │
│   clientId = 123,                           │
│   propertyId = 456,                         │
│   financialId = 789                         │
│ )                                            │
└─────────────────────────────────────────────┘
```

---

## Hierarchy Example

```
📁 Asiah & Hisam (Law Firm)
├── 📍 Kuala Lumpur - Head Office (Branch KL-HQ)
│   └── 📄 Files: AHS/SPA/001/12-24/AUTO, ...
├── 📍 Johor Bahru (Branch JB)
│   └── 📄 Files: AHS/LOAN/023/11-24/AUTO, ...
└── 📍 Penang (Branch PG)
    └── 📄 Files: AHS/POT&POC/007/12-24/AUTO, ...

📁 SANCO (Sub-company of Asiah & Hisam)
├── 📍 Petaling Jaya (Branch PJ)
│   └── 📄 Files: SANCO/SPA/012/12-24/AUTO, ...
└── 📍 Shah Alam (Branch SA)
    └── 📄 Files: SANCO/LOAN/008/11-24/AUTO, ...
```

---

## Data Seeded

### Law Firms
| ID | Name | Short Name | Parent | Status |
|----|------|------------|--------|--------|
| 1 | Asiah & Hisam | AHS | - | Active |
| 2 | SANCO | SANCO | Asiah & Hisam (1) | Active |

### Branches
| ID | Law Firm | Branch Name | Code | Manager |
|----|----------|-------------|------|---------|
| 1 | Asiah & Hisam | Kuala Lumpur - Head Office | KL-HQ | Ahmad bin Abdullah |
| 2 | Asiah & Hisam | Johor Bahru | JB | Siti binti Hassan |
| 3 | Asiah & Hisam | Penang | PG | Lee Mei Ling |
| 4 | SANCO | Petaling Jaya | PJ | Tan Chee Wei |
| 5 | SANCO | Shah Alam | SA | Nurul Ain binti Ismail |

### Reference Number Configurations
| File Type | Prefix | Format | Auto-Generate | Next# |
|-----------|--------|--------|---------------|-------|
| SPA | AHS | {PREFIX}/{TYPE}/{NUM:03}/{MONTH}-{YEAR:2}/AUTO | TRUE | 1 |
| LOAN | AHS | {PREFIX}/{TYPE}/{NUM:03}/{MONTH}-{YEAR:2}/AUTO | TRUE | 1 |
| POT&POC | AHS | {PREFIX}/{TYPE}/{NUM:03}/{MONTH}-{YEAR:2}/AUTO | TRUE | 1 |
| Developer | AHS | {PREFIX}/{TYPE}/{NUM:03}/{MONTH}-{YEAR:2}/AUTO | TRUE | 1 |
| Litigation | AHS | {PREFIX}/{TYPE}/{NUM:03}/{MONTH}-{YEAR:2}/AUTO | TRUE | 1 |
| DOC/DRR | AHS | {PREFIX}/{TYPE}/{NUM:03}/{MONTH}-{YEAR:2}/AUTO | TRUE | 1 |
| AUCTION | AHS | {PREFIX}/{TYPE}/{NUM:03}/{MONTH}-{YEAR:2}/AUTO | TRUE | 1 |

---

## Multi-Tenant Isolation

```
Company 1 (Asiah & Hisam)
├── Law Firms: Own set
├── Branches: Own set
├── Ref Configs: Own set
└── Files: Own set (linked to their law firms/branches)

Company 2 (Another Law Firm)
├── Law Firms: Different set
├── Branches: Different set
├── Ref Configs: Different set
└── Files: Different set (completely isolated)
```

**Every query MUST filter by `companyId`** to ensure data isolation.

---

## Reference Number Format Explained

### Format Template:
```
{PREFIX}/{TYPE}/{NUM:03}/{MONTH}-{YEAR:2}/AUTO
```

### Tokens:
- `{PREFIX}` - Company/Law firm prefix (e.g., AHS, SANCO)
- `{TYPE}` - File type (SPA, LOAN, POT&POC, etc.)
- `{NUM:03}` - Sequential number with 3-digit padding (001, 002, ..., 999)
- `{MONTH}` - Current month (01-12)
- `{YEAR:2}` - Year last 2 digits (24 for 2024, 25 for 2025)
- `AUTO` - Literal text indicating auto-generated

### Examples:
```
AHS/SPA/001/12-24/AUTO          (First SPA file in Dec 2024)
AHS/LOAN/023/11-24/AUTO         (23rd LOAN file in Nov 2024)
SANCO/SPA/012/12-24/AUTO        (SANCO's 12th SPA file)
AHS/POT&POC/007/01-25/AUTO      (7th POT&POC file in Jan 2025)
```

### Reset Periods:
- **MONTHLY**: Counter resets every month (001, 002, ... → 001 next month)
- **YEARLY**: Counter resets every year
- **NEVER**: Counter never resets (continuous numbering)

---

## Admin Responsibilities

### Law Firms Management
- ✅ Create new law firms
- ✅ Edit law firm details
- ✅ Set parent-child relationships (sub-companies)
- ✅ Activate/deactivate law firms

### Branches Management
- ✅ Create branches for law firms
- ✅ Edit branch details
- ✅ Assign branch managers
- ✅ Activate/deactivate branches

### Reference Number Configuration
- ✅ Toggle auto-generate vs manual
- ✅ Edit format templates
- ✅ Change reset periods
- ✅ Manually reset counters
- ✅ Update prefix per law firm

---

## SQL Query Examples

### Get all law firms with their parent info
```sql
SELECT
  lf.id,
  lf.name,
  lf.shortName,
  IFNULL(parent.name, 'N/A') AS parentFirm
FROM law_firms lf
LEFT JOIN law_firms parent ON lf.parentFirmId = parent.id
WHERE lf.companyId = 1 AND lf.isActive = TRUE;
```

### Get branches for a specific law firm
```sql
SELECT
  id,
  name,
  code,
  managerName
FROM branches
WHERE lawFirmId = 1 AND companyId = 1 AND isActive = TRUE;
```

### Generate reference number
```sql
SELECT
  prefix,
  format,
  nextNumber
FROM ref_number_config
WHERE companyId = 1 AND fileType = 'SPA';

-- Then increment:
UPDATE ref_number_config
SET nextNumber = nextNumber + 1
WHERE id = ?;
```

### Get files with law firm and branch info
```sql
SELECT
  f.refNumber,
  f.fileType,
  lf.name AS lawFirm,
  b.name AS branch,
  b.code AS branchCode
FROM files f
JOIN law_firms lf ON f.lawFirmId = lf.id
JOIN branches b ON f.branchId = b.id
WHERE f.companyId = 1
ORDER BY f.createdAt DESC;
```

---

**For more details, see:**
- `database/README.md` - Setup instructions
- `TASKS.md` - Implementation tasks
- `CLAUDE.md` - System documentation
