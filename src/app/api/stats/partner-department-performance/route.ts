import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { query } from "@/lib/db"

/**
 * GET /api/stats/partner-department-performance
 *
 * Returns department-level performance metrics for Partner dashboard
 *
 * Authorization: Partner, Admin, SuperAdmin only
 *
 * Returns:
 * - Department name
 * - Active files count
 * - Completed this month
 * - Files at risk (overdue stages)
 * - Avg TAT (days)
 * - Revenue this month
 * - Outstanding fees
 * - Completion rate (%)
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

    // Query: Department performance metrics
    const departmentPerformanceSQL = `
      SELECT
        d.id AS departmentId,
        d.name AS departmentName,
        d.color AS departmentColor,

        -- Active files count
        COUNT(DISTINCT CASE
          WHEN f.fileStatus = 'Active' AND f.deletedAt IS NULL
          THEN f.id
        END) AS activeFiles,

        -- Completed this month
        COUNT(DISTINCT CASE
          WHEN f.fileStatus = 'Completed'
          AND f.dateClosedFile >= DATE_FORMAT(CURDATE(), '%Y-%m-01')
          AND f.deletedAt IS NULL
          THEN f.id
        END) AS completedThisMonth,

        -- Files at risk (with overdue stages)
        COUNT(DISTINCT CASE
          WHEN fs.status = 'Overdue' AND f.deletedAt IS NULL
          THEN f.id
        END) AS filesAtRisk,

        -- Average TAT (days from DOF to completion)
        ROUND(AVG(CASE
          WHEN f.fileStatus = 'Completed'
          AND f.dof IS NOT NULL
          AND f.dateClosedFile IS NOT NULL
          AND f.deletedAt IS NULL
          THEN DATEDIFF(f.dateClosedFile, f.dof)
        END), 0) AS avgTAT,

        -- Revenue this month
        COALESCE(SUM(CASE
          WHEN fin.createdAt >= DATE_FORMAT(CURDATE(), '%Y-%m-01')
          AND fin.deletedAt IS NULL
          THEN fin.paidToDate
        END), 0) AS revenueThisMonth,

        -- Outstanding fees (balance unpaid)
        COALESCE(SUM(CASE
          WHEN f.fileStatus = 'Active' AND fin.deletedAt IS NULL
          THEN fin.balanceUnpaid
        END), 0) AS outstandingFees,

        -- Total files for completion rate calculation
        COUNT(DISTINCT CASE
          WHEN f.fileStatus IN ('Active', 'Completed') AND f.deletedAt IS NULL
          THEN f.id
        END) AS totalFiles

      FROM departments d
      LEFT JOIN users u ON u.departmentId = d.id AND u.deletedAt IS NULL
      LEFT JOIN files f ON f.picId = u.id AND f.deletedAt IS NULL
      LEFT JOIN file_stages fs ON fs.fileId = f.id AND fs.deletedAt IS NULL
      LEFT JOIN financials fin ON fin.fileId = f.id AND fin.deletedAt IS NULL
      WHERE d.companyId = ?
        AND d.deletedAt IS NULL
      GROUP BY d.id, d.name, d.color
      ORDER BY activeFiles DESC;
    `

    const departmentData = await query(departmentPerformanceSQL, [companyId])

    // Calculate completion rate for each department
    const departments = departmentData.map((dept: any) => {
      const completionRate = dept.totalFiles > 0
        ? ((dept.completedThisMonth / dept.totalFiles) * 100).toFixed(1)
        : '0.0'

      return {
        departmentId: dept.departmentId,
        departmentName: dept.departmentName,
        departmentColor: dept.departmentColor || '#6B7280',
        activeFiles: dept.activeFiles || 0,
        completedThisMonth: dept.completedThisMonth || 0,
        filesAtRisk: dept.filesAtRisk || 0,
        avgTAT: dept.avgTAT || 0,
        revenueThisMonth: parseFloat(String(dept.revenueThisMonth || 0)),
        outstandingFees: parseFloat(String(dept.outstandingFees || 0)),
        completionRate: parseFloat(completionRate)
      }
    })

    return NextResponse.json({
      success: true,
      data: departments,
      lastUpdated: new Date().toISOString()
    })

  } catch (error: any) {
    console.error('[Partner Department Performance API Error]', error)
    return NextResponse.json(
      { success: false, error: error.message || "Internal server error" },
      { status: 500 }
    )
  }
}
