# Seed Data - Super Lawyer System

Complete database seeding scripts with sample data for testing and development.

---

## 📋 Overview

Seed data includes:
- ✅ Test users (all departments and roles)
- ✅ Stage master definitions
- ✅ Sample clients
- ✅ Sample files with complete relationships
- ✅ Sample file stages

---

## 🔧 Setup

### 1. Configure package.json
**File**: `package.json`

```json
{
  "prisma": {
    "seed": "ts-node --compiler-options {\"module\":\"CommonJS\"} prisma/seed.ts"
  }
}
```

### 2. Install Dependencies
```bash
npm install -D ts-node @types/node
```

---

## 📝 Seed Script

**File**: `prisma/seed.ts`

```typescript
import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Starting seed...')

  // Clean existing data (optional - comment out for production)
  console.log('🗑️  Cleaning existing data...')
  await prisma.fileStage.deleteMany()
  await prisma.file.deleteMany()
  await prisma.financial.deleteMany()
  await prisma.property.deleteMany()
  await prisma.client.deleteMany()
  await prisma.stageMaster.deleteMany()
  await prisma.user.deleteMany()

  // ============================================
  // 1. SEED USERS
  // ============================================
  console.log('👤 Creating users...')

  const users = [
    {
      email: 'admin@superlawyer.com',
      password: await bcrypt.hash('admin123', 10),
      name: 'Admin User',
      department: 'Admin',
      role: 'admin',
      isActive: true,
    },
    {
      email: 'marketing@superlawyer.com',
      password: await bcrypt.hash('marketing123', 10),
      name: 'Marketing Manager',
      department: 'Marketing',
      role: 'manager',
      isActive: true,
    },
    {
      email: 'accounts@superlawyer.com',
      password: await bcrypt.hash('accounts123', 10),
      name: 'Accounts Manager',
      department: 'Accounts',
      role: 'manager',
      isActive: true,
    },
    {
      email: 'pot@superlawyer.com',
      password: await bcrypt.hash('pot123', 10),
      name: 'POT User',
      department: 'POT/POC',
      role: 'user',
      isActive: true,
    },
    {
      email: 'poc@superlawyer.com',
      password: await bcrypt.hash('poc123', 10),
      name: 'POC User',
      department: 'POT/POC',
      role: 'user',
      isActive: true,
    },
    {
      email: 'litigation@superlawyer.com',
      password: await bcrypt.hash('litigation123', 10),
      name: 'Litigation Lawyer',
      department: 'Litigation',
      role: 'user',
      isActive: true,
    },
    {
      email: 'cotat@superlawyer.com',
      password: await bcrypt.hash('cotat123', 10),
      name: 'CO TAT User',
      department: 'CO TAT',
      role: 'user',
      isActive: true,
    },
    {
      email: 'hr@superlawyer.com',
      password: await bcrypt.hash('hr123', 10),
      name: 'HR Manager',
      department: 'HR',
      role: 'manager',
      isActive: true,
    },
  ]

  for (const userData of users) {
    await prisma.user.create({ data: userData })
  }

  console.log(`✅ Created ${users.length} users`)

  // ============================================
  // 2. SEED STAGE MASTER
  // ============================================
  console.log('📋 Creating stage definitions...')

  const stages = [
    // SE Category
    { stageCode: 'SE01', stageName: 'Document Collection', stageDescription: 'Collect all required documents from client', category: 'SE', sequenceOrder: 1 },
    { stageCode: 'SE02', stageName: 'Client Verification', stageDescription: 'Verify client identity and documents', category: 'SE', sequenceOrder: 2 },
    { stageCode: 'SE03', stageName: 'Draft Review', stageDescription: 'Review and prepare legal drafts', category: 'SE', sequenceOrder: 3 },

    // OFS Category
    { stageCode: 'OFS01', stageName: 'Offer Preparation', stageDescription: 'Prepare offer letter', category: 'OFS', sequenceOrder: 1 },
    { stageCode: 'OFS02', stageName: 'Offer Sent', stageDescription: 'Send offer to relevant parties', category: 'OFS', sequenceOrder: 2 },
    { stageCode: 'OFS03', stageName: 'Agreement Signed', stageDescription: 'Sign sale and purchase agreement', category: 'OFS', sequenceOrder: 3 },

    // LOD Category
    { stageCode: 'LOD01', stageName: 'Loan Application', stageDescription: 'Submit loan application to bank', category: 'LOD', sequenceOrder: 1 },
    { stageCode: 'LOD02', stageName: 'Loan Approval', stageDescription: 'Receive loan approval from bank', category: 'LOD', sequenceOrder: 2 },
    { stageCode: 'LOD03', stageName: 'Loan Documentation', stageDescription: 'Prepare and sign loan documents', category: 'LOD', sequenceOrder: 3 },
    { stageCode: 'LOD04', stageName: 'Loan Disbursement', stageDescription: 'Bank disburses loan amount', category: 'LOD', sequenceOrder: 4 },

    // POT Category
    { stageCode: 'POT01', stageName: 'Title Search', stageDescription: 'Conduct title search at land office', category: 'POT', sequenceOrder: 1 },
    { stageCode: 'POT02', stageName: 'Transfer Documents', stageDescription: 'Prepare transfer documents', category: 'POT', sequenceOrder: 2 },
    { stageCode: 'POT03', stageName: 'Stamping', stageDescription: 'Stamp transfer documents', category: 'POT', sequenceOrder: 3 },
    { stageCode: 'POT04', stageName: 'Transfer Lodged', stageDescription: 'Lodge transfer at land office', category: 'POT', sequenceOrder: 4 },
    { stageCode: 'POT05', stageName: 'Title Perfection', stageDescription: 'Title perfected and issued', category: 'POT', sequenceOrder: 5 },

    // TAT Category
    { stageCode: 'TAT01', stageName: 'File Opening', stageDescription: 'Initial file opening', category: 'TAT', sequenceOrder: 1 },
    { stageCode: 'TAT02', stageName: 'In Progress', stageDescription: 'File in progress', category: 'TAT', sequenceOrder: 2 },
    { stageCode: 'TAT03', stageName: 'Review Stage', stageDescription: 'File under review', category: 'TAT', sequenceOrder: 3 },
    { stageCode: 'TAT04', stageName: 'Completion', stageDescription: 'File completed', category: 'TAT', sequenceOrder: 4 },

    // Litigation Category
    { stageCode: 'LIT01', stageName: 'Case Filed', stageDescription: 'Legal case filed in court', category: 'Litigation', sequenceOrder: 1 },
    { stageCode: 'LIT02', stageName: 'Document Exchange', stageDescription: 'Exchange documents with opposing party', category: 'Litigation', sequenceOrder: 2 },
    { stageCode: 'LIT03', stageName: 'Case Management', stageDescription: 'Case management hearing', category: 'Litigation', sequenceOrder: 3 },
    { stageCode: 'LIT04', stageName: 'Trial Date', stageDescription: 'Trial hearing date', category: 'Litigation', sequenceOrder: 4 },
    { stageCode: 'LIT05', stageName: 'Judgment', stageDescription: 'Court judgment received', category: 'Litigation', sequenceOrder: 5 },
  ]

  for (const stage of stages) {
    await prisma.stageMaster.create({ data: stage })
  }

  console.log(`✅ Created ${stages.length} stage definitions`)

  // ============================================
  // 3. SEED SAMPLE FILES
  // ============================================
  console.log('📁 Creating sample files...')

  // Sample 1: SPA File
  const client1 = await prisma.client.create({
    data: {
      name: 'Ahmad bin Abdullah',
      nric: '901234-12-1234',
      phone: '012-3456789',
      address: 'No 123, Jalan Merdeka, 50000 Kuala Lumpur',
    }
  })

  const property1 = await prisma.property.create({
    data: {
      propertyAddress: 'Unit 10-5, Tower A, The Peak Residences, KLCC',
      propertyType: 'Condominium',
      developerName: 'Peak Development Sdn Bhd',
      unitNo: '10-5',
      purchasePrice: 850000.00,
      loanAmount: 680000.00,
      projectName: 'The Peak Residences',
      title: 'HS(D) 12345/2024',
    }
  })

  const financial1 = await prisma.financial.create({
    data: {
      totalQuotation: 12500.00,
      legalFees: 8500.00,
      subsidiaryFees: 1500.00,
      disbursement: 1000.00,
      sst: 510.00,
      stampDuty: 25500.00,
      paidToDate: 5000.00,
      balanceUnpaid: 7500.00,
      statusPayment: 'Partial',
      remarks: 'First payment received',
    }
  })

  const file1 = await prisma.file.create({
    data: {
      refNumber: 'SPA001/2024',
      pic: 'Ahmad Solicitor',
      fileType: 'SPA',
      dof: new Date('2024-01-15'),
      handoverDate: new Date('2024-06-15'),
      fileStatus: 'Active',
      fileFrom: 'Walk-in Client',
      internalIntroducer: 'Marketing Team',
      typeOfCase: 'Property Purchase',
      year: 2024,
      department: 'Marketing',
      clientId: client1.id,
      propertyId: property1.id,
      financialId: financial1.id,
    }
  })

  // Add stages to file1
  const se01 = await prisma.stageMaster.findUnique({ where: { stageCode: 'SE01' } })
  const se02 = await prisma.stageMaster.findUnique({ where: { stageCode: 'SE02' } })
  const ofs01 = await prisma.stageMaster.findUnique({ where: { stageCode: 'OFS01' } })

  if (se01 && se02 && ofs01) {
    await prisma.fileStage.createMany({
      data: [
        { fileId: file1.id, stageId: se01.id, date: new Date('2024-01-15'), status: 'Completed', remarks: 'All documents collected' },
        { fileId: file1.id, stageId: se02.id, date: new Date('2024-01-20'), status: 'Completed', remarks: 'Verification complete' },
        { fileId: file1.id, stageId: ofs01.id, date: new Date('2024-01-25'), status: 'In Progress', remarks: 'Preparing offer' },
      ]
    })
  }

  // Sample 2: POT File
  const client2 = await prisma.client.create({
    data: {
      name: 'Siti binti Rahman',
      nric: '880523-10-5678',
      phone: '013-9876543',
      address: 'No 45, Taman Indah, 47000 Petaling Jaya',
    }
  })

  const property2 = await prisma.property.create({
    data: {
      propertyAddress: 'No 12, Jalan Harmoni 3/2, Taman Harmoni',
      propertyType: 'Terrace House',
      developerName: 'Harmoni Builder Sdn Bhd',
      unitNo: '12',
      purchasePrice: 650000.00,
      loanAmount: 520000.00,
      projectName: 'Taman Harmoni Phase 3',
      title: 'HS(D) 67890/2024',
    }
  })

  const financial2 = await prisma.financial.create({
    data: {
      totalQuotation: 9500.00,
      legalFees: 6500.00,
      subsidiaryFees: 1200.00,
      disbursement: 800.00,
      sst: 390.00,
      stampDuty: 19500.00,
      paidToDate: 9500.00,
      balanceUnpaid: 0.00,
      statusPayment: 'Paid',
      remarks: 'Fully paid',
    }
  })

  const file2 = await prisma.file.create({
    data: {
      refNumber: 'POT001/2024',
      pic: 'Lina Solicitor',
      fileType: 'POT',
      dof: new Date('2024-02-01'),
      handoverDate: null,
      fileStatus: 'Active',
      fileFrom: 'Referral',
      internalIntroducer: null,
      typeOfCase: 'Title Perfection',
      year: 2024,
      department: 'POT/POC',
      clientId: client2.id,
      propertyId: property2.id,
      financialId: financial2.id,
    }
  })

  // Add POT stages
  const pot01 = await prisma.stageMaster.findUnique({ where: { stageCode: 'POT01' } })
  const pot02 = await prisma.stageMaster.findUnique({ where: { stageCode: 'POT02' } })

  if (pot01 && pot02) {
    await prisma.fileStage.createMany({
      data: [
        { fileId: file2.id, stageId: pot01.id, date: new Date('2024-02-05'), status: 'Completed', remarks: 'Title search completed' },
        { fileId: file2.id, stageId: pot02.id, date: new Date('2024-02-10'), status: 'In Progress', remarks: 'Drafting transfer docs' },
      ]
    })
  }

  // Sample 3: Litigation File
  const client3 = await prisma.client.create({
    data: {
      name: 'Tan Ah Kow',
      nric: '750812-08-9876',
      phone: '016-5554321',
      address: 'No 88, Jalan Sultan, 50000 Kuala Lumpur',
    }
  })

  const property3 = await prisma.property.create({
    data: {
      propertyAddress: 'Commercial Lot 123, Jalan Raja',
      propertyType: 'Commercial',
      developerName: null,
      unitNo: '123',
      purchasePrice: null,
      loanAmount: null,
      projectName: null,
      title: 'GM 98765',
    }
  })

  const financial3 = await prisma.financial.create({
    data: {
      totalQuotation: 25000.00,
      legalFees: 20000.00,
      subsidiaryFees: 2000.00,
      disbursement: 2000.00,
      sst: 1200.00,
      stampDuty: 0.00,
      paidToDate: 10000.00,
      balanceUnpaid: 15000.00,
      statusPayment: 'Partial',
      remarks: 'Deposit paid, balance on completion',
    }
  })

  const file3 = await prisma.file.create({
    data: {
      refNumber: 'LIT001/2024',
      pic: 'Wong Advocate',
      fileType: 'Litigation',
      dof: new Date('2024-03-01'),
      handoverDate: null,
      fileStatus: 'Active',
      fileFrom: 'Court Referral',
      internalIntroducer: null,
      typeOfCase: 'Civil Dispute',
      year: 2024,
      department: 'Litigation',
      clientId: client3.id,
      propertyId: property3.id,
      financialId: financial3.id,
    }
  })

  // Add Litigation stages
  const lit01 = await prisma.stageMaster.findUnique({ where: { stageCode: 'LIT01' } })
  const lit02 = await prisma.stageMaster.findUnique({ where: { stageCode: 'LIT02' } })

  if (lit01 && lit02) {
    await prisma.fileStage.createMany({
      data: [
        { fileId: file3.id, stageId: lit01.id, date: new Date('2024-03-05'), status: 'Completed', remarks: 'Case filed successfully' },
        { fileId: file3.id, stageId: lit02.id, date: new Date('2024-03-15'), status: 'In Progress', remarks: 'Awaiting documents from defendant' },
      ]
    })
  }

  // Sample 4: LOAN File
  const client4 = await prisma.client.create({
    data: {
      name: 'Kumar s/o Raju',
      nric: '920315-14-3456',
      phone: '019-2223456',
      address: 'No 56, Taman Melati, 53100 Kuala Lumpur',
    }
  })

  const property4 = await prisma.property.create({
    data: {
      propertyAddress: 'Unit 15-8, Vista Tower, Bukit Jalil',
      propertyType: 'Apartment',
      developerName: 'Vista Properties Sdn Bhd',
      unitNo: '15-8',
      purchasePrice: 480000.00,
      loanAmount: 432000.00,
      projectName: 'Vista Tower',
      title: 'PN 45678/2024',
    }
  })

  const financial4 = await prisma.financial.create({
    data: {
      totalQuotation: 8500.00,
      legalFees: 5500.00,
      subsidiaryFees: 1000.00,
      disbursement: 800.00,
      sst: 340.00,
      stampDuty: 14400.00,
      paidToDate: 8500.00,
      balanceUnpaid: 0.00,
      statusPayment: 'Paid',
      remarks: 'Payment complete',
    }
  })

  const file4 = await prisma.file.create({
    data: {
      refNumber: 'LOAN001/2024',
      pic: 'Sarah Solicitor',
      fileType: 'LOAN',
      dof: new Date('2024-04-01'),
      handoverDate: null,
      fileStatus: 'Active',
      fileFrom: 'Bank Referral',
      internalIntroducer: null,
      typeOfCase: 'Housing Loan',
      year: 2024,
      department: 'Marketing',
      clientId: client4.id,
      propertyId: property4.id,
      financialId: financial4.id,
    }
  })

  // Add LOD stages
  const lod01 = await prisma.stageMaster.findUnique({ where: { stageCode: 'LOD01' } })
  const lod02 = await prisma.stageMaster.findUnique({ where: { stageCode: 'LOD02' } })

  if (lod01 && lod02) {
    await prisma.fileStage.createMany({
      data: [
        { fileId: file4.id, stageId: lod01.id, date: new Date('2024-04-03'), status: 'Completed', remarks: 'Application submitted to bank' },
        { fileId: file4.id, stageId: lod02.id, date: new Date('2024-04-10'), status: 'Completed', remarks: 'Loan approved by bank' },
      ]
    })
  }

  console.log('✅ Created 4 sample files with stages')

  // ============================================
  // SUMMARY
  // ============================================
  console.log('\n📊 Seed Summary:')
  console.log('================')
  console.log(`Users: ${await prisma.user.count()}`)
  console.log(`Stages Master: ${await prisma.stageMaster.count()}`)
  console.log(`Clients: ${await prisma.client.count()}`)
  console.log(`Properties: ${await prisma.property.count()}`)
  console.log(`Financial Records: ${await prisma.financial.count()}`)
  console.log(`Files: ${await prisma.file.count()}`)
  console.log(`File Stages: ${await prisma.fileStage.count()}`)

  console.log('\n✅ Seed completed successfully!')
  console.log('\n🔑 Test User Credentials:')
  console.log('========================')
  console.log('Admin:      admin@superlawyer.com / admin123')
  console.log('Marketing:  marketing@superlawyer.com / marketing123')
  console.log('Accounts:   accounts@superlawyer.com / accounts123')
  console.log('POT:        pot@superlawyer.com / pot123')
  console.log('Litigation: litigation@superlawyer.com / litigation123')
  console.log('CO TAT:     cotat@superlawyer.com / cotat123')
  console.log('HR:         hr@superlawyer.com / hr123')
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
```

