# Database Schema - Super Lawyer System

Complete Prisma schema for MySQL database with all tables, relationships, and indexes.

---

## 📊 Entity Relationship Diagram (ERD)

```
┌─────────────┐         ┌─────────────┐
│   Client    │         │  Property   │
│             │         │             │
│ id PK       │         │ id PK       │
│ name        │         │ address     │
│ nric        │         │ type        │
│ phone       │         │ price       │
│ address     │         │ loan        │
└──────┬──────┘         └──────┬──────┘
       │                       │
       │ 1:∞                   │ 1:∞
       │                       │
       └───────┐       ┌───────┘
               │       │
          ┌────▼───────▼────┐
          │      File       │◄──────┐ 1:1
          │                 │       │
          │ id PK           │       │
          │ ref_number      │   ┌───┴────────┐
          │ file_type       │   │ Financial  │
          │ pic             │   │            │
          │ dof             │   │ id PK      │
          │ status          │   │ quotation  │
          │ department      │   │ fees       │
          │ client_id FK    │   │ paid       │
          │ property_id FK  │   │ balance    │
          │ financial_id FK │   └────────────┘
          └────┬────────────┘
               │ 1:∞
               │
       ┌───────▼──────────┐
       │   FileStage      │
       │                  │
       │ id PK            │
       │ file_id FK       │
       │ stage_id FK      │
       │ date             │
       │ status           │
       └───────┬──────────┘
               │ ∞:1
               │
       ┌───────▼──────────┐
       │  StageMaster     │
       │                  │
       │ id PK            │
       │ stage_code       │
       │ stage_name       │
       │ category         │
       │ sequence_order   │
       └──────────────────┘

       ┌──────────────┐
       │     User     │ (Independent)
       │              │
       │ id PK        │
       │ email        │
       │ password     │
       │ department   │
       │ role         │
       └──────────────┘
```

---

## 📝 Complete Prisma Schema

File: `prisma/schema.prisma`

