/**
 * Restore File from Recycle Bin API
 * PUT /api/recycle-bin/[id]/restore
 */

import { NextRequest, NextResponse } from "next/server"
import { execute, queryOne } from "@/lib/db"
import {
  successResponse,
  errorResponse,
  requireAuth,
  handleApiError,
} from "@/lib/api-utils"

/**
 * PUT /api/recycle-bin/[id]/restore
 * Restore a deleted file (set deletedAt to NULL)
 */
export async function PUT(
  req: NextRequest,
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
      return errorResponse("File not found in Recycle Bin", 404)
    }

    // Restore file: Set deletedAt to NULL
    await execute(
      'UPDATE files SET deletedAt = NULL WHERE id = ?',
      [fileId]
    )

    return successResponse(null, "File restored successfully")
  } catch (error: any) {
    return handleApiError(error)
  }
}