---

## 🚀 Running the Seed

### Development
```bash
# Run seed script
npx prisma db seed
```

### Reset & Seed
```bash
# Reset database and run seed
npx prisma migrate reset

# This will:
# 1. Drop database
# 2. Create database
# 3. Run migrations
# 4. Run seed script
```

### Production
```bash
# Only run seed (don't drop data)
NODE_ENV=production npx prisma db seed
```

---

## 📊 Seeded Data Summary

### Users (8 accounts)
- 1 Admin
- 3 Managers (Marketing, Accounts, HR)
- 4 Users (POT, POC, Litigation, CO TAT)

### Stages (24 definitions)
- SE: 3 stages
- OFS: 3 stages
- LOD: 4 stages
- POT: 5 stages
- TAT: 4 stages
- Litigation: 5 stages

### Files (4 complete examples)
1. **SPA001/2024** - Sale & Purchase Agreement
   - Client: Ahmad bin Abdullah
   - Property: Condominium in KLCC
   - Status: Active, 3 stages

2. **POT001/2024** - Perfection of Title
   - Client: Siti binti Rahman
   - Property: Terrace House in PJ
   - Status: Active, 2 stages

3. **LIT001/2024** - Litigation Case
   - Client: Tan Ah Kow
   - Property: Commercial Lot
   - Status: Active, 2 stages

