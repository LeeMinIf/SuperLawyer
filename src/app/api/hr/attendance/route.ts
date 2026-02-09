import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { query, execute } from "@/lib/db"

// GET /api/hr/attendance - Get attendance records
export async function GET(req: NextRequest) {
  try {
    const session = await auth()

    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const companyId = parseInt(session.user.companyId as string)
    const searchParams = req.nextUrl.searchParams
    const employeeId = searchParams.get("employeeId")
    const startDate = searchParams.get("startDate") || new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
    const endDate = searchParams.get("endDate") || new Date().toISOString().split('T')[0]

    let whereClause = "a.companyId = ? AND a.attendanceDate BETWEEN ? AND ?"
    const params: any[] = [companyId, startDate, endDate]

    if (employeeId) {
      whereClause += " AND a.employeeId = ?"
      params.push(parseInt(employeeId))
    }

    const attendanceRecords = await query(
      `SELECT
        a.id,
        a.employeeId,
        a.attendanceDate,
        a.clockIn,
        a.clockOut,
        a.workHours,
        a.status,
        a.lateMinutes,
        a.earlyLeaveMinutes,
        a.clockInLocation,
        a.clockOutLocation,
        a.remarks,

        -- Employee details
        e.fullName as employeeName,
        e.employeeNumber,
        u.email as employeeEmail,
        d.name as departmentName,
        d.color as departmentColor

      FROM attendances a
      INNER JOIN employees e ON a.employeeId = e.id
      INNER JOIN users u ON e.userId = u.id
      LEFT JOIN departments d ON u.departmentId = d.id
      WHERE ${whereClause}
      ORDER BY a.attendanceDate DESC, a.clockIn DESC`,
      params
    )

    // Get summary statistics
    const summary = await query(
      `SELECT
        COUNT(*) as totalRecords,
        COUNT(DISTINCT a.employeeId) as uniqueEmployees,
        COUNT(DISTINCT a.attendanceDate) as totalDays,
        SUM(CASE WHEN a.status = 'Present' THEN 1 ELSE 0 END) as presentCount,
        SUM(CASE WHEN a.status = 'Late' THEN 1 ELSE 0 END) as lateCount,
        SUM(CASE WHEN a.status = 'Absent' THEN 1 ELSE 0 END) as absentCount,
        AVG(a.workHours) as avgWorkHours,
        SUM(a.lateMinutes) as totalLateMinutes
      FROM attendances a
      WHERE ${whereClause}`,
      params
    )

    // Convert numeric fields to numbers (MySQL returns them as strings)
    const transformedRecords = attendanceRecords.map((r: any) => ({
      ...r,
      workHours: r.workHours ? parseFloat(r.workHours) : null,
      lateMinutes: parseInt(r.lateMinutes) || 0,
      earlyLeaveMinutes: r.earlyLeaveMinutes ? parseInt(r.earlyLeaveMinutes) : null,
    }))

    const transformedSummary = summary[0] ? {
      totalRecords: parseInt(summary[0].totalRecords) || 0,
      uniqueEmployees: parseInt(summary[0].uniqueEmployees) || 0,
      totalDays: parseInt(summary[0].totalDays) || 0,
      presentCount: parseInt(summary[0].presentCount) || 0,
      lateCount: parseInt(summary[0].lateCount) || 0,
      absentCount: parseInt(summary[0].absentCount) || 0,
      avgWorkHours: parseFloat(summary[0].avgWorkHours) || 0,
      totalLateMinutes: parseInt(summary[0].totalLateMinutes) || 0,
    } : {}

    return NextResponse.json({
      success: true,
      data: {
        records: transformedRecords,
        summary: transformedSummary
      }
    })
  } catch (error: any) {
    console.error("GET /api/hr/attendance error:", error)
    return NextResponse.json(
      { error: error.message || "Failed to fetch attendance records" },
      { status: 500 }
    )
  }
}

// POST /api/hr/attendance - Clock in/out
export async function POST(req: NextRequest) {
  try {
    const session = await auth()

    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const body = await req.json()
    const { employeeId, action, location } = body // action: 'clockIn' or 'clockOut'

    const companyId = parseInt(session.user.companyId as string)
    const now = new Date()
    const today = now.toISOString().split('T')[0]

    if (action === 'clockIn') {
      // Check if already clocked in today
      const existing = await query(
        `SELECT id FROM attendances WHERE employeeId = ? AND attendanceDate = ?`,
        [employeeId, today]
      )

      if (existing.length > 0) {
        return NextResponse.json(
          { error: "Already clocked in today" },
          { status: 400 }
        )
      }

      // Calculate if late (after 9:00 AM)
      const hour = now.getHours()
      const minutes = now.getMinutes()
      const totalMinutes = hour * 60 + minutes
      const nineAM = 9 * 60
      const lateMinutes = Math.max(0, totalMinutes - nineAM)

      await execute(
        `INSERT INTO attendances
          (employeeId, attendanceDate, clockIn, status, lateMinutes, clockInLocation, companyId)
        VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [employeeId, today, now, lateMinutes > 0 ? 'Late' : 'Present', lateMinutes, location, companyId]
      )
    } else if (action === 'clockOut') {
      await execute(
        `UPDATE attendances
        SET clockOut = ?, clockOutLocation = ?, updatedAt = NOW()
        WHERE employeeId = ? AND attendanceDate = ? AND clockOut IS NULL`,
        [now, location, employeeId, today]
      )
    }

    return NextResponse.json({
      success: true,
      message: `${action === 'clockIn' ? 'Clocked in' : 'Clocked out'} successfully`
    })
  } catch (error: any) {
    console.error("POST /api/hr/attendance error:", error)
    return NextResponse.json(
      { error: error.message || "Failed to record attendance" },
      { status: 500 }
    )
  }
}
