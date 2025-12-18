import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { query } from "@/lib/db"

// GET /api/hr/active-staff - Get active staff monitoring data
export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const companyId = parseInt(session.user.companyId as string)

    // Get all staff with their activity data
    const staff = await query(
      `SELECT
        u.id,
        u.name,
        u.email,
        u.role,
        u.isActive,
        u.lastActivity,
        d.name as department,
        d.color as departmentColor,
        COUNT(DISTINCT al.id) as activityCount,
        CASE
          WHEN u.lastActivity >= DATE_SUB(NOW(), INTERVAL 1 HOUR) THEN TRUE
          ELSE FALSE
        END as isOnline
      FROM users u
      LEFT JOIN departments d ON u.departmentId = d.id
      LEFT JOIN activity_logs al ON u.id = al.userId AND DATE(al.createdAt) = CURDATE()
      WHERE u.companyId = ?
      GROUP BY u.id, u.name, u.email, u.role, u.isActive, u.lastActivity, d.name, d.color
      ORDER BY isOnline DESC, u.lastActivity DESC, u.name ASC`,
      [companyId]
    )

    return NextResponse.json({
      success: true,
      data: staff
    })
  } catch (error: any) {
    console.error("GET /api/hr/active-staff error:", error)
    return NextResponse.json(
      { error: error.message || "Failed to fetch active staff data" },
      { status: 500 }
    )
  }
}
