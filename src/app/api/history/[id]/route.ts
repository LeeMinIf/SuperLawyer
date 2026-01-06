/**
 * Permanent Delete File from History API
 * DELETE /api/history/[id]
 */

import { NextRequest } from "next/server"
import { execute, queryOne } from "@/lib/db"
import {
  successResponse,
  errorResponse,
  requireAuth,
  handleApiError,
} from "@/lib/api-utils"

/**
 * DELETE /api/history/[id]
 * Permanently delete a file from History (hard delete)
 * This action cannot be undone
 */
export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // Require authentication
    const session = await requireAuth()
    const userRole = session.user.role
    const userDepartment = session.user.department
    const isSuperAdmin = userRole === 'SuperAdmin'
    const isAdmin = userRole === 'Admin'
    const isFrontDesk = userRole === 'User' && userDepartment === 'Front Desk'
    const companyId = isSuperAdmin ? null : parseInt(session.user.companyId as string)

    // Admin, SuperAdmin, and Front Desk can permanently delete
    if (!isAdmin && !isSuperAdmin && !isFrontDesk) {
      return errorResponse("You do not have permission to permanently delete files", 403)
    }

    const { id } = await params
    const fileId = parseInt(id)

    if (isNaN(fileId)) {
      return errorResponse("Invalid file ID", 400)
    }

    // Check if file exists in recycle bin and belongs to user's company
    const existingFile = isSuperAdmin
      ? await queryOne(`
          SELECT files.*
          FROM files
          WHERE files.id = ? AND files.deletedAt IS NOT NULL
        `, [fileId])
      : await queryOne(`
          SELECT files.*
          FROM files
          INNER JOIN clients ON files.clientId = clients.id
          WHERE files.id = ?
            AND files.deletedAt IS NOT NULL
            AND clients.companyId = ?
        `, [fileId, companyId])

    if (!existingFile) {
      return errorResponse("File not found in History", 404)
    }

    // Hard delete: Remove from database permanently
    await execute('DELETE FROM files WHERE id = ?', [fileId])

    return successResponse(null, "File permanently deleted")
  } catch (error: any) {
    return handleApiError(error)
  }
}
