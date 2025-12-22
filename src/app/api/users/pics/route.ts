/**
 * API Route: GET /api/users/pics
 * Get all PICs (Person In Charge) for the current user's company
 * Returns PICs with their name and department for dropdown selection
 */

import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { query } from '@/lib/db'

export async function GET(req: NextRequest) {
  try {
    // Get user session
    const session = await auth()
    if (!session?.user) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const companyId = parseInt(session.user.companyId as string)

    // Fetch all PICs and Managers from the user's company with their department name
    const sql = `
      SELECT
        u.id,
        u.name,
        u.email,
        u.role,
        d.name AS department
      FROM users u
      LEFT JOIN departments d ON u.departmentId = d.id
      WHERE u.companyId = ?
        AND u.role IN ('PIC', 'Manager')
        AND u.isActive = TRUE
      ORDER BY d.name, u.name ASC
    `

    const pics = await query<Array<{
      id: number
      name: string
      email: string
      role: string
      department: string | null
    }>>(sql, [companyId])

    // Transform for dropdown (include department info)
    const transformedPics = pics.map((pic: any) => ({
      id: pic.id,
      name: pic.name,
      email: pic.email,
      role: pic.role,
      department: pic.department || 'Unassigned',
    }))

    return NextResponse.json({
      success: true,
      data: transformedPics,
    })
  } catch (error: any) {
    console.error('Error fetching PICs:', error)
    return NextResponse.json(
      { success: false, error: error.message || 'Internal server error' },
      { status: 500 }
    )
  }
}
