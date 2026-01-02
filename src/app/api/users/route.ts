/**
 * Users API Route
 * GET /api/users - Fetch all users for dropdowns (PIC selection, etc.)
 */

import { NextRequest, NextResponse } from "next/server"
import { query } from "@/lib/db"
import { auth } from "@/lib/auth"

export async function GET(req: NextRequest) {
  try {
    // Require authentication
    const session = await auth()

    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const userRole = session.user.role
    const companyId = session.user.companyId

    // Build query based on user role
    let usersQuery = `
      SELECT
        users.id,
        users.name,
        users.email,
        users.role,
        users.departmentId,
        users.isActive,
        departments.name AS department
      FROM users
      LEFT JOIN departments ON users.departmentId = departments.id
      WHERE users.isActive = TRUE
        AND users.role = 'PIC'
    `
    const params: any[] = []

    // Multi-tenant isolation (except for SuperAdmin)
    if (userRole !== 'SuperAdmin' && companyId) {
      usersQuery += ` AND users.companyId = ?`
      params.push(parseInt(companyId as string))
    }

    usersQuery += ` ORDER BY users.name ASC`

    // Fetch users
    const users = await query(usersQuery, params)

    return NextResponse.json({
      success: true,
      data: users,
    })
  } catch (error: any) {
    console.error("Error fetching users:", error)
    return NextResponse.json(
      {
        success: false,
        error: error.message || "Internal server error",
      },
      { status: 500 }
    )
  }
}
