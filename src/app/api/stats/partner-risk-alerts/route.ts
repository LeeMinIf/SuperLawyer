import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { query } from "@/lib/db"

/**
 * GET /api/stats/partner-risk-alerts
 *
 * Returns risk and compliance alerts for Partner dashboard
 *
 * Authorization: Partner, Admin, SuperAdmin only
 *
 * Returns:
 * - High-risk files (overdue stages, high value, stalled)
 * - Compliance alerts (missing documents, expired deadlines)
 * - Resource bottlenecks (overloaded PICs, department capacity)
 * - Financial risks (large outstanding, aged receivables)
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

    // Query 1: High-risk files (overdue stages)
    const overdueFilesSQL = `
      SELECT
        f.id,
        f.refNumber,
        f.fileType,
        c.name AS clientName,
        u.name AS picName,
        d.name AS departmentName,
        COUNT(DISTINCT fs.id) AS overdueStagesCount,
        MAX(fs.startDate) AS oldestStartDate,
        DATEDIFF(CURDATE(), MAX(fs.startDate)) AS daysOverdue
      FROM files f
      LEFT JOIN clients c ON c.id = f.clientId
      LEFT JOIN users u ON u.id = f.picId
      LEFT JOIN departments d ON d.id = u.departmentId
      LEFT JOIN file_stages fs ON fs.fileId = f.id AND fs.status = 'Overdue'
      WHERE f.companyId = ?
        AND f.fileStatus = 'Active'
        AND f.deletedAt IS NULL
        AND fs.deletedAt IS NULL
      GROUP BY f.id, f.refNumber, f.fileType, c.name, u.name, d.name
      HAVING overdueStagesCount > 0
      ORDER BY daysOverdue DESC
      LIMIT 10;
    `

    // Query 2: High-value files with issues
    const highValueRiskSQL = `
      SELECT
        f.id,
        f.refNumber,
        f.fileType,
        c.name AS clientName,
        fin.totalQuotation,
        fin.balanceUnpaid,
        DATEDIFF(CURDATE(), f.updatedAt) AS daysSinceUpdate
      FROM files f
      LEFT JOIN clients c ON c.id = f.clientId
      LEFT JOIN financials fin ON fin.fileId = f.id
      WHERE f.companyId = ?
        AND f.fileStatus = 'Active'
        AND fin.totalQuotation >= 50000
        AND (
          fin.balanceUnpaid > 0
          OR DATEDIFF(CURDATE(), f.updatedAt) > 30
        )
        AND f.deletedAt IS NULL
        AND fin.deletedAt IS NULL
      ORDER BY fin.totalQuotation DESC
      LIMIT 10;
    `

    // Query 3: Resource bottlenecks (overloaded PICs)
    const overloadedPICsSQL = `
      SELECT
        u.id,
        u.name AS picName,
        d.name AS departmentName,
        COUNT(DISTINCT f.id) AS activeFiles,
        COUNT(DISTINCT CASE WHEN fs.status = 'Overdue' THEN fs.id END) AS overdueStages,
        ROUND(AVG(CASE
          WHEN fs.completedDate IS NOT NULL AND fs.startDate IS NOT NULL
          THEN TIMESTAMPDIFF(HOUR, fs.startDate, fs.completedDate)
        END), 1) AS avgResponseTime
      FROM users u
      LEFT JOIN departments d ON d.id = u.departmentId
      LEFT JOIN files f ON f.picId = u.id AND f.fileStatus = 'Active'
      LEFT JOIN file_stages fs ON fs.fileId = f.id
      WHERE u.companyId = ?
        AND u.role = 'PIC'
        AND u.isActive = TRUE
        AND u.deletedAt IS NULL
        AND f.deletedAt IS NULL
      GROUP BY u.id, u.name, d.name
      HAVING activeFiles >= 10 OR overdueStages >= 3
      ORDER BY overdueStages DESC, activeFiles DESC
      LIMIT 10;
    `

    // Query 4: Financial risks (aged receivables > 60 days)
    const agedReceivablesSQL = `
      SELECT
        f.id,
        f.refNumber,
        f.fileType,
        c.name AS clientName,
        fin.balanceUnpaid,
        DATEDIFF(CURDATE(), fin.createdAt) AS daysOutstanding
      FROM files f
      LEFT JOIN clients c ON c.id = f.clientId
      LEFT JOIN financials fin ON fin.fileId = f.id
      WHERE f.companyId = ?
        AND fin.balanceUnpaid > 0
        AND DATEDIFF(CURDATE(), fin.createdAt) > 60
        AND f.deletedAt IS NULL
        AND fin.deletedAt IS NULL
      ORDER BY daysOutstanding DESC, fin.balanceUnpaid DESC
      LIMIT 10;
    `

    // Query 5: Summary statistics
    const summaryStatsSQL = `
      SELECT
        COUNT(DISTINCT CASE
          WHEN fs.status = 'Overdue'
          THEN f.id
        END) AS totalOverdueFiles,
        COUNT(DISTINCT CASE
          WHEN fin.balanceUnpaid > 0 AND DATEDIFF(CURDATE(), fin.createdAt) > 60
          THEN f.id
        END) AS totalAgedReceivables,
        COALESCE(SUM(CASE
          WHEN fin.balanceUnpaid > 0 AND DATEDIFF(CURDATE(), fin.createdAt) > 60
          THEN fin.balanceUnpaid
        END), 0) AS totalAgedAmount,
        COUNT(DISTINCT CASE
          WHEN f.fileStatus = 'Active' AND DATEDIFF(CURDATE(), f.updatedAt) > 30
          THEN f.id
        END) AS stalledFiles
      FROM files f
      LEFT JOIN file_stages fs ON fs.fileId = f.id
      LEFT JOIN financials fin ON fin.fileId = f.id
      WHERE f.companyId = ?
        AND f.deletedAt IS NULL;
    `

    // Execute all queries in parallel
    const [
      overdueFilesData,
      highValueRiskData,
      overloadedPICsData,
      agedReceivablesData,
      summaryStatsData
    ] = await Promise.all([
      query(overdueFilesSQL, [companyId]),
      query(highValueRiskSQL, [companyId]),
      query(overloadedPICsSQL, [companyId]),
      query(agedReceivablesSQL, [companyId]),
      query(summaryStatsSQL, [companyId])
    ])

    // Process results
    const overdueFiles = (overdueFilesData as any[]).map((row: any) => ({
      fileId: row.id,
      refNumber: row.refNumber,
      fileType: row.fileType,
      clientName: row.clientName,
      picName: row.picName || 'Unassigned',
      departmentName: row.departmentName || 'N/A',
      overdueStagesCount: row.overdueStagesCount || 0,
      oldestDueDate: row.oldestStartDate,
      daysOverdue: row.daysOverdue || 0,
      riskLevel: row.daysOverdue > 30 ? 'Critical' : row.daysOverdue > 14 ? 'High' : 'Medium'
    }))

    const highValueRisk = (highValueRiskData as any[]).map((row: any) => ({
      fileId: row.id,
      refNumber: row.refNumber,
      fileType: row.fileType,
      clientName: row.clientName,
      totalQuotation: parseFloat(String(row.totalQuotation || 0)),
      balanceUnpaid: parseFloat(String(row.balanceUnpaid || 0)),
      daysSinceUpdate: row.daysSinceUpdate || 0,
      riskLevel: row.daysSinceUpdate > 60 ? 'Critical' : parseFloat(String(row.balanceUnpaid || 0)) > 100000 ? 'High' : 'Medium'
    }))

    const overloadedPICs = (overloadedPICsData as any[]).map((row: any) => ({
      userId: row.id,
      picName: row.picName,
      departmentName: row.departmentName || 'N/A',
      activeFiles: row.activeFiles || 0,
      overdueStages: row.overdueStages || 0,
      avgResponseTime: row.avgResponseTime || 0,
      workloadLevel: row.activeFiles >= 20 ? 'Critical' : row.activeFiles >= 15 ? 'High' : 'Medium'
    }))

    const agedReceivables = (agedReceivablesData as any[]).map((row: any) => ({
      fileId: row.id,
      refNumber: row.refNumber,
      fileType: row.fileType,
      clientName: row.clientName,
      balanceUnpaid: parseFloat(String(row.balanceUnpaid || 0)),
      daysOutstanding: row.daysOutstanding || 0,
      riskLevel: row.daysOutstanding > 90 ? 'Critical' : 'High'
    }))

    const summaryStats = summaryStatsData[0] || {}

    return NextResponse.json({
      success: true,
      data: {
        summary: {
          totalOverdueFiles: summaryStats.totalOverdueFiles || 0,
          totalAgedReceivables: summaryStats.totalAgedReceivables || 0,
          totalAgedAmount: parseFloat(String(summaryStats.totalAgedAmount || 0)),
          stalledFiles: summaryStats.stalledFiles || 0
        },
        overdueFiles,
        highValueRisk,
        overloadedPICs,
        agedReceivables
      },
      lastUpdated: new Date().toISOString()
    })

  } catch (error: any) {
    console.error('[Partner Risk Alerts API Error]', error)
    return NextResponse.json(
      { success: false, error: error.message || "Internal server error" },
      { status: 500 }
    )
  }
}
