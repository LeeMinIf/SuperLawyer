/**
 * Admin API - User Management (Company-Level)
 * GET /api/admin/users - List users within the admin's company
 * POST /api/admin/users - Create new user in the admin's company
 * Only accessible by Admin role (company-level)
 */

import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { isAdmin, canManageUsers } from "@/lib/rbac"
import bcrypt from "bcryptjs"

/**
 * GET /api/admin/users
 * Fetch all users within the admin's company
 */
export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    // Only Admin can access (not SuperAdmin, they use /api/superadmin/users)
    if (!canManageUsers(session) || !session?.user?.companyId) {
      return NextResponse.json(
        { success: false, error: "Unauthorized - Admin access required" },
        { status: 403 }
      )
    }

    const { searchParams } = new URL(req.url)
    const search = searchParams.get("search")
    const department = searchParams.get("department")

    // Build where clause - only users in this company
    const where: any = {
      companyId: session.user.companyId,
    }

    if (search) {
      where.OR = [
        { name: { contains: search } },
        { email: { contains: search } },
      ]
    }

    if (department) {
      where.department = department
    }

    // Fetch users
    const users = await prisma.user.findMany({
      where,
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
      orderBy: {
        createdAt: "desc",
      },
    })

    return NextResponse.json({
      success: true,
      data: users,
      total: users.length,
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
 * POST /api/admin/users
 * Create a new user in the admin's company
 */
export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    // Only Admin can create users
    if (!canManageUsers(session) || !session?.user?.companyId) {
      return NextResponse.json(
        { success: false, error: "Unauthorized - Admin access required" },
        { status: 403 }
      )
    }

    const body = await req.json()
    const { email, name, role, department, password } = body

    // Validate required fields
    if (!email || !name || !role || !department || !password) {
      return NextResponse.json(
        { success: false, error: "Missing required fields" },
        { status: 400 }
      )
    }

    // Validate role - Admin cannot create SuperAdmin
    const validRoles = ["Admin", "Manager", "User"]
    if (!validRoles.includes(role)) {
      return NextResponse.json(
        { success: false, error: "Invalid role. Admin can only create Admin, Manager, or User roles." },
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

    // Create user in the same company as the admin
    const newUser = await prisma.user.create({
      data: {
        email,
        name,
        role,
        department,
        password: hashedPassword,
        isActive: true,
        companyId: session.user.companyId,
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

    return NextResponse.json({
      success: true,
      data: newUser,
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
