// API Route: Seed Database
// Access: http://localhost:3000/api/seed
// NOTE: This API route is deprecated. Use SQL seed files instead:
// mysql -u root -p super_lawyer < database/seed-all.sql

import { NextResponse } from 'next/server'

export async function GET() {
  try {
    console.log('🌱 Seed API called (deprecated)...')

    return NextResponse.json({
      success: false,
      message: 'This API route is deprecated. Please use SQL seed files instead.',
      instructions: {
        method_1: {
          name: 'Seed all at once',
          command: 'mysql -u root -p super_lawyer < database/seed-all.sql'
        },
        method_2: {
          name: 'Seed one by one',
          commands: [
            'mysql -u root -p super_lawyer < database/seeds/01-subscriptions.sql',
            'mysql -u root -p super_lawyer < database/seeds/02-companies.sql',
            'mysql -u root -p super_lawyer < database/seeds/03-departments.sql',
            'mysql -u root -p super_lawyer < database/seeds/04-users.sql',
            'mysql -u root -p super_lawyer < database/seeds/05-clients.sql',
            'mysql -u root -p super_lawyer < database/seeds/06-properties.sql',
            'mysql -u root -p super_lawyer < database/seeds/07-financials.sql',
            'mysql -u root -p super_lawyer < database/seeds/08-files.sql',
          ]
        },
        credentials: {
          password: 'SuperLawyer@2025',
          superAdmin: 'superadmin@rubix.com',
          admin: 'admin@acelaw.com',
          note: 'See database/seeds/README.md for full list of users'
        }
      }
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
