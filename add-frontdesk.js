// Add Front Desk users to database
const { PrismaClient } = require('@prisma/client')
const bcrypt = require('bcryptjs')

const prisma = new PrismaClient({
  datasources: {
    db: {
      url: 'mysql://root:@localhost:3306/super_lawyer'
    }
  }
})

async function main() {
  try {
    console.log('🏢 Adding Front Desk department users...\n')

    // Get the company (should be ID 1 from seed)
    const company = await prisma.companies.findFirst()

    if (!company) {
      console.log('❌ No company found! Please run db:seed first.')
      return
    }

    const hashedPassword = await bcrypt.hash('SuperLawyer@2025!', 10)

    // Create 3 Front Desk users (User role only as per requirement)
    const frontDeskUsers = [
      {
        email: 'frontdesk1@superlawyer.com',
        name: 'Front Desk Staff 1',
        role: 'User',
        department: 'Front Desk',
        password: hashedPassword,
        companyId: company.id,
        isActive: true,
      },
      {
        email: 'frontdesk2@superlawyer.com',
        name: 'Front Desk Staff 2',
        role: 'User',
        department: 'Front Desk',
        password: hashedPassword,
        companyId: company.id,
        isActive: true,
      },
      {
        email: 'frontdesk3@superlawyer.com',
        name: 'Front Desk Staff 3',
        role: 'User',
        department: 'Front Desk',
        password: hashedPassword,
        companyId: company.id,
        isActive: true,
      },
    ]

    for (const userData of frontDeskUsers) {
      // Check if user already exists
      const existing = await prisma.users.findUnique({
        where: { email: userData.email }
      })

      if (existing) {
        console.log(`⚠️  User ${userData.email} already exists, skipping...`)
      } else {
        await prisma.users.create({ data: userData })
        console.log(`✅ Created user: ${userData.email}`)
      }
    }

    console.log('\n🎉 Front Desk users created successfully!')
    console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
    console.log('📝 FRONT DESK CREDENTIALS (Password: SuperLawyer@2025!)')
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
    console.log('  frontdesk1@superlawyer.com - Front Desk Staff 1')
    console.log('  frontdesk2@superlawyer.com - Front Desk Staff 2')
    console.log('  frontdesk3@superlawyer.com - Front Desk Staff 3')
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
    console.log('\n✨ All users have Role: User, Department: Front Desk\n')

  } catch (error) {
    console.error('❌ Error:', error.message)
  } finally {
    await prisma.$disconnect()
  }
}

main()