```prisma
// This is your Prisma schema file
// Learn more: https://pris.ly/d/prisma-schema

generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "mysql"
  url      = env("DATABASE_URL")
}

// =====================================================
// 1. CLIENT TABLE
// =====================================================
model Client {
  id        Int      @id @default(autoincrement())
  name      String   @db.VarChar(255)
  nric      String?  @db.VarChar(50)
  phone     String?  @db.VarChar(50)
  address   String?  @db.Text

  // Relations
  files     File[]

  // Timestamps
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  @@index([name])
  @@index([nric])
  @@map("clients")
}

// =====================================================
// 2. PROPERTY TABLE
// =====================================================
model Property {
  id              Int      @id @default(autoincrement())
  propertyAddress String?  @db.Text
  propertyType    String?  @db.VarChar(100)
  developerName   String?  @db.VarChar(255)
  unitNo          String?  @db.VarChar(50)
  purchasePrice   Decimal? @db.Decimal(15, 2)
  loanAmount      Decimal? @db.Decimal(15, 2)
  projectName     String?  @db.VarChar(255)
  title           String?  @db.VarChar(255)

  // Relations
  files           File[]

  // Timestamps
  createdAt       DateTime @default(now())
  updatedAt       DateTime @updatedAt

  @@index([developerName])
  @@map("properties")
}

// =====================================================
// 3. FINANCIAL TABLE
// =====================================================
model Financial {
  id             Int      @id @default(autoincrement())
  totalQuotation Decimal? @db.Decimal(15, 2)
  legalFees      Decimal? @db.Decimal(15, 2)
  subsidiaryFees Decimal? @db.Decimal(15, 2)
  disbursement   Decimal? @db.Decimal(15, 2)
  sst            Decimal? @db.Decimal(15, 2)
  stampDuty      Decimal? @db.Decimal(15, 2)
  paidToDate     Decimal? @db.Decimal(15, 2)
  balanceUnpaid  Decimal? @db.Decimal(15, 2)
  statusPayment  String?  @db.VarChar(100)
  remarks        String?  @db.Text

  // Relations (1:1 with File)
  file           File?

  // Timestamps
  createdAt      DateTime @default(now())
  updatedAt      DateTime @updatedAt

  @@map("financial")
}

// =====================================================
// 4. FILE TABLE (Main Hub)
// =====================================================
model File {
  id                 Int       @id @default(autoincrement())
  refNumber          String    @unique @db.VarChar(100)
  pic                String?   @db.VarChar(100)
  fileType           String    @db.VarChar(50) // SPA, LOAN, POT, POC, Litigation, Developer, TAT
  dof                DateTime? // Date of File
  handoverDate       DateTime?
  fileStatus         String?   @db.VarChar(50)
  fileFrom           String?   @db.VarChar(100)
  internalIntroducer String?   @db.VarChar(100)
  typeOfCase         String?   @db.VarChar(100)
  pairingFile        String?   @db.VarChar(100)
  year               Int?
  sourceSheet        String?   @db.VarChar(100) // Track which Excel sheet this came from
  department         String?   @db.VarChar(100) // Marketing, POT, CO TAT, Litigation, etc

  // Foreign Keys
  clientId           Int
  client             Client    @relation(fields: [clientId], references: [id], onDelete: Cascade)

  propertyId         Int
  property           Property  @relation(fields: [propertyId], references: [id], onDelete: Cascade)

  financialId        Int       @unique
  financial          Financial @relation(fields: [financialId], references: [id], onDelete: Cascade)

  // Relations
  fileStages         FileStage[]

  // Timestamps
  createdAt          DateTime  @default(now())
  updatedAt          DateTime  @updatedAt

  @@index([refNumber])
  @@index([fileType])
  @@index([department])
  @@index([fileStatus])
  @@index([pic])
  @@index([clientId])
  @@index([dof])
  @@map("files")
}

// =====================================================
// 5. STAGE MASTER TABLE
// =====================================================
model StageMaster {
  id               Int         @id @default(autoincrement())
  stageCode        String      @unique @db.VarChar(50)
  stageName        String      @db.VarChar(255)
  stageDescription String?     @db.Text
  category         String      @db.VarChar(50) // SE, OFS, LOD, POT, TAT, Litigation
  sequenceOrder    Int         // Display order

  // Relations
  fileStages       FileStage[]

  // Timestamps
  createdAt        DateTime    @default(now())
  updatedAt        DateTime    @updatedAt

  @@index([category])
  @@index([sequenceOrder])
  @@map("stages_master")
}

// =====================================================
// 6. FILE STAGES TABLE (Junction with data)
// =====================================================
model FileStage {
  id        Int          @id @default(autoincrement())
  fileId    Int
  file      File         @relation(fields: [fileId], references: [id], onDelete: Cascade)
  stageId   Int
  stage     StageMaster  @relation(fields: [stageId], references: [id], onDelete: Restrict)
  date      DateTime?    // When this stage was completed/updated
  remarks   String?      @db.Text
  status    String?      @db.VarChar(50) // Pending, In Progress, Completed, Blocked

  // Timestamps
  createdAt DateTime     @default(now())
  updatedAt DateTime     @updatedAt

  @@index([fileId])
  @@index([stageId])
  @@index([status])
  @@index([date])
  @@map("file_stages")
}

// =====================================================
// 7. USER TABLE (Authentication & RBAC)
// =====================================================
model User {
  id         Int      @id @default(autoincrement())
  email      String   @unique @db.VarChar(255)
  password   String   @db.VarChar(255) // Hashed with bcrypt
  name       String   @db.VarChar(255)
  department String   @db.VarChar(100) // Marketing, Accounts, POT/POC, Litigation, CO TAT, HR, Admin
  role       String   @db.VarChar(50)  // admin, manager, user
  isActive   Boolean  @default(true)

  // Timestamps
  createdAt  DateTime @default(now())
  updatedAt  DateTime @updatedAt

  @@index([email])
  @@index([department])
  @@map("users")
}
```

---

## 📋 Table Details

### 1. Client Table
**Purpose**: Store client/customer information

| Field | Type | Description |
|-------|------|-------------|
| id | INT | Primary key (auto-increment) |
| name | VARCHAR(255) | Client full name |
| nric | VARCHAR(50) | IC/Passport number |
| phone | VARCHAR(50) | Contact number |
| address | TEXT | Residential address |
| createdAt | DATETIME | Record creation time |
| updatedAt | DATETIME | Last update time |

**Indexes**: `name`, `nric`

---

### 2. Property Table
**Purpose**: Store property/asset details

| Field | Type | Description |
|-------|------|-------------|
| id | INT | Primary key |
| propertyAddress | TEXT | Full property address |
| propertyType | VARCHAR(100) | House/Condo/Land/etc |
| developerName | VARCHAR(255) | Developer company name |
| unitNo | VARCHAR(50) | Unit/lot number |
| purchasePrice | DECIMAL(15,2) | Property purchase price |
| loanAmount | DECIMAL(15,2) | Bank loan amount |
| projectName | VARCHAR(255) | Development project name |
| title | VARCHAR(255) | Land title details |

