/**
 * SuperAdmin API - User Management (Single User)
 * GET /api/superadmin/users/[id] - Get user by ID
 * PUT /api/superadmin/users/[id] - Update user (role, department, status)
 * Only accessible by SuperAdmin (RUBIX staff)
 */

import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"

import { query, queryOne, execute } from "@/lib/db"
import { buildUpdateQuery } from "@/lib/query-builder"
import { isSuperAdmin } from "@/lib/rbac"

/**
 * GET /api/superadmin/users/[id]
 * Fetch a single user by ID
 */
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth()

    // Only SuperAdmin can access
    if (!isSuperAdmin(session)) {
      return NextResponse.json(
        { success: false, error: "Unauthorized - SuperAdmin access required" },
        { status: 403 }
      )
    }

    const { id } = await params;
    const userId = parseInt(id)

    // Fetch user with company info
    const userData = await queryOne(`
      SELECT
        users.id,
        users.email,
        users.name,
        users.role,
        users.departmentId,
        users.isActive,
        users.companyId,
        users.createdAt,
        users.updatedAt,
        companies.id AS company_id,
        companies.name AS company_name,
        departments.name AS department_name
      FROM users
      LEFT JOIN companies ON users.companyId = companies.id
      LEFT JOIN departments ON users.departmentId = departments.id
      WHERE users.id = ?
    `, [userId])

    if (!userData) {
      return NextResponse.json(
        { success: false, error: "User not found" },
        { status: 404 }
      )
    }

    // Remove password from response and structure nested objects
    const user = {
      id: userData.id,
      email: userData.email,
      name: userData.name,
      role: userData.role,
      department: userData.department_name,
      isActive: Boolean(userData.isActive),
      companyId: userData.companyId,
      company: userData.company_id ? {
        id: userData.company_id,
        name: userData.company_name,
      } : null,
      createdAt: userData.createdAt,
      updatedAt: userData.updatedAt,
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
 * PATCH /api/superadmin/users/[id]
 * Update user role, department, or status (partial update)
 */
export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth()

    // Only SuperAdmin can access
    if (!isSuperAdmin(session)) {
      return NextResponse.json(
        { success: false, error: "Unauthorized - SuperAdmin access required" },
        { status: 403 }
      )
    }

    const { id } = await params;
    const userId = parseInt(id)
    const body = await req.json()

    // Check if user exists
    const existingUser = await queryOne(
      'SELECT * FROM users WHERE id = ?',
      [userId]
    )

    if (!existingUser) {
      return NextResponse.json(
        { success: false, error: "User not found" },
        { status: 404 }
      )
    }

    // Validate allowed fields
    const updateData: any = {}

    if (body.role !== undefined) {
      const validRoles = ["SuperAdmin", "Admin", "Manager", "User"]
      if (!validRoles.includes(body.role)) {
        return NextResponse.json(
          { success: false, error: "Invalid role" },
          { status: 400 }
        )
      }
      updateData.role = body.role
    }

    if (body.department !== undefined) {
      // Lookup department ID by name
      const validDepartments = [
        "Marketing",
        "Conveyancing",
        "Litigation",
        "Accounts",
        "HR",
      ]

      if (body.department && !validDepartments.includes(body.department)) {
        return NextResponse.json(
          { success: false, error: "Invalid department" },
          { status: 400 }
        )
      }

      if (body.department) {
        const departmentRecord = await queryOne(
          'SELECT id FROM departments WHERE name = ? AND companyId = ?',
          [body.department, body.companyId || existingUser.companyId]
        )

        if (!departmentRecord) {
          return NextResponse.json(
            { success: false, error: "Department not found for this company" },
            { status: 400 }
          )
        }

        updateData.departmentId = departmentRecord.id
      } else {
        updateData.departmentId = null
      }
    }

    if (body.isActive !== undefined) {
      updateData.isActive = body.isActive
    }

    if (body.companyId !== undefined) {
      updateData.companyId = body.companyId
    }

    // Update user
    if (Object.keys(updateData).length > 0) {
      const { sql, params: queryParams } = buildUpdateQuery('users', updateData, { id: userId })
      await execute(sql, queryParams)
    }

    // Fetch updated user with company info
    const updatedUserData = await queryOne(`
      SELECT
        users.id,
        users.email,
        users.name,
        users.role,
        users.departmentId,
        users.isActive,
        users.companyId,
        users.createdAt,
        users.updatedAt,
        companies.id AS company_id,
        companies.name AS company_name,
        departments.name AS department_name
      FROM users
      LEFT JOIN companies ON users.companyId = companies.id
      LEFT JOIN departments ON users.departmentId = departments.id
      WHERE users.id = ?
    `, [userId])

    // Remove password from response
    const user = {
      id: updatedUserData.id,
      email: updatedUserData.email,
      name: updatedUserData.name,
      role: updatedUserData.role,
      department: updatedUserData.department_name,
      isActive: Boolean(updatedUserData.isActive),
      companyId: updatedUserData.companyId,
      company: updatedUserData.company_id ? {
        id: updatedUserData.company_id,
        name: updatedUserData.company_name,
      } : null,
      createdAt: updatedUserData.createdAt,
      updatedAt: updatedUserData.updatedAt,
    }

    return NextResponse.json({
      success: true,
      data: user,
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
 * PUT /api/superadmin/users/[id]
 * Update user role, department, or status (alias for PATCH)
 */
export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  return PATCH(req, { params })
}
