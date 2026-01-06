/**
 * Change Password API Route
 * PUT /api/profile/change-password
 * Allows users to change their password
 */

import { NextRequest, NextResponse } from "next/server"
import { query, queryOne, execute } from "@/lib/db"
import { requireAuth, handleApiError, successResponse, errorResponse } from "@/lib/api-utils"
import { logActivity } from "@/lib/activity-logger"
import bcrypt from "bcryptjs"

export async function PUT(req: NextRequest) {
  try {
    const session = await requireAuth()
    const userEmail = session.user.email

    const body = await req.json()
    const { currentPassword, newPassword, confirmPassword } = body

    // Validation
    if (!currentPassword || !newPassword || !confirmPassword) {
      return errorResponse("All fields are required", 400)
    }

    if (newPassword !== confirmPassword) {
      return errorResponse("New passwords do not match", 400)
    }

    if (newPassword.length < 6) {
      return errorResponse("New password must be at least 6 characters long", 400)
    }

    if (currentPassword === newPassword) {
      return errorResponse("New password must be different from current password", 400)
    }

    // Get user from database
    const user = await queryOne(
      'SELECT id, email, password, companyId FROM users WHERE email = ?',
      [userEmail]
    )

    if (!user) {
      return errorResponse("User not found", 404)
    }

    // Verify current password
    const isPasswordValid = await bcrypt.compare(currentPassword, user.password)

    if (!isPasswordValid) {
      return errorResponse("Current password is incorrect", 401)
    }

    // Hash new password
    const hashedPassword = await bcrypt.hash(newPassword, 10)

    // Update password in database
    await execute(
      'UPDATE users SET password = ?, updatedAt = CURRENT_TIMESTAMP WHERE id = ?',
      [hashedPassword, user.id]
    )

    // Log activity - Change password
    if (user.companyId) {
      try {
        const { ActivityActions, ActivityModules, EntityTypes } = await import('@/lib/activity-logger')
        await logActivity(
          user.id,
          user.companyId,
          ActivityActions.UPDATE,
          ActivityModules.USERS,
          'Changed account password',
          EntityTypes.USER,
          user.id,
          null,
          req
        )
      } catch (logError) {
        console.error('Failed to log activity:', logError)
        // Don't fail the request if logging fails
      }
    }

    return successResponse(null, "Password updated successfully")
  } catch (error: any) {
    return handleApiError(error)
  }
}
