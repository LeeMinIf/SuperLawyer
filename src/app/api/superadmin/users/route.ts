/**
 * SuperAdmin API - User Management
 * GET /api/superadmin/users - List all users across all companies
 * POST /api/superadmin/users - Create new user (any role, any company)
 * Only accessible by SuperAdmin (RUBIX staff)
 */

import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"

import { query, queryOne, insert, beginTransaction } from "@/lib/db"
import { buildSelectQuery } from "@/lib/query-builder"
import { isSuperAdmin } from "@/lib/rbac"
import bcrypt from "bcryptjs"

/**
 * GET /api/superadmin/users
 * Fetch all users across all companies
 * Query params:
 * - companyId (optional): Filter by company
 * - search (optional): Search by name or email
 */
export async function GET(req: NextRequest) {
  try {
    const session = await auth()

    // Only SuperAdmin can access
    if (!isSuperAdmin(session)) {
      return NextResponse.json(
        { success: false, error: "Unauthorized - SuperAdmin access required" },
        { status: 403 }
      )
    }

    const { searchParams } = new URL(req.url)
    const companyId = searchParams.get("companyId")
    const search = searchParams.get("search")

    // Build SQL query
    let sql = `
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
        companies.id as company_id,
        companies.name as company_name,
        departments.name as department_name
      FROM users
      LEFT JOIN companies ON users.companyId = companies.id
      LEFT JOIN departments ON users.departmentId = departments.id
      WHERE 1=1
    `

    const params: any[] = []

    if (companyId) {
      sql += ' AND users.companyId = ?'
      params.push(parseInt(companyId))
    }

    if (search) {
      sql += ' AND (users.name LIKE ? OR users.email LIKE ?)'
      params.push(`%${search}%`, `%${search}%`)
    }

    sql += ' ORDER BY users.createdAt DESC'

    const users = await query(sql, params)

    // Format response (remove password, structure company object)
    const usersData = users.map((user: any) => ({
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      department: user.department_name,
      isActive: Boolean(user.isActive),
      companyId: user.companyId,
      company: user.company_id ? {
        id: user.company_id,
        name: user.company_name,
      } : null,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    }))

    return NextResponse.json({
      success: true,
      data: usersData,
      total: usersData.length,
    })
  } catch (error) {
    console.error("Error fetching users:", error)
    return NextResponse.json(
      { success: false, error: "Failed to fetch users" },
      { status: 500 }
    )
  }
}

/**
 * POST /api/superadmin/users
 * Create a new user (SuperAdmin can create users with any role in any company)
 */
export async function POST(req: NextRequest) {
  try {
    const session = await auth()

    // Only SuperAdmin can access
    if (!isSuperAdmin(session)) {
      return NextResponse.json(
        { success: false, error: "Unauthorized - SuperAdmin access required" },
        { status: 403 }
      )
    }

    const body = await req.json()
    const { email, name, role, department, password, companyId, isActive } = body

    // Validate required fields
    if (!email || !name || !role || !department || !password) {
      return NextResponse.json(
        { success: false, error: "Missing required fields: email, name, role, department, password" },
        { status: 400 }
      )
    }

    // Validate role
    const validRoles = ["SuperAdmin", "Admin", "Manager", "User"]
    if (!validRoles.includes(role)) {
      return NextResponse.json(
        { success: false, error: "Invalid role. Must be: SuperAdmin, Admin, Manager, or User" },
        { status: 400 }
      )
    }

    // Validate department
    const validDepartments = ["Marketing", "Conveyancing", "Litigation", "Accounts", "HR"]
    if (!validDepartments.includes(department)) {
      return NextResponse.json(
        { success: false, error: "Invalid department" },
        { status: 400 }
      )
    }

    // Check if email already exists
    const existingUser = await queryOne(
      'SELECT id FROM users WHERE email = ?',
      [email]
    )

    if (existingUser) {
      return NextResponse.json(
        { success: false, error: "Email already in use" },
        { status: 400 }
      )
    }

    // Get department ID by name
    const departmentRecord = await queryOne(
      'SELECT id FROM departments WHERE name = ? AND companyId = ?',
      [department, companyId ? parseInt(companyId) : null]
    )

    if (!departmentRecord && companyId) {
      return NextResponse.json(
        { success: false, error: "Department not found for this company" },
        { status: 400 }
      )
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10)

    // Insert user
    const userId = await insert(`
      INSERT INTO users (email, name, role, password, departmentId, companyId, isActive)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `, [
      email,
      name,
      role,
      hashedPassword,
      departmentRecord?.id || null,
      companyId ? parseInt(companyId) : null,
      isActive !== undefined ? isActive : true
    ])

    // Fetch created user with company info
    const newUser = await queryOne(`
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
        companies.id as company_id,
        companies.name as company_name,
        departments.name as department_name
      FROM users
      LEFT JOIN companies ON users.companyId = companies.id
      LEFT JOIN departments ON users.departmentId = departments.id
      WHERE users.id = ?
    `, [userId])

    // Remove password from response
    const userResponse = {
      id: newUser?.id,
      email: newUser?.email,
      name: newUser?.name,
      role: newUser?.role,
      department: newUser?.department_name,
      isActive: Boolean(newUser?.isActive),
      companyId: newUser?.companyId,
      company: newUser?.company_id ? {
        id: newUser.company_id,
        name: newUser.company_name,
      } : null,
      createdAt: newUser?.createdAt,
      updatedAt: newUser?.updatedAt,
    }

    return NextResponse.json({
      success: true,
      data: userResponse,
      message: "User created successfully",
    })
  } catch (error) {
    console.error("Error creating user:", error)
    return NextResponse.json(
      { success: false, error: "Failed to create user" },
      { status: 500 }
    )
  }
}
