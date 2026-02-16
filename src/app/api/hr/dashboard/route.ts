import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { query, queryOne } from "@/lib/db"

// GET /api/hr/dashboard - Get HR dashboard data
export async function GET(req: NextRequest) {
  try {
    const session = await auth()

    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const companyId = parseInt(session.user.companyId as string)
    const searchParams = req.nextUrl.searchParams
    const timeframe = searchParams.get("timeframe") || "month" // today, week, month, year

    // Get time range based on timeframe
    let dateFilter = ""
    switch (timeframe) {
      case "today":
        dateFilter = `AND DATE(files.createdAt) = CURDATE()`
        break
      case "week":
        dateFilter = `AND files.createdAt >= DATE_SUB(NOW(), INTERVAL 7 DAY)`
        break
      case "month":
        dateFilter = `AND files.createdAt >= DATE_SUB(NOW(), INTERVAL 30 DAY)`
        break
      case "year":
        dateFilter = `AND files.createdAt >= DATE_SUB(NOW(), INTERVAL 365 DAY)`
        break
    }

    // Staff Overview
    const staffOverview = await queryOne<{
      totalStaff: number
      activeStaff: number
      inactiveStaff: number
    }>(`
      SELECT
        COUNT(*) as totalStaff,
        SUM(CASE WHEN isActive = TRUE THEN 1 ELSE 0 END) as activeStaff,
        SUM(CASE WHEN isActive = FALSE THEN 1 ELSE 0 END) as inactiveStaff
      FROM users
      WHERE companyId = ?
    `, [companyId])

    // Staff by Department
    const staffByDepartment = await query<{
      departmentId: number
      departmentName: string
      color: string
      totalStaff: number
      activeStaff: number
      picCount: number
      managerCount: number
    }>(`
      SELECT
        d.id as departmentId,
        d.name as departmentName,
        d.color,
        COUNT(DISTINCT u.id) as totalStaff,
        SUM(CASE WHEN u.isActive = TRUE THEN 1 ELSE 0 END) as activeStaff,
        SUM(CASE WHEN u.role = 'PIC' THEN 1 ELSE 0 END) as picCount,
        SUM(CASE WHEN u.role = 'Manager' THEN 1 ELSE 0 END) as managerCount
      FROM departments d
      LEFT JOIN users u ON d.id = u.departmentId AND u.companyId = ?
      WHERE d.companyId = ?
      GROUP BY d.id, d.name, d.color
      ORDER BY totalStaff DESC
    `, [companyId, companyId])

    // Staff by Role
    const staffByRole = await query<{
      role: string
      count: number
    }>(`
      SELECT
        role,
        COUNT(*) as count
      FROM users
      WHERE companyId = ? AND isActive = TRUE
      GROUP BY role
      ORDER BY count DESC
    `, [companyId])

    // PIC Performance (files assigned and completed)
    const picPerformance = await query<{
      id: number
      name: string
      email: string
      department: string
      departmentColor: string
      totalFiles: number
      completedFiles: number
      activeFiles: number
      completionRate: number
    }>(`
      SELECT
        u.id,
        u.name,
        u.email,
        d.name as department,
        d.color as departmentColor,
        COUNT(DISTINCT files.id) as totalFiles,
        SUM(CASE WHEN files.fileStatus = 'Completed' THEN 1 ELSE 0 END) as completedFiles,
        SUM(CASE WHEN files.fileStatus IN ('Active', 'In Progress', 'Pending') THEN 1 ELSE 0 END) as activeFiles,
        CASE
          WHEN COUNT(DISTINCT files.id) > 0 THEN
            ROUND((SUM(CASE WHEN files.fileStatus = 'Completed' THEN 1 ELSE 0 END) / COUNT(DISTINCT files.id)) * 100, 1)
          ELSE 0
        END as completionRate
      FROM users u
      LEFT JOIN departments d ON u.departmentId = d.id
      LEFT JOIN files ON files.picId = u.id AND files.deletedAt IS NULL
      LEFT JOIN clients ON files.clientId = clients.id AND clients.companyId = ?
      WHERE u.companyId = ?
        AND u.role = 'PIC'
        AND u.isActive = TRUE
      GROUP BY u.id, u.name, u.email, d.name, d.color
      ORDER BY totalFiles DESC
      LIMIT 20
    `, [companyId, companyId])

    // Top Performers (by completed files in timeframe)
    const topPerformers = await query<{
      id: number
      name: string
      department: string
      departmentColor: string
      completedFiles: number
      avgCompletionDays: number
    }>(`
      SELECT
        u.id,
        u.name,
        d.name as department,
        d.color as departmentColor,
        COUNT(DISTINCT files.id) as completedFiles,
        COALESCE(AVG(DATEDIFF(files.dateClosedFile, files.dof)), 0) as avgCompletionDays
      FROM users u
      LEFT JOIN departments d ON u.departmentId = d.id
      LEFT JOIN files ON files.picId = u.id
        AND files.deletedAt IS NULL
        AND files.fileStatus = 'Completed'
        ${dateFilter}
      LEFT JOIN clients ON files.clientId = clients.id AND clients.companyId = ?
      WHERE u.companyId = ?
        AND u.role = 'PIC'
        AND u.isActive = TRUE
      GROUP BY u.id, u.name, d.name, d.color
      HAVING completedFiles > 0
      ORDER BY completedFiles DESC
      LIMIT 10
    `, [companyId, companyId])

    // Workload Distribution
    const workloadDistribution = await query<{
      category: string
      count: number
    }>(`
      SELECT
        CASE
          WHEN fileCount = 0 THEN 'No Files'
          WHEN fileCount BETWEEN 1 AND 5 THEN '1-5 Files'
          WHEN fileCount BETWEEN 6 AND 10 THEN '6-10 Files'
          WHEN fileCount BETWEEN 11 AND 20 THEN '11-20 Files'
          ELSE '20+ Files'
        END as category,
        COUNT(*) as count
      FROM (
        SELECT
          u.id,
          COUNT(DISTINCT files.id) as fileCount
        FROM users u
        LEFT JOIN files ON files.picId = u.id
          AND files.deletedAt IS NULL
          AND files.fileStatus IN ('Active', 'In Progress', 'Pending')
        LEFT JOIN clients ON files.clientId = clients.id AND clients.companyId = ?
        WHERE u.companyId = ?
          AND u.role = 'PIC'
          AND u.isActive = TRUE
        GROUP BY u.id
      ) as workload
      GROUP BY category
      ORDER BY
        CASE category
          WHEN 'No Files' THEN 1
          WHEN '1-5 Files' THEN 2
          WHEN '6-10 Files' THEN 3
          WHEN '11-20 Files' THEN 4
          ELSE 5
        END
    `, [companyId, companyId])

    // Recent User Activity
    const recentActivity = await query<{
      id: number
      action: string
      entityType: string
      details: string
      createdAt: string
      userName: string
      department: string
      departmentColor: string
    }>(`
      SELECT
        al.id,
        al.action,
        al.entityType,
        al.details,
        al.createdAt,
        u.name as userName,
        d.name as department,
        d.color as departmentColor
      FROM activity_logs al
      JOIN users u ON al.userId = u.id
      LEFT JOIN departments d ON u.departmentId = d.id
      WHERE u.companyId = ?
      ORDER BY al.createdAt DESC
      LIMIT 15
    `, [companyId])

    // Files per Department (for HR overview)
    const filesPerDepartment = await query<{
      department: string
      color: string
      totalFiles: number
      activeFiles: number
      completedFiles: number
    }>(`
      SELECT
        d.name as department,
        d.color,
        COUNT(DISTINCT files.id) as totalFiles,
        SUM(CASE WHEN files.fileStatus IN ('Active', 'In Progress', 'Pending') THEN 1 ELSE 0 END) as activeFiles,
        SUM(CASE WHEN files.fileStatus = 'Completed' THEN 1 ELSE 0 END) as completedFiles
      FROM departments d
      LEFT JOIN users u ON d.id = u.departmentId AND u.companyId = ?
      LEFT JOIN files ON files.picId = u.id AND files.deletedAt IS NULL
      LEFT JOIN clients ON files.clientId = clients.id AND clients.companyId = ?
      WHERE d.companyId = ?
      GROUP BY d.id, d.name, d.color
      ORDER BY totalFiles DESC
    `, [companyId, companyId, companyId])

    // New staff this month
    const newStaffThisMonth = await query<{
      id: number
      name: string
      email: string
      role: string
      department: string
      departmentColor: string
      createdAt: string
    }>(`
      SELECT
        u.id,
        u.name,
        u.email,
        u.role,
        d.name as department,
        d.color as departmentColor,
        u.createdAt
      FROM users u
      LEFT JOIN departments d ON u.departmentId = d.id
      WHERE u.companyId = ?
        AND u.createdAt >= DATE_SUB(NOW(), INTERVAL 30 DAY)
      ORDER BY u.createdAt DESC
      LIMIT 10
    `, [companyId])

    return NextResponse.json({
      success: true,
      data: {
        staffOverview: {
          totalStaff: Number(staffOverview?.totalStaff) || 0,
          activeStaff: Number(staffOverview?.activeStaff) || 0,
          inactiveStaff: Number(staffOverview?.inactiveStaff) || 0,
        },
        staffByDepartment,
        staffByRole,
        picPerformance,
        topPerformers,
        workloadDistribution,
        recentActivity,
        filesPerDepartment,
        newStaffThisMonth,
        timeframe
      }
    })
  } catch (error: any) {
    console.error("GET /api/hr/dashboard error:", error)
    return NextResponse.json(
      { error: error.message || "Failed to fetch HR dashboard" },
      { status: 500 }
    )
  }
}
