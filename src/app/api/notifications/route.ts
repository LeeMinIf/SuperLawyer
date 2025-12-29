/**
 * Notifications API Route
 * Handles fetching and managing user notifications
 *
 * Endpoints:
 * - GET /api/notifications - Get user's notifications
 * - POST /api/notifications - Create new notification
 * - PATCH /api/notifications - Mark notifications as read
 * - DELETE /api/notifications - Clear all notifications
 */

import { NextRequest, NextResponse } from "next/server"
import { query, queryOne, insert, execute } from "@/lib/db"
import {
  successResponse,
  errorResponse,
  requireAuth,
  handleApiError,
} from "@/lib/api-utils"

/**
 * GET /api/notifications
 * Fetch notifications for the current user
 */
export async function GET(req: NextRequest) {
  try {
    const session = await requireAuth()
    const userId = parseInt(session.user.id as string)
    const { searchParams } = new URL(req.url)
    const unreadOnly = searchParams.get("unreadOnly") === "true"
    const limit = parseInt(searchParams.get("limit") || "50")

    // Build query
    let whereClause = "WHERE userId = ?"
    const params: any[] = [userId]

    if (unreadOnly) {
      whereClause += " AND isRead = FALSE"
    }

    // Fetch notifications
    const notifications = await query(`
      SELECT
        n.*,
        u.name as createdByName
      FROM notifications n
      LEFT JOIN users u ON n.createdBy = u.id
      ${whereClause}
      ORDER BY n.createdAt DESC
      LIMIT ?
    `, [...params, limit])

    // Get unread count
    const unreadCountResult = await queryOne(`
      SELECT COUNT(*) as count
      FROM notifications
      WHERE userId = ? AND isRead = FALSE
    `, [userId])

    return successResponse({
      notifications,
      unreadCount: unreadCountResult?.count || 0
    })
  } catch (error: any) {
    return handleApiError(error)
  }
}

/**
 * POST /api/notifications
 * Create a new notification
 */
export async function POST(req: NextRequest) {
  try {
    const session = await requireAuth()
    const body = await req.json()

    const {
      userId,
      type,
      title,
      message,
      relatedEntityType,
      relatedEntityId,
      companyId
    } = body

    if (!userId || !type || !title || !message || !companyId) {
      return errorResponse("Missing required fields", 400)
    }

    const createdBy = parseInt(session.user.id as string)

    const notificationId = await insert(`
      INSERT INTO notifications
      (userId, type, title, message, relatedEntityType, relatedEntityId, createdBy, companyId)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `, [userId, type, title, message, relatedEntityType || null, relatedEntityId || null, createdBy, companyId])

    return successResponse(
      { id: notificationId },
      "Notification created successfully"
    )
  } catch (error: any) {
    return handleApiError(error)
  }
}

/**
 * PATCH /api/notifications
 * Mark notifications as read
 */
export async function PATCH(req: NextRequest) {
  try {
    const session = await requireAuth()
    const userId = parseInt(session.user.id as string)
    const body = await req.json()

    const { notificationIds, markAllAsRead } = body

    if (markAllAsRead) {
      // Mark all as read
      await execute(`
        UPDATE notifications
        SET isRead = TRUE, readAt = NOW()
        WHERE userId = ? AND isRead = FALSE
      `, [userId])

      return successResponse(null, "All notifications marked as read")
    } else if (notificationIds && Array.isArray(notificationIds)) {
      // Mark specific notifications as read
      await execute(`
        UPDATE notifications
        SET isRead = TRUE, readAt = NOW()
        WHERE userId = ? AND id IN (${notificationIds.map(() => '?').join(',')})
      `, [userId, ...notificationIds])

      return successResponse(null, "Notifications marked as read")
    } else {
      return errorResponse("Invalid request", 400)
    }
  } catch (error: any) {
    return handleApiError(error)
  }
}

/**
 * DELETE /api/notifications
 * Clear all notifications for the current user
 */
export async function DELETE(req: NextRequest) {
  try {
    const session = await requireAuth()
    const userId = parseInt(session.user.id as string)

    // Delete all notifications for this user
    await execute(`
      DELETE FROM notifications
      WHERE userId = ?
    `, [userId])

    return successResponse(null, "All notifications cleared successfully")
  } catch (error: any) {
    return handleApiError(error)
  }
}
