// Database Seed Script for RBX Super Lawyer System
// Developer: RUBIX TECHNOLOGY (M) SDN. BHD.
// Run: npm run db:seed

import 'dotenv/config'
import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

/**
 * Reset auto-increment IDs for MySQL
 */
async function resetAutoIncrement() {
  console.log('🔄 Resetting auto-increment IDs...')

  const tables = [
    'file_stages',
    'files',
    'financials',
    'properties',
    'clients',
    'stage_masters',
    'users',
    'departments',
    'companies',
    'subscriptions',
  ]

  for (const table of tables) {
    try {
      await prisma.$executeRawUnsafe(`ALTER TABLE ${table} AUTO_INCREMENT = 1`)
      console.log(`  ✓ Reset ${table}`)
    } catch (error) {
      console.log(`  ⚠ Skipped ${table} (might not exist yet)`)
    }
  }
}

/**
 * Clear all data from tables
 */
async function clearDatabase() {
  console.log('🗑️  Clearing existing data...')

  try {
    // Delete in correct order (respect foreign key constraints)
    await prisma.fileStage.deleteMany({})
    await prisma.file.deleteMany({})
    await prisma.financial.deleteMany({})
    await prisma.property.deleteMany({})
    await prisma.client.deleteMany({})
    await prisma.stageMaster.deleteMany({})
    await prisma.user.deleteMany({})
    await prisma.department.deleteMany({})
    await prisma.company.deleteMany({})
    await prisma.subscription.deleteMany({})

    console.log('  ✓ All tables cleared')
  } catch (error) {
    console.log('  ℹ️  Database is already empty or tables not created yet')
  }
}

