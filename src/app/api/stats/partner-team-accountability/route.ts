import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { query } from "@/lib/db"

/**
 * GET /api/stats/partner-team-accountability
 *
 * Returns PIC/Manager-level accountability metrics for Partner dashboard
 *
 * Authorization: Partner, Admin, SuperAdmin only
 *
 * Returns:
 * - User name (PIC/Manager)
 * - Role
 * - Department
 * - Active files assigned
 * - Overdue files count
 * - Completed this month
 * - Avg response time (hours)
 * - Performance score (%)
 */
export async function GET(req: NextRequest) {
  try {
    const session = await auth()

    // Authorization check - Partner, Admin, or SuperAdmin only
    if (!session?.user?.role || !['Partner', 'Admin', 'SuperAdmin'].includes(session.user.role)) {
      return NextResponse.json(
        { success: false, error: "Unauthorized - Partner access required" },
        { status: 403 }
      )
    }

    const companyId = Number(session.user.companyId)

    // Query: Team member accountability metrics
    const teamAccountabilitySQL = `
      SELECT
        u.id AS userId,
        u.name AS userName,
        u.role AS userRole,
        d.name AS departmentName,
        d.color AS departmentColor,

        -- Active files assigned
        COUNT(DISTINCT CASE
          WHEN f.fileStatus = 'Active' AND f.deletedAt IS NULL
          THEN f.id
        END) AS activeFiles,

        -- Overdue files (files with overdue stages)
        COUNT(DISTINCT CASE
          WHEN fs.status = 'Overdue' AND f.deletedAt IS NULL
          THEN f.id
        END) AS overdueFiles,

        -- Completed this month
        COUNT(DISTINCT CASE
          WHEN f.fileStatus = 'Completed'
          AND f.dateClosedFile >= DATE_FORMAT(CURDATE(), '%Y-%m-01')
          AND f.deletedAt IS NULL
          THEN f.id
        END) AS completedThisMonth,

        -- Avg response time (hours between stage updates)
        ROUND(AVG(CASE
          WHEN fs.completedDate IS NOT NULL
          AND fs.startDate IS NOT NULL
          AND f.deletedAt IS NULL
          THEN TIMESTAMPDIFF(HOUR, fs.startDate, fs.completedDate)
        END), 1) AS avgResponseTimeHours,

        -- Total files for performance calculation
        COUNT(DISTINCT CASE
          WHEN f.deletedAt IS NULL
          THEN f.id
        END) AS totalFiles,

        -- Last activity timestamp
        MAX(u.lastActivity) AS lastActivity

      FROM users u
      LEFT JOIN departments d ON d.id = u.departmentId
      LEFT JOIN files f ON f.picId = u.id AND f.deletedAt IS NULL
      LEFT JOIN file_stages fs ON fs.fileId = f.id AND fs.deletedAt IS NULL
      WHERE u.companyId = ?
        AND u.role IN ('Manager', 'PIC')
        AND u.isActive = TRUE
        AND u.deletedAt IS NULL
      GROUP BY u.id, u.name, u.role, d.name, d.color
      ORDER BY activeFiles DESC, overdueFiles ASC;
    `

    const teamData = await query(teamAccountabilitySQL, [companyId])

    // Calculate performance score for each team member
    const teamMembers = teamData.map((member: any) => {
      // Performance score calculation:
      // - Base: 100%
      // - Deduct 5% for each overdue file
      // - Add 2% for each completed file this month (capped at +20%)
      // - Minimum score: 0%

      const overdueDeduction = (member.overdueFiles || 0) * 5
      const completionBonus = Math.min((member.completedThisMonth || 0) * 2, 20)
      const performanceScore = Math.max(0, 100 - overdueDeduction + completionBonus)

      return {
        userId: member.userId,
        userName: member.userName,
        userRole: member.userRole,
        departmentName: member.departmentName || 'N/A',
        departmentColor: member.departmentColor || '#6B7280',
        activeFiles: member.activeFiles || 0,
        overdueFiles: member.overdueFiles || 0,
        completedThisMonth: member.completedThisMonth || 0,
        avgResponseTimeHours: member.avgResponseTimeHours || 0,
        performanceScore: Math.round(performanceScore),
        lastActivity: member.lastActivity || null
      }
    })

    return NextResponse.json({
      success: true,
      data: teamMembers,
      lastUpdated: new Date().toISOString()
    })

  } catch (error: any) {
    console.error('[Partner Team Accountability API Error]', error)
    return NextResponse.json(
      { success: false, error: error.message || "Internal server error" },
      { status: 500 }
    )
  }
}
