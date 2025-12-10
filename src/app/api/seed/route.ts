// API Route: Seed Database
// Access: http://localhost:3000/api/seed

import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import bcrypt from 'bcryptjs'

export async function GET() {
  try {
    console.log('🌱 Starting database seed...')

    // 1. Create Subscription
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
    const company = await prisma.company.upsert({
      where: { id: 1 },
      update: {},
      create: {
        id: 1,
        name: 'Super Lawyer Demo Firm',
        subscriptionId: subscription.id,
      },
    })

    // 3. Create Departments
    const departmentsData = [
      { name: 'Engineering', description: 'Software development and technical operations', headOfDepartment: 'Sarah Chen', color: 'blue' },
      { name: 'Marketing', description: 'Brand management and customer outreach', headOfDepartment: 'Marcus Johnson', color: 'purple' },
      { name: 'Design', description: 'UI/UX and creative design', headOfDepartment: 'Emily Rodriguez', color: 'pink' },
      { name: 'Sales', description: 'Customer acquisition and revenue growth', headOfDepartment: 'David Kim', color: 'green' },
      { name: 'Accounts', description: 'Financial management and accounting', headOfDepartment: null, color: 'orange' },
      { name: 'HR', description: 'Human resources and personnel management', headOfDepartment: null, color: 'red' },
      { name: 'Litigation', description: 'Legal litigation and court cases', headOfDepartment: null, color: 'blue' },
      { name: 'POT/POC', description: 'Property transfer and conveyancing', headOfDepartment: null, color: 'green' },
    ]

    const createdDepartments: any = {}
    for (const dept of departmentsData) {
      const created = await prisma.department.upsert({
        where: {
          companyId_name: {
            companyId: company.id,
            name: dept.name,
          },
        },
        update: dept,
        create: {
          ...dept,
          companyId: company.id,
        },
      })
      createdDepartments[dept.name] = created
    }

    // 4. Create Users
    const hashedPassword = await bcrypt.hash('SuperLawyer@2025!', 10)

    // Create SuperAdmin first (no company - RUBIX staff)
    await prisma.user.upsert({
      where: { email: 'superadmin@rubix.com' },
      update: {},
      create: {
        email: 'superadmin@rubix.com',
        name: 'RUBIX SuperAdmin',
        role: 'SuperAdmin',
        departmentId: null, // SuperAdmin has no department
        password: hashedPassword,
        companyId: null, // SuperAdmin has no company
      },
    })

    // Create regular users for the company
    const users = [
      // Admin
      { email: 'admin@ahs.com', name: 'Asiah Hisam (Admin)', role: 'Admin', departmentId: null },

      // Managers (one per department)
      { email: 'manager.marketing@ahs.com', name: 'Manager - Marketing', role: 'Manager', departmentId: createdDepartments['Marketing'].id },
      { email: 'manager.accounts@ahs.com', name: 'Manager - Accounts', role: 'Manager', departmentId: createdDepartments['Accounts'].id },
      { email: 'manager.pot-poc@ahs.com', name: 'Manager - POT/POC', role: 'Manager', departmentId: createdDepartments['POT/POC'].id },
      { email: 'manager.litigation@ahs.com', name: 'Manager - Litigation', role: 'Manager', departmentId: createdDepartments['Litigation'].id },
      { email: 'manager.co-tat@ahs.com', name: 'Manager - CO TAT', role: 'Manager', departmentId: createdDepartments['POT/POC'].id },
      { email: 'manager.hr@ahs.com', name: 'Manager - HR', role: 'Manager', departmentId: createdDepartments['HR'].id },

      // Agents (multiple per department)
      { email: 'agent.farah@ahs.com', name: 'Farah Liyana binti Azman', role: 'Agent', departmentId: createdDepartments['Marketing'].id },
      { email: 'agent.daniel@ahs.com', name: 'Daniel Lim Wei Jie', role: 'Agent', departmentId: createdDepartments['Marketing'].id },
      { email: 'agent.ahmad@ahs.com', name: 'Ahmad Hafiz bin Abdullah', role: 'Agent', departmentId: createdDepartments['POT/POC'].id },
      { email: 'agent.siti@ahs.com', name: 'Siti Nurhaliza binti Talib', role: 'Agent', departmentId: createdDepartments['POT/POC'].id },
      { email: 'agent.lee@ahs.com', name: 'Lee Wei Ming', role: 'Agent', departmentId: createdDepartments['Litigation'].id },
      { email: 'agent.priya@ahs.com', name: 'Priya Devi a/p Subramanian', role: 'Agent', departmentId: createdDepartments['Litigation'].id },

      // Users (data entry staff)
      { email: 'user.kelly@ahs.com', name: 'Kelly Tan Hui Min', role: 'User', departmentId: createdDepartments['Accounts'].id },
      { email: 'user.rahman@ahs.com', name: 'Abdul Rahman bin Hassan', role: 'User', departmentId: createdDepartments['HR'].id },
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

    // 4. Create Stage Masters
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

      // TAT Category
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
        where: {
          companyId_stageCode: {
            companyId: company.id,
            stageCode: stage.stageCode
          }
        },
        update: {},
        create: {
          ...stage,
          companyId: company.id
        },
      })
    }

    // 5. Create Sample Clients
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
    ]

    const createdClients = []
    for (const client of clients) {
      const created = await prisma.client.create({ data: client })
      createdClients.push(created)
    }

    // 6. Create Sample Properties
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

    // 8. Create Sample Files
    const file1 = await prisma.file.create({
      data: {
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

    const file2 = await prisma.file.create({
      data: {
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

    // 9. Create File Stages
    await prisma.fileStage.createMany({
      data: [
        { fileId: file1.id, stageId: 10, date: new Date('2024-01-15'), status: 'Completed', remarks: 'Booking confirmed' },
        { fileId: file1.id, stageId: 11, date: new Date('2024-01-20'), status: 'Completed', remarks: 'Scheduled for next week' },
        { fileId: file1.id, stageId: 12, date: new Date('2024-01-25'), status: 'In Progress', remarks: 'Awaiting client' },
        { fileId: file2.id, stageId: 15, date: new Date('2024-01-20'), status: 'Completed', remarks: 'File opened' },
        { fileId: file2.id, stageId: 16, date: new Date('2024-01-25'), status: 'Completed', remarks: 'All documents received' },
      ],
    })

    return NextResponse.json({
      success: true,
      message: '🎉 Database seeded successfully!',
      data: {
        departments: departmentsData.length,
        users: users.length,
        stages: stages.length,
        clients: clients.length,
        files: 2,
        credentials: {
          superAdmin: {
            email: 'superadmin@rubix.com',
            password: 'SuperLawyer@2025!',
            role: 'SuperAdmin',
            note: 'RUBIX staff - Full system access across all companies'
          },
          admin: {
            email: 'admin@ahs.com',
            password: 'SuperLawyer@2025!',
            role: 'Admin',
            note: 'Company admin - can manage users and files within Super Lawyer Demo Firm'
          },
          allUsers: {
            note: 'All users have the same password: SuperLawyer@2025!',
            availableUsers: [
              'superadmin@rubix.com - SuperAdmin (RUBIX staff, no company)',
              'admin@ahs.com - Admin (Super Lawyer Demo Firm)',
              'manager.marketing@ahs.com - Manager (Marketing)',
              'manager.accounts@ahs.com - Manager (Accounts)',
              'manager.pot-poc@ahs.com - Manager (POT/POC)',
              'manager.litigation@ahs.com - Manager (Litigation)',
              'manager.co-tat@ahs.com - Manager (CO TAT)',
              'manager.hr@ahs.com - Manager (HR)',
              'agent.farah@ahs.com - Agent (Marketing)',
              'agent.daniel@ahs.com - Agent (Marketing)',
              'agent.ahmad@ahs.com - Agent (POT/POC)',
              'agent.siti@ahs.com - Agent (POT/POC)',
              'agent.lee@ahs.com - Agent (Litigation)',
              'agent.priya@ahs.com - Agent (Litigation)',
              'user.kelly@ahs.com - User (Accounts)',
              'user.rahman@ahs.com - User (HR)',
            ]
          },
        },
      },
    })
  } catch (error: any) {
    console.error('❌ Seed error:', error)
    return NextResponse.json(
      {
        success: false,
        error: error.message,
      },
      { status: 500 }
    )
  }
}
