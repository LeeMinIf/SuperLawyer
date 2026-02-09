/**
 * API Route: /api/litigation/tat-compliance
 * Get TAT (Turn Around Time) compliance metrics and overdue analysis for Litigation
 */

import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { query } from '@/lib/db'

// Litigation TAT target days (different from Conveyancing)
function getLitigationTATTargetDays(caseType: string): number {
  // Default TAT targets for Litigation cases
  const targets: { [key: string]: number } = {
    'Civil': 180,
    'Syariah': 180,
    'Criminal': 120,
    'Family': 90,
    'Corporate': 150,
    'Bankruptcy': 120,
    'default': 180,
  }
  return targets[caseType] || targets['default']
}

export async function GET(req: NextRequest) {
  try {
    // Get user session
    const session = await auth()
    if (!session?.user) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const companyId = parseInt(session.user.companyId as string)
    const userDepartment = session.user.department as string
    const userRole = session.user.role as string

    // Only Manager and Admin from Litigation department can access this
    if (userDepartment !== 'Litigation' && userRole !== 'Admin' && userRole !== 'SuperAdmin') {
      return NextResponse.json(
        { success: false, error: 'Access denied. Litigation department only.' },
        { status: 403 }
      )
    }

    // Get date range from query params (default: last 6 months)
    const url = new URL(req.url)
    const dateFromParam = url.searchParams.get('dateFrom')
    const dateToParam = url.searchParams.get('dateTo')

    // Default date range: last 6 months to today
    const dateTo = dateToParam || new Date().toISOString().split('T')[0]
    const dateFrom = dateFromParam || new Date(Date.now() - 180 * 24 * 60 * 60 * 1000)
      .toISOString()
      .split('T')[0]

    // Get Litigation department ID
    const deptResult = await query<{ id: number }[]>(
      `SELECT id FROM departments WHERE name = ? AND companyId = ? LIMIT 1`,
      ['Litigation', companyId]
    )

    if (!deptResult || deptResult.length === 0) {
      return NextResponse.json(
        { success: false, error: 'Litigation department not found' },
        { status: 404 }
      )
    }

    const departmentId = (deptResult[0] as any).id

    // 1. Overall Compliance Metrics
    // Get all completed files with their completion times
    const completedFilesSql = `
      SELECT
        f.id,
        f.fileType,
        f.typeOfMatter,
        f.dof,
        f.dateClosedFile,
        DATEDIFF(f.dateClosedFile, f.dof) AS completionDays
      FROM files f
      WHERE f.department = 'Litigation'
        AND f.companyId = ?
        AND f.fileStatus = 'Completed'
        AND f.dateClosedFile IS NOT NULL
        AND f.dof IS NOT NULL
        AND f.dof >= ?
        AND f.dof <= ?
    `

    const completedFilesData = await query(completedFilesSql, [companyId, dateFrom, dateTo])

    // Calculate on-time vs overdue based on TAT targets
    let onTimeFiles = 0
    let overdueFiles = 0
    let totalCompletionDays = 0

    completedFilesData.forEach((file: any) => {
      const targetDays = getLitigationTATTargetDays(file.typeOfMatter || file.fileType)
      const completionDays = parseInt(file.completionDays)

      if (completionDays <= targetDays) {
        onTimeFiles++
      } else {
        overdueFiles++
      }

      totalCompletionDays += completionDays
    })

    const totalFiles = completedFilesData.length
    const complianceRate = totalFiles > 0 ? (onTimeFiles / totalFiles) * 100 : 0
    const avgCompletionDays = totalFiles > 0 ? totalCompletionDays / totalFiles : 0

    // Get average target days across all case types
    const avgTargetDays = 180 // Weighted average approximation for Litigation

    const overview = {
      totalFiles,
      onTimeFiles,
      overdueFiles,
      complianceRate: parseFloat(complianceRate.toFixed(1)),
      avgCompletionDays: parseFloat(avgCompletionDays.toFixed(1)),
      avgTargetDays,
    }

    // 2. PIC Compliance Breakdown
    const picComplianceSql = `
      SELECT
        u.id AS picId,
        u.name AS picName,
        f.id AS fileId,
        f.fileType,
        f.typeOfMatter,
        f.dof,
        f.dateClosedFile,
        DATEDIFF(f.dateClosedFile, f.dof) AS completionDays
      FROM users u
      LEFT JOIN files f ON f.picId = u.id
        AND f.department = 'Litigation'
        AND f.companyId = ?
        AND f.fileStatus = 'Completed'
        AND f.dateClosedFile IS NOT NULL
        AND f.dof IS NOT NULL
        AND f.dof >= ?
        AND f.dof <= ?
      WHERE u.departmentId = ?
        AND u.role = 'PIC'
        AND u.isActive = TRUE
        AND u.companyId = ?
      ORDER BY u.name, f.dateClosedFile DESC
    `

    const picComplianceData = await query(picComplianceSql, [
      companyId,
      dateFrom,
      dateTo,
      departmentId,
      companyId,
    ])

    // Group by PIC and calculate compliance
    const picComplianceMap = new Map<number, any>()

    picComplianceData.forEach((row: any) => {
      const picId = row.picId
      const picName = row.picName

      if (!picComplianceMap.has(picId)) {
        picComplianceMap.set(picId, {
          picId,
          picName,
          totalFiles: 0,
          onTimeFiles: 0,
          overdueFiles: 0,
          totalCompletionDays: 0,
        })
      }

      const pic = picComplianceMap.get(picId)

      // Only count if file exists
      if (row.fileId) {
        pic.totalFiles++

        const targetDays = getLitigationTATTargetDays(row.typeOfMatter || row.fileType)
        const completionDays = parseInt(row.completionDays)

        if (completionDays <= targetDays) {
          pic.onTimeFiles++
        } else {
          pic.overdueFiles++
        }

        pic.totalCompletionDays += completionDays
      }
    })

    const picCompliance = Array.from(picComplianceMap.values())
      .filter((pic) => pic.totalFiles > 0)
      .map((pic) => ({
        picId: pic.picId,
        picName: pic.picName,
        totalFiles: pic.totalFiles,
        onTimeFiles: pic.onTimeFiles,
        overdueFiles: pic.overdueFiles,
        complianceRate: parseFloat(((pic.onTimeFiles / pic.totalFiles) * 100).toFixed(1)),
        avgCompletionDays: parseFloat((pic.totalCompletionDays / pic.totalFiles).toFixed(1)),
      }))
      .sort((a, b) => b.complianceRate - a.complianceRate)

    // 3. Overdue Stages (Current active files with overdue stages)
    const overdueStagesSql = `
      SELECT
        f.id AS fileId,
        f.refNumber,
        c.name AS clientName,
        fs.id AS stageId,
        sm.stageName,
        u.name AS pic,
        fs.startDate,
        DATEDIFF(NOW(), fs.startDate) AS daysOverdue,
        fs.status
      FROM file_stages fs
      INNER JOIN files f ON f.id = fs.fileId
      INNER JOIN stage_masters sm ON sm.id = fs.stageId
      LEFT JOIN clients c ON c.id = f.clientId
      LEFT JOIN users u ON f.picId = u.id
      WHERE f.department = 'Litigation'
        AND f.companyId = ?
        AND fs.status = 'Overdue'
        AND fs.completedDate IS NULL
      ORDER BY daysOverdue DESC
      LIMIT 20
    `

    const overdueStagesData = await query(overdueStagesSql, [companyId])

    const overdueStages = overdueStagesData.map((stage: any) => ({
      fileId: stage.fileId,
      refNumber: stage.refNumber,
      clientName: stage.clientName,
      stageId: stage.stageId,
      stageName: stage.stageName,
      pic: stage.pic,
      startDate: stage.startDate,
      daysOverdue: parseInt(stage.daysOverdue),
      status: stage.status,
    }))

    // 4. Approaching Deadlines (Stages likely to become overdue soon)
    // Heuristic: Stages that started 5+ days ago and are still pending
    const approachingDeadlinesSql = `
      SELECT
        f.id AS fileId,
        f.refNumber,
        c.name AS clientName,
        sm.stageName,
        u.name AS pic,
        fs.startDate,
        DATEDIFF(NOW(), fs.startDate) AS daysElapsed,
        fs.status
      FROM file_stages fs
      INNER JOIN files f ON f.id = fs.fileId
      INNER JOIN stage_masters sm ON sm.id = fs.stageId
      LEFT JOIN clients c ON c.id = f.clientId
      LEFT JOIN users u ON f.picId = u.id
      WHERE f.department = 'Litigation'
        AND f.companyId = ?
        AND fs.status IN ('Pending', 'In Progress')
        AND fs.completedDate IS NULL
        AND DATEDIFF(NOW(), fs.startDate) >= 5
      ORDER BY daysElapsed DESC
      LIMIT 10
    `

    const approachingDeadlinesData = await query(approachingDeadlinesSql, [companyId])

    const approachingDeadlines = approachingDeadlinesData.map((stage: any) => ({
      fileId: stage.fileId,
      refNumber: stage.refNumber,
      clientName: stage.clientName,
      stageName: stage.stageName,
      pic: stage.pic,
      startDate: stage.startDate,
      daysElapsed: parseInt(stage.daysElapsed),
      status: stage.status,
    }))

    return NextResponse.json({
      success: true,
      data: {
        overview,
        picCompliance,
        overdueStages,
        approachingDeadlines,
      },
    })
  } catch (error: any) {
    console.error('Error fetching TAT compliance data:', error)
    return NextResponse.json(
      { success: false, error: error.message || 'Internal server error' },
      { status: 500 }
    )
  }
}
