import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { query } from '@/lib/db'

// GET /api/branches - Get branches filtered by lawFirmId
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
    const lawFirmId = searchParams.get('lawFirmId')

    if (!lawFirmId) {
      return NextResponse.json(
        { success: false, error: 'lawFirmId is required' },
        { status: 400 }
      )
    }

    // Get only active branches for the selected law firm
    const branches = await query(`
      SELECT
        id,
        name,
        code,
        lawFirmId
      FROM branches
      WHERE companyId = ? AND lawFirmId = ? AND isActive = TRUE
      ORDER BY name ASC
    `, [companyId, parseInt(lawFirmId)])

    return NextResponse.json({
      success: true,
      data: branches,
    })
  } catch (error) {
    console.error('Error fetching branches:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to fetch branches' },
      { status: 500 }
    )
  }
}