**Indexes**: `developerName`

---

### 3. Financial Table
**Purpose**: Store financial/payment information

| Field | Type | Description |
|-------|------|-------------|
| id | INT | Primary key |
| totalQuotation | DECIMAL(15,2) | Total quoted amount |
| legalFees | DECIMAL(15,2) | Legal fee portion |
| subsidiaryFees | DECIMAL(15,2) | Additional fees |
| disbursement | DECIMAL(15,2) | Disbursement costs |
| sst | DECIMAL(15,2) | Sales & Service Tax |
| stampDuty | DECIMAL(15,2) | Government stamp duty |
| paidToDate | DECIMAL(15,2) | Amount paid so far |
| balanceUnpaid | DECIMAL(15,2) | Outstanding balance |
| statusPayment | VARCHAR(100) | Payment status |
| remarks | TEXT | Payment notes |

**Relationship**: 1:1 with File (one financial record per file)

---

### 4. File Table (Main Hub)
**Purpose**: Central file/case management

| Field | Type | Description |
|-------|------|-------------|
| id | INT | Primary key |
| refNumber | VARCHAR(100) | Unique file reference (e.g., AH0001/2024) |
| pic | VARCHAR(100) | Person in charge |
| fileType | VARCHAR(50) | SPA/LOAN/POT/POC/Litigation/Developer/TAT |
| dof | DATE | Date of file creation |
| handoverDate | DATE | File handover date |
| fileStatus | VARCHAR(50) | Active/Completed/Pending/Closed |
| fileFrom | VARCHAR(100) | File source (referral) |
| internalIntroducer | VARCHAR(100) | Internal referrer |
| typeOfCase | VARCHAR(100) | Case category |
| pairingFile | VARCHAR(100) | Related/paired file ref |
| year | INT | File year (for reporting) |
| sourceSheet | VARCHAR(100) | Original Excel sheet name |
| department | VARCHAR(100) | Owning department |
| clientId | INT | FK to Client |
| propertyId | INT | FK to Property |
| financialId | INT | FK to Financial (unique) |

**Indexes**: `refNumber`, `fileType`, `department`, `fileStatus`, `pic`, `clientId`, `dof`

**File Types**:
- `SPA` - Sale & Purchase Agreement
- `LOAN` - Loan documentation
- `POT` - Perfection of Title
- `POC` - Perfection of Charge
- `Litigation` - Court cases
- `Developer` - Developer files
- `TAT` - Turn Around Time tracking

---

### 5. StageMaster Table
**Purpose**: Define available stages/milestones

| Field | Type | Description |
|-------|------|-------------|
| id | INT | Primary key |
| stageCode | VARCHAR(50) | Unique code (e.g., SE01, OFS01) |
| stageName | VARCHAR(255) | Display name |
| stageDescription | TEXT | What this stage represents |
| category | VARCHAR(50) | SE/OFS/LOD/POT/TAT/Litigation |
| sequenceOrder | INT | Display sequence |

**Stage Categories**:
- `SE` - Standard Entry stages
- `OFS` - Offer/Signing stages
- `LOD` - Loan Documentation
- `POT` - Perfection of Title stages
- `TAT` - Turn Around Time stages
- `Litigation` - Court-related stages

**Example Stages**:
```sql
SE01 - Document Collection
SE02 - Draft Review
OFS01 - Offer Sent
OFS02 - Agreement Signed
LOD01 - Loan Application
LOD02 - Loan Approval
POT01 - Title Search
POT02 - Transfer Lodged
```

---

### 6. FileStage Table
**Purpose**: Track file progress through stages

| Field | Type | Description |
|-------|------|-------------|
| id | INT | Primary key |
| fileId | INT | FK to File |
| stageId | INT | FK to StageMaster |
| date | DATETIME | Stage completion date |
| remarks | TEXT | Stage notes |
| status | VARCHAR(50) | Pending/In Progress/Completed/Blocked |

**Status Values**:
- `Pending` - Not started
- `In Progress` - Currently working
- `Completed` - Done
- `Blocked` - Waiting for something

---

### 7. User Table
**Purpose**: Authentication and access control

