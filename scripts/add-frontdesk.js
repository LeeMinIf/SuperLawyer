// Add Front Desk user to database
const { PrismaClient } = require('@prisma/client')
const bcrypt = require('bcryptjs')

const prisma = new PrismaClient()

async function main() {
  console.log('🔍 Checking for Front Desk user in database...\n')

  try {
    // Check if user exists
    const existingUser = await prisma.users.findUnique({
      where: { email: 'frontdesk@superlawyer.com' },
    })

    if (existingUser) {
      console.log('✅ Front Desk user already exists!')
      console.log('   Email:', existingUser.email)
      console.log('   Name:', existingUser.name)
      console.log('   Department:', existingUser.department)
      return
    }

    console.log('⚠️  Front Desk user NOT found in database.')
    console.log('📝 Creating Front Desk user...\n')

    // Get the first company
    const company = await prisma.companies.findFirst()

    if (!company) {
      console.error('❌ Error: No company found. Please run seed first: npm run db:seed')
      process.exit(1)
    }

    // Hash password
    const hashedPassword = await bcrypt.hashSync('SuperLawyer@2025!', 10)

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

    console.log('✅ SUCCESS! Front Desk user created!\n')
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
    console.log('📥 FRONT DESK LOGIN CREDENTIALS')
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
    console.log('Email:      frontdesk@superlawyer.com')
    console.log('Password:   SuperLawyer@2025!')
    console.log('Department: Front Desk')
    console.log('Company:    ' + company.name)
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n')
    console.log('🎉 You can now login with these credentials!')

  } catch (error) {
    console.error('❌ Error:', error.message)
    throw error
  }
}

main()
  .catch((e) => {
    console.error('\n❌ Failed to add Front Desk user:', e.message)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
