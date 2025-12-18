import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { query } from "@/lib/db"

// GET /api/hr/kpi-reports - Get KPI reports with daily/weekly/monthly breakdowns
export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const companyId = parseInt(session.user.companyId as string)
    const searchParams = req.nextUrl.searchParams
    const period = searchParams.get("period") || "daily" // daily, weekly, monthly
    const days = parseInt(searchParams.get("days") || "30") // Last N days

    // Daily activity trends
    const dailyTrends = await query(
      `SELECT
        DATE(al.createdAt) as date,
        COUNT(DISTINCT al.userId) as activeUsers,
        COUNT(DISTINCT al.id) as totalActivities,
        COUNT(DISTINCT CASE WHEN al.entityType = 'file' THEN al.entityId END) as filesAccessed,
        COUNT(DISTINCT CASE WHEN al.action LIKE '%login%' THEN al.userId END) as logins
      FROM activity_logs al
      JOIN users u ON al.userId = u.id
      WHERE u.companyId = ? AND al.createdAt >= DATE_SUB(CURDATE(), INTERVAL ? DAY)
      GROUP BY DATE(al.createdAt)
      ORDER BY date DESC`,
      [companyId, days]
    )

    // Weekly aggregated metrics
    const weeklyMetrics = await query(
      `SELECT
        YEARWEEK(al.createdAt, 1) as week,
        MIN(DATE(al.createdAt)) as weekStart,
        MAX(DATE(al.createdAt)) as weekEnd,
        COUNT(DISTINCT al.userId) as activeUsers,
        COUNT(DISTINCT al.id) as totalActivities,
        COUNT(DISTINCT CASE WHEN al.entityType = 'file' THEN al.entityId END) as filesAccessed,
        AVG(COUNT(DISTINCT al.id)) OVER (ORDER BY YEARWEEK(al.createdAt, 1) ROWS BETWEEN 3 PRECEDING AND CURRENT ROW) as movingAverage
      FROM activity_logs al
      JOIN users u ON al.userId = u.id
      WHERE u.companyId = ? AND al.createdAt >= DATE_SUB(CURDATE(), INTERVAL 12 WEEK)
      GROUP BY YEARWEEK(al.createdAt, 1)
      ORDER BY week DESC`,
      [companyId]
    )

    // Monthly aggregated metrics
    const monthlyMetrics = await query(
      `SELECT
        DATE_FORMAT(al.createdAt, '%Y-%m') as month,
        COUNT(DISTINCT al.userId) as activeUsers,
        COUNT(DISTINCT al.id) as totalActivities,
        COUNT(DISTINCT CASE WHEN al.entityType = 'file' THEN al.entityId END) as filesAccessed,
        COUNT(DISTINCT CASE WHEN al.action = 'completed' THEN al.entityId END) as completedFiles
      FROM activity_logs al
      JOIN users u ON al.userId = u.id
      WHERE u.companyId = ? AND al.createdAt >= DATE_SUB(CURDATE(), INTERVAL 12 MONTH)
      GROUP BY DATE_FORMAT(al.createdAt, '%Y-%m')
      ORDER BY month DESC`,
      [companyId]
    )

    // Department performance distribution
    const departmentDistribution = await query(
      `SELECT
        d.name as department,
        d.color,
        COUNT(DISTINCT al.id) as totalActivities,
        COUNT(DISTINCT al.userId) as activeStaff
      FROM departments d
      LEFT JOIN users u ON d.id = u.departmentId AND u.companyId = ?
      LEFT JOIN activity_logs al ON u.id = al.userId AND al.createdAt >= DATE_SUB(NOW(), INTERVAL ? DAY)
      WHERE d.companyId = ?
      GROUP BY d.id, d.name, d.color
      HAVING totalActivities > 0
      ORDER BY totalActivities DESC`,
      [companyId, days, companyId]
    )

    // Peak performance hours (aggregated across selected period)
    const peakHours = await query(
      `SELECT
        HOUR(al.createdAt) as hour,
        COUNT(*) as activityCount,
        COUNT(DISTINCT al.userId) as uniqueUsers
      FROM activity_logs al
      JOIN users u ON al.userId = u.id
      WHERE u.companyId = ? AND al.createdAt >= DATE_SUB(NOW(), INTERVAL ? DAY)
      GROUP BY HOUR(al.createdAt)
      ORDER BY hour ASC`,
      [companyId, days]
    )

    // Top performing staff (for the period)
    const topPerformers = await query(
      `SELECT
        u.id,
        u.name,
        u.email,
        d.name as department,
        d.color as departmentColor,
        COUNT(DISTINCT al.id) as totalActivities,
        COUNT(DISTINCT CASE WHEN al.entityType = 'file' THEN al.entityId END) as filesHandled,
        COUNT(DISTINCT DATE(al.createdAt)) as activeDays
      FROM users u
      LEFT JOIN departments d ON u.departmentId = d.id
      LEFT JOIN activity_logs al ON u.id = al.userId AND al.createdAt >= DATE_SUB(NOW(), INTERVAL ? DAY)
      WHERE u.companyId = ? AND u.isActive = TRUE
      GROUP BY u.id, u.name, u.email, d.name, d.color
      HAVING totalActivities > 0
      ORDER BY totalActivities DESC
      LIMIT 10`,
      [days, companyId]
    )

    // Summary statistics
    const summary = await query(
      `SELECT
        COUNT(DISTINCT u.id) as totalStaff,
        COUNT(DISTINCT CASE WHEN u.isActive = TRUE THEN u.id END) as activeStaff,
        COUNT(DISTINCT CASE WHEN al.id IS NOT NULL THEN u.id END) as staffWithActivity,
        COUNT(DISTINCT al.id) as totalActivities,
        COUNT(DISTINCT CASE WHEN al.entityType = 'file' THEN al.entityId END) as uniqueFilesAccessed,
        COUNT(DISTINCT CASE WHEN al.action = 'completed' THEN al.entityId END) as completedFiles,
        AVG(dailyActivities.activityCount) as avgDailyActivities
      FROM users u
      LEFT JOIN activity_logs al ON u.id = al.userId AND al.createdAt >= DATE_SUB(NOW(), INTERVAL ? DAY)
      LEFT JOIN (
        SELECT DATE(createdAt) as date, COUNT(*) as activityCount
        FROM activity_logs al2
        JOIN users u2 ON al2.userId = u2.id
        WHERE u2.companyId = ? AND al2.createdAt >= DATE_SUB(NOW(), INTERVAL ? DAY)
        GROUP BY DATE(createdAt)
      ) dailyActivities ON TRUE
      WHERE u.companyId = ?`,
      [days, companyId, days, companyId]
    )

    return NextResponse.json({
      success: true,
      data: {
        summary: summary[0],
        dailyTrends,
        weeklyMetrics,
        monthlyMetrics,
        departmentDistribution,
        peakHours,
        topPerformers,
        period,
        days
      }
    })
  } catch (error: any) {
    console.error("GET /api/hr/kpi-reports error:", error)
    return NextResponse.json(
      { error: error.message || "Failed to fetch KPI reports" },
      { status: 500 }
    )
  }
}
