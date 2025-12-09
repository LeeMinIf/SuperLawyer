// Quick script to check database users
const { PrismaClient } = require('@prisma/client')

const prisma = new PrismaClient({
  datasources: {
    db: {
      url: 'mysql://root:@localhost:3306/super_lawyer'
    }
  }
})

async function main() {
  try {
    console.log('🔍 Checking users in super_lawyer database...\n')

    const users = await prisma.users.findMany({
      take: 10,
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        department: true,
        isActive: true,
      }
    })

    if (users.length === 0) {
      console.log('❌ No users found in database!')
      console.log('\nRun this command to seed the database:')
      console.log('npm run db:seed')
    } else {
      console.log(`✅ Found ${users.length} users:\n`)
      console.log('ID | Email | Name | Role | Department | Active')
      console.log('='.repeat(80))
      users.forEach(user => {
        console.log(`${user.id} | ${user.email} | ${user.name} | ${user.role} | ${user.department} | ${user.isActive}`)
      })

      console.log('\n📝 Password for all users: SuperLawyer@2025!')
    }
  } catch (error) {
    console.error('❌ Error:', error.message)
  } finally {
    await prisma.$disconnect()
  }
}

main()
