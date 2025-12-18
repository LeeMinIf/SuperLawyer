import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { query } from "@/lib/db"

// GET /api/hr/performance - Get staff performance data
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

    // Get performance data for all users
    const performers = await query(
      `SELECT
        u.id,
        u.name,
        u.email,
        u.role,
        d.name as department,
        d.color as departmentColor,
        COUNT(DISTINCT al.id) as totalActivities,
        COUNT(DISTINCT CASE WHEN al.entityType = 'file' THEN al.entityId END) as filesHandled,
        COUNT(DISTINCT CASE WHEN al.entityType = 'file' AND al.action = 'completed' THEN al.entityId END) as completedFiles,
        COALESCE(AVG(TIMESTAMPDIFF(HOUR, f.createdAt, al.createdAt)), 0) as averageResponseTime,
        MAX(al.createdAt) as lastActivity
      FROM users u
      LEFT JOIN departments d ON u.departmentId = d.id
      LEFT JOIN activity_logs al ON u.id = al.userId ${dateFilter}
      LEFT JOIN files f ON al.entityType = 'file' AND al.entityId = f.id
      WHERE u.companyId = ? AND u.isActive = TRUE
      GROUP BY u.id, u.name, u.email, u.role, d.name, d.color
      HAVING totalActivities > 0
      ORDER BY totalActivities DESC`,
      [companyId]
    )

    // Calculate performance scores and rankings
    const maxActivities = Math.max(...performers.map((p: any) => p.totalActivities), 1)
    const performersWithScores = performers.map((p: any, index: number) => ({
      ...p,
      ranking: index + 1,
      performanceScore: Math.round((p.totalActivities / maxActivities) * 100),
      averageResponseTime: Math.round(p.averageResponseTime)
    }))

    // Get summary data
    const topPerformer = performersWithScores[0]?.name || "N/A"
    const totalActivities = performersWithScores.reduce((sum: number, p: any) => sum + p.totalActivities, 0)
    const averageActivityPerUser = performersWithScores.length > 0
      ? totalActivities / performersWithScores.length
      : 0

    // Get most active day
    const mostActiveDayResult = await query(
      `SELECT DATE_FORMAT(createdAt, '%W') as dayName, COUNT(*) as count
       FROM activity_logs al
       JOIN users u ON al.userId = u.id
       WHERE u.companyId = ? ${dateFilter}
       GROUP BY dayName
       ORDER BY count DESC
       LIMIT 1`,
      [companyId]
    )
    const mostActiveDay = mostActiveDayResult[0]?.dayName || "N/A"

    // Get department comparison
    const departmentComparison = await query(
      `SELECT
        d.name as department,
        d.color,
        COUNT(DISTINCT al.id) as totalActivities,
        COUNT(DISTINCT u.id) as userCount,
        COALESCE(COUNT(DISTINCT al.id) / NULLIF(COUNT(DISTINCT u.id), 0), 0) as avgActivitiesPerUser
      FROM departments d
      LEFT JOIN users u ON d.id = u.departmentId AND u.companyId = ?
      LEFT JOIN activity_logs al ON u.id = al.userId ${dateFilter}
      WHERE d.companyId = ?
      GROUP BY d.id, d.name, d.color
      HAVING totalActivities > 0
      ORDER BY totalActivities DESC`,
      [companyId, companyId]
    )

    return NextResponse.json({
      success: true,
      data: {
        summary: {
          topPerformer,
          averageActivityPerUser: Math.round(averageActivityPerUser * 10) / 10,
          totalActivities,
          mostActiveDay
        },
        performers: performersWithScores,
        departmentComparison: departmentComparison.map((d: any) => ({
          ...d,
          avgActivitiesPerUser: Math.round(d.avgActivitiesPerUser * 10) / 10
        })),
        timeframe
      }
    })
  } catch (error: any) {
    console.error("GET /api/hr/performance error:", error)
    return NextResponse.json(
      { error: error.message || "Failed to fetch performance data" },
      { status: 500 }
    )
  }
}
