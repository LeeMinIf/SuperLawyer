import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
// NextAuth v5 - using auth() instead
import { query, insert, execute } from "@/lib/db"
import { buildSelectQuery } from "@/lib/query-builder"

export async function GET(req: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
    }

    const companyId = parseInt(session.user.companyId as string)
    const searchParams = req.nextUrl.searchParams
    const search = searchParams.get("search") || ""
    const departmentId = searchParams.get("departmentId")
    const employmentStatus = searchParams.get("employmentStatus")
    const page = parseInt(searchParams.get("page") || "1")
    const limit = parseInt(searchParams.get("limit") || "50")
    const offset = (page - 1) * limit

    // Build WHERE conditions
    let whereClause = `e.companyId = ${companyId}`
    const params: any[] = []

    if (search) {
      whereClause += ` AND (
        e.fullName LIKE ? OR
        e.employeeNumber LIKE ? OR
        e.icNumber LIKE ? OR
        e.jobTitle LIKE ?
      )`
      const searchTerm = `%${search}%`
      params.push(searchTerm, searchTerm, searchTerm, searchTerm)
    }

    if (departmentId) {
      whereClause += ` AND u.departmentId = ?`
      params.push(parseInt(departmentId))
    }

    if (employmentStatus) {
      whereClause += ` AND e.employmentStatus = ?`
      params.push(employmentStatus)
    }

    // Get employees with user and department info
    const employeesQuery = `
      SELECT
        e.*,
        u.id as userId,
        u.email,
        u.role,
        u.isActive as userIsActive,
        u.lastActivity,
        d.id as departmentId,
        d.name as departmentName,
        d.color as departmentColor
      FROM employees e
      LEFT JOIN users u ON e.userId = u.id
      LEFT JOIN departments d ON u.departmentId = d.id
      WHERE ${whereClause}
      ORDER BY e.createdAt DESC
      LIMIT ? OFFSET ?
    `
    const employees = await query(employeesQuery, [...params, limit, offset])

    // Get total count
    const countQuery = `
      SELECT COUNT(*) as total
      FROM employees e
      LEFT JOIN users u ON e.userId = u.id
      WHERE ${whereClause}
    `
    const countResult = await query(countQuery, params) as any[]
    const total = countResult[0]?.total || 0

    return NextResponse.json({
      success: true,
      data: {
        employees,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
        }
      }
    })

  } catch (error: any) {
    console.error("Error fetching employees:", error)
    return NextResponse.json(
      { success: false, error: error.message || "Failed to fetch employees" },
      { status: 500 }
    )
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
    }

    const role = session.user.role as string
    if (!['SuperAdmin', 'Admin', 'Manager'].includes(role)) {
      return NextResponse.json({ success: false, error: "Forbidden" }, { status: 403 })
    }

    const companyId = parseInt(session.user.companyId as string)
    const body = await req.json()

    const {
      userId,
      fullName,
      icNumber,
      dateOfBirth,
      gender,
      maritalStatus,
      nationality,
      employeeNumber,
      jobTitle,
      jobGrade,
      joinDate,
      confirmationDate,
      employmentStatus,
      basicSalary,
      emergencyContactName,
      emergencyContactRelationship,
      emergencyContactPhone,
      bankName,
      bankAccountNumber,
      epfNumber,
      socsoNumber,
      taxNumber,
    } = body

    // Validate required fields
    if (!fullName || !employeeNumber || !joinDate) {
      return NextResponse.json(
        { success: false, error: "Missing required fields: fullName, employeeNumber, joinDate" },
        { status: 400 }
      )
    }

    // Check if employee number already exists
    const existingEmployee = await query(
      'SELECT id FROM employees WHERE employeeNumber = ? AND companyId = ?',
      [employeeNumber, companyId]
    ) as any[]

    if (existingEmployee.length > 0) {
      return NextResponse.json(
        { success: false, error: "Employee number already exists" },
        { status: 400 }
      )
    }

    // Insert employee
    const insertQuery = `
      INSERT INTO employees (
        userId, fullName, icNumber, dateOfBirth, gender, maritalStatus, nationality,
        employeeNumber, jobTitle, jobGrade, joinDate, confirmationDate, employmentStatus,
        basicSalary, emergencyContactName, emergencyContactRelationship, emergencyContactPhone,
        bankName, bankAccountNumber, epfNumber, socsoNumber, taxNumber, companyId
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `

    const employeeId = await insert(insertQuery, [
      userId || null,
      fullName,
      icNumber || null,
      dateOfBirth || null,
      gender || null,
      maritalStatus || null,
      nationality || 'Malaysian',
      employeeNumber,
      jobTitle || null,
      jobGrade || null,
      joinDate,
      confirmationDate || null,
      employmentStatus || 'Probation',
      basicSalary || null,
      emergencyContactName || null,
      emergencyContactRelationship || null,
      emergencyContactPhone || null,
      bankName || null,
      bankAccountNumber || null,
      epfNumber || null,
      socsoNumber || null,
      taxNumber || null,
      companyId
    ])

    return NextResponse.json({
      success: true,
      data: { id: employeeId },
      message: "Employee created successfully"
    })

  } catch (error: any) {
    console.error("Error creating employee:", error)
    return NextResponse.json(
      { success: false, error: error.message || "Failed to create employee" },
      { status: 500 }
    )
  }
}
