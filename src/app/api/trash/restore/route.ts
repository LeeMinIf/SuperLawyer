/**
 * Trash Restore API Route
 * Handles restoring soft-deleted items
 *
 * Endpoints:
 * - POST /api/trash/restore - Restore a deleted item
 */

import { NextRequest, NextResponse } from "next/server"
import { execute, queryOne } from "@/lib/db"
import {
  successResponse,
  errorResponse,
  requireAuth,
  handleApiError,
} from "@/lib/api-utils"
import { notifyClientRestoration } from "@/lib/notifications"

/**
 * POST /api/trash/restore
 * Restore a soft-deleted client or file
 */
export async function POST(req: NextRequest) {
  try {
    // Require authentication
    const session = await requireAuth()
    const userRole = session.user.role
    const userId = session.user.id ? parseInt(session.user.id as string) : null
    const companyId = session.user.companyId ? parseInt(session.user.companyId as string) : null

    // Parse request body
    const body = await req.json()
    const { id, itemType } = body

    if (!id || !itemType) {
      return errorResponse("Missing required fields: id and itemType", 400)
    }

    if (!["client", "file"].includes(itemType)) {
      return errorResponse("Invalid itemType. Must be 'client' or 'file'", 400)
    }

    const itemId = parseInt(id)
    if (isNaN(itemId)) {
      return errorResponse("Invalid item ID", 400)
    }

    // Only SuperAdmin, Admin, Manager, and PIC can restore items
    if (!["SuperAdmin", "Admin", "Manager", "PIC"].includes(userRole)) {
      return errorResponse("Insufficient permissions to restore items", 403)
    }

    // Determine table name
    const tableName = itemType === "client" ? "clients" : "files"

    // Check if item exists and is deleted
    let existingItem
    if (userRole === "SuperAdmin") {
      existingItem = await queryOne(`
        SELECT * FROM ${tableName}
        WHERE id = ? AND deletedAt IS NOT NULL
      `, [itemId])
    } else {
      existingItem = await queryOne(`
        SELECT * FROM ${tableName}
        WHERE id = ? AND companyId = ? AND deletedAt IS NOT NULL
      `, [itemId, companyId])
    }

    if (!existingItem) {
      return errorResponse("Item not found or already restored", 404)
    }

    // Restore item by setting deletedAt and deletedBy to NULL
    await execute(`
      UPDATE ${tableName}
      SET deletedAt = NULL, deletedBy = NULL
      WHERE id = ?
    `, [itemId])

    // If restoring a client, also restore all their deleted files (cascade restore)
    let restoredFilesCount = 0
    if (itemType === "client") {
      const result = await execute(`
        UPDATE files
        SET deletedAt = NULL, deletedBy = NULL
        WHERE clientId = ? AND deletedAt IS NOT NULL
      `, [itemId])

      restoredFilesCount = result || 0

      // Log activity for client restoration
      if (userId && companyId) {
        try {
          const { logActivity, ActivityActions, ActivityModules, EntityTypes } = await import('@/lib/activity-logger')
          await logActivity(
            userId,
            companyId,
            ActivityActions.RESTORE,
            ActivityModules.CLIENTS,
            `Restored client "${existingItem.name}"${restoredFilesCount > 0 ? ` (with ${restoredFilesCount} file${restoredFilesCount > 1 ? 's' : ''})` : ''}`,
            EntityTypes.CLIENT,
            itemId,
            null,
            req
          )
        } catch (logError) {
          console.error("Error logging client restoration activity:", logError)
          // Don't fail the request if logging fails
        }
      }
    } else if (itemType === "file") {
      // Log activity for file restoration
      if (userId && companyId) {
        try {
          const { logActivity, ActivityActions, ActivityModules, EntityTypes } = await import('@/lib/activity-logger')
          await logActivity(
            userId,
            companyId,
            ActivityActions.RESTORE,
            ActivityModules.FILES,
            `Restored file ${existingItem.refNumber || `#${itemId}`}`,
            EntityTypes.FILE,
            itemId,
            null,
            req
          )
        } catch (logError) {
          console.error("Error logging file restoration activity:", logError)
          // Don't fail the request if logging fails
        }
      }

      // Send notification to the user who restored the client
      if (userId && existingItem.companyId) {
        try {
          await notifyClientRestoration(
            userId,
            itemId,
            existingItem.name,
            restoredFilesCount,
            existingItem.companyId
          )
        } catch (notifError) {
          console.error("Error sending restoration notification:", notifError)
          // Don't fail the request if notification fails
        }
      }
    }

    const message = itemType === "client"
      ? `Client restored successfully${restoredFilesCount > 0 ? ` (with ${restoredFilesCount} file${restoredFilesCount > 1 ? 's' : ''})` : ''}`
      : "File restored successfully"

    return successResponse(
      { id: itemId, itemType, restoredFilesCount },
      message
    )
  } catch (error: any) {
    return handleApiError(error)
  }
}
