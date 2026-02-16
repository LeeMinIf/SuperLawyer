import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { query, queryOne } from "@/lib/db"

// GET /api/accounts/dashboard - Get accounts dashboard data
export async function GET(req: NextRequest) {
  try {
    const session = await auth()

    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const companyId = parseInt(session.user.companyId as string)
    const userRole = session.user.role
    const userId = session.user.id
    const searchParams = req.nextUrl.searchParams
    const year = parseInt(searchParams.get("year") || new Date().getFullYear().toString())

    // Build WHERE clause based on role
    const buildWhereClause = () => {
      const conditions = [
        "clients.companyId = ?",
        "files.deletedAt IS NULL",
        "YEAR(files.createdAt) = ?"
      ]
      const params: (number | string)[] = [companyId, year]

      // PIC only sees their assigned files
      if (userRole === "PIC") {
        conditions.push("files.picId = ?")
        params.push(userId as string)
      }

      return { where: conditions.join(" AND "), params }
    }

    const { where, params } = buildWhereClause()

    // Financial Summary
    const financialSummary = await queryOne<{
      totalQuotation: number
      totalPaid: number
      totalOutstanding: number
      totalFiles: number
    }>(`
      SELECT
        COALESCE(SUM(f.totalQuotation), 0) as totalQuotation,
        COALESCE(SUM(f.paidToDate), 0) as totalPaid,
        COALESCE(SUM(f.balanceUnpaid), 0) as totalOutstanding,
        COUNT(DISTINCT files.id) as totalFiles
      FROM files
      INNER JOIN clients ON files.clientId = clients.id
      LEFT JOIN financials f ON f.fileId = files.id
      WHERE ${where}
    `, params)

    // Collection Rate
    const collectionRate = financialSummary?.totalQuotation
      ? ((financialSummary.totalPaid / financialSummary.totalQuotation) * 100)
      : 0

    // Payment Status Breakdown
    const paymentStatus = await query<{
      status: string
      count: number
      totalAmount: number
    }>(`
      SELECT
        f.statusPayment as status,
        COUNT(*) as count,
        COALESCE(SUM(f.balanceUnpaid), 0) as totalAmount
      FROM files
      INNER JOIN clients ON files.clientId = clients.id
      LEFT JOIN financials f ON f.fileId = files.id
      WHERE ${where}
      GROUP BY f.statusPayment
      ORDER BY count DESC
    `, params)

    // Aging Report (Overdue breakdown)
    const agingReport = await query<{
      category: string
      count: number
      totalAmount: number
    }>(`
      SELECT
        CASE
          WHEN f.balanceUnpaid > 0 AND DATEDIFF(NOW(), files.createdAt) <= 30 THEN '0-30 days'
          WHEN f.balanceUnpaid > 0 AND DATEDIFF(NOW(), files.createdAt) <= 60 THEN '31-60 days'
          WHEN f.balanceUnpaid > 0 AND DATEDIFF(NOW(), files.createdAt) <= 90 THEN '61-90 days'
          WHEN f.balanceUnpaid > 0 AND DATEDIFF(NOW(), files.createdAt) > 90 THEN '90+ days'
          ELSE 'Fully Paid'
        END as category,
        COUNT(*) as count,
        COALESCE(SUM(f.balanceUnpaid), 0) as totalAmount
      FROM files
      INNER JOIN clients ON files.clientId = clients.id
      LEFT JOIN financials f ON f.fileId = files.id
      WHERE ${where}
      GROUP BY category
      ORDER BY
        CASE category
          WHEN '0-30 days' THEN 1
          WHEN '31-60 days' THEN 2
          WHEN '61-90 days' THEN 3
          WHEN '90+ days' THEN 4
          ELSE 5
        END
    `, params)

    // Monthly Revenue (current year)
    const monthlyRevenue = await query<{
      month: number
      monthName: string
      quotation: number
      collected: number
      outstanding: number
      files: number
    }>(`
      SELECT
        MONTH(files.createdAt) as month,
        DATE_FORMAT(files.createdAt, '%b') as monthName,
        COALESCE(SUM(f.totalQuotation), 0) as quotation,
        COALESCE(SUM(f.paidToDate), 0) as collected,
        COALESCE(SUM(f.balanceUnpaid), 0) as outstanding,
        COUNT(DISTINCT files.id) as files
      FROM files
      INNER JOIN clients ON files.clientId = clients.id
      LEFT JOIN financials f ON f.fileId = files.id
      WHERE ${where}
      GROUP BY MONTH(files.createdAt), DATE_FORMAT(files.createdAt, '%b')
      ORDER BY month
    `, params)

    // Files needing follow-up (outstanding > 0, overdue)
    const followUpFiles = await query<{
      id: number
      refNumber: string
      clientName: string
      fileType: string
      totalQuotation: number
      paidToDate: number
      balanceUnpaid: number
      daysOverdue: number
      pic: string
    }>(`
      SELECT
        files.id,
        files.refNumber,
        clients.name as clientName,
        files.fileType,
        COALESCE(f.totalQuotation, 0) as totalQuotation,
        COALESCE(f.paidToDate, 0) as paidToDate,
        COALESCE(f.balanceUnpaid, 0) as balanceUnpaid,
        DATEDIFF(NOW(), files.createdAt) as daysOverdue,
        COALESCE(u.name, 'Unassigned') as pic
      FROM files
      INNER JOIN clients ON files.clientId = clients.id
      LEFT JOIN financials f ON f.fileId = files.id
      LEFT JOIN users u ON files.picId = u.id
      WHERE ${where}
        AND f.balanceUnpaid > 0
      ORDER BY f.balanceUnpaid DESC
      LIMIT 20
    `, params)

    // Recent payments received
    const recentPayments = await query<{
      id: number
      refNumber: string
      clientName: string
      fileType: string
      paidToDate: number
      statusPayment: string
      updatedAt: string
    }>(`
      SELECT
        files.id,
        files.refNumber,
        clients.name as clientName,
        files.fileType,
        COALESCE(f.paidToDate, 0) as paidToDate,
        f.statusPayment,
        f.updatedAt
      FROM files
      INNER JOIN clients ON files.clientId = clients.id
      LEFT JOIN financials f ON f.fileId = files.id
      WHERE ${where}
        AND f.paidToDate > 0
      ORDER BY f.updatedAt DESC
      LIMIT 10
    `, params)

    // Revenue by File Type
    const revenueByFileType = await query<{
      fileType: string
      totalQuotation: number
      collected: number
      outstanding: number
      files: number
    }>(`
      SELECT
        files.fileType,
        COALESCE(SUM(f.totalQuotation), 0) as totalQuotation,
        COALESCE(SUM(f.paidToDate), 0) as collected,
        COALESCE(SUM(f.balanceUnpaid), 0) as outstanding,
        COUNT(DISTINCT files.id) as files
      FROM files
      INNER JOIN clients ON files.clientId = clients.id
      LEFT JOIN financials f ON f.fileId = files.id
      WHERE ${where}
      GROUP BY files.fileType
      ORDER BY totalQuotation DESC
    `, params)

    return NextResponse.json({
      success: true,
      data: {
        summary: {
          totalQuotation: Number(financialSummary?.totalQuotation) || 0,
          totalPaid: Number(financialSummary?.totalPaid) || 0,
          totalOutstanding: Number(financialSummary?.totalOutstanding) || 0,
          totalFiles: Number(financialSummary?.totalFiles) || 0,
          collectionRate: Math.round(collectionRate * 100) / 100
        },
        paymentStatus,
        agingReport,
        monthlyRevenue,
        followUpFiles,
        recentPayments,
        revenueByFileType,
        year
      }
    })
  } catch (error: any) {
    console.error("GET /api/accounts/dashboard error:", error)
    return NextResponse.json(
      { error: error.message || "Failed to fetch accounts dashboard" },
      { status: 500 }
    )
  }
}
