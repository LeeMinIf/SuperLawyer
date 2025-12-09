/**
 * SuperAdmin API - User Management
 * GET /api/superadmin/users - List all users across all companies
 * POST /api/superadmin/users - Create new user (any role, any company)
 * Only accessible by SuperAdmin (RUBIX staff)
 */

import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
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
    const session = await getServerSession(authOptions)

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

    // Build where clause
    const where: any = {}

    if (companyId) {
      where.companyId = parseInt(companyId)
    }

    if (search) {
      where.OR = [
        { name: { contains: search } },
        { email: { contains: search } },
      ]
    }

    // Fetch users with company info
    const users = await prisma.user.findMany({
      where,
      include: {
        company: {
          select: {
            id: true,
            name: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    })

    // Remove password from response
    const usersData = users.map((user) => ({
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
    const session = await getServerSession(authOptions)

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
    const validDepartments = ["Marketing", "POT/POC", "Convey", "Litigation", "CO TAT", "Accounts", "HR"]
    if (!validDepartments.includes(department)) {
      return NextResponse.json(
        { success: false, error: "Invalid department" },
        { status: 400 }
      )
    }

    // Check if email already exists
    const existingUser = await prisma.user.findUnique({
      where: { email },
    })

    if (existingUser) {
      return NextResponse.json(
        { success: false, error: "Email already in use" },
        { status: 400 }
      )
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10)

    // Create user data
    const userData: any = {
      email,
      name,
      role,
      department,
      password: hashedPassword,
      isActive: isActive !== undefined ? isActive : true,
    }

    // Only add company if companyId is provided (SuperAdmin can have null companyId)
    if (companyId) {
      userData.company = {
        connect: { id: parseInt(companyId) }
      }
    }

    // Create user
    const newUser = await prisma.user.create({
      data: userData,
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
    const userResponse = {
      id: newUser.id,
      email: newUser.email,
      name: newUser.name,
      role: newUser.role,
      department: newUser.department,
      isActive: newUser.isActive,
      companyId: newUser.companyId,
      company: newUser.company,
      createdAt: newUser.createdAt,
      updatedAt: newUser.updatedAt,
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
