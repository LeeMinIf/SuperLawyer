/**
 * API Route: POST /api/files/bulk-assign-pic
 * Assign PIC to multiple files at once
 */

import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { query, execute, insert, beginTransaction } from '@/lib/db'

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
    const { fileIds, pic, reason } = body

    // Validate required fields
    if (!fileIds || !Array.isArray(fileIds) || fileIds.length === 0 || !pic) {
      return NextResponse.json(
        { success: false, error: 'fileIds (array) and pic are required' },
        { status: 400 }
      )
    }

    // Limit bulk assignment to 100 files at a time
    if (fileIds.length > 100) {
      return NextResponse.json(
        { success: false, error: 'Cannot assign more than 100 files at once' },
        { status: 400 }
      )
    }

    // Check if all files exist and belong to the user's company
    const placeholders = fileIds.map(() => '?').join(',')
    const files = await query<any[]>(
      `SELECT id, refNumber, pic, department FROM files WHERE id IN (${placeholders}) AND companyId = ?`,
      [...fileIds, companyId]
    )

    if (files.length !== fileIds.length) {
      return NextResponse.json(
        { success: false, error: 'Some files were not found or do not belong to your company' },
        { status: 404 }
      )
    }

    // For department managers, only allow assigning files from their department
    if (userRole === 'Manager') {
      const invalidFiles = files.filter(file => file.department !== userDepartment)
      if (invalidFiles.length > 0) {
        return NextResponse.json(
          {
            success: false,
            error: 'You can only assign PICs to files in your department',
            invalidFiles: invalidFiles.map(f => f.refNumber),
          },
          { status: 403 }
        )
      }
    }

    // Use transaction for bulk update
    const tx = await beginTransaction()

    try {
      let updatedCount = 0
      const assignmentResults: Array<{ fileId: number; oldPIC: string; newPIC: string }> = []

      for (const file of files) {
        const oldPIC = file.pic

        // Update file with new PIC
        await tx.execute(
          `UPDATE files SET pic = ?, updatedAt = NOW() WHERE id = ?`,
          [pic, file.id]
        )

        updatedCount++
        assignmentResults.push({
          fileId: file.id,
          oldPIC,
          newPIC: pic,
        })

        // Log the PIC assignment/reassignment in activity_logs
        const action = oldPIC ? 'PIC_REASSIGNMENT' : 'PIC_ASSIGNMENT'
        const details = oldPIC
          ? JSON.stringify({ oldPIC, newPIC: pic, reason: reason || 'Bulk reassignment' })
          : JSON.stringify({ newPIC: pic, reason: reason || 'Bulk assignment' })

        await tx.insert(
          `INSERT INTO activity_logs (userId, action, entityType, entityId, details, companyId, createdAt)
           VALUES (?, ?, ?, ?, ?, ?, NOW())`,
          [userId, action, 'file', file.id, details, companyId]
        )
      }

      // Commit transaction
      await tx.commit()

      return NextResponse.json({
        success: true,
        message: `Successfully assigned ${pic} to ${updatedCount} file(s)`,
        data: {
          updatedCount,
          pic,
          assignmentResults,
        },
      })
    } catch (txError: any) {
      // Rollback on error
      await tx.rollback()
      throw txError
    }
  } catch (error: any) {
    console.error('Error bulk assigning PIC:', error)
    return NextResponse.json(
      { success: false, error: error.message || 'Internal server error' },
      { status: 500 }
    )
  }
}
