import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { query } from "@/lib/db"

// GET /api/hr/department-performance - Get department performance comparison
export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const companyId = parseInt(session.user.companyId as string)
    const searchParams = req.nextUrl.searchParams
    const timeframe = searchParams.get("timeframe") || "month"

    // Get time range based on timeframe
    let dateFilter = ""
    switch (timeframe) {
      case "today":
        dateFilter = `AND DATE(al.createdAt) = CURDATE()`
        break
      case "week":
        dateFilter = `AND al.createdAt >= DATE_SUB(NOW(), INTERVAL 7 DAY)`
        break
      case "month":
        dateFilter = `AND al.createdAt >= DATE_SUB(NOW(), INTERVAL 30 DAY)`
        break
      case "quarter":
        dateFilter = `AND al.createdAt >= DATE_SUB(NOW(), INTERVAL 90 DAY)`
        break
      case "year":
        dateFilter = `AND al.createdAt >= DATE_SUB(NOW(), INTERVAL 365 DAY)`
        break
    }

    // Get department performance data
    const departments = await query(
      `SELECT
        d.id,
        d.name,
        d.color,
        d.headOfDepartment,
        COUNT(DISTINCT u.id) as totalStaff,
        COUNT(DISTINCT CASE WHEN al.id IS NOT NULL THEN u.id END) as activeStaff,
        COUNT(DISTINCT CASE WHEN u.lastActivity >= DATE_SUB(NOW(), INTERVAL 1 HOUR) THEN u.id END) as onlineNow,
        COUNT(DISTINCT al.id) as totalActivities,
        COALESCE(COUNT(DISTINCT al.id) / NULLIF(COUNT(DISTINCT u.id), 0), 0) as averageActivitiesPerUser,
        COUNT(DISTINCT CASE WHEN al.entityType = 'file' THEN al.entityId END) as filesHandled,
        COUNT(DISTINCT CASE WHEN al.entityType = 'file' AND al.action = 'completed' THEN al.entityId END) as completedFiles
      FROM departments d
      LEFT JOIN users u ON d.id = u.departmentId AND u.companyId = ?
      LEFT JOIN activity_logs al ON u.id = al.userId ${dateFilter}
      WHERE d.companyId = ?
      GROUP BY d.id, d.name, d.color, d.headOfDepartment
      HAVING totalStaff > 0
      ORDER BY totalActivities DESC`,
      [companyId, companyId]
    )

    // Calculate completion rate and performance score
    const maxActivities = Math.max(...departments.map((d: any) => d.totalActivities), 1)

    const departmentsWithMetrics = await Promise.all(
      departments.map(async (dept: any, index: number) => {
        const completionRate = dept.filesHandled > 0
          ? Math.round((dept.completedFiles / dept.filesHandled) * 100)
          : 0

        const performanceScore = Math.round((dept.totalActivities / maxActivities) * 100)

        // Get top performer for this department
        const topPerformerResult = await query(
          `SELECT u.name, COUNT(DISTINCT al.id) as activityCount
           FROM users u
           JOIN activity_logs al ON u.id = al.userId ${dateFilter}
           WHERE u.departmentId = ? AND u.companyId = ?
           GROUP BY u.id, u.name
           ORDER BY activityCount DESC
           LIMIT 1`,
          [dept.id, companyId]
        )

        const topPerformer = topPerformerResult[0] || null

        return {
          ...dept,
          averageActivitiesPerUser: Math.round(dept.averageActivitiesPerUser * 10) / 10,
          completionRate,
          performanceScore,
          ranking: index + 1,
          topPerformer
        }
      })
    )

    // Calculate summary
    const totalDepartments = departmentsWithMetrics.length
    const totalStaff = departmentsWithMetrics.reduce((sum: number, d: any) => sum + d.totalStaff, 0)
    const totalActivities = departmentsWithMetrics.reduce((sum: number, d: any) => sum + d.totalActivities, 0)
    const averageCompletionRate = departmentsWithMetrics.length > 0
      ? Math.round(
          departmentsWithMetrics.reduce((sum: number, d: any) => sum + d.completionRate, 0) /
          departmentsWithMetrics.length
        )
      : 0
    const topDepartment = departmentsWithMetrics[0]?.name || "N/A"

    return NextResponse.json({
      success: true,
      data: {
        departments: departmentsWithMetrics,
        summary: {
          totalDepartments,
          totalStaff,
          totalActivities,
          averageCompletionRate,
          topDepartment
        },
        timeframe
      }
    })
  } catch (error: any) {
    console.error("GET /api/hr/department-performance error:", error)
    return NextResponse.json(
      { error: error.message || "Failed to fetch department performance" },
      { status: 500 }
    )
  }
}
