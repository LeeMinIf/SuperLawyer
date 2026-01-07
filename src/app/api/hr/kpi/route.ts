import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { query } from "@/lib/db"

// GET /api/hr/kpi - Get KPI scores, metrics, and targets
export async function GET(req: NextRequest) {
  try {
    const session = await auth()

    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const companyId = parseInt(session.user.companyId as string)
    const searchParams = req.nextUrl.searchParams
    const type = searchParams.get("type") || "all" // all, individual, department
    const period = searchParams.get("period") || "current" // current, historical

    // Get current KPI scores with all details
    const kpiScores = await query(
      `SELECT
        ks.id,
        ks.kpiTargetId,
        ks.measurementDate,
        ks.periodStart,
        ks.periodEnd,
        ks.actualValue,
        ks.targetValue,
        ks.achievementPercentage,
        ks.score,
        ks.rating,
        ks.remarks,
        ks.lastUpdatedAt,

        -- KPI Target details
        kt.targetType,
        kt.employeeId,
        kt.departmentId,
        kt.period,
        kt.targetValue as originalTarget,
        kt.minimumValue,
        kt.weight,
        kt.isActive as targetActive,

        -- KPI Metric details
        km.name as metricName,
        km.code as metricCode,
        km.description as metricDescription,
        km.metricType,
        km.calculationRules,
        km.unit,
        km.higherIsBetter,

        -- Employee details (if individual KPI)
        e.fullName as employeeName,
        u.email as employeeEmail,
        u.role as employeeRole,

        -- Department details (if department KPI)
        d.name as departmentName,
        d.color as departmentColor

      FROM kpi_scores ks
      INNER JOIN kpi_targets kt ON ks.kpiTargetId = kt.id
      INNER JOIN kpi_metrics km ON kt.kpiMetricId = km.id
      LEFT JOIN employees e ON kt.employeeId = e.id
      LEFT JOIN users u ON e.userId = u.id
      LEFT JOIN departments d ON kt.departmentId = d.id
      WHERE ks.companyId = ?
        ${type !== 'all' ? `AND kt.targetType = ${type === 'individual' ? "'Individual'" : "'Department'"}` : ''}
        AND ks.periodEnd >= CURDATE()
      ORDER BY ks.score DESC, ks.achievementPercentage DESC`,
      [companyId]
    )

    // Get file contributions summary
    const contributionsSummary = await query(
      `SELECT
        kfc.kpiMetricId,
        km.name as metricName,
        kfc.employeeId,
        e.fullName as employeeName,
        COUNT(DISTINCT kfc.fileId) as totalFiles,
        SUM(kfc.contributionValue) as totalPoints,
        SUM(kfc.fileRevenue) as totalRevenue,
        AVG(kfc.completionDays) as avgCompletionDays,
        MIN(kfc.contributionDate) as firstContribution,
        MAX(kfc.contributionDate) as lastContribution
      FROM kpi_file_contributions kfc
      INNER JOIN kpi_metrics km ON kfc.kpiMetricId = km.id
      INNER JOIN employees e ON kfc.employeeId = e.id
      WHERE kfc.companyId = ?
        AND kfc.contributionDate >= DATE_SUB(CURDATE(), INTERVAL 30 DAY)
      GROUP BY kfc.kpiMetricId, km.name, kfc.employeeId, e.fullName
      ORDER BY totalPoints DESC`,
      [companyId]
    )

    // Get top performers (by score)
    const topPerformers = await query(
      `SELECT
        e.id,
        e.fullName as name,
        u.email,
        d.name as department,
        d.color as departmentColor,
        AVG(ks.score) as avgScore,
        AVG(ks.achievementPercentage) as avgAchievement,
        COUNT(ks.id) as totalKPIs,
        SUM(CASE WHEN ks.score >= 4 THEN 1 ELSE 0 END) as excellentCount,
        SUM(CASE WHEN ks.score = 3 THEN 1 ELSE 0 END) as goodCount,
        SUM(CASE WHEN ks.score <= 2 THEN 1 ELSE 0 END) as needsImprovementCount
      FROM kpi_scores ks
      INNER JOIN kpi_targets kt ON ks.kpiTargetId = kt.id
      INNER JOIN employees e ON kt.employeeId = e.id
      INNER JOIN users u ON e.userId = u.id
      LEFT JOIN departments d ON u.departmentId = d.id
      WHERE ks.companyId = ?
        AND kt.targetType = 'Individual'
        AND ks.periodEnd >= CURDATE()
      GROUP BY e.id, e.fullName, u.email, d.name, d.color
      HAVING totalKPIs > 0
      ORDER BY avgScore DESC, avgAchievement DESC
      LIMIT 10`,
      [companyId]
    )

    // Get department performance summary
    const departmentPerformance = await query(
      `SELECT
        d.id,
        d.name as departmentName,
        d.color,
        COUNT(DISTINCT ks.id) as totalKPIs,
        AVG(ks.score) as avgScore,
        AVG(ks.achievementPercentage) as avgAchievement,
        SUM(CASE WHEN ks.rating = 'Outstanding' THEN 1 ELSE 0 END) as outstandingCount,
        SUM(CASE WHEN ks.rating = 'Exceeds' THEN 1 ELSE 0 END) as exceedsCount,
        SUM(CASE WHEN ks.rating = 'Meets' THEN 1 ELSE 0 END) as meetsCount,
        SUM(CASE WHEN ks.rating = 'Below' THEN 1 ELSE 0 END) as belowCount,
        SUM(CASE WHEN ks.rating = 'Poor' THEN 1 ELSE 0 END) as poorCount
      FROM departments d
      LEFT JOIN kpi_targets kt ON d.id = kt.departmentId
      LEFT JOIN kpi_scores ks ON kt.id = ks.kpiTargetId AND ks.periodEnd >= CURDATE()
      WHERE d.companyId = ?
      GROUP BY d.id, d.name, d.color
      HAVING totalKPIs > 0
      ORDER BY avgScore DESC`,
      [companyId]
    )

    // Overall summary statistics
    const summary = await query(
      `SELECT
        COUNT(DISTINCT ks.id) as totalActiveKPIs,
        COUNT(DISTINCT CASE WHEN kt.targetType = 'Individual' THEN ks.id END) as individualKPIs,
        COUNT(DISTINCT CASE WHEN kt.targetType = 'Department' THEN ks.id END) as departmentKPIs,
        AVG(ks.score) as overallAvgScore,
        AVG(ks.achievementPercentage) as overallAvgAchievement,
        SUM(CASE WHEN ks.score >= 4 THEN 1 ELSE 0 END) as excellentPerformers,
        SUM(CASE WHEN ks.score = 3 THEN 1 ELSE 0 END) as goodPerformers,
        SUM(CASE WHEN ks.score <= 2 THEN 1 ELSE 0 END) as needsImprovement,
        COUNT(DISTINCT kt.employeeId) as employeesWithKPI,
        COUNT(DISTINCT kt.departmentId) as departmentsWithKPI
      FROM kpi_scores ks
      INNER JOIN kpi_targets kt ON ks.kpiTargetId = kt.id
      WHERE ks.companyId = ?
        AND ks.periodEnd >= CURDATE()`,
      [companyId]
    )

    // Convert numeric fields to numbers (MySQL returns them as strings)
    const transformedKpiScores = kpiScores.map((kpi: any) => ({
      ...kpi,
      actualValue: parseFloat(kpi.actualValue) || 0,
      targetValue: parseFloat(kpi.targetValue) || 0,
      achievementPercentage: parseFloat(kpi.achievementPercentage) || 0,
      score: parseInt(kpi.score) || 0,
      originalTarget: parseFloat(kpi.originalTarget) || 0,
      minimumValue: kpi.minimumValue ? parseFloat(kpi.minimumValue) : null,
      weight: parseFloat(kpi.weight) || 1.0,
    }))

    const transformedContributions = contributionsSummary.map((c: any) => ({
      ...c,
      totalFiles: parseInt(c.totalFiles) || 0,
      totalPoints: parseFloat(c.totalPoints) || 0,
      totalRevenue: parseFloat(c.totalRevenue) || 0,
      avgCompletionDays: parseFloat(c.avgCompletionDays) || 0,
    }))

    const transformedTopPerformers = topPerformers.map((p: any) => ({
      ...p,
      avgScore: parseFloat(p.avgScore) || 0,
      avgAchievement: parseFloat(p.avgAchievement) || 0,
      totalKPIs: parseInt(p.totalKPIs) || 0,
      excellentCount: parseInt(p.excellentCount) || 0,
      goodCount: parseInt(p.goodCount) || 0,
      needsImprovementCount: parseInt(p.needsImprovementCount) || 0,
    }))

    const transformedDeptPerformance = departmentPerformance.map((d: any) => ({
      ...d,
      totalKPIs: parseInt(d.totalKPIs) || 0,
      avgScore: parseFloat(d.avgScore) || 0,
      avgAchievement: parseFloat(d.avgAchievement) || 0,
      outstandingCount: parseInt(d.outstandingCount) || 0,
      exceedsCount: parseInt(d.exceedsCount) || 0,
      meetsCount: parseInt(d.meetsCount) || 0,
      belowCount: parseInt(d.belowCount) || 0,
      poorCount: parseInt(d.poorCount) || 0,
    }))

    const transformedSummary = summary[0] ? {
      totalActiveKPIs: parseInt(summary[0].totalActiveKPIs) || 0,
      individualKPIs: parseInt(summary[0].individualKPIs) || 0,
      departmentKPIs: parseInt(summary[0].departmentKPIs) || 0,
      overallAvgScore: parseFloat(summary[0].overallAvgScore) || 0,
      overallAvgAchievement: parseFloat(summary[0].overallAvgAchievement) || 0,
      excellentPerformers: parseInt(summary[0].excellentPerformers) || 0,
      goodPerformers: parseInt(summary[0].goodPerformers) || 0,
      needsImprovement: parseInt(summary[0].needsImprovement) || 0,
      employeesWithKPI: parseInt(summary[0].employeesWithKPI) || 0,
      departmentsWithKPI: parseInt(summary[0].departmentsWithKPI) || 0,
    } : {}

    return NextResponse.json({
      success: true,
      data: {
        summary: transformedSummary,
        kpiScores: transformedKpiScores,
        contributionsSummary: transformedContributions,
        topPerformers: transformedTopPerformers,
        departmentPerformance: transformedDeptPerformance
      }
    })
  } catch (error: any) {
    console.error("GET /api/hr/kpi error:", error)
    return NextResponse.json(
      { error: error.message || "Failed to fetch KPI data" },
      { status: 500 }
    )
  }
}
