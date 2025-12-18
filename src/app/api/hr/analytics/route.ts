import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { query } from "@/lib/db"

// GET /api/hr/analytics - Get HR analytics data
export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const companyId = parseInt(session.user.companyId as string)
    const searchParams = req.nextUrl.searchParams
    const timeframe = searchParams.get("timeframe") || "today" // today, week, month, year

    // Get time range based on timeframe
    let dateFilter = ""
    const now = new Date()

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
      case "year":
        dateFilter = `AND al.createdAt >= DATE_SUB(NOW(), INTERVAL 365 DAY)`
        break
    }

    // Get total active users
    const activeUsers = await query(
      `SELECT COUNT(DISTINCT u.id) as count
       FROM users u
       WHERE u.companyId = ? AND u.isActive = TRUE`,
      [companyId]
    )

    // Get active users in timeframe (users who performed actions)
    const activeInTimeframe = await query(
      `SELECT COUNT(DISTINCT al.userId) as count
       FROM activity_logs al
       JOIN users u ON al.userId = u.id
       WHERE u.companyId = ? ${dateFilter}`,
      [companyId]
    )

    // Get total activities in timeframe
    const totalActivities = await query(
      `SELECT COUNT(*) as count
       FROM activity_logs al
       JOIN users u ON al.userId = u.id
       WHERE u.companyId = ? ${dateFilter}`,
      [companyId]
    )

    // Get department breakdown
    const departmentStats = await query(
      `SELECT
        d.id,
        d.name as departmentName,
        d.color,
        COUNT(DISTINCT u.id) as totalStaff,
        COUNT(DISTINCT CASE WHEN u.lastActivity >= DATE_SUB(NOW(), INTERVAL 1 HOUR) THEN u.id END) as activeNow,
        COUNT(DISTINCT al.id) as activityCount
      FROM departments d
      LEFT JOIN users u ON d.id = u.departmentId AND u.companyId = ?
      LEFT JOIN activity_logs al ON u.id = al.userId ${dateFilter.replace('al.createdAt', 'al.createdAt')}
      WHERE d.companyId = ?
      GROUP BY d.id, d.name, d.color
      ORDER BY totalStaff DESC`,
      [companyId, companyId]
    )

    // Get top performers (most active users)
    const topPerformers = await query(
      `SELECT
        u.id,
        u.name,
        u.email,
        d.name as department,
        d.color as departmentColor,
        COUNT(DISTINCT al.id) as activityCount,
        MAX(al.createdAt) as lastActivity
      FROM users u
      LEFT JOIN departments d ON u.departmentId = d.id
      LEFT JOIN activity_logs al ON u.id = al.userId ${dateFilter.replace('al.createdAt', 'al.createdAt')}
      WHERE u.companyId = ? AND u.isActive = TRUE
      GROUP BY u.id, u.name, u.email, d.name, d.color
      ORDER BY activityCount DESC
      LIMIT 10`,
      [companyId]
    )

    // Get activity heatmap (hourly breakdown for today)
    const activityHeatmap = await query(
      `SELECT
        HOUR(al.createdAt) as hour,
        COUNT(*) as count
      FROM activity_logs al
      JOIN users u ON al.userId = u.id
      WHERE u.companyId = ? AND DATE(al.createdAt) = CURDATE()
      GROUP BY HOUR(al.createdAt)
      ORDER BY hour`,
      [companyId]
    )

    // Get activity by type
    const activityByType = await query(
      `SELECT
        al.action,
        COUNT(*) as count
      FROM activity_logs al
      JOIN users u ON al.userId = u.id
      WHERE u.companyId = ? ${dateFilter}
      GROUP BY al.action
      ORDER BY count DESC
      LIMIT 10`,
      [companyId]
    )

    // Get recent activities
    const recentActivities = await query(
      `SELECT
        al.id,
        al.action,
        al.entityType,
        al.details,
        al.createdAt,
        u.name as userName,
        u.email as userEmail,
        d.name as department,
        d.color as departmentColor
      FROM activity_logs al
      JOIN users u ON al.userId = u.id
      LEFT JOIN departments d ON u.departmentId = d.id
      WHERE u.companyId = ?
      ORDER BY al.createdAt DESC
      LIMIT 20`,
      [companyId]
    )

    return NextResponse.json({
      success: true,
      data: {
        summary: {
          totalActiveUsers: activeUsers[0]?.count || 0,
          activeInTimeframe: activeInTimeframe[0]?.count || 0,
          totalActivities: totalActivities[0]?.count || 0,
        },
        departments: departmentStats,
        topPerformers,
        activityHeatmap,
        activityByType,
        recentActivities,
        timeframe
      }
    })
  } catch (error: any) {
    console.error("GET /api/hr/analytics error:", error)
    return NextResponse.json(
      { error: error.message || "Failed to fetch HR analytics" },
      { status: 500 }
    )
  }
}
