import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { query } from "@/lib/db"

// GET /api/hr/leave/balances - Get leave balances
export async function GET(req: NextRequest) {
  try {
    const session = await auth()

    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const companyId = parseInt(session.user.companyId as string)
    const searchParams = req.nextUrl.searchParams
    const employeeId = searchParams.get("employeeId")
    const year = searchParams.get("year") || new Date().getFullYear()

    let whereClause = "lb.companyId = ? AND lb.year = ?"
    const params: any[] = [companyId, year]

    if (employeeId) {
      whereClause += " AND lb.employeeId = ?"
      params.push(parseInt(employeeId))
    }

    const balances = await query(
      `SELECT
        lb.id,
        lb.employeeId,
        lb.leaveTypeId,
        lb.year,
        lb.entitlement,
        lb.used,
        lb.pending,
        lb.balance,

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
        lt.isPaid

      FROM leave_balances lb
      INNER JOIN employees e ON lb.employeeId = e.id
      INNER JOIN users u ON e.userId = u.id
      LEFT JOIN departments d ON u.departmentId = d.id
      INNER JOIN leave_types lt ON lb.leaveTypeId = lt.id
      WHERE ${whereClause}
      ORDER BY e.fullName, lt.name`,
      params
    )

    // Convert numeric fields to numbers (MySQL returns them as strings)
    const transformedBalances = balances.map((b: any) => ({
      ...b,
      year: parseInt(b.year) || 0,
      entitlement: parseFloat(b.entitlement) || 0,
      used: parseFloat(b.used) || 0,
      pending: parseFloat(b.pending) || 0,
      balance: parseFloat(b.balance) || 0,
    }))

    return NextResponse.json({
      success: true,
      data: transformedBalances
    })
  } catch (error: any) {
    console.error("GET /api/hr/leave/balances error:", error)
    return NextResponse.json(
      { error: error.message || "Failed to fetch leave balances" },
      { status: 500 }
    )
  }
}
