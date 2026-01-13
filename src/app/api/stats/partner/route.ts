/**
 * Partner Dashboard Statistics API
 * GET /api/stats/partner
 * Provides firm-wide statistics for Managing Partners (read-only oversight)
 *
 * Authorization: Partner, Admin, SuperAdmin roles only
 * Data Scope: Entire company (no department filtering)
 */

import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { query, queryOne } from "@/lib/db"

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

    // Partner must have a companyId (SuperAdmin excluded from this check)
    if (!session.user.companyId && session.user.role !== 'SuperAdmin') {
      return NextResponse.json(
        { success: false, error: "No company associated with user" },
        { status: 400 }
      )
    }

    const companyId = Number(session.user.companyId)

    // Execute all queries in parallel for optimal performance
    const [
      totalActiveFilesResult,
      filesAtRiskResult,
      monthlyRevenueResult,
      outstandingFeesResult,
      cashFlowResult,
      completionRateResult,
      avgTATResult
    ] = await Promise.all([
      // Query 1: Total Active Files
      queryOne<{ count: number }>(`
        SELECT COUNT(*) as count
        FROM files
        INNER JOIN clients ON files.clientId = clients.id
        WHERE clients.companyId = ?
          AND files.deletedAt IS NULL
          AND clients.deletedAt IS NULL
          AND files.fileStatus IN ('Active', 'In Progress', 'Pending')
      `, [companyId]),

      // Query 2: Files at Risk (overdue, inactive, or high-value without progress)
      queryOne<{ count: number }>(`
        SELECT COUNT(DISTINCT files.id) as count
        FROM files
        INNER JOIN clients ON files.clientId = clients.id
        LEFT JOIN file_stages ON files.id = file_stages.fileId
        LEFT JOIN financials ON files.financialId = financials.id
        WHERE clients.companyId = ?
          AND files.deletedAt IS NULL
          AND clients.deletedAt IS NULL
          AND files.fileStatus NOT IN ('Completed', 'Cancelled')
          AND (
            file_stages.status = 'Overdue'
            OR files.updatedAt < DATE_SUB(NOW(), INTERVAL 30 DAY)
            OR (financials.totalQuotation > 50000 AND files.currentStageId IS NULL)
          )
      `, [companyId]),

      // Query 3: Monthly Revenue (collected this month)
      queryOne<{ revenue: number }>(`
        SELECT COALESCE(SUM(financials.paidToDate), 0) as revenue
        FROM files
        INNER JOIN clients ON files.clientId = clients.id
        LEFT JOIN financials ON files.financialId = financials.id
        WHERE clients.companyId = ?
          AND files.deletedAt IS NULL
          AND clients.deletedAt IS NULL
          AND MONTH(financials.updatedAt) = MONTH(CURRENT_DATE)
          AND YEAR(financials.updatedAt) = YEAR(CURRENT_DATE)
      `, [companyId]),

      // Query 4: Outstanding Fees (total unpaid)
      queryOne<{ outstanding: number }>(`
        SELECT COALESCE(SUM(financials.balanceUnpaid), 0) as outstanding
        FROM files
        INNER JOIN clients ON files.clientId = clients.id
        LEFT JOIN financials ON files.financialId = financials.id
        WHERE clients.companyId = ?
          AND files.deletedAt IS NULL
          AND clients.deletedAt IS NULL
          AND financials.balanceUnpaid > 0
      `, [companyId]),

      // Query 5: Cash Flow by Ageing Buckets (0-30, 31-60, 61-90, >90 days)
      queryOne<{
        outstanding_0_30: number,
        outstanding_31_60: number,
        outstanding_61_90: number,
        outstanding_90_plus: number
      }>(`
        SELECT
          COALESCE(SUM(CASE WHEN DATEDIFF(NOW(), financials.updatedAt) <= 30 THEN financials.balanceUnpaid ELSE 0 END), 0) as outstanding_0_30,
          COALESCE(SUM(CASE WHEN DATEDIFF(NOW(), financials.updatedAt) BETWEEN 31 AND 60 THEN financials.balanceUnpaid ELSE 0 END), 0) as outstanding_31_60,
          COALESCE(SUM(CASE WHEN DATEDIFF(NOW(), financials.updatedAt) BETWEEN 61 AND 90 THEN financials.balanceUnpaid ELSE 0 END), 0) as outstanding_61_90,
          COALESCE(SUM(CASE WHEN DATEDIFF(NOW(), financials.updatedAt) > 90 THEN financials.balanceUnpaid ELSE 0 END), 0) as outstanding_90_plus
        FROM files
        INNER JOIN clients ON files.clientId = clients.id
        LEFT JOIN financials ON files.financialId = financials.id
        WHERE clients.companyId = ?
          AND files.deletedAt IS NULL
          AND clients.deletedAt IS NULL
          AND financials.balanceUnpaid > 0
      `, [companyId]),

      // Query 6: Completion Rate (% completed vs total)
      queryOne<{ total: number, completed: number }>(`
        SELECT
          COUNT(*) as total,
          SUM(CASE WHEN files.fileStatus = 'Completed' THEN 1 ELSE 0 END) as completed
        FROM files
        INNER JOIN clients ON files.clientId = clients.id
        WHERE clients.companyId = ?
          AND files.deletedAt IS NULL
          AND clients.deletedAt IS NULL
      `, [companyId]),

      // Query 7: Average TAT (Turnaround Time in days)
      queryOne<{ avgTAT: number }>(`
        SELECT AVG(DATEDIFF(files.completionDate, files.dof)) as avgTAT
        FROM files
        INNER JOIN clients ON files.clientId = clients.id
        WHERE clients.companyId = ?
          AND files.deletedAt IS NULL
          AND clients.deletedAt IS NULL
          AND files.fileStatus = 'Completed'
          AND files.dof IS NOT NULL
          AND files.completionDate IS NOT NULL
      `, [companyId])
    ])

    // Calculate completion rate percentage
    const completionRate = completionRateResult?.total
      ? ((completionRateResult.completed / completionRateResult.total) * 100).toFixed(1)
      : '0.0'

    // Format response
    return NextResponse.json({
      success: true,
      data: {
        firmHealth: {
          totalActiveFiles: totalActiveFilesResult?.count || 0,
          filesAtRisk: filesAtRiskResult?.count || 0,
          monthlyRevenue: parseFloat((monthlyRevenueResult?.revenue || 0).toFixed(2)),
          outstandingFees: parseFloat((outstandingFeesResult?.outstanding || 0).toFixed(2)),
          cashFlow: {
            days_0_30: parseFloat((cashFlowResult?.outstanding_0_30 || 0).toFixed(2)),
            days_31_60: parseFloat((cashFlowResult?.outstanding_31_60 || 0).toFixed(2)),
            days_61_90: parseFloat((cashFlowResult?.outstanding_61_90 || 0).toFixed(2)),
            days_90_plus: parseFloat((cashFlowResult?.outstanding_90_plus || 0).toFixed(2))
          },
          completionRate: parseFloat(completionRate),
          avgTAT: Math.round(avgTATResult?.avgTAT || 0),
          // TODO: Add trend calculations (vs last month) in future enhancement
          trend: {
            revenue: "+0%",  // Placeholder
            files: "+0%",     // Placeholder
            tat: "0 days"     // Placeholder
          }
        },
        lastUpdated: new Date().toISOString()
      }
    })
  } catch (error: any) {
    console.error('[Partner Stats API Error]', error)
    return NextResponse.json(
      { success: false, error: error.message || "Internal server error" },
      { status: 500 }
    )
  }
}
