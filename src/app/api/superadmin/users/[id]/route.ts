/**
 * SuperAdmin API - User Management (Single User)
 * GET /api/superadmin/users/[id] - Get user by ID
 * PUT /api/superadmin/users/[id] - Update user (role, department, status)
 * Only accessible by SuperAdmin (RUBIX staff)
 */

import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { isSuperAdmin } from "@/lib/rbac"

/**
 * GET /api/superadmin/users/[id]
 * Fetch a single user by ID
 */
export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)

    // Only SuperAdmin can access
    if (!isSuperAdmin(session)) {
      return NextResponse.json(
        { success: false, error: "Unauthorized - SuperAdmin access required" },
        { status: 403 }
      )
    }

    const userId = parseInt(params.id)

    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        company: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    })

    if (!user) {
      return NextResponse.json(
        { success: false, error: "User not found" },
        { status: 404 }
      )
    }

    // Remove password from response
    const userData = {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      department: user.department,
      isActive: user.isActive,
      companyId: user.companyId,
      company: user.company,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    }

    return NextResponse.json({
      success: true,
      data: userData,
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
 * PUT /api/superadmin/users/[id]
 * Update user role, department, or status
 */
export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)

    // Only SuperAdmin can access
    if (!isSuperAdmin(session)) {
      return NextResponse.json(
        { success: false, error: "Unauthorized - SuperAdmin access required" },
        { status: 403 }
      )
    }

    const userId = parseInt(params.id)
    const body = await req.json()

    // Validate allowed fields
    const allowedFields = ["role", "department", "isActive", "companyId"]
    const updateData: any = {}

    for (const field of allowedFields) {
      if (body[field] !== undefined) {
        updateData[field] = body[field]
      }
    }

    // Validate role
    const validRoles = ["SuperAdmin", "Admin", "Manager", "User"]
    if (updateData.role && !validRoles.includes(updateData.role)) {
      return NextResponse.json(
        { success: false, error: "Invalid role" },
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
      include: {
        company: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    })

    // Remove password from response
    const userData = {
      id: updatedUser.id,
      email: updatedUser.email,
      name: updatedUser.name,
      role: updatedUser.role,
      department: updatedUser.department,
      isActive: updatedUser.isActive,
      companyId: updatedUser.companyId,
      company: updatedUser.company,
      createdAt: updatedUser.createdAt,
      updatedAt: updatedUser.updatedAt,
    }

    return NextResponse.json({
      success: true,
      data: userData,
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