4. **LOAN001/2024** - Housing Loan
   - Client: Kumar s/o Raju
   - Property: Apartment in Bukit Jalil
   - Status: Active, 2 stages

---

## 🧪 Testing with Seeded Data

### Login Test
```bash
# Try logging in as different users
Email: admin@superlawyer.com
Password: admin123

Email: pot@superlawyer.com
Password: pot123
```

### Data Verification
```bash
# Open Prisma Studio to view data
npx prisma studio

# Visit http://localhost:5555
```

### API Testing
```bash
# Get all files
curl http://localhost:3000/api/files

# Get specific file
curl http://localhost:3000/api/files/1
```

---

## 🔧 Customizing Seed Data

### Add More Users
```typescript
const newUsers = [
  {
    email: 'newuser@superlawyer.com',
    password: await bcrypt.hash('password123', 10),
    name: 'New User',
    department: 'Marketing',
    role: 'user',
    isActive: true,
  },
]
```

### Add More Stages
```typescript
const customStages = [
  {
    stageCode: 'CUSTOM01',
    stageName: 'Custom Stage',
    stageDescription: 'Description',
    category: 'Custom',
    sequenceOrder: 1
  },
]
```

### Add More Files
```typescript
// Follow the pattern in the seed script
// 1. Create client
// 2. Create property
// 3. Create financial
// 4. Create file (linking all)
// 5. Add file stages
```

