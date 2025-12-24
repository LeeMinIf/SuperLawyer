/**
 * Dashboard Statistics API
 * GET /api/stats/dashboard
 * Provides aggregated statistics for the main dashboard
 */

import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { query, queryOne } from "@/lib/db"

export async function GET(req: NextRequest) {
  try {
    const session = await auth()

    if (!session?.user?.companyId) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      )
    }

    const companyId = Number(session.user.companyId)
    const userRole = session.user.role
    const userDepartment = session.user.department

    // Build department filter for Manager and PIC
    let departmentFilter = ''
    const params: any[] = [companyId]

    if (userRole === 'Manager' || userRole === 'PIC') {
      if (userDepartment && !['Marketing', 'Accounts', 'HR'].includes(userDepartment)) {
        departmentFilter = 'AND files.department = ?'
        params.push(userDepartment)
      }
    }

    // Get all statistics in parallel
    const [
      totalFilesResult,
      totalClientsResult,
      activeFilesResult,
      completedFilesResult,
      revenueResult,
      outstandingResult,
      recentFiles,
      filesByType,
      filesByStatus
    ] = await Promise.all([
      // Total files
      queryOne<{ count: number }>(`
        SELECT COUNT(*) as count
        FROM files
        INNER JOIN clients ON files.clientId = clients.id
        WHERE clients.companyId = ? ${departmentFilter}
      `, params),

      // Total clients
      queryOne<{ count: number }>(`
        SELECT COUNT(*) as count
        FROM clients
        WHERE companyId = ?
      `, [companyId]),

      // Active files
      queryOne<{ count: number }>(`
        SELECT COUNT(*) as count
        FROM files
        INNER JOIN clients ON files.clientId = clients.id
        WHERE clients.companyId = ? ${departmentFilter}
          AND files.fileStatus = 'Active'
      `, params),

      // Completed files
      queryOne<{ count: number }>(`
        SELECT COUNT(*) as count
        FROM files
        INNER JOIN clients ON files.clientId = clients.id
        WHERE clients.companyId = ? ${departmentFilter}
          AND files.fileStatus = 'Completed'
      `, params),

      // Total revenue (sum of paidToDate)
      queryOne<{ total: number }>(`
        SELECT COALESCE(SUM(financials.paidToDate), 0) as total
        FROM files
        INNER JOIN clients ON files.clientId = clients.id
        LEFT JOIN financials ON files.financialId = financials.id
        WHERE clients.companyId = ? ${departmentFilter}
      `, params),

      // Outstanding payments (sum of balanceUnpaid)
      queryOne<{ total: number }>(`
        SELECT COALESCE(SUM(financials.balanceUnpaid), 0) as total
        FROM files
        INNER JOIN clients ON files.clientId = clients.id
        LEFT JOIN financials ON files.financialId = financials.id
        WHERE clients.companyId = ? ${departmentFilter}
      `, params),

      // Recent files (last 10)
      query(`
        SELECT
          files.id,
          files.refNumber,
          files.fileType,
          files.fileStatus,
          files.dof,
          users.name as pic,
          clients.name as clientName,
          properties.propertyAddress
        FROM files
        INNER JOIN clients ON files.clientId = clients.id
        LEFT JOIN users ON files.picId = users.id
        LEFT JOIN properties ON files.propertyId = properties.id
        WHERE clients.companyId = ? ${departmentFilter}
        ORDER BY files.createdAt DESC
        LIMIT 10
      `, params),

      // Files by type
      query<{ fileType: string; count: number }>(`
        SELECT
          files.fileType,
          COUNT(*) as count
        FROM files
        INNER JOIN clients ON files.clientId = clients.id
        WHERE clients.companyId = ? ${departmentFilter}
        GROUP BY files.fileType
        ORDER BY count DESC
      `, params),

      // Files by status
      query<{ fileStatus: string; count: number }>(`
        SELECT
          files.fileStatus,
          COUNT(*) as count
        FROM files
        INNER JOIN clients ON files.clientId = clients.id
        WHERE clients.companyId = ? ${departmentFilter}
        GROUP BY files.fileStatus
        ORDER BY count DESC
      `, params)
    ])

    return NextResponse.json({
      success: true,
      data: {
        stats: {
          totalFiles: totalFilesResult?.count || 0,
          totalClients: totalClientsResult?.count || 0,
          activeFiles: activeFilesResult?.count || 0,
          completedFiles: completedFilesResult?.count || 0,
          totalRevenue: revenueResult?.total || 0,
          outstandingPayments: outstandingResult?.total || 0
        },
        recentFiles: recentFiles || [],
        filesByType: filesByType || [],
        filesByStatus: filesByStatus || []
      }
    })
  } catch (error: any) {
    console.error('[Dashboard Stats API Error]:', error)
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    )
  }
}
