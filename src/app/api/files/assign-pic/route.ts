/**
 * API Route: POST /api/files/assign-pic
 * Assign PIC to a single file
 */

import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { execute, queryOne, insert } from '@/lib/db'

export async function POST(req: NextRequest) {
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
    const userId = parseInt(session.user.id as string)
    const userRole = session.user.role as string
    const userDepartment = session.user.department as string

    // Only Manager and Admin can assign PICs
    if (userRole !== 'Manager' && userRole !== 'Admin' && userRole !== 'SuperAdmin') {
      return NextResponse.json(
        { success: false, error: 'Access denied. Manager or Admin role required.' },
        { status: 403 }
      )
    }

    // Parse request body
    const body = await req.json()
    const { fileId, pic, reason } = body

    console.log('[assign-pic] Request:', { fileId, pic, reason, companyId })

    // Validate required fields
    if (!fileId) {
      return NextResponse.json(
        { success: false, error: 'fileId is required' },
        { status: 400 }
      )
    }

    // If pic is null or empty, we're unassigning
    let picUser = null
    if (pic !== null && pic !== undefined && pic !== '') {
      // Get PIC user details (pic can be either user ID or name)
      // Try to parse as number first, if it fails treat as name
      const picId = !isNaN(parseInt(pic)) && pic.trim() !== '' ? parseInt(pic) : null

      let query_sql: string
      let query_params: any[]

      if (picId !== null) {
        // Search by ID
        query_sql = `SELECT id, name FROM users WHERE id = ? AND role = 'PIC' AND companyId = ? LIMIT 1`
        query_params = [picId, companyId]
      } else {
        // Search by name
        query_sql = `SELECT id, name FROM users WHERE name = ? AND role = 'PIC' AND companyId = ? LIMIT 1`
        query_params = [pic, companyId]
      }

      picUser = await queryOne<any>(query_sql, query_params)

      if (!picUser) {
        return NextResponse.json(
          { success: false, error: 'Invalid PIC selected. User not found or not a valid PIC.' },
          { status: 400 }
        )
      }
    }

    // Check if file exists and belongs to the user's company
    const file = await queryOne<any>(
      `SELECT f.id, f.refNumber, f.picId, f.department, u.name as picName
       FROM files f
       LEFT JOIN users u ON f.picId = u.id
       WHERE f.id = ? AND f.companyId = ? LIMIT 1`,
      [fileId, companyId]
    )

    if (!file) {
      return NextResponse.json(
        { success: false, error: 'File not found' },
        { status: 404 }
      )
    }

    // For department managers, only allow assigning files from their department
    if (userRole === 'Manager' && file.department !== userDepartment) {
      return NextResponse.json(
        { success: false, error: 'You can only assign PICs to files in your department' },
        { status: 403 }
      )
    }

    const oldPIC = file.picName

    // Update file with new PIC (only picId field) - null for unassignment
    await execute(
      `UPDATE files SET picId = ?, updatedAt = NOW() WHERE id = ?`,
      [picUser ? picUser.id : null, fileId]
    )

    // Log the PIC assignment/reassignment/unassignment in activity_logs
    const action = picUser === null ? 'PIC_UNASSIGNMENT' : oldPIC ? 'PIC_REASSIGNMENT' : 'PIC_ASSIGNMENT'
    const details = picUser === null
      ? JSON.stringify({ oldPIC, newPIC: null, reason: reason || 'PIC removed' })
      : oldPIC
      ? JSON.stringify({ oldPIC, newPIC: picUser.name, reason: reason || 'Not specified' })
      : JSON.stringify({ newPIC: picUser.name, reason: reason || 'Initial assignment' })

    await insert(
      `INSERT INTO activity_logs (userId, action, entityType, entityId, details, createdAt)
       VALUES (?, ?, ?, ?, ?, NOW())`,
      [userId, action, 'file', fileId, details]
    )

    const message = picUser === null
      ? `PIC removed from file${oldPIC ? ` (was ${oldPIC})` : ''}`
      : oldPIC
      ? `PIC reassigned from ${oldPIC} to ${picUser.name}`
      : `PIC assigned to ${picUser.name}`

    return NextResponse.json({
      success: true,
      message,
      data: {
        fileId,
        oldPIC,
        newPIC: picUser ? picUser.name : null,
        newPICId: picUser ? picUser.id : null,
      },
    })
  } catch (error: any) {
    console.error('[assign-pic] Error:', error)
    console.error('[assign-pic] Error stack:', error.stack)
    return NextResponse.json(
      { success: false, error: error.message || 'Internal server error', details: error.toString() },
      { status: 500 }
    )
  }
}
