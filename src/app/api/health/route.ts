import { NextResponse } from 'next/server'

export async function GET() {
  // Step 1: Basic response test
  const checks: Record<string, unknown> = {
    status: 'checking',
    timestamp: new Date().toISOString(),
    step: 1,
    env_check: {
      DB_HOST: process.env.DB_HOST ? 'set' : 'missing',
      DB_USER: process.env.DB_USER ? 'set' : 'missing',
      DB_PASSWORD: process.env.DB_PASSWORD ? 'set (hidden)' : 'missing',
      DB_NAME: process.env.DB_NAME ? 'set' : 'missing',
      DB_PORT: process.env.DB_PORT || '3306 (default)',
      NEXTAUTH_URL: process.env.NEXTAUTH_URL || 'missing',
      NEXTAUTH_SECRET: process.env.NEXTAUTH_SECRET ? 'set (hidden)' : 'missing',
    },
  }

  // Step 2: Try to import db module
  try {
    checks.step = 2
    const { query } = await import('@/lib/db')
    checks.db_import = 'success'

    // Step 3: Try database connection
    checks.step = 3
    const result = await query('SELECT 1 as test')
    checks.database = true
    checks.database_result = 'Connected successfully'
    checks.status = 'healthy'
  } catch (error) {
    checks.database = false
    checks.database_error = error instanceof Error ? error.message : 'Unknown error'
    checks.error_stack = error instanceof Error ? error.stack : undefined
    checks.status = 'unhealthy'
  }

  return NextResponse.json(checks, {
    status: checks.status === 'healthy' ? 200 : 500
  })
}
