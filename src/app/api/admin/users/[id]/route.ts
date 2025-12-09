/**
 * Admin API - User Management (Single User - Company Level)
 * GET /api/admin/users/[id] - Get user by ID (within admin's company)
 * PUT /api/admin/users/[id] - Update user (role, department, status)
 * DELETE /api/admin/users/[id] - Delete user (within admin's company)
 * Only accessible by Admin role (company-level)
 */

import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"

import { prisma } from "@/lib/prisma"
import { isAdmin, canManageUsers } from "@/lib/rbac"

/**
 * GET /api/admin/users/[id]
 * Fetch a single user by ID (must be in same company)
 */
export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await auth()

    // Only Admin can access
    if (!canManageUsers(session) || !session?.user?.companyId) {
      return NextResponse.json(
        { success: false, error: "Unauthorized - Admin access required" },
        { status: 403 }
      )
    }

    const userId = parseInt(params.id)

    const user = await prisma.user.findFirst({
      where: {
        id: userId,
        companyId: session.user.companyId ? Number(session.user.companyId) : null, // Must be in same company
      },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        department: true,
        isActive: true,
        companyId: true,
        createdAt: true,
        updatedAt: true,
      },
    })

    if (!user) {
      return NextResponse.json(
        { success: false, error: "User not found or not in your company" },
        { status: 404 }
      )
    }

    return NextResponse.json({
      success: true,
      data: user,
    })
  } catch (error) {
    console.error("Error fetching user:", error)
    return NextResponse.json(
      { success: false, error: "Failed to fetch user" },
      { status: 500 }
    )
  }
}

/**
 * PUT /api/admin/users/[id]
 * Update user role, department, or status (within same company)
 */
export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await auth()

    // Only Admin can update users
    if (!canManageUsers(session) || !session?.user?.companyId) {
      return NextResponse.json(
        { success: false, error: "Unauthorized - Admin access required" },
        { status: 403 }
      )
    }

    const userId = parseInt(params.id)
    const body = await req.json()

    // Check if user exists and is in same company
    const existingUser = await prisma.user.findFirst({
      where: {
        id: userId,
        companyId: session.user.companyId ? Number(session.user.companyId) : null,
      },
    })

    if (!existingUser) {
      return NextResponse.json(
        { success: false, error: "User not found or not in your company" },
        { status: 404 }
      )
    }

    // Validate allowed fields
    const allowedFields = ["role", "department", "isActive"]
    const updateData: any = {}

    for (const field of allowedFields) {
      if (body[field] !== undefined) {
        updateData[field] = body[field]
      }
    }

    // Validate role - Admin cannot assign SuperAdmin role
    const validRoles = ["Admin", "Manager", "User"]
    if (updateData.role && !validRoles.includes(updateData.role)) {
      return NextResponse.json(
        { success: false, error: "Invalid role. Admin can only assign Admin, Manager, or User roles." },
        { status: 400 }
      )
    }

    // Validate department
    const validDepartments = [
      "Marketing",
      "POT/POC",
      "Convey",
      "Litigation",
      "CO TAT",
      "Accounts",
      "HR",
    ]
    if (updateData.department && !validDepartments.includes(updateData.department)) {
      return NextResponse.json(
        { success: false, error: "Invalid department" },
        { status: 400 }
      )
    }

    // Update user
    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: updateData,
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        department: true,
        isActive: true,
        companyId: true,
        createdAt: true,
        updatedAt: true,
      },
    })

    return NextResponse.json({
      success: true,
      data: updatedUser,
      message: "User updated successfully",
    })
  } catch (error) {
    console.error("Error updating user:", error)
    return NextResponse.json(
      { success: false, error: "Failed to update user" },
      { status: 500 }
    )
  }
}

/**
 * DELETE /api/admin/users/[id]
 * Delete user (within same company)
 */
export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await auth()

    // Only Admin can delete users
    if (!canManageUsers(session) || !session?.user?.companyId) {
      return NextResponse.json(
        { success: false, error: "Unauthorized - Admin access required" },
        { status: 403 }
      )
    }

    const userId = parseInt(params.id)

    // Check if user exists and is in same company
    const existingUser = await prisma.user.findFirst({
      where: {
        id: userId,
        companyId: session.user.companyId ? Number(session.user.companyId) : null,
      },
    })

    if (!existingUser) {
      return NextResponse.json(
        { success: false, error: "User not found or not in your company" },
        { status: 404 }
      )
    }

    // Prevent deleting yourself
    if (userId === Number(session.user.id)) {
      return NextResponse.json(
        { success: false, error: "Cannot delete your own account" },
        { status: 400 }
      )
    }

    // Delete user
    await prisma.user.delete({
      where: { id: userId },
    })

    return NextResponse.json({
      success: true,
      message: "User deleted successfully",
    })
  } catch (error) {
    console.error("Error deleting user:", error)
    return NextResponse.json(
      { success: false, error: "Failed to delete user" },
      { status: 500 }
    )
  }
}