| Field | Type | Description |
|-------|------|-------------|
| id | INT | Primary key |
| email | VARCHAR(255) | Login email (unique) |
| password | VARCHAR(255) | Hashed password (bcrypt) |
| name | VARCHAR(255) | Full name |
| department | VARCHAR(100) | User's department |
| role | VARCHAR(50) | admin/manager/user |
| isActive | BOOLEAN | Account status |

**Departments**:
- `Marketing`
- `Accounts`
- `POT/POC`
- `Litigation`
- `CO TAT`
- `HR`
- `Admin`

**Roles**:
- `admin` - Full system access
- `manager` - Department-wide access
- `user` - Standard access

---

## 🔗 Relationships Summary

```
Client (1) ──────── (∞) File
Property (1) ──────── (∞) File
Financial (1) ──────── (1) File
File (1) ──────── (∞) FileStage
StageMaster (1) ──────── (∞) FileStage
User - Independent (for auth)
```

---

## 🚀 Migration Commands

```bash
# Create initial migration
npx prisma migrate dev --name init

# Generate Prisma Client
npx prisma generate

# Reset database (WARNING: Deletes all data)
npx prisma migrate reset

# Apply migrations (production)
npx prisma migrate deploy

# Create migration without applying
npx prisma migrate dev --create-only

# View database in GUI
npx prisma studio
```

---

## 📊 Example Queries

### Using Prisma Client

```typescript
import { prisma } from '@/lib/prisma'

// 1. Get all files with related data
const files = await prisma.file.findMany({
  include: {
    client: true,
    property: true,
    financial: true,
    fileStages: {
      include: {
        stage: true
      }
    }
  }
})

// 2. Get files by department
const potFiles = await prisma.file.findMany({
  where: {
    fileType: { in: ['POT', 'POC'] }
  }
})

// 3. Get file with all stages
const fileWithStages = await prisma.file.findUnique({
  where: { id: 1 },
  include: {
    client: true,
    property: true,
    financial: true,
    fileStages: {
      include: { stage: true },
      orderBy: { date: 'desc' }
    }
  }
})

// 4. Create complete file
const newFile = await prisma.$transaction(async (tx) => {
  const client = await tx.client.create({
    data: { name: 'John Doe', nric: '901234-12-1234' }
  })

  const property = await tx.property.create({
    data: { propertyAddress: '123 Main St' }
  })

  const financial = await tx.financial.create({
    data: { totalQuotation: 5000 }
  })

  const file = await tx.file.create({
    data: {
      refNumber: 'AH0001/2024',
      fileType: 'SPA',
      clientId: client.id,
      propertyId: property.id,
      financialId: financial.id
    }
  })

  return file
})

// 5. Update file stage
await prisma.fileStage.create({
  data: {
    fileId: 1,
    stageId: 5,
    date: new Date(),
    status: 'Completed',
    remarks: 'Documents received'
  }
})

// 6. Get financial summary
const financialSummary = await prisma.financial.aggregate({
  _sum: {
    totalQuotation: true,
    paidToDate: true,
    balanceUnpaid: true
  }
})
```

---

## 🔧 Maintenance

### Add New Field

1. Update `schema.prisma`:
```prisma
model File {
  // ... existing fields
  newField String?
}
```

2. Create migration:
```bash
npx prisma migrate dev --name add_new_field
```

### Add New Table

1. Add to `schema.prisma`
2. Define relationships
3. Run migration:
```bash
npx prisma migrate dev --name add_new_table
```

### Modify Existing Field

1. Update in `schema.prisma`
2. Run migration:
```bash
npx prisma migrate dev --name modify_field
```

---

## 📝 Best Practices

1. **Always use transactions** for multi-table operations
2. **Add indexes** on frequently queried fields
3. **Use Decimal** for money values (not Float)
4. **Cascade deletes** appropriately (files should delete stages)
5. **Use timestamps** for audit trails
6. **Validate data** before database operations
7. **Use Prisma Studio** for quick debugging

---

## 🔍 Troubleshooting

### Migration Failed
```bash
# Check migration status
npx prisma migrate status

# Reset database (dev only)
npx prisma migrate reset
```

### Schema Out of Sync
```bash
# Push schema without migration (dev only)
npx prisma db push
```

### Generate Client Not Working
```bash
# Clear cache and regenerate
rm -rf node_modules/.prisma
npx prisma generate
```

---

**Next Steps:**
- Implement seed data: [08-Seed-Data.md](08-Seed-Data.md)
- Create API routes: [04-API-Routes.md](04-API-Routes.md)
- Build frontend: [05-Frontend-Structure.md](05-Frontend-Structure.md)
