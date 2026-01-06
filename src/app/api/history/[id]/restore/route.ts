/**
 * Restore File from History API
 * PUT /api/history/[id]/restore
 */

import { NextRequest } from "next/server"
import { execute, queryOne } from "@/lib/db"
import {
  successResponse,
  errorResponse,
  requireAuth,
  handleApiError,
} from "@/lib/api-utils"
import { logActivity } from "@/lib/activity-logger"

/**
 * PUT /api/history/[id]/restore
 * Restore a deleted file (set deletedAt to NULL)
 */
export async function PUT(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // Require authentication
    const session = await requireAuth()
    const userRole = session.user.role
    const isSuperAdmin = userRole === 'SuperAdmin'
    const companyId = isSuperAdmin ? null : parseInt(session.user.companyId as string)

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

    // Restore file: Set deletedAt to NULL
    await execute(
      'UPDATE files SET deletedAt = NULL WHERE id = ?',
      [fileId]
    )

    // Log activity - Restore file
    if (companyId && session.user.id) {
      try {
        const { ActivityActions, ActivityModules, EntityTypes } = await import('@/lib/activity-logger')
        await logActivity(
          parseInt(session.user.id as string),
          companyId,
          ActivityActions.RESTORE,
          ActivityModules.FILES,
          `Restored file from history: ${existingFile.refNumber}`,
          EntityTypes.FILE,
          fileId,
          null,
          _req
        )
      } catch (logError) {
        console.error('Failed to log activity:', logError)
        // Don't fail the request if logging fails
      }
    }

    return successResponse(null, "File restored successfully")
  } catch (error: any) {
    return handleApiError(error)
  }
}
