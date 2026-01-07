import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { query, queryOne, execute } from "@/lib/db"

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth()
    if (!session?.user) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
    }

    const companyId = parseInt(session.user.companyId as string)
    const { id } = await params;
    const employeeId = parseInt(id)

    const employeeQuery = `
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
      WHERE e.id = ? AND e.companyId = ?
    `

    const employee = await queryOne(employeeQuery, [employeeId, companyId])

    if (!employee) {
      return NextResponse.json(
        { success: false, error: "Employee not found" },
        { status: 404 }
      )
    }

    return NextResponse.json({
      success: true,
      data: employee
    })

  } catch (error: any) {
    console.error("Error fetching employee:", error)
    return NextResponse.json(
      { success: false, error: error.message || "Failed to fetch employee" },
      { status: 500 }
    )
  }
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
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
    const { id } = await params;
    const employeeId = parseInt(id)
    const body = await req.json()

    // Verify employee exists and belongs to company
    const existing = await queryOne(
      'SELECT id FROM employees WHERE id = ? AND companyId = ?',
      [employeeId, companyId]
    )

    if (!existing) {
      return NextResponse.json(
        { success: false, error: "Employee not found" },
        { status: 404 }
      )
    }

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

    // Check if employee number is being changed and if it's unique
    if (employeeNumber) {
      const duplicate = await query(
        'SELECT id FROM employees WHERE employeeNumber = ? AND companyId = ? AND id != ?',
        [employeeNumber, companyId, employeeId]
      ) as any[]

      if (duplicate.length > 0) {
        return NextResponse.json(
          { success: false, error: "Employee number already exists" },
          { status: 400 }
        )
      }
    }

    // Update employee
    const updateQuery = `
      UPDATE employees SET
        userId = COALESCE(?, userId),
        fullName = COALESCE(?, fullName),
        icNumber = COALESCE(?, icNumber),
        dateOfBirth = COALESCE(?, dateOfBirth),
        gender = COALESCE(?, gender),
        maritalStatus = COALESCE(?, maritalStatus),
        nationality = COALESCE(?, nationality),
        employeeNumber = COALESCE(?, employeeNumber),
        jobTitle = COALESCE(?, jobTitle),
        jobGrade = COALESCE(?, jobGrade),
        joinDate = COALESCE(?, joinDate),
        confirmationDate = COALESCE(?, confirmationDate),
        employmentStatus = COALESCE(?, employmentStatus),
        basicSalary = COALESCE(?, basicSalary),
        emergencyContactName = COALESCE(?, emergencyContactName),
        emergencyContactRelationship = COALESCE(?, emergencyContactRelationship),
        emergencyContactPhone = COALESCE(?, emergencyContactPhone),
        bankName = COALESCE(?, bankName),
        bankAccountNumber = COALESCE(?, bankAccountNumber),
        epfNumber = COALESCE(?, epfNumber),
        socsoNumber = COALESCE(?, socsoNumber),
        taxNumber = COALESCE(?, taxNumber),
        updatedAt = CURRENT_TIMESTAMP
      WHERE id = ? AND companyId = ?
    `

    await execute(updateQuery, [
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
      employeeId,
      companyId
    ])

    return NextResponse.json({
      success: true,
      message: "Employee updated successfully"
    })

  } catch (error: any) {
    console.error("Error updating employee:", error)
    return NextResponse.json(
      { success: false, error: error.message || "Failed to update employee" },
      { status: 500 }
    )
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth()
    if (!session?.user) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
    }

    const role = session.user.role as string
    if (!['SuperAdmin', 'Admin'].includes(role)) {
      return NextResponse.json({ success: false, error: "Forbidden - Admin only" }, { status: 403 })
    }

    const companyId = parseInt(session.user.companyId as string)
    const { id } = await params;
    const employeeId = parseInt(id)

    // Verify employee exists and belongs to company
    const existing = await queryOne(
      'SELECT id FROM employees WHERE id = ? AND companyId = ?',
      [employeeId, companyId]
    )

    if (!existing) {
      return NextResponse.json(
        { success: false, error: "Employee not found" },
        { status: 404 }
      )
    }

    // Soft delete - mark as Resigned instead of actually deleting
    await execute(
      `UPDATE employees SET
        employmentStatus = 'Resigned',
        updatedAt = CURRENT_TIMESTAMP
      WHERE id = ? AND companyId = ?`,
      [employeeId, companyId]
    )

    return NextResponse.json({
      success: true,
      message: "Employee marked as resigned successfully"
    })

  } catch (error: any) {
    console.error("Error deleting employee:", error)
    return NextResponse.json(
      { success: false, error: error.message || "Failed to delete employee" },
      { status: 500 }
    )
  }
}
