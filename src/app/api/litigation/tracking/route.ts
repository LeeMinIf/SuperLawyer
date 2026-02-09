/**
 * API Route: /api/litigation/tracking
 * Get PIC progress tracking and file progress data for Litigation
 */

import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { query } from '@/lib/db'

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

    // 1. Fetch PIC progress tracking
    const picProgressSql = `
      SELECT
        u.id,
        u.name AS picName,
        COUNT(DISTINCT f.id) AS totalFiles,
        COUNT(DISTINCT CASE WHEN f.fileStatus = 'Active' THEN f.id END) AS activeFiles,
        COUNT(DISTINCT CASE WHEN f.fileStatus = 'Completed' THEN f.id END) AS completedFiles,
        COUNT(DISTINCT CASE WHEN f.fileStatus = 'In Progress' THEN f.id END) AS inProgressFiles,
        COUNT(DISTINCT CASE WHEN f.fileStatus = 'Pending' THEN f.id END) AS pendingFiles,
        COUNT(DISTINCT CASE WHEN f.fileStatus = 'On Hold' THEN f.id END) AS onHoldFiles,
        COUNT(DISTINCT CASE
          WHEN fs.status = 'Overdue' THEN fs.fileId
        END) AS overdueStages,
        ROUND(AVG(CASE
          WHEN f.fileStatus = 'Completed' AND f.dateClosedFile IS NOT NULL AND f.dof IS NOT NULL
          THEN DATEDIFF(f.dateClosedFile, f.dof)
        END), 1) AS avgCompletionDays
      FROM users u
      LEFT JOIN files f ON f.picId = u.id AND f.department = 'Litigation' AND f.companyId = ?
      LEFT JOIN file_stages fs ON fs.fileId = f.id
      WHERE u.departmentId = ?
        AND u.role = 'PIC'
        AND u.isActive = TRUE
        AND u.companyId = ?
      GROUP BY u.id, u.name
      HAVING totalFiles > 0
      ORDER BY totalFiles DESC, u.name ASC
    `

    const picProgress = await query(picProgressSql, [companyId, departmentId, companyId])

    // 2. Fetch file progress by case type (for Litigation: Civil, Syariah, Criminal, etc.)
    const fileTypeProgressSql = `
      SELECT
        COALESCE(f.typeOfMatter, 'Unspecified') AS fileType,
        COUNT(DISTINCT f.id) AS totalFiles,
        COUNT(DISTINCT CASE WHEN f.fileStatus = 'Active' THEN f.id END) AS activeFiles,
        COUNT(DISTINCT CASE WHEN f.fileStatus = 'Completed' THEN f.id END) AS completedFiles,
        COUNT(DISTINCT CASE WHEN f.fileStatus = 'In Progress' THEN f.id END) AS inProgressFiles,
        COUNT(DISTINCT CASE WHEN f.fileStatus = 'Pending' THEN f.id END) AS pendingFiles
      FROM files f
      WHERE f.department = 'Litigation'
        AND f.companyId = ?
      GROUP BY COALESCE(f.typeOfMatter, 'Unspecified')
      ORDER BY totalFiles DESC
    `

    const fileTypeProgress = await query(fileTypeProgressSql, [companyId])

    // 3. Fetch overdue files (files with overdue stages)
    const overdueFilesSql = `
      SELECT
        f.id,
        f.refNumber,
        f.fileType,
        f.typeOfMatter,
        f.fileStatus,
        u.name AS pic,
        c.name AS clientName,
        COUNT(DISTINCT fs.id) AS overdueStagesCount
      FROM files f
      INNER JOIN file_stages fs ON fs.fileId = f.id
      LEFT JOIN clients c ON c.id = f.clientId
      LEFT JOIN users u ON f.picId = u.id
      WHERE f.department = 'Litigation'
        AND f.companyId = ?
        AND fs.status = 'Overdue'
      GROUP BY f.id, f.refNumber, f.fileType, f.typeOfMatter, f.fileStatus, u.name, c.name
      ORDER BY overdueStagesCount DESC, f.refNumber
      LIMIT 20
    `

    const overdueFiles = await query(overdueFilesSql, [companyId])

    // 4. Fetch recent completed files (last 10)
    const recentCompletedSql = `
      SELECT
        f.id,
        f.refNumber,
        f.fileType,
        f.typeOfMatter,
        u.name AS pic,
        f.dateClosedFile,
        f.dof,
        c.name AS clientName,
        DATEDIFF(f.dateClosedFile, f.dof) AS completionDays
      FROM files f
      LEFT JOIN clients c ON c.id = f.clientId
      LEFT JOIN users u ON f.picId = u.id
      WHERE f.department = 'Litigation'
        AND f.companyId = ?
        AND f.fileStatus = 'Completed'
        AND f.dateClosedFile IS NOT NULL
      ORDER BY f.dateClosedFile DESC
      LIMIT 10
    `

    const recentCompleted = await query(recentCompletedSql, [companyId])

    // Transform BigInt to number for JSON serialization
    const transformedPicProgress = picProgress.map((pic: any) => ({
      id: pic.id,
      picName: pic.picName,
      totalFiles: Number(pic.totalFiles) || 0,
      activeFiles: Number(pic.activeFiles) || 0,
      completedFiles: Number(pic.completedFiles) || 0,
      inProgressFiles: Number(pic.inProgressFiles) || 0,
      pendingFiles: Number(pic.pendingFiles) || 0,
      onHoldFiles: Number(pic.onHoldFiles) || 0,
      overdueStages: Number(pic.overdueStages) || 0,
      avgCompletionDays: pic.avgCompletionDays ? parseFloat(pic.avgCompletionDays) : 0,
    }))

    const transformedFileTypeProgress = fileTypeProgress.map((type: any) => ({
      fileType: type.fileType,
      totalFiles: Number(type.totalFiles) || 0,
      activeFiles: Number(type.activeFiles) || 0,
      completedFiles: Number(type.completedFiles) || 0,
      inProgressFiles: Number(type.inProgressFiles) || 0,
      pendingFiles: Number(type.pendingFiles) || 0,
    }))

    const transformedOverdueFiles = overdueFiles.map((file: any) => ({
      id: file.id,
      refNumber: file.refNumber,
      fileType: file.fileType,
      typeOfMatter: file.typeOfMatter,
      fileStatus: file.fileStatus,
      pic: file.pic,
      clientName: file.clientName,
      overdueStagesCount: Number(file.overdueStagesCount) || 0,
    }))

    const transformedRecentCompleted = recentCompleted.map((file: any) => ({
      id: file.id,
      refNumber: file.refNumber,
      fileType: file.fileType,
      typeOfMatter: file.typeOfMatter,
      pic: file.pic,
      dateClosedFile: file.dateClosedFile,
      dof: file.dof,
      clientName: file.clientName,
      completionDays: file.completionDays || 0,
    }))

    return NextResponse.json({
      success: true,
      data: {
        picProgress: transformedPicProgress,
        fileTypeProgress: transformedFileTypeProgress,
        overdueFiles: transformedOverdueFiles,
        recentCompleted: transformedRecentCompleted,
      },
    })
  } catch (error: any) {
    console.error('Error fetching tracking data:', error)
    return NextResponse.json(
      { success: false, error: error.message || 'Internal server error' },
      { status: 500 }
    )
  }
}
