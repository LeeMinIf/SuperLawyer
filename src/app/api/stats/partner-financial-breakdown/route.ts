import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { query } from "@/lib/db"

/**
 * GET /api/stats/partner-financial-breakdown
 *
 * Returns comprehensive financial metrics for Partner dashboard
 *
 * Authorization: Partner, Admin, SuperAdmin only
 *
 * Returns:
 * - Monthly revenue trend (last 6 months)
 * - Revenue by department
 * - Payment status breakdown (Paid, Partial, Unpaid)
 * - Cash flow ageing analysis (0-30, 31-60, 61-90, 90+ days)
 * - Top revenue-generating file types
 * - Collection efficiency metrics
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

    // Query 1: Monthly revenue trend (last 6 months)
    const monthlyRevenueSQL = `
      SELECT
        DATE_FORMAT(fin.createdAt, '%Y-%m') AS month,
        DATE_FORMAT(fin.createdAt, '%b %Y') AS monthLabel,
        COALESCE(SUM(fin.paidToDate), 0) AS revenue,
        COALESCE(SUM(fin.totalQuotation), 0) AS totalQuoted,
        COALESCE(SUM(fin.balanceUnpaid), 0) AS unpaid
      FROM financials fin
      INNER JOIN files f ON f.id = fin.fileId
      WHERE f.companyId = ?
        AND fin.deletedAt IS NULL
        AND f.deletedAt IS NULL
        AND fin.createdAt >= DATE_SUB(CURDATE(), INTERVAL 6 MONTH)
      GROUP BY DATE_FORMAT(fin.createdAt, '%Y-%m'), DATE_FORMAT(fin.createdAt, '%b %Y')
      ORDER BY month ASC;
    `

    // Query 2: Revenue by department
    const revenueByDepartmentSQL = `
      SELECT
        d.name AS departmentName,
        d.color AS departmentColor,
        COALESCE(SUM(fin.paidToDate), 0) AS revenue,
        COALESCE(SUM(fin.totalQuotation), 0) AS totalQuoted,
        COUNT(DISTINCT f.id) AS fileCount
      FROM departments d
      LEFT JOIN users u ON u.departmentId = d.id AND u.deletedAt IS NULL
      LEFT JOIN files f ON f.picId = u.id AND f.deletedAt IS NULL
      LEFT JOIN financials fin ON fin.fileId = f.id AND fin.deletedAt IS NULL
      WHERE d.companyId = ?
        AND d.deletedAt IS NULL
      GROUP BY d.id, d.name, d.color
      HAVING revenue > 0
      ORDER BY revenue DESC;
    `

    // Query 3: Payment status breakdown
    const paymentStatusSQL = `
      SELECT
        CASE
          WHEN fin.balanceUnpaid = 0 THEN 'Paid'
          WHEN fin.balanceUnpaid > 0 AND fin.paidToDate > 0 THEN 'Partial'
          ELSE 'Unpaid'
        END AS status,
        COUNT(*) AS count,
        COALESCE(SUM(fin.paidToDate), 0) AS totalPaid,
        COALESCE(SUM(fin.balanceUnpaid), 0) AS totalUnpaid
      FROM financials fin
      INNER JOIN files f ON f.id = fin.fileId
      WHERE f.companyId = ?
        AND fin.deletedAt IS NULL
        AND f.deletedAt IS NULL
      GROUP BY status;
    `

    // Query 4: Cash flow ageing analysis
    const cashFlowAgeingSQL = `
      SELECT
        CASE
          WHEN DATEDIFF(CURDATE(), fin.createdAt) BETWEEN 0 AND 30 THEN '0-30 days'
          WHEN DATEDIFF(CURDATE(), fin.createdAt) BETWEEN 31 AND 60 THEN '31-60 days'
          WHEN DATEDIFF(CURDATE(), fin.createdAt) BETWEEN 61 AND 90 THEN '61-90 days'
          ELSE '90+ days'
        END AS ageRange,
        COUNT(*) AS count,
        COALESCE(SUM(fin.balanceUnpaid), 0) AS outstanding
      FROM financials fin
      INNER JOIN files f ON f.id = fin.fileId
      WHERE f.companyId = ?
        AND fin.balanceUnpaid > 0
        AND fin.deletedAt IS NULL
        AND f.deletedAt IS NULL
      GROUP BY ageRange
      ORDER BY FIELD(ageRange, '0-30 days', '31-60 days', '61-90 days', '90+ days');
    `

    // Query 5: Revenue by file type
    const revenueByFileTypeSQL = `
      SELECT
        f.fileType,
        COUNT(*) AS fileCount,
        COALESCE(SUM(fin.paidToDate), 0) AS revenue,
        COALESCE(AVG(fin.paidToDate), 0) AS avgRevenue
      FROM files f
      LEFT JOIN financials fin ON fin.fileId = f.id AND fin.deletedAt IS NULL
      WHERE f.companyId = ?
        AND f.deletedAt IS NULL
      GROUP BY f.fileType
      HAVING revenue > 0
      ORDER BY revenue DESC;
    `

    // Query 6: Collection efficiency (last 30 days)
    const collectionEfficiencySQL = `
      SELECT
        COUNT(DISTINCT CASE WHEN fin.balanceUnpaid = 0 THEN fin.id END) AS fullyPaidCount,
        COUNT(DISTINCT fin.id) AS totalInvoices,
        COALESCE(SUM(fin.paidToDate), 0) AS totalCollected,
        COALESCE(SUM(fin.totalQuotation), 0) AS totalInvoiced
      FROM financials fin
      INNER JOIN files f ON f.id = fin.fileId
      WHERE f.companyId = ?
        AND fin.createdAt >= DATE_SUB(CURDATE(), INTERVAL 30 DAY)
        AND fin.deletedAt IS NULL
        AND f.deletedAt IS NULL;
    `

    // Execute all queries in parallel
    const [
      monthlyRevenueData,
      revenueByDepartmentData,
      paymentStatusData,
      cashFlowAgeingData,
      revenueByFileTypeData,
      collectionEfficiencyData
    ] = await Promise.all([
      query(monthlyRevenueSQL, [companyId]),
      query(revenueByDepartmentSQL, [companyId]),
      query(paymentStatusSQL, [companyId]),
      query(cashFlowAgeingSQL, [companyId]),
      query(revenueByFileTypeSQL, [companyId]),
      query(collectionEfficiencySQL, [companyId])
    ])

    // Process monthly revenue data
    const monthlyRevenue = (monthlyRevenueData as any[]).map((row: any) => ({
      month: row.monthLabel,
      revenue: parseFloat(String(row.revenue || 0)),
      quoted: parseFloat(String(row.totalQuoted || 0)),
      unpaid: parseFloat(String(row.unpaid || 0))
    }))

    // Process revenue by department
    const revenueByDepartment = (revenueByDepartmentData as any[]).map((row: any) => ({
      departmentName: row.departmentName,
      departmentColor: row.departmentColor || '#6B7280',
      revenue: parseFloat(String(row.revenue || 0)),
      totalQuoted: parseFloat(String(row.totalQuoted || 0)),
      fileCount: row.fileCount || 0
    }))

    // Process payment status breakdown
    const paymentStatus = (paymentStatusData as any[]).map((row: any) => ({
      status: row.status,
      count: row.count || 0,
      totalPaid: parseFloat(String(row.totalPaid || 0)),
      totalUnpaid: parseFloat(String(row.totalUnpaid || 0))
    }))

    // Process cash flow ageing
    const cashFlowAgeing = (cashFlowAgeingData as any[]).map((row: any) => ({
      ageRange: row.ageRange,
      count: row.count || 0,
      outstanding: parseFloat(String(row.outstanding || 0))
    }))

    // Process revenue by file type
    const revenueByFileType = (revenueByFileTypeData as any[]).map((row: any) => ({
      fileType: row.fileType,
      fileCount: row.fileCount || 0,
      revenue: parseFloat(String(row.revenue || 0)),
      avgRevenue: parseFloat(String(row.avgRevenue || 0))
    }))

    // Process collection efficiency
    const efficiency = collectionEfficiencyData[0] || {}
    const totalCollected = parseFloat(String(efficiency.totalCollected || 0))
    const totalInvoiced = parseFloat(String(efficiency.totalInvoiced || 0))
    const collectionRate = totalInvoiced > 0
      ? ((totalCollected / totalInvoiced) * 100).toFixed(1)
      : '0.0'
    const fullyPaidRate = efficiency.totalInvoices > 0
      ? ((efficiency.fullyPaidCount / efficiency.totalInvoices) * 100).toFixed(1)
      : '0.0'

    const collectionEfficiency = {
      fullyPaidCount: efficiency.fullyPaidCount || 0,
      totalInvoices: efficiency.totalInvoices || 0,
      totalCollected,
      totalInvoiced,
      collectionRate: parseFloat(collectionRate),
      fullyPaidRate: parseFloat(fullyPaidRate)
    }

    return NextResponse.json({
      success: true,
      data: {
        monthlyRevenue,
        revenueByDepartment,
        paymentStatus,
        cashFlowAgeing,
        revenueByFileType,
        collectionEfficiency
      },
      lastUpdated: new Date().toISOString()
    })

  } catch (error: any) {
    console.error('[Partner Financial Breakdown API Error]', error)
    return NextResponse.json(
      { success: false, error: error.message || "Internal server error" },
      { status: 500 }
    )
  }
}
