import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { query } from "@/lib/db"

/**
 * GET /api/stats/partner-marketing-summary
 *
 * Returns marketing and growth metrics for Partner dashboard
 *
 * Authorization: Partner, Admin, SuperAdmin only
 *
 * Returns:
 * - Lead conversion metrics
 * - File source analysis (Internal/External introducers)
 * - Client acquisition trends
 * - Top introducers performance
 * - Growth rate comparison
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

    // Query 1: Monthly client acquisition (last 6 months)
    const clientAcquisitionSQL = `
      SELECT
        DATE_FORMAT(f.dof, '%b %Y') AS month,
        COUNT(DISTINCT c.id) AS newClients,
        COUNT(DISTINCT f.id) AS newFiles
      FROM files f
      LEFT JOIN clients c ON c.id = f.clientId
      WHERE f.companyId = ?
        AND f.dof >= DATE_SUB(CURDATE(), INTERVAL 6 MONTH)
        AND f.deletedAt IS NULL
        AND c.deletedAt IS NULL
      GROUP BY DATE_FORMAT(f.dof, '%Y-%m'), DATE_FORMAT(f.dof, '%b %Y')
      ORDER BY DATE_FORMAT(f.dof, '%Y-%m') ASC;
    `

    // Query 2: File source breakdown (fileFrom field)
    const fileSourceSQL = `
      SELECT
        COALESCE(f.fileFrom, 'Unknown') AS source,
        COUNT(DISTINCT f.id) AS fileCount,
        COUNT(DISTINCT f.clientId) AS clientCount
      FROM files f
      WHERE f.companyId = ?
        AND f.deletedAt IS NULL
      GROUP BY source
      ORDER BY fileCount DESC;
    `

    // Query 3: Top internal introducers
    const topIntroducersSQL = `
      SELECT
        COALESCE(f.internalIntroducer, 'Unknown') AS introducerName,
        COUNT(DISTINCT f.id) AS filesIntroduced,
        COUNT(DISTINCT f.clientId) AS clientsIntroduced,
        COALESCE(SUM(fin.paidToDate), 0) AS totalRevenue
      FROM files f
      LEFT JOIN financials fin ON fin.fileId = f.id AND fin.deletedAt IS NULL
      WHERE f.companyId = ?
        AND f.deletedAt IS NULL
      GROUP BY introducerName
      HAVING filesIntroduced > 0
      ORDER BY filesIntroduced DESC
      LIMIT 10;
    `

    // Query 4: Conversion rate (files to completed)
    const conversionRateSQL = `
      SELECT
        COUNT(DISTINCT CASE WHEN f.fileStatus = 'Active' THEN f.id END) AS activeFiles,
        COUNT(DISTINCT CASE WHEN f.fileStatus = 'Completed' THEN f.id END) AS completedFiles,
        COUNT(DISTINCT CASE WHEN f.fileStatus = 'Cancelled' THEN f.id END) AS cancelledFiles,
        COUNT(DISTINCT f.id) AS totalFiles
      FROM files f
      WHERE f.companyId = ?
        AND f.deletedAt IS NULL;
    `

    // Query 5: File type distribution (market demand)
    const fileTypeDistributionSQL = `
      SELECT
        f.fileType,
        COUNT(*) AS fileCount,
        COUNT(DISTINCT f.clientId) AS clientCount,
        COALESCE(SUM(fin.paidToDate), 0) AS totalRevenue
      FROM files f
      LEFT JOIN financials fin ON fin.fileId = f.id
      WHERE f.companyId = ?
        AND f.deletedAt IS NULL
      GROUP BY f.fileType
      ORDER BY fileCount DESC;
    `

    // Query 6: Growth rate comparison (current month vs last month)
    const growthRateSQL = `
      SELECT
        COUNT(DISTINCT CASE
          WHEN f.dof >= DATE_FORMAT(CURDATE(), '%Y-%m-01')
          THEN f.id
        END) AS currentMonthFiles,
        COUNT(DISTINCT CASE
          WHEN f.dof >= DATE_FORMAT(DATE_SUB(CURDATE(), INTERVAL 1 MONTH), '%Y-%m-01')
          AND f.dof < DATE_FORMAT(CURDATE(), '%Y-%m-01')
          THEN f.id
        END) AS lastMonthFiles,
        COUNT(DISTINCT CASE
          WHEN c.createdAt >= DATE_FORMAT(CURDATE(), '%Y-%m-01')
          THEN c.id
        END) AS currentMonthClients,
        COUNT(DISTINCT CASE
          WHEN c.createdAt >= DATE_FORMAT(DATE_SUB(CURDATE(), INTERVAL 1 MONTH), '%Y-%m-01')
          AND c.createdAt < DATE_FORMAT(CURDATE(), '%Y-%m-01')
          THEN c.id
        END) AS lastMonthClients
      FROM files f
      LEFT JOIN clients c ON c.id = f.clientId
      WHERE f.companyId = ?
        AND f.deletedAt IS NULL
        AND c.deletedAt IS NULL;
    `

    // Execute all queries in parallel
    const [
      clientAcquisitionData,
      fileSourceData,
      topIntroducersData,
      conversionRateData,
      fileTypeDistributionData,
      growthRateData
    ] = await Promise.all([
      query(clientAcquisitionSQL, [companyId]),
      query(fileSourceSQL, [companyId]),
      query(topIntroducersSQL, [companyId]),
      query(conversionRateSQL, [companyId]),
      query(fileTypeDistributionSQL, [companyId]),
      query(growthRateSQL, [companyId])
    ])

    // Process client acquisition trend
    const clientAcquisition = (clientAcquisitionData as any[]).map((row: any) => ({
      month: row.month,
      newClients: row.newClients || 0,
      newFiles: row.newFiles || 0
    }))

    // Process file source breakdown
    const fileSource = (fileSourceData as any[]).map((row: any) => ({
      source: row.source,
      fileCount: row.fileCount || 0,
      clientCount: row.clientCount || 0
    }))

    // Process top introducers
    const topIntroducers = (topIntroducersData as any[]).map((row: any) => ({
      introducerName: row.introducerName,
      filesIntroduced: row.filesIntroduced || 0,
      clientsIntroduced: row.clientsIntroduced || 0,
      totalRevenue: parseFloat(String(row.totalRevenue || 0))
    }))

    // Process conversion rate
    const conversion = conversionRateData[0] || {}
    const completionRate = conversion.totalFiles > 0
      ? ((conversion.completedFiles / conversion.totalFiles) * 100).toFixed(1)
      : '0.0'
    const cancellationRate = conversion.totalFiles > 0
      ? ((conversion.cancelledFiles / conversion.totalFiles) * 100).toFixed(1)
      : '0.0'

    const conversionMetrics = {
      activeFiles: conversion.activeFiles || 0,
      completedFiles: conversion.completedFiles || 0,
      cancelledFiles: conversion.cancelledFiles || 0,
      totalFiles: conversion.totalFiles || 0,
      completionRate: parseFloat(completionRate),
      cancellationRate: parseFloat(cancellationRate)
    }

    // Process file type distribution
    const fileTypeDistribution = (fileTypeDistributionData as any[]).map((row: any) => ({
      fileType: row.fileType,
      fileCount: row.fileCount || 0,
      clientCount: row.clientCount || 0,
      totalRevenue: parseFloat(String(row.totalRevenue || 0))
    }))

    // Process growth rate
    const growth = growthRateData[0] || {}
    const fileGrowthRate = growth.lastMonthFiles > 0
      ? (((growth.currentMonthFiles - growth.lastMonthFiles) / growth.lastMonthFiles) * 100).toFixed(1)
      : '0.0'
    const clientGrowthRate = growth.lastMonthClients > 0
      ? (((growth.currentMonthClients - growth.lastMonthClients) / growth.lastMonthClients) * 100).toFixed(1)
      : '0.0'

    const growthMetrics = {
      currentMonthFiles: growth.currentMonthFiles || 0,
      lastMonthFiles: growth.lastMonthFiles || 0,
      fileGrowthRate: parseFloat(fileGrowthRate),
      currentMonthClients: growth.currentMonthClients || 0,
      lastMonthClients: growth.lastMonthClients || 0,
      clientGrowthRate: parseFloat(clientGrowthRate)
    }

    return NextResponse.json({
      success: true,
      data: {
        clientAcquisition,
        fileSource,
        topIntroducers,
        conversionMetrics,
        fileTypeDistribution,
        growthMetrics
      },
      lastUpdated: new Date().toISOString()
    })

  } catch (error: any) {
    console.error('[Partner Marketing Summary API Error]', error)
    return NextResponse.json(
      { success: false, error: error.message || "Internal server error" },
      { status: 500 }
    )
  }
}