---

## ⚠️ Important Notes

### Production Safety
```typescript
// Remove this in production seed script:
await prisma.fileStage.deleteMany()
await prisma.file.deleteMany()
// ... etc
```

### Password Security
```typescript
// Use strong passwords in production
const password = await bcrypt.hash('strong-password-here', 10)
```

### Data Volume
```typescript
// For large datasets, use batch operations:
await prisma.client.createMany({
  data: clients, // Array of clients
  skipDuplicates: true,
})
```

---

## 📝 Verification Checklist

After seeding:
- [ ] Can login with all test users
- [ ] Users have correct departments
- [ ] All stage definitions exist
- [ ] Files have correct relationships
- [ ] File stages are linked properly
- [ ] Financial data is accurate
- [ ] Property data is complete
- [ ] Prisma Studio shows all data

---

## 🔄 Re-seeding

To re-seed during development:

```bash
# Option 1: Reset everything
npx prisma migrate reset

# Option 2: Manual clean + seed
npx prisma db push --force-reset
npx prisma db seed
```

---

**Next Steps:**
- Deploy application: [09-Deployment.md](09-Deployment.md)
- Configure environment: [10-Environment-Setup.md](10-Environment-Setup.md)
- Start building frontend: [05-Frontend-Structure.md](05-Frontend-Structure.md)
