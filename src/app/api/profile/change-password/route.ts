/**
 * Change Password API Route
 * PUT /api/profile/change-password
 * Allows users to change their password
 */

import { NextRequest, NextResponse } from "next/server"
import { query, queryOne, execute } from "@/lib/db"
import { requireAuth, handleApiError } from "@/lib/api-utils"
import bcrypt from "bcryptjs"

export async function PUT(req: NextRequest) {
  try {
    const session = await requireAuth()
    const userEmail = session.user.email

    const body = await req.json()
    const { currentPassword, newPassword, confirmPassword } = body

    // Validation
    if (!currentPassword || !newPassword || !confirmPassword) {
      return NextResponse.json({
        success: false,
        error: "All fields are required"
      }, { status: 400 })
    }

    if (newPassword !== confirmPassword) {
      return NextResponse.json({
        success: false,
        error: "New passwords do not match"
      }, { status: 400 })
    }

    if (newPassword.length < 6) {
      return NextResponse.json({
        success: false,
        error: "New password must be at least 6 characters long"
      }, { status: 400 })
    }

    if (currentPassword === newPassword) {
      return NextResponse.json({
        success: false,
        error: "New password must be different from current password"
      }, { status: 400 })
    }

    // Get user from database
    const user = await queryOne(
      'SELECT id, email, password FROM users WHERE email = ?',
      [userEmail]
    )

    if (!user) {
      return NextResponse.json({
        success: false,
        error: "User not found"
      }, { status: 404 })
    }

    // Verify current password
    const isPasswordValid = await bcrypt.compare(currentPassword, user.password)

    if (!isPasswordValid) {
      return NextResponse.json({
        success: false,
        error: "Current password is incorrect"
      }, { status: 401 })
    }

    // Hash new password
    const hashedPassword = await bcrypt.hash(newPassword, 10)

    // Update password in database
    await execute(
      'UPDATE users SET password = ?, updatedAt = CURRENT_TIMESTAMP WHERE id = ?',
      [hashedPassword, user.id]
    )

    return NextResponse.json({
      success: true,
      message: "Password updated successfully"
    })
  } catch (error: any) {
    return handleApiError(error)
  }
}
