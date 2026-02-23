import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { query } from '@/lib/db'

// GET /api/managers - Get managers for a department (used by Front Desk when finalizing files)
export async function GET(req: NextRequest) {
  try {
    const session = await auth()

    if (!session?.user || !session.user.companyId) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const companyId = parseInt(session.user.companyId)
    const { searchParams } = new URL(req.url)
    const department = searchParams.get('department') // Optional: filter by department

    // Get managers with initials
    let sql = `
      SELECT
        u.id,
        u.name,
        u.initials,
        u.email,
        d.name AS departmentName
      FROM users u
      LEFT JOIN departments d ON u.departmentId = d.id
      WHERE u.companyId = ?
        AND u.role = 'Manager'
        AND u.isActive = TRUE
    `
    const params: (number | string)[] = [companyId]

    if (department) {
      sql += ` AND d.name LIKE ?`
      params.push(`%${department}%`)
    }

    sql += ` ORDER BY u.name ASC`

    const managers = await query(sql, params)

    return NextResponse.json({
      success: true,
      data: managers,
    })
  } catch (error) {
    console.error('Error fetching managers:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to fetch managers' },
      { status: 500 }
    )
  }
}
