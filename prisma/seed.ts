// Database Seed Script
// Run: npm run db:seed

import 'dotenv/config'
import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Starting database seed...')

  // 1. Create Subscription
  console.log('📦 Creating subscription...')
  const subscription = await prisma.subscription.upsert({
    where: { id: 1 },
    update: {},
    create: {
      id: 1,
      moduleMarketing: true,
      modulePOT: true,
      moduleLitigation: true,
      moduleAccounts: true,
      moduleHR: true,
      moduleCOTAT: true,
      maxUsers: 50,
      maxFiles: 10000,
      isActive: true,
    },
  })

  // 2. Create Company
  console.log('🏢 Creating demo company...')
  const company = await prisma.company.upsert({
    where: { id: 1 },
    update: {},
    create: {
      id: 1,
      name: 'Super Lawyer Demo Firm',
      subscriptionId: subscription.id,
    },
  })

  // 3. Create Users (one for each department)
  console.log('👥 Creating test users...')
  // Using a secure password that won't trigger data breach warnings
  const hashedPassword = await bcrypt.hash('SuperLawyer@2024!', 10)

  const users = [
    {
      email: 'admin@superlawyer.com',
      name: 'Admin User',
      role: 'Admin',
      department: 'Admin',
    },
    {
      email: 'marketing@superlawyer.com',
      name: 'Marketing Manager',
      role: 'Manager',
      department: 'Marketing',
    },
    {
      email: 'accounts@superlawyer.com',
      name: 'Accounts Manager',
      role: 'Manager',
      department: 'Accounts',
    },
    {
      email: 'pot@superlawyer.com',
      name: 'POT Officer',
      role: 'User',
      department: 'POT/POC',
    },
    {
      email: 'litigation@superlawyer.com',
      name: 'Litigation Officer',
      role: 'User',
      department: 'Litigation',
    },
    {
      email: 'cotat@superlawyer.com',
      name: 'CO TAT Officer',
      role: 'User',
      department: 'CO TAT',
    },
    {
      email: 'hr@superlawyer.com',
      name: 'HR Manager',
      role: 'Manager',
      department: 'HR',
    },
    {
      email: 'user@superlawyer.com',
      name: 'General User',
      role: 'User',
      department: 'Marketing',
    },
  ]

  for (const userData of users) {
    await prisma.user.upsert({
      where: { email: userData.email },
      update: {},
      create: {
        ...userData,
        password: hashedPassword,
        companyId: company.id,
      },
    })
  }

  console.log(`✅ Created ${users.length} users (password: SuperLawyer@2024!)`)

  // 4. Create Stage Masters
  console.log('📋 Creating stage definitions...')
  const stages = [
    // SE Category
    { stageCode: 'SE01', stageName: 'Search Received', category: 'SE', sequenceOrder: 1 },
    { stageCode: 'SE02', stageName: 'Search Completed', category: 'SE', sequenceOrder: 2 },
    { stageCode: 'SE03', stageName: 'Search Sent to Client', category: 'SE', sequenceOrder: 3 },

    // OFS Category
    { stageCode: 'OFS01', stageName: 'OFS Draft Prepared', category: 'OFS', sequenceOrder: 1 },
    { stageCode: 'OFS02', stageName: 'OFS Sent to Bank', category: 'OFS', sequenceOrder: 2 },
    { stageCode: 'OFS03', stageName: 'OFS Approved', category: 'OFS', sequenceOrder: 3 },

    // LOD Category
    { stageCode: 'LOD01', stageName: 'LOD Request Sent', category: 'LOD', sequenceOrder: 1 },
    { stageCode: 'LOD02', stageName: 'LOD Received', category: 'LOD', sequenceOrder: 2 },
    { stageCode: 'LOD03', stageName: 'LOD Verified', category: 'LOD', sequenceOrder: 3 },

    // POT Category
    { stageCode: 'POT01', stageName: 'Booking Form Received', category: 'POT', sequenceOrder: 1 },
    { stageCode: 'POT02', stageName: 'SPA Signing Scheduled', category: 'POT', sequenceOrder: 2 },
    { stageCode: 'POT03', stageName: 'SPA Signed', category: 'POT', sequenceOrder: 3 },
    { stageCode: 'POT04', stageName: 'Stamp Duty Paid', category: 'POT', sequenceOrder: 4 },
    { stageCode: 'POT05', stageName: 'Title Transfer Completed', category: 'POT', sequenceOrder: 5 },

    // TAT Category (Turnaround Time Tracking)
    { stageCode: 'TAT01', stageName: 'File Opened', category: 'TAT', sequenceOrder: 1 },
    { stageCode: 'TAT02', stageName: 'Documents Received', category: 'TAT', sequenceOrder: 2 },
    { stageCode: 'TAT03', stageName: 'Processing In Progress', category: 'TAT', sequenceOrder: 3 },
    { stageCode: 'TAT04', stageName: 'Pending Client Action', category: 'TAT', sequenceOrder: 4 },
    { stageCode: 'TAT05', stageName: 'File Completed', category: 'TAT', sequenceOrder: 5 },

    // Litigation Category
    { stageCode: 'LIT01', stageName: 'Case Filed', category: 'Litigation', sequenceOrder: 1 },
    { stageCode: 'LIT02', stageName: 'Documents Submitted', category: 'Litigation', sequenceOrder: 2 },
    { stageCode: 'LIT03', stageName: 'Hearing Scheduled', category: 'Litigation', sequenceOrder: 3 },
    { stageCode: 'LIT04', stageName: 'Judgment Received', category: 'Litigation', sequenceOrder: 4 },
    { stageCode: 'LIT05', stageName: 'Case Closed', category: 'Litigation', sequenceOrder: 5 },
  ]

  for (const stage of stages) {
    await prisma.stageMaster.upsert({
      where: { stageCode: stage.stageCode },
      update: {},
      create: stage,
    })
  }

  console.log(`✅ Created ${stages.length} stage definitions`)

  // 5. Create Sample Clients
  console.log('👤 Creating sample clients...')
  const clients = [
    {
      name: 'Ahmad bin Abdullah',
      nric: '880123-10-1234',
      phone: '012-3456789',
      address: 'No 123, Jalan Bukit, 50000 Kuala Lumpur',
      companyId: company.id,
    },
    {
      name: 'Siti Nurhaliza binti Hassan',
      nric: '900505-08-5678',
      phone: '019-8765432',
      address: 'No 456, Taman Melati, 54000 Kuala Lumpur',
      companyId: company.id,
    },
    {
      name: 'Lee Wei Ming',
      nric: '850720-05-9012',
      phone: '016-2345678',
      address: 'No 789, Jalan Raja, 47000 Petaling Jaya',
      companyId: company.id,
    },
    {
      name: 'Rajesh Kumar',
      nric: '920315-14-3456',
      phone: '012-9876543',
      address: 'No 321, Bangsar Heights, 59000 Kuala Lumpur',
      companyId: company.id,
    },
  ]

  const createdClients = []
  for (const client of clients) {
    const created = await prisma.client.create({ data: client })
    createdClients.push(created)
  }

  console.log(`✅ Created ${createdClients.length} sample clients`)

  // 6. Create Sample Properties
  console.log('🏠 Creating sample properties...')
  const property1 = await prisma.property.create({
    data: {
      propertyAddress: 'Condominium Unit 12-03, Tower A, KLCC Residence',
      propertyType: 'Condominium',
      developerName: 'Premier Properties Sdn Bhd',
      unitNo: '12-03',
      purchasePrice: 850000,
      loanAmount: 680000,
      projectName: 'KLCC Residence',
      title: 'Strata Title',
    },
  })

  const property2 = await prisma.property.create({
    data: {
      propertyAddress: 'Landed House, Lot 456, Taman Subang Jaya',
      propertyType: 'Landed',
      developerName: 'Sunway Development',
      unitNo: 'Lot 456',
      purchasePrice: 1200000,
      loanAmount: 960000,
      projectName: 'Taman Subang Jaya Phase 2',
      title: 'Individual Title',
    },
  })

  console.log('✅ Created 2 sample properties')

  // 7. Create Sample Financials
  const financial1 = await prisma.financial.create({
    data: {
      totalQuotation: 25000,
      legalFees: 15000,
      subsidiaryFees: 5000,
      disbursement: 3000,
      sst: 1200,
      stampDuty: 800,
      paidToDate: 10000,
      balanceUnpaid: 15000,
      statusPayment: 'Partial',
      remarks: 'Initial payment received',
    },
  })

  const financial2 = await prisma.financial.create({
    data: {
      totalQuotation: 35000,
      legalFees: 20000,
      subsidiaryFees: 8000,
      disbursement: 5000,
      sst: 1600,
      stampDuty: 400,
      paidToDate: 35000,
      balanceUnpaid: 0,
      statusPayment: 'Paid',
      remarks: 'Fully settled',
    },
  })

  console.log('✅ Created 2 sample financial records')

  // 8. Create Sample Files
  console.log('📁 Creating sample files...')
  const file1 = await prisma.file.upsert({
    where: { refNumber: 'SPA-2024-001' },
    update: {},
    create: {
      refNumber: 'SPA-2024-001',
      pic: 'Marketing Manager',
      fileType: 'SPA',
      dof: new Date('2024-01-15'),
      handoverDate: new Date('2024-02-01'),
      fileStatus: 'In Progress',
      fileFrom: 'Walk-in',
      internalIntroducer: 'Ahmad',
      typeOfCase: 'Property Purchase',
      year: 2024,
      department: 'POT/POC',
      clientId: createdClients[0].id,
      propertyId: property1.id,
      financialId: financial1.id,
    },
  })

  const file2 = await prisma.file.upsert({
    where: { refNumber: 'LOAN-2024-002' },
    update: {},
    create: {
      refNumber: 'LOAN-2024-002',
      pic: 'POT Officer',
      fileType: 'LOAN',
      dof: new Date('2024-01-20'),
      handoverDate: new Date('2024-02-15'),
      fileStatus: 'Completed',
      fileFrom: 'Bank Referral',
      internalIntroducer: 'Siti',
      typeOfCase: 'Loan Agreement',
      year: 2024,
      department: 'POT/POC',
      clientId: createdClients[1].id,
      propertyId: property2.id,
      financialId: financial2.id,
    },
  })

  const file3 = await prisma.file.upsert({
    where: { refNumber: 'LIT-2024-003' },
    update: {},
    create: {
      refNumber: 'LIT-2024-003',
      pic: 'Litigation Officer',
      fileType: 'Litigation',
      dof: new Date('2024-02-01'),
      fileStatus: 'Active',
      fileFrom: 'Client Direct',
      typeOfCase: 'Civil Dispute',
      year: 2024,
      department: 'Litigation',
      clientId: createdClients[2].id,
    },
  })

  const file4 = await prisma.file.upsert({
    where: { refNumber: 'POT-2024-004' },
    update: {},
    create: {
      refNumber: 'POT-2024-004',
      pic: 'POT Officer',
      fileType: 'POT',
      dof: new Date('2024-02-10'),
      fileStatus: 'Pending',
      fileFrom: 'Introducer',
      internalIntroducer: 'Lee',
      typeOfCase: 'Title Transfer',
      year: 2024,
      department: 'POT/POC',
      clientId: createdClients[3].id,
    },
  })

  console.log('✅ Created 4 sample files')

  // 9. Create File Stages
  console.log('📊 Creating file stages...')
  await prisma.fileStage.createMany({
    data: [
      // File 1 stages
      { fileId: file1.id, stageId: 10, date: new Date('2024-01-15'), status: 'Completed', remarks: 'Booking confirmed' },
      { fileId: file1.id, stageId: 11, date: new Date('2024-01-20'), status: 'Completed', remarks: 'Scheduled for next week' },
      { fileId: file1.id, stageId: 12, date: new Date('2024-01-25'), status: 'In Progress', remarks: 'Awaiting client' },

      // File 2 stages
      { fileId: file2.id, stageId: 15, date: new Date('2024-01-20'), status: 'Completed', remarks: 'File opened' },
      { fileId: file2.id, stageId: 16, date: new Date('2024-01-25'), status: 'Completed', remarks: 'All documents received' },
      { fileId: file2.id, stageId: 19, date: new Date('2024-02-15'), status: 'Completed', remarks: 'File successfully closed' },

      // File 3 stages (Litigation)
      { fileId: file3.id, stageId: 20, date: new Date('2024-02-01'), status: 'Completed', remarks: 'Case filed in court' },
      { fileId: file3.id, stageId: 21, date: new Date('2024-02-10'), status: 'Completed', remarks: 'Documents submitted' },
      { fileId: file3.id, stageId: 22, date: new Date('2024-03-01'), status: 'Pending', remarks: 'Hearing date set' },
    ],
  })

  console.log('✅ Created file stage tracking records')

  console.log('\n🎉 Database seeding completed successfully!')
  console.log('\n📝 Test Credentials:')
  console.log('━'.repeat(50))
  console.log('Email: admin@superlawyer.com | Password: SuperLawyer@2024!')
  console.log('Email: marketing@superlawyer.com | Password: SuperLawyer@2024!')
  console.log('Email: accounts@superlawyer.com | Password: SuperLawyer@2024!')
  console.log('Email: pot@superlawyer.com | Password: SuperLawyer@2024!')
  console.log('Email: litigation@superlawyer.com | Password: SuperLawyer@2024!')
  console.log('━'.repeat(50))
}

main()
  .catch((e) => {
    console.error('❌ Error seeding database:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
