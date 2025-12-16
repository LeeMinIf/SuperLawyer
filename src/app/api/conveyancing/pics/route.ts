/**
 * API Route: /api/conveyancing/pics
 * Get all PICs under Conveyancing department with file statistics
 */

import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { query } from '@/lib/db'

export async function GET(req: NextRequest) {
  try {
    // Get user session
    const session = await getServerSession(authOptions)
    if (!session?.user) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const companyId = parseInt(session.user.companyId as string)
    const userDepartment = session.user.department as string
    const userRole = session.user.role as string

    // Only Manager and Admin from Conveyancing department can access this
    if (userDepartment !== 'Conveyancing' && userRole !== 'Admin' && userRole !== 'SuperAdmin') {
      return NextResponse.json(
        { success: false, error: 'Access denied. Conveyancing department only.' },
        { status: 403 }
      )
    }

    // Get Conveyancing department ID
    const deptResult = await query<{ id: number }[]>(
      `SELECT id FROM departments WHERE name = ? AND companyId = ? LIMIT 1`,
      ['Conveyancing', companyId]
    )

    if (!deptResult || deptResult.length === 0) {
      return NextResponse.json(
        { success: false, error: 'Conveyancing department not found' },
        { status: 404 }
      )
    }

    const departmentId = deptResult[0].id

    // Fetch all PICs in Conveyancing department with file statistics
    const sql = `
      SELECT
        u.id,
        u.name,
        u.email,
        u.role,
        u.lastActivity,
        u.isActive,
        COUNT(DISTINCT f.id) AS totalFiles,
        COUNT(DISTINCT CASE WHEN f.fileStatus = 'Active' THEN f.id END) AS activeFiles,
        COUNT(DISTINCT CASE WHEN f.fileStatus = 'Completed' THEN f.id END) AS completedFiles,
        COUNT(DISTINCT CASE WHEN f.fileStatus = 'In Progress' THEN f.id END) AS inProgressFiles,
        COUNT(DISTINCT CASE WHEN f.fileStatus = 'Pending' THEN f.id END) AS pendingFiles,
        COUNT(DISTINCT CASE WHEN f.fileStatus = 'On Hold' THEN f.id END) AS onHoldFiles,
        COUNT(DISTINCT CASE WHEN f.fileStatus = 'Cancelled' THEN f.id END) AS cancelledFiles
      FROM users u
      LEFT JOIN files f ON f.pic = u.name AND f.department = 'Conveyancing' AND f.companyId = ?
      WHERE u.departmentId = ?
        AND u.role IN ('PIC', 'Manager')
        AND u.isActive = TRUE
        AND u.companyId = ?
      GROUP BY u.id, u.name, u.email, u.role, u.lastActivity, u.isActive
      ORDER BY totalFiles DESC, u.name ASC
    `

    const pics = await query(sql, [companyId, departmentId, companyId])

    // Transform BigInt to number for JSON serialization
    const transformedPics = pics.map((pic: any) => ({
      id: pic.id,
      name: pic.name,
      email: pic.email,
      role: pic.role,
      lastActivity: pic.lastActivity,
      isActive: pic.isActive,
      totalFiles: Number(pic.totalFiles) || 0,
      activeFiles: Number(pic.activeFiles) || 0,
      completedFiles: Number(pic.completedFiles) || 0,
      inProgressFiles: Number(pic.inProgressFiles) || 0,
      pendingFiles: Number(pic.pendingFiles) || 0,
      onHoldFiles: Number(pic.onHoldFiles) || 0,
      cancelledFiles: Number(pic.cancelledFiles) || 0,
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