async function main() {
  console.log('🌱 Starting database seed for RBX Super Lawyer System...')
  console.log('   Developed by RUBIX TECHNOLOGY (M) SDN. BHD.')
  console.log('')

  // Clear existing data and reset IDs
  await clearDatabase()
  await resetAutoIncrement()

  // 1. Create Subscription (All modules enabled for demo)
  console.log('📦 Creating subscription...')
  const subscription = await prisma.subscription.create({
    data: {
      moduleMarketing: true,
      modulePOT: true,
      moduleConvey: true,
      moduleLitigation: true,
      moduleAccounts: true,
      moduleHR: true,
      moduleCOTAT: true,
      maxUsers: 50,
      maxFiles: 10000,
      isActive: true,
    },
  })

  // 2. Create Company (First Client: Asiah Hisam & Co)
  console.log('🏢 Creating company: Asiah Hisam & Co...')
  const company = await prisma.company.create({
    data: {
      name: 'Asiah Hisam & Co',
      subscriptionId: subscription.id,
    },
  })

  // 3. Create Departments
  console.log('🏢 Creating departments...')
  const departmentsData = [
    { name: 'Marketing', description: 'Lead generation and client acquisition', headOfDepartment: null, color: 'purple' },
    { name: 'Accounts', description: 'Financial management and billing', headOfDepartment: null, color: 'orange' },
    { name: 'POT/POC', description: 'Property title transfers and conveyancing', headOfDepartment: null, color: 'green' },
    { name: 'Litigation', description: 'Legal litigation and court cases', headOfDepartment: null, color: 'blue' },
    { name: 'CO TAT', description: 'TAT compliance and stage monitoring', headOfDepartment: null, color: 'red' },
    { name: 'HR', description: 'Human resources and personnel management', headOfDepartment: null, color: 'pink' },
    { name: 'Front Desk', description: 'Data entry and file intake', headOfDepartment: null, color: 'gray' },
  ]

  const createdDepartments: { [key: string]: any } = {}
  for (const dept of departmentsData) {
    const created = await prisma.department.create({
      data: {
        ...dept,
        companyId: company.id,
      },
    })
    createdDepartments[dept.name] = created
  }

  console.log(`✅ Created ${departmentsData.length} departments`)

  // 4. Create Users (one for each department with proper roles)
  console.log('👥 Creating test users...')
  const hashedPassword = await bcrypt.hash('SuperLawyer@2025!', 10)

  const users = []

  // ============================================
  // ROLE HIERARCHY:
  // 1. SuperAdmin - RUBIX staff only, full system control across all companies
  // 2. Admin - Company-level admin, can manage users/roles and view all departments
  // 3. Manager - Department-level management, can manage their department
  // 4. PIC - Person In Charge, can update file progress and stages
  // 5. User - Data entry staff (Front Desk only), can only input data in forms
  // ============================================

  // ============================================
  // SUPERADMIN ROLE - RUBIX Staff (No Company)
  // - Full system access across all companies
  // - Can manage all users, companies, and settings
  // - companyId is NULL (RUBIX staff)
  // ============================================
  users.push({
    email: 'superadmin@rubix.com',
    name: 'RUBIX SuperAdmin',
    role: 'SuperAdmin',
    departmentId: null, // SuperAdmins have no department (can manage all)
    isActive: true,
    companyId: null, // SuperAdmin doesn't belong to any specific company
  })

  // ============================================
  // ADMIN ROLE - Company-Level (One per company)
  // - Can manage users and assign roles within their company
  // - Can view all departments within their company
  // - Can access all modules (if enabled in subscription)
  // - Cannot create SuperAdmin users
  // - Email format: admin@ahs.com
  // ============================================
  users.push({
    email: 'admin@ahs.com',
    name: 'Asiah Hisam (Admin)',
    role: 'Admin',
    departmentId: null, // Admin can access all departments
    isActive: true,
  })

  // ============================================
  // MANAGER ROLE - Department-Level (All Departments)
  // - Can manage data within their department
  // - Can assign tasks within their department
  // - Can view reports for their department
  // - Cannot manage users or change roles
  // - Email format: manager.{department}@ahs.com
  // ============================================
  const departmentNames = ['Marketing', 'Accounts', 'POT/POC', 'Litigation', 'CO TAT', 'HR']
  departmentNames.forEach((dept) => {
    users.push({
      email: `manager.${dept.toLowerCase().replace(/\//g, '-').replace(/\s/g, '-')}@ahs.com`,
      name: `Manager - ${dept}`,
      role: 'Manager',
      departmentId: createdDepartments[dept].id,
      isActive: true,
    })
  })

  // ============================================
  // PIC ROLE - Person In Charge / File Handlers (Department-Level)
  // - Assigned as PIC (Person In Charge) to files
  // - Can update file progress and stages
  // - Can view and edit assigned files
  // - Reports to their department Manager
  // - Email format: pic.{name}@ahs.com
  // ============================================
  const pics = [
    // Marketing PICs
    { email: 'pic.farah@ahs.com', name: 'Farah Liyana binti Azman', dept: 'Marketing' },
    { email: 'pic.daniel@ahs.com', name: 'Daniel Lim Wei Jie', dept: 'Marketing' },

    // POT/POC PICs
    { email: 'pic.ahmad@ahs.com', name: 'Ahmad Hafiz bin Abdullah', dept: 'POT/POC' },
    { email: 'pic.siti@ahs.com', name: 'Siti Nurhaliza binti Talib', dept: 'POT/POC' },

    // Litigation PICs
    { email: 'pic.lee@ahs.com', name: 'Lee Wei Ming', dept: 'Litigation' },
    { email: 'pic.priya@ahs.com', name: 'Priya Devi a/p Subramaniam', dept: 'Litigation' },

    // Accounts PICs
    { email: 'pic.rajesh@ahs.com', name: 'Rajesh Kumar a/l Rajan', dept: 'Accounts' },
    { email: 'pic.nurul@ahs.com', name: 'Nurul Huda binti Rahman', dept: 'Accounts' },

    // CO TAT PICs
    { email: 'pic.alex@ahs.com', name: 'Alex Tan Choon Huat', dept: 'CO TAT' },

    // HR PICs
    { email: 'pic.sarah@ahs.com', name: 'Sarah Wong Mei Ling', dept: 'HR' },
  ]

  pics.forEach((pic) => {
    users.push({
      email: pic.email,
      name: pic.name,
      role: 'PIC',
      departmentId: createdDepartments[pic.dept].id,
      isActive: true,
    })
  })

  // ============================================
  // USER ROLE - Front Desk Data Entry ONLY
  // - Role "User" is ONLY for Front Desk staff (data entry)
  // - Can input data in forms (File Intake)
  // - Cannot view, edit, or delete data
  // - Limited to creating new files only
  // - Email format: frontdesk{number}@ahs.com
  // ============================================
  users.push(
    {
      email: 'frontdesk@ahs.com',
      name: 'Nur Aisyah binti Hassan',
      role: 'User',
      departmentId: createdDepartments['Front Desk'].id, // Assigned to Front Desk department
      isActive: true,
    },
    {
      email: 'frontdesk2@ahs.com',
      name: 'Tan Li Ying',
      role: 'User',
      departmentId: createdDepartments['Front Desk'].id, // Assigned to Front Desk department
      isActive: true,
    },
    {
      email: 'frontdesk3@ahs.com',
      name: 'Kumar Selvam a/l Rajan',
      role: 'User',
      departmentId: createdDepartments['Front Desk'].id, // Assigned to Front Desk department
      isActive: true,
    }
  )

  const createdUsers = []
  for (const userData of users) {
    // SuperAdmin users don't have a company, others do
    const userCreateData: any = {
      email: userData.email,
      name: userData.name,
      role: userData.role,
      departmentId: userData.departmentId,
      isActive: userData.isActive,
      password: hashedPassword,
    }

    // Only add companyId if user is not SuperAdmin
    if (userData.companyId !== null) {
      userCreateData.companyId = company.id
    }

    const user = await prisma.user.create({
      data: userCreateData,
    })
    createdUsers.push(user)
  }

  console.log(`✅ Created ${users.length} users (password: SuperLawyer@2025!)`)

  // 4. Create Stage Masters (Based on stage.md)
  console.log('📋 Creating stage definitions from stage.md...')

  const stages = [
    // ============================================
    // CONVEYANCING STAGES (17 stages)
    // ============================================
    { stageCode: 'CONV01', stageName: 'Initial File Opening & Setup', stageDescription: 'The law firm opens the case file, assigns it internally, contacts the client, and begins preparing documents including early drafting.', category: 'Conveyancing', fileType: 'SPA', sequenceOrder: 1 },
    { stageCode: 'CONV02', stageName: 'Consent & MOT Prep', stageDescription: 'The firm applies for necessary consents like developer consent, PR1MA consent, or prepares for transfer of ownership (MOT).', category: 'Conveyancing', fileType: 'SPA', sequenceOrder: 2 },
    { stageCode: 'CONV03', stageName: 'Agreement Execution', stageDescription: 'All parties (buyer, seller, borrower) sign the Sale and Purchase Agreement (SPA) and Loan Agreement (LA), which are then stamped.', category: 'Conveyancing', fileType: 'SPA', sequenceOrder: 3 },
    { stageCode: 'CONV04', stageName: 'Developer & SPA Solicitor Correspondence', stageDescription: 'The firm communicates with the developer or liquidator to obtain required property documents such as Letter of No Objection (LONO) or Redemption Statement (RS).', category: 'Conveyancing', fileType: 'SPA', sequenceOrder: 4 },
    { stageCode: 'CONV05', stageName: 'Loan Agreement Execution', stageDescription: 'The firm finalizes execution of the Loan Agreement and submits it as per the bank\'s legal documentation process.', category: 'Conveyancing', fileType: 'SPA', sequenceOrder: 5 },
    { stageCode: 'CONV06', stageName: 'FA Stamping', stageDescription: 'Stamp duty for the Facility Agreement is paid and the stamped documents are forwarded to the lending bank.', category: 'Conveyancing', fileType: 'SPA', sequenceOrder: 6 },
    { stageCode: 'CONV07', stageName: 'Consent & Low-Cost Application', stageDescription: 'Applications for developer consent and low-cost housing approvals are submitted and monitored.', category: 'Conveyancing', fileType: 'SPA', sequenceOrder: 7 },
    { stageCode: 'CONV08', stageName: 'Kaveat Registration', stageDescription: 'The firm registers a caveat on behalf of the bank to protect the bank\'s interest in the property.', category: 'Conveyancing', fileType: 'SPA', sequenceOrder: 8 },
    { stageCode: 'CONV09', stageName: 'Redeem Preparation', stageDescription: 'The firm compiles all necessary documents to allow the buyer\'s bank to redeem (settle) the seller\'s outstanding loan.', category: 'Conveyancing', fileType: 'SPA', sequenceOrder: 9 },
    { stageCode: 'CONV10', stageName: 'Redeem Execution', stageDescription: 'The buyer\'s bank disburses the redemption sum to the seller\'s bank to remove the existing charge.', category: 'Conveyancing', fileType: 'SPA', sequenceOrder: 10 },
    { stageCode: 'CONV11', stageName: 'Discharge of Charge Process', stageDescription: 'The seller\'s bank provides discharge documents, and the firm ensures they are received and forwarded for title updates.', category: 'Conveyancing', fileType: 'SPA', sequenceOrder: 11 },
    { stageCode: 'CONV12', stageName: 'Stamp Duty & Adjudication', stageDescription: 'Stamp duty for transfer documents (Form 16A/16N, DRR) is calculated, paid, and documents are stamped.', category: 'Conveyancing', fileType: 'SPA', sequenceOrder: 12 },
    { stageCode: 'CONV13', stageName: 'Blanket Consent & PA', stageDescription: 'The firm obtains blanket consent from the developer and files additional documents like Power of Attorney.', category: 'Conveyancing', fileType: 'SPA', sequenceOrder: 13 },
    { stageCode: 'CONV14', stageName: 'Land Office Presentation', stageDescription: 'The complete set of title transfer documents is presented to the Land Office for official processing.', category: 'Conveyancing', fileType: 'SPA', sequenceOrder: 14 },
    { stageCode: 'CONV15', stageName: 'Bank Payment Processing (BPP)', stageDescription: 'The firm advises the bank to prepare the final disbursement (BPP) to the seller after presentation.', category: 'Conveyancing', fileType: 'SPA', sequenceOrder: 15 },
    { stageCode: 'CONV16', stageName: 'Bank Disbursement BPP', stageDescription: 'The buyer\'s bank releases the balance purchase price to the seller and confirms it to the firm.', category: 'Conveyancing', fileType: 'SPA', sequenceOrder: 16 },
    { stageCode: 'CONV17', stageName: 'Finalization & Vacant Possession', stageDescription: 'The firm arranges for vacant possession (handover of keys) and sends original documents for safekeeping.', category: 'Conveyancing', fileType: 'SPA', sequenceOrder: 17 },

    // ============================================
    // POT/POC STAGES (11 stages)
    // ============================================
    { stageCode: 'POT01', stageName: 'Request Docs (Client)', stageDescription: 'Requesting initial documents from the client to begin the process.', category: 'POT', fileType: 'POT', sequenceOrder: 1 },
    { stageCode: 'POT02', stageName: 'Drafting Docs & Set Appointment', stageDescription: 'Preparing all necessary legal documents and scheduling an appointment for signing.', category: 'POT', fileType: 'POT', sequenceOrder: 2 },
    { stageCode: 'POT03', stageName: 'Signing', stageDescription: 'All relevant parties are signing the legal documents.', category: 'POT', fileType: 'POT', sequenceOrder: 3 },
    { stageCode: 'POT04', stageName: 'Submit Execution MOT (Dev)', stageDescription: 'Submitting the executed Memorandum of Transfer (MOT) to the developer.', category: 'POT', fileType: 'POT', sequenceOrder: 4 },
    { stageCode: 'POT05', stageName: 'Submit Execution MOC (Bank)', stageDescription: 'Submitting the executed Memorandum of Charge (MOC) to the bank.', category: 'POT', fileType: 'POT', sequenceOrder: 5 },
    { stageCode: 'POT06', stageName: 'Request Ori Title (Dev)', stageDescription: 'Requesting the original title document from the developer.', category: 'POT', fileType: 'POT', sequenceOrder: 6 },
    { stageCode: 'POT07', stageName: 'Request Settlement of Legal Fees, Quit Rent & Assessment', stageDescription: 'Requesting final payment for legal fees and settlement of quit rent and assessment taxes.', category: 'POT', fileType: 'POT', sequenceOrder: 7 },
    { stageCode: 'POT08', stageName: 'Stamping LHDN (14A & 16A)', stageDescription: 'Getting the transfer (14A) and charge (16A) forms stamped by the Inland Revenue Board (LHDN).', category: 'POT', fileType: 'POT', sequenceOrder: 8 },
    { stageCode: 'POT09', stageName: 'Request Original FA (Bank)', stageDescription: 'Requesting the original Facility Agreement from the financing bank.', category: 'POT', fileType: 'POT', sequenceOrder: 9 },
    { stageCode: 'POT10', stageName: 'Presentation / Registration Land Office', stageDescription: 'Presenting all stamped documents to the Land Office for official registration of transfer and charge.', category: 'POT', fileType: 'POT', sequenceOrder: 10 },
    { stageCode: 'POT11', stageName: 'Safekeeping', stageDescription: 'Placing all original and registered documents into secure storage.', category: 'POT', fileType: 'POT', sequenceOrder: 11 },

    // POC Stages (same as POT but for POC file type)
    { stageCode: 'POC01', stageName: 'Request Docs (Client)', stageDescription: 'Requesting initial documents from the client to begin the process.', category: 'POC', fileType: 'POC', sequenceOrder: 1 },
    { stageCode: 'POC02', stageName: 'Drafting Docs & Set Appointment', stageDescription: 'Preparing all necessary legal documents and scheduling an appointment for signing.', category: 'POC', fileType: 'POC', sequenceOrder: 2 },
    { stageCode: 'POC03', stageName: 'Signing', stageDescription: 'All relevant parties are signing the legal documents.', category: 'POC', fileType: 'POC', sequenceOrder: 3 },
    { stageCode: 'POC04', stageName: 'Submit Execution MOC (Bank)', stageDescription: 'Submitting the executed Memorandum of Charge (MOC) to the bank.', category: 'POC', fileType: 'POC', sequenceOrder: 4 },
    { stageCode: 'POC05', stageName: 'Request Settlement of Legal Fees', stageDescription: 'Requesting final payment for legal fees.', category: 'POC', fileType: 'POC', sequenceOrder: 5 },
    { stageCode: 'POC06', stageName: 'Stamping LHDN (16A)', stageDescription: 'Getting the charge (16A) forms stamped by the Inland Revenue Board (LHDN).', category: 'POC', fileType: 'POC', sequenceOrder: 6 },
    { stageCode: 'POC07', stageName: 'Request Original FA (Bank)', stageDescription: 'Requesting the original Facility Agreement from the financing bank.', category: 'POC', fileType: 'POC', sequenceOrder: 7 },
    { stageCode: 'POC08', stageName: 'Presentation / Registration Land Office', stageDescription: 'Presenting all stamped documents to the Land Office for official registration of charge.', category: 'POC', fileType: 'POC', sequenceOrder: 8 },
    { stageCode: 'POC09', stageName: 'Safekeeping', stageDescription: 'Placing all original and registered documents into secure storage.', category: 'POC', fileType: 'POC', sequenceOrder: 9 },

    // ============================================
    // SMALL ESTATE STAGES (10 stages)
    // ============================================
    { stageCode: 'SE01', stageName: 'Meeting Determination & Appointment Confirmation', stageDescription: 'Initial meeting with the client to understand the issue, discuss strategy, and confirm our appointment.', category: 'Litigation', fileType: 'Litigation', sequenceOrder: 1 },
    { stageCode: 'SE02', stageName: 'Submission of Final & Complete Documents', stageDescription: 'Collection of all necessary and final documents from the client and heirs.', category: 'Litigation', fileType: 'Litigation', sequenceOrder: 2 },
    { stageCode: 'SE03', stageName: 'Drafting, System Entry & Filing', stageDescription: 'Preparing drafts (Form A), entering details into the system (Myland), and filing the application.', category: 'Litigation', fileType: 'Litigation', sequenceOrder: 3 },
    { stageCode: 'SE04', stageName: 'Draft Review & Confirmation by Client', stageDescription: 'Client and heirs review and confirm the accuracy of the prepared drafts.', category: 'Litigation', fileType: 'Litigation', sequenceOrder: 4 },
    { stageCode: 'SE05', stageName: 'Follow-up on Hearing Date (Recurring)', stageDescription: 'Contacting the registrar every 2 weeks to check for the hearing date status.', category: 'Litigation', fileType: 'Litigation', sequenceOrder: 5 },
    { stageCode: 'SE06', stageName: 'Receive Hearing Date via Land Office System', stageDescription: 'The hearing date is officially received and recorded from the Land Office system.', category: 'Litigation', fileType: 'Litigation', sequenceOrder: 6 },
    { stageCode: 'SE07', stageName: 'Completing Attendance Docs & Oath Affirmation', stageDescription: 'Preparing attendance forms and Commissioner for Oaths affirmations for the heirs.', category: 'Litigation', fileType: 'Litigation', sequenceOrder: 7 },
    { stageCode: 'SE08', stageName: 'Small Estate Hearing', stageDescription: 'Attending the hearing, bringing all supporting documents and original assets for the magistrate.', category: 'Litigation', fileType: 'Litigation', sequenceOrder: 8 },
    { stageCode: 'SE09', stageName: 'Payment of Order', stageDescription: 'Making the required payment for the official order at the Land Office.', category: 'Litigation', fileType: 'Litigation', sequenceOrder: 9 },
    { stageCode: 'SE10', stageName: 'Order Stamping & Confirmation by Land Office', stageDescription: 'Receiving the stamped and officially recognized order, then delivering it to the client.', category: 'Litigation', fileType: 'Litigation', sequenceOrder: 10 },

    // ============================================
    // ORDER FOR SALE STAGES (10 stages)
    // ============================================
    { stageCode: 'OFS01', stageName: 'Meeting Determination & Appointment Confirmation', stageDescription: 'Initial meeting with the client to understand the case, strategize, and confirm our appointment.', category: 'Litigation', fileType: 'Litigation', sequenceOrder: 11 },
    { stageCode: 'OFS02', stageName: 'Submission of Final & Complete Documents', stageDescription: 'Collection of all necessary and final documents from the client and heirs.', category: 'Litigation', fileType: 'Litigation', sequenceOrder: 12 },
    { stageCode: 'OFS03', stageName: 'Drafting, System Entry & Filing', stageDescription: 'Reviewing documents, drafting the summons and all affidavits, and filing with the court.', category: 'Litigation', fileType: 'Litigation', sequenceOrder: 13 },
    { stageCode: 'OFS04', stageName: 'Draft Review & Confirmation by Client', stageDescription: 'Client reviews and confirms all court documents and affidavits before they are finalized and filed.', category: 'Litigation', fileType: 'Litigation', sequenceOrder: 14 },
    { stageCode: 'OFS05', stageName: 'Follow-up on Hearing Date (Recurring)', stageDescription: 'Checking the court system every 2 weeks for the updated hearing schedule.', category: 'Litigation', fileType: 'Litigation', sequenceOrder: 15 },
    { stageCode: 'OFS06', stageName: 'Receive Hearing Date via Court System', stageDescription: 'The official hearing date is received and recorded from the court system.', category: 'Litigation', fileType: 'Litigation', sequenceOrder: 16 },
    { stageCode: 'OFS07', stageName: 'First Hearing at Court', stageDescription: 'Lawyer appears before the magistrate/judge to receive further directions from the court.', category: 'Litigation', fileType: 'Litigation', sequenceOrder: 17 },
    { stageCode: 'OFS08', stageName: 'Hearing for Order for Sale Application', stageDescription: 'Lawyer presents the application, bringing all supporting documents for the court\'s decision.', category: 'Litigation', fileType: 'Litigation', sequenceOrder: 18 },
    { stageCode: 'OFS09', stageName: 'Drafting of Order & Payment', stageDescription: 'Preparing the draft order for the court and making the necessary payment.', category: 'Litigation', fileType: 'Litigation', sequenceOrder: 19 },
    { stageCode: 'OFS10', stageName: 'Order Stamping & Confirmation by Court', stageDescription: 'Receiving the officially sealed order from the court and proceeding with the subsequent sale process.', category: 'Litigation', fileType: 'Litigation', sequenceOrder: 20 },

    // ============================================
    // LETTER OF DEMAND STAGES (7 stages)
    // ============================================
    { stageCode: 'LOD01', stageName: 'Meeting & Appointment Confirmation', stageDescription: 'Initial meeting with the client to understand the issue, review facts, and confirm our appointment.', category: 'Litigation', fileType: 'Litigation', sequenceOrder: 21 },
    { stageCode: 'LOD02', stageName: 'Submission of Complete Documents', stageDescription: 'Gathering all relevant and final documents from the client.', category: 'Litigation', fileType: 'Litigation', sequenceOrder: 22 },
    { stageCode: 'LOD03', stageName: 'Drafting Preparation', stageDescription: 'Preparing the draft Letter of Demand based on the documents and case facts.', category: 'Litigation', fileType: 'Litigation', sequenceOrder: 23 },
    { stageCode: 'LOD04', stageName: 'Draft Review & Confirmation by Client', stageDescription: 'The client reviews and approves the final draft of the Letter of Demand.', category: 'Litigation', fileType: 'Litigation', sequenceOrder: 24 },
    { stageCode: 'LOD05', stageName: 'Service to the Demanded Party', stageDescription: 'Sending the official letter to the party from whom payment or action is being demanded.', category: 'Litigation', fileType: 'Litigation', sequenceOrder: 25 },
    { stageCode: 'LOD06', stageName: 'Monitor for Reply (If any)', stageDescription: 'Awaiting a response from the demanded party; may involve negotiations or settlement discussions.', category: 'Litigation', fileType: 'Litigation', sequenceOrder: 26 },
    { stageCode: 'LOD07', stageName: 'File Closure or Further Legal Action', stageDescription: 'Closing the file if the matter is resolved, or proceeding with further legal action if required.', category: 'Litigation', fileType: 'Litigation', sequenceOrder: 27 },

    // ============================================
    // LOAN FILE TYPE STAGES (5 stages)
    // ============================================
    { stageCode: 'LOAN01', stageName: 'Loan Application Received', stageDescription: 'Initial loan application documents received from client or bank.', category: 'LOAN', fileType: 'LOAN', sequenceOrder: 1 },
    { stageCode: 'LOAN02', stageName: 'Documents Submitted to Bank', stageDescription: 'All required loan documents compiled and submitted to lending bank.', category: 'LOAN', fileType: 'LOAN', sequenceOrder: 2 },
    { stageCode: 'LOAN03', stageName: 'Loan Approved', stageDescription: 'Bank approves loan and issues letter of offer.', category: 'LOAN', fileType: 'LOAN', sequenceOrder: 3 },
    { stageCode: 'LOAN04', stageName: 'Loan Agreement Signed', stageDescription: 'Borrower signs loan agreement and all related documents.', category: 'LOAN', fileType: 'LOAN', sequenceOrder: 4 },
    { stageCode: 'LOAN05', stageName: 'Loan Disbursed', stageDescription: 'Bank disburses loan amount to seller or developer.', category: 'LOAN', fileType: 'LOAN', sequenceOrder: 5 },

    // ============================================
    // DEVELOPER FILE TYPE STAGES (5 stages)
    // ============================================
    { stageCode: 'DEV01', stageName: 'Developer Documents Received', stageDescription: 'Initial developer sale documents and project information received.', category: 'Developer', fileType: 'Developer', sequenceOrder: 1 },
    { stageCode: 'DEV02', stageName: 'Project Review', stageDescription: 'Review of developer project, approvals, and compliance status.', category: 'Developer', fileType: 'Developer', sequenceOrder: 2 },
    { stageCode: 'DEV03', stageName: 'Agreement Prepared', stageDescription: 'Developer sale agreement prepared and reviewed.', category: 'Developer', fileType: 'Developer', sequenceOrder: 3 },
    { stageCode: 'DEV04', stageName: 'Agreement Executed', stageDescription: 'All parties sign developer sale agreement.', category: 'Developer', fileType: 'Developer', sequenceOrder: 4 },
    { stageCode: 'DEV05', stageName: 'Project Completed', stageDescription: 'Developer project completion and handover to purchasers.', category: 'Developer', fileType: 'Developer', sequenceOrder: 5 },
  ]

  for (const stage of stages) {
    await prisma.stageMaster.create({
      data: {
        ...stage,
        companyId: company.id,
      },
    })
  }

  console.log(`✅ Created ${stages.length} stage definitions`)

  // 5. Create Sample Clients
  console.log('👤 Creating sample clients...')
  const clients = [
    {
      name: 'Farah Aisyah binti Ismail',
      nric: '880123-10-1234',
      phone: '012-3456789',
      email: 'farah@example.com',
      address: 'No 123, Jalan Bukit, 15000 Kota Bharu, Kelantan',
      companyId: company.id,
    },
    {
      name: 'Mohamad Azlan bin Yusof',
      nric: '900505-08-5678',
      phone: '019-8765432',
      email: 'azlan@example.com',
      address: 'No 456, Taman Melati, 16000 Kota Bharu, Kelantan',
      companyId: company.id,
    },
    {
      name: 'Tan Chee Keong',
      nric: '850720-05-9012',
      phone: '016-2345678',
      email: 'tanck@example.com',
      address: 'No 789, Jalan Raja, 15050 Kota Bharu, Kelantan',
      companyId: company.id,
    },
    {
      name: 'Kavitha a/p Subramaniam',
      nric: '920315-14-3456',
      phone: '012-9876543',
      email: 'kavitha@example.com',
      address: 'No 321, Taman Desa, 15100 Kota Bharu, Kelantan',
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
      propertyAddress: 'Condominium Unit 12-03, Tower A, Kelantan City Residence',
      propertyType: 'Condominium',
      developerName: 'Kelantan Properties Sdn Bhd',
      unitNo: '12-03',
      purchasePrice: 450000,
      loanAmount: 360000,
      projectName: 'Kelantan City Residence',
      title: 'Strata Title',
    },
  })

  const property2 = await prisma.property.create({
    data: {
      propertyAddress: 'Landed House, Lot 456, Taman Kota Bharu',
      propertyType: 'Landed',
      developerName: 'KB Development',
      unitNo: 'Lot 456',
      purchasePrice: 650000,
      loanAmount: 520000,
      projectName: 'Taman Kota Bharu Phase 2',
      title: 'Individual Title',
    },
  })

  console.log('✅ Created 2 sample properties')

  // 7. Create Sample Financials
  const financial1 = await prisma.financial.create({
    data: {
      totalQuotation: 18000,
      legalFees: 12000,
      subsidiaryFees: 3000,
      disbursement: 2000,
      sst: 900,
      stampDuty: 100,
      paidToDate: 8000,
      balanceUnpaid: 10000,
      statusPayment: 'Partial Payment',
      remarks: 'Initial payment received, balance pending',
    },
  })

  const financial2 = await prisma.financial.create({
    data: {
      totalQuotation: 25000,
      legalFees: 18000,
      subsidiaryFees: 4000,
      disbursement: 2500,
      sst: 1200,
      stampDuty: 300,
      paidToDate: 25000,
      balanceUnpaid: 0,
      statusPayment: 'Paid in Full',
      remarks: 'Fully settled - thank you!',
    },
  })

  console.log('✅ Created 2 sample financial records')

  // 8. Create Sample Files
  console.log('📁 Creating sample files...')
  const file1 = await prisma.file.create({
    data: {
      refNumber: 'AHS/SPA/KB/01/12-24/AHM',
      pic: 'Ahmad Hafiz bin Abdullah', // Must match agent name exactly
      fileType: 'SPA',
      dof: new Date('2024-12-15'),
      handoverDate: new Date('2025-03-01'),
      fileFrom: 'Walk-in Client',
      internalIntroducer: 'Ahmad',
      typeOfCase: 'Property Purchase - Condominium',
      year: 2024,
      department: 'POT/POC',
      estimatedCompDate: new Date('2025-04-30'),
      currentStageId: 3, // Currently at CONV03: Agreement Execution
      clientId: createdClients[0].id,
      propertyId: property1.id,
      financialId: financial1.id,
    },
  })

  const file2 = await prisma.file.create({
    data: {
      refNumber: 'AHS/POT/KB/02/01-25/SIT',
      pic: 'Siti Nurhaliza binti Talib', // Must match agent name exactly
      fileType: 'POT',
      dof: new Date('2025-01-10'),
      handoverDate: new Date('2025-02-15'),
      fileFrom: 'Bank Referral - Maybank',
      internalIntroducer: 'Marketing Team',
      typeOfCase: 'Property Transfer of Ownership',
      year: 2025,
      department: 'POT/POC',
      completionDate: new Date('2025-02-28'),
      estimatedCompDate: new Date('2025-02-28'),
      currentStageId: 28, // Currently at POT11: Safekeeping (Completed)
      clientId: createdClients[1].id,
      propertyId: property2.id,
      financialId: financial2.id,
    },
  })

  const file3 = await prisma.file.create({
    data: {
      refNumber: 'AHS/LIT/KB/03/01-25/LEE',
      pic: 'Lee Wei Ming', // Must match agent name exactly
      fileType: 'Litigation',
      dof: new Date('2025-01-20'),
      fileFrom: 'Client Direct',
      typeOfCase: 'Civil Dispute - Land Ownership',
      year: 2025,
      department: 'Litigation',
      estimatedCompDate: new Date('2025-06-30'),
      currentStageId: 62, // Currently at LOD05: Service to the Demanded Party (stage ID 62)
      clientId: createdClients[2].id,
    },
  })

  const file4 = await prisma.file.create({
    data: {
      refNumber: 'AHS/LOAN/KB/04/02-25/RAJ',
      pic: 'Rajesh Kumar a/l Rajan', // Must match agent name exactly
      fileType: 'LOAN',
      dof: new Date('2025-02-01'),
      fileFrom: 'Bank Introducer - CIMB',
      internalIntroducer: 'Accounts Team',
      typeOfCase: 'Housing Loan Agreement',
      year: 2025,
      department: 'Accounts',
      estimatedCompDate: new Date('2025-03-31'),
      currentStageId: 66, // Currently at LOAN02: Documents Submitted to Bank (stage ID 66)
      clientId: createdClients[3].id,
    },
  })

  console.log('✅ Created 4 sample files')

  // 9. Create File Stages (tracking progress)
  console.log('📊 Creating file stage tracking...')

  // Helper function to create file stages
  async function createFileStages(
    fileId: number,
    startStageId: number,
    endStageId: number,
    currentStageId: number,
    baseDate: Date
  ) {
    const stages = []
    let dayCounter = 0

    for (let stageId = startStageId; stageId <= endStageId; stageId++) {
      const isCompleted = stageId < currentStageId
      const isCurrent = stageId === currentStageId

      if (isCompleted) {
        // Completed stages - add date and completed status
        stages.push({
          fileId,
          stageId,
          date: new Date(baseDate.getTime() + dayCounter * 24 * 60 * 60 * 1000),
          status: 'Completed',
          remarks: `Completed stage ${stageId}`,
        })
        dayCounter += 3 // 3 days between each completed stage
      } else if (isCurrent) {
        // Current stage - In Progress with recent date
        stages.push({
          fileId,
          stageId,
          date: new Date(baseDate.getTime() + dayCounter * 24 * 60 * 60 * 1000),
          status: 'In Progress',
          remarks: 'Currently working on this stage',
        })
      }
      // Pending stages are NOT created in file_stages table yet
      // They will show up in timeline from stage_masters but with no file_stage record
    }

    return stages
  }

  // File 1 (SPA Conveyancing - 17 stages total, currently at stage 3)
  const file1Stages = await createFileStages(
    file1.id,
    1, // Start at CONV01
    17, // End at CONV17
    3, // Current stage: CONV03 - Agreement Execution
    new Date('2024-12-15')
  )

  // File 2 (POT - 11 stages total, currently at stage 28 which is POT11 - Completed)
  const file2Stages = await createFileStages(
    file2.id,
    18, // Start at POT01 (stage ID 18)
    28, // End at POT11 (stage ID 28)
    28, // Current stage: POT11 - Completed (all stages done)
    new Date('2025-01-10')
  )

  // File 3 (Litigation LOD - 7 stages, currently at LOD05)
  const file3Stages = await createFileStages(
    file3.id,
    58, // Start at LOD01 (stage ID 58)
    64, // End at LOD07 (stage ID 64)
    62, // Current stage: LOD05 - Service to the Demanded Party (stage ID 62)
    new Date('2025-01-20')
  )

  // File 4 (LOAN - 5 stages, currently at LOAN02)
  const file4Stages = await createFileStages(
    file4.id,
    65, // Start at LOAN01 (stage ID 65)
    69, // End at LOAN05 (stage ID 69)
    66, // Current stage: LOAN02 - Documents Submitted to Bank (stage ID 66)
    new Date('2025-02-01')
  )

  // Combine all stages and create them
  const allFileStages = [...file1Stages, ...file2Stages, ...file3Stages, ...file4Stages]

  await prisma.fileStage.createMany({
    data: allFileStages,
  })

  console.log(`✅ Created ${allFileStages.length} file stage tracking records`)

  console.log('\n🎉 Database seeding completed successfully!')
  console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
  console.log('📝 TEST CREDENTIALS (Password: SuperLawyer@2025!)')
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
  console.log('\n🔐 SUPERADMIN ROLE (RUBIX Staff):')
  console.log('  superadmin@rubix.com                 - RUBIX SuperAdmin (Full System Access)')
  console.log('\n👑 ADMIN ROLE (Company-Level):')
  console.log('  admin@ahs.com                        - Asiah Hisam (Admin)')
  console.log('\n👔 MANAGER ROLE (Department-Level):')
  console.log('  manager.marketing@ahs.com            - Manager - Marketing')
  console.log('  manager.accounts@ahs.com             - Manager - Accounts')
  console.log('  manager.pot-poc@ahs.com              - Manager - POT/POC')
  console.log('  manager.litigation@ahs.com           - Manager - Litigation')
  console.log('  manager.co-tat@ahs.com               - Manager - CO TAT')
  console.log('  manager.hr@ahs.com                   - Manager - HR')
  console.log('\n🎯 PIC ROLE (Person In Charge - File Handlers):')
  console.log('  pic.ahmad@ahs.com                    - Ahmad Hafiz bin Abdullah (POT/POC)')
  console.log('  pic.siti@ahs.com                     - Siti Nurhaliza binti Talib (POT/POC)')
  console.log('  pic.lee@ahs.com                      - Lee Wei Ming (Litigation)')
  console.log('  pic.rajesh@ahs.com                   - Rajesh Kumar a/l Rajan (Accounts)')
  console.log('  pic.farah@ahs.com                    - Farah Liyana binti Azman (Marketing)')
  console.log('  ...and 5 more PICs')
  console.log('\n👤 USER ROLE (Front Desk Data Entry ONLY):')
  console.log('  frontdesk@ahs.com                    - Nur Aisyah binti Hassan 🎯')
  console.log('  frontdesk2@ahs.com                   - Tan Li Ying')
  console.log('  frontdesk3@ahs.com                   - Kumar Selvam a/l Rajan')
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
  console.log('\n🎯 RECOMMENDED FOR TESTING:')
  console.log('  ✅ superadmin@rubix.com              - SuperAdmin (All Companies)')
  console.log('  ✅ admin@ahs.com                     - Admin (Company-Wide)')
  console.log('  ✅ manager.marketing@ahs.com         - Manager (Department Manager)')
  console.log('  ✅ pic.ahmad@ahs.com                 - PIC (File Handler)')
  console.log('  ✅ frontdesk@ahs.com                 - User (Front Desk Data Entry)')
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
  console.log('\n📊 SEEDED DATA SUMMARY')
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
  console.log(`✓ Company: Asiah Hisam & Co`)
  console.log(`✓ Departments: 7 (Marketing, Accounts, POT/POC, Litigation, CO TAT, HR, Front Desk)`)
  console.log(`✓ Users: ${users.length} total`)
  console.log(`  - 1 SuperAdmin (RUBIX staff, no company)`)
  console.log(`  - 1 Admin (Company admin)`)
  console.log(`  - 6 Managers (Department-specific)`)
  console.log(`  - 10 PICs (Person In Charge / File handlers)`)
  console.log(`  - 3 Front Desk Users (Data entry only)`)
  console.log(`✓ Stages: ${stages.length} (Conveyancing, POT/POC, Litigation, Loan, Developer)`)
  console.log(`✓ Clients: 4 (Different names from PICs)`)
  console.log(`✓ Properties: 2`)
  console.log(`✓ Files: 4 (SPA, POT, Litigation, LOAN)`)
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
  console.log('\n✨ Developed by RUBIX TECHNOLOGY (M) SDN. BHD.')
  console.log('© 2024-2025 RBX Super Lawyer System\n')
}

main()
  .catch((e) => {
    console.error('❌ Error seeding database:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
