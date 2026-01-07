import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { query, execute } from "@/lib/db"

// GET /api/hr/leave/applications - Get leave applications
export async function GET(req: NextRequest) {
  try {
    const session = await auth()

    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const companyId = parseInt(session.user.companyId as string)
    const searchParams = req.nextUrl.searchParams
    const status = searchParams.get("status") // Pending, Approved, Rejected, Cancelled
    const employeeId = searchParams.get("employeeId")

    let whereClause = "la.companyId = ?"
    const params: any[] = [companyId]

    if (status) {
      whereClause += " AND la.status = ?"
      params.push(status)
    }

    if (employeeId) {
      whereClause += " AND la.employeeId = ?"
      params.push(parseInt(employeeId))
    }

    const applications = await query(
      `SELECT
        la.id,
        la.employeeId,
        la.leaveTypeId,
        la.startDate,
        la.endDate,
        la.totalDays,
        la.leaveReason,
        la.status,
        la.approvedBy,
        la.approvedAt,
        la.rejectionReason,
        la.attachmentUrl,
        la.remarks,
        la.createdAt,

        -- Employee details
        e.fullName as employeeName,
        e.employeeNumber,
        u.email as employeeEmail,
        d.name as departmentName,
        d.color as departmentColor,

        -- Leave type details
        lt.name as leaveTypeName,
        lt.code as leaveTypeCode,
        lt.color as leaveTypeColor,
        lt.isPaid,

        -- Approver details
        approver.name as approverName

      FROM leave_applications la
      INNER JOIN employees e ON la.employeeId = e.id
      INNER JOIN users u ON e.userId = u.id
      LEFT JOIN departments d ON u.departmentId = d.id
      INNER JOIN leave_types lt ON la.leaveTypeId = lt.id
      LEFT JOIN users approver ON la.approvedBy = approver.id
      WHERE ${whereClause}
      ORDER BY la.createdAt DESC`,
      params
    )

    // Get summary statistics
    const summary = await query(
      `SELECT
        COUNT(*) as totalApplications,
        SUM(CASE WHEN status = 'Pending' THEN 1 ELSE 0 END) as pendingCount,
        SUM(CASE WHEN status = 'Approved' THEN 1 ELSE 0 END) as approvedCount,
        SUM(CASE WHEN status = 'Rejected' THEN 1 ELSE 0 END) as rejectedCount,
        AVG(totalDays) as avgDaysPerApplication
      FROM leave_applications
      WHERE companyId = ?`,
      [companyId]
    )

    // Convert numeric fields to numbers (MySQL returns them as strings)
    const transformedApplications = applications.map((app: any) => ({
      ...app,
      totalDays: parseFloat(app.totalDays) || 0,
    }))

    const transformedSummary = summary[0] ? {
      totalApplications: parseInt(summary[0].totalApplications) || 0,
      pendingCount: parseInt(summary[0].pendingCount) || 0,
      approvedCount: parseInt(summary[0].approvedCount) || 0,
      rejectedCount: parseInt(summary[0].rejectedCount) || 0,
      avgDaysPerApplication: parseFloat(summary[0].avgDaysPerApplication) || 0,
    } : {}

    return NextResponse.json({
      success: true,
      data: {
        applications: transformedApplications,
        summary: transformedSummary
      }
    })
  } catch (error: any) {
    console.error("GET /api/hr/leave/applications error:", error)
    return NextResponse.json(
      { error: error.message || "Failed to fetch leave applications" },
      { status: 500 }
    )
  }
}

// POST /api/hr/leave/applications - Create leave application
export async function POST(req: NextRequest) {
  try {
    const session = await auth()

    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const body = await req.json()
    const {
      employeeId,
      leaveTypeId,
      startDate,
      endDate,
      totalDays,
      leaveReason,
      attachmentUrl
    } = body

    const companyId = parseInt(session.user.companyId as string)

    // Insert leave application
    await execute(
      `INSERT INTO leave_applications
        (employeeId, leaveTypeId, startDate, endDate, totalDays, leaveReason, attachmentUrl, status, companyId)
      VALUES (?, ?, ?, ?, ?, ?, ?, 'Pending', ?)`,
      [employeeId, leaveTypeId, startDate, endDate, totalDays, leaveReason, attachmentUrl || null, companyId]
    )

    // Update leave balance (pending days)
    await execute(
      `UPDATE leave_balances
      SET pendingDays = pendingDays + ?,
          updatedAt = NOW()
      WHERE employeeId = ? AND leaveTypeId = ? AND year = YEAR(CURDATE())`,
      [totalDays, employeeId, leaveTypeId]
    )

    return NextResponse.json({
      success: true,
      message: "Leave application submitted successfully"
    })
  } catch (error: any) {
    console.error("POST /api/hr/leave/applications error:", error)
    return NextResponse.json(
      { error: error.message || "Failed to create leave application" },
      { status: 500 }
    )
  }
}
