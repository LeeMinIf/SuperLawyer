import { NextResponse } from 'next/server'
import { query } from '@/lib/db'

export async function GET() {
  const checks: Record<string, string | boolean | null> = {
    status: 'checking',
    database: false,
    timestamp: new Date().toISOString(),
    env_check: {
      DB_HOST: process.env.DB_HOST ? 'set' : 'missing',
      DB_USER: process.env.DB_USER ? 'set' : 'missing',
      DB_PASSWORD: process.env.DB_PASSWORD ? 'set (hidden)' : 'missing',
      DB_NAME: process.env.DB_NAME ? 'set' : 'missing',
      NEXTAUTH_URL: process.env.NEXTAUTH_URL || 'missing',
      NEXTAUTH_SECRET: process.env.NEXTAUTH_SECRET ? 'set (hidden)' : 'missing',
    } as unknown as string,
  }

  try {
    // Test database connection
    const result = await query('SELECT 1 as test')
    checks.database = true
    checks.database_result = 'Connected successfully'
    checks.status = 'healthy'
  } catch (error) {
    checks.database = false
    checks.database_error = error instanceof Error ? error.message : 'Unknown error'
    checks.status = 'unhealthy'
  }

  return NextResponse.json(checks, {
    status: checks.status === 'healthy' ? 200 : 500
  })
}
