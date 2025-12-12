// Script to add Front Desk user to the database
import 'dotenv/config'
import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log('🔍 Checking for Front Desk user...')

  // Check if user exists
  const existingUser = await prisma.users.findUnique({
    where: { email: 'frontdesk@superlawyer.com' },
    include: {
      companies: true
    }
  })

  if (existingUser) {
    console.log('✅ Front Desk user already exists!')
    console.log('   Email:', existingUser.email)
    console.log('   Name:', existingUser.name)
    console.log('   Department:', existingUser.department)
    console.log('   Company:', existingUser.companies.name)
    console.log('   Active:', existingUser.isActive ? 'Yes' : 'No')
    return
  }

  console.log('⚠️  Front Desk user not found. Creating...')

  // Get the first company (Asiah Hisam & Co)
  const company = await prisma.companies.findFirst()

  if (!company) {
    console.error('❌ Error: No company found in database. Please run seed script first.')
    process.exit(1)
  }

  // Hash password
  const hashedPassword = await bcrypt.hash('SuperLawyer@2025!', 10)

  // Create Front Desk user
  const newUser = await prisma.users.create({
    data: {
      email: 'frontdesk@superlawyer.com',
      name: 'Front Desk Staff',
      password: hashedPassword,
      role: 'User',
      department: 'Front Desk',
      isActive: true,
      companyId: company.id,
    },
  })

  console.log('✅ Front Desk user created successfully!')
  console.log('')
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
  console.log('📥 FRONT DESK LOGIN CREDENTIALS')
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
  console.log('Email:      frontdesk@superlawyer.com')
  console.log('Password:   SuperLawyer@2025!')
  console.log('Department: Front Desk')
  console.log('Company:    ' + company.name)
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
}

main()
  .catch((e) => {
    console.error('❌ Error:', e.message)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
