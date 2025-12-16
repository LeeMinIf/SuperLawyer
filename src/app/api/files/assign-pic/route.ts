/**
 * API Route: POST /api/files/assign-pic
 * Assign PIC to a single file
 */

import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { execute, queryOne, insert } from '@/lib/db'

export async function POST(req: NextRequest) {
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

    // Validate required fields
    if (!fileId || !pic) {
      return NextResponse.json(
        { success: false, error: 'fileId and pic are required' },
        { status: 400 }
      )
    }

    // Check if file exists and belongs to the user's company
    const file = await queryOne<any>(
      `SELECT id, refNumber, pic, department FROM files WHERE id = ? AND companyId = ? LIMIT 1`,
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

    const oldPIC = file.pic

    // Update file with new PIC
    await execute(
      `UPDATE files SET pic = ?, updatedAt = NOW() WHERE id = ?`,
      [pic, fileId]
    )

    // Log the PIC assignment/reassignment in activity_logs
    const action = oldPIC ? 'PIC_REASSIGNMENT' : 'PIC_ASSIGNMENT'
    const details = oldPIC
      ? JSON.stringify({ oldPIC, newPIC: pic, reason: reason || 'Not specified' })
      : JSON.stringify({ newPIC: pic, reason: reason || 'Initial assignment' })

    await insert(
      `INSERT INTO activity_logs (userId, action, entityType, entityId, details, companyId, createdAt)
       VALUES (?, ?, ?, ?, ?, ?, NOW())`,
      [userId, action, 'file', fileId, details, companyId]
    )

    return NextResponse.json({
      success: true,
      message: oldPIC
        ? `PIC reassigned from ${oldPIC} to ${pic}`
        : `PIC assigned to ${pic}`,
      data: {
        fileId,
        oldPIC,
        newPIC: pic,
      },
    })
  } catch (error: any) {
    console.error('Error assigning PIC:', error)
    return NextResponse.json(
      { success: false, error: error.message || 'Internal server error' },
      { status: 500 }
    )
  }
}
