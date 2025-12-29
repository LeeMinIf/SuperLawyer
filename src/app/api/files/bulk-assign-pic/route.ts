/**
 * API Route: POST /api/files/bulk-assign-pic
 * Assign PIC to multiple files at once
 */

import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { query, queryOne, execute, insert, beginTransaction } from '@/lib/db'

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
    const { fileIds, pic, reason } = body

    // Validate required fields
    if (!fileIds || !Array.isArray(fileIds) || fileIds.length === 0) {
      return NextResponse.json(
        { success: false, error: 'fileIds (array) is required' },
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

    // Check if all files exist and belong to the user's company
    const placeholders = fileIds.map(() => '?').join(',')
    const files = await query<any[]>(
      `SELECT f.id, f.refNumber, f.picId, f.department, u.name as picName
       FROM files f
       LEFT JOIN users u ON f.picId = u.id
       WHERE f.id IN (${placeholders}) AND f.companyId = ?`,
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
      const invalidFiles = files.filter((file: any) => file.department !== userDepartment)
      if (invalidFiles.length > 0) {
        return NextResponse.json(
          {
            success: false,
            error: 'You can only assign PICs to files in your department',
            invalidFiles: invalidFiles.map((f: any) => f.refNumber),
          },
          { status: 403 }
        )
      }
    }

    // Use transaction for bulk update
    const tx = await beginTransaction()

    try {
      let updatedCount = 0
      const assignmentResults: Array<{ fileId: number; oldPIC: string | null; newPIC: string | null }> = []

      for (const file of files) {
        const fileData = file as any
        const oldPIC = fileData.picName

        // Update file with new PIC (only picId field) - null for unassignment
        await tx.execute(
          `UPDATE files SET picId = ?, updatedAt = NOW() WHERE id = ?`,
          [picUser ? picUser.id : null, fileData.id]
        )

        updatedCount++
        assignmentResults.push({
          fileId: fileData.id,
          oldPIC,
          newPIC: picUser ? picUser.name : null,
        })

        // Log the PIC assignment/reassignment/unassignment in activity_logs
        const action = picUser === null ? 'PIC_UNASSIGNMENT' : oldPIC ? 'PIC_REASSIGNMENT' : 'PIC_ASSIGNMENT'
        const details = picUser === null
          ? JSON.stringify({ oldPIC, newPIC: null, reason: reason || 'Bulk PIC removal' })
          : oldPIC
          ? JSON.stringify({ oldPIC, newPIC: picUser.name, reason: reason || 'Bulk reassignment' })
          : JSON.stringify({ newPIC: picUser.name, reason: reason || 'Bulk assignment' })

        await tx.insert(
          `INSERT INTO activity_logs (userId, action, entityType, entityId, details, createdAt)
           VALUES (?, ?, ?, ?, ?, NOW())`,
          [userId, action, 'file', fileData.id, details]
        )
      }

      // Commit transaction
      await tx.commit()

      const message = picUser === null
        ? `Successfully removed PIC from ${updatedCount} file(s)`
        : `Successfully assigned ${picUser.name} to ${updatedCount} file(s)`

      return NextResponse.json({
        success: true,
        message,
        data: {
          updatedCount,
          pic: picUser ? picUser.name : null,
          picId: picUser ? picUser.id : null,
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
