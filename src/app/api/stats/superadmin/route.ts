/**
 * SuperAdmin Statistics API
 * GET /api/stats/superadmin
 * Provides system-wide statistics for SuperAdmin dashboard
 */

import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { query, queryOne } from "@/lib/db"
import { isSuperAdmin } from "@/lib/rbac"

export async function GET(req: NextRequest) {
  try {
    const session = await auth()

    // Only SuperAdmin can access this endpoint
    if (!isSuperAdmin(session)) {
      return NextResponse.json(
        { success: false, error: "Unauthorized - SuperAdmin only" },
        { status: 403 }
      )
    }

    // Get all system-wide statistics in parallel
    const [
      totalCompaniesResult,
      totalUsersResult,
      totalFilesResult,
      totalClientsResult,
      totalRevenueResult,
      activeSubscriptionsResult,
      companiesWithStats,
      recentActivities
    ] = await Promise.all([
      // Total companies
      queryOne<{ count: number }>(`
        SELECT COUNT(*) as count FROM companies
      `),

      // Total users (excluding SuperAdmin)
      queryOne<{ count: number }>(`
        SELECT COUNT(*) as count
        FROM users
        WHERE role != 'SuperAdmin'
      `),

      // Total files across all companies
      queryOne<{ count: number }>(`
        SELECT COUNT(*) as count FROM files
      `),

      // Total clients across all companies
      queryOne<{ count: number }>(`
        SELECT COUNT(*) as count FROM clients
      `),

      // Total revenue across all companies
      queryOne<{ total: number }>(`
        SELECT COALESCE(SUM(paidToDate), 0) as total FROM financials
      `),

      // Active subscriptions
      queryOne<{ count: number }>(`
        SELECT COUNT(*) as count
        FROM subscriptions
        WHERE isActive = TRUE
      `),

      // Companies with detailed stats
      query(`
        SELECT
          companies.id,
          companies.name,
          (SELECT COUNT(*) FROM users WHERE users.companyId = companies.id) as userCount,
          (SELECT COUNT(*) FROM clients WHERE clients.companyId = companies.id) as clientCount,
          (SELECT COUNT(*) FROM files
           INNER JOIN clients ON files.clientId = clients.id
           WHERE clients.companyId = companies.id) as fileCount,
          (SELECT COALESCE(SUM(financials.paidToDate), 0)
           FROM files
           INNER JOIN clients ON files.clientId = clients.id
           LEFT JOIN financials ON files.financialId = financials.id
           WHERE clients.companyId = companies.id) as totalRevenue,
          subscriptions.isActive as subscriptionActive,
          subscriptions.moduleMarketing,
          subscriptions.moduleConvey,
          subscriptions.moduleLitigation,
          subscriptions.moduleAccounts,
          subscriptions.moduleHR,
          subscriptions.maxUsers,
          subscriptions.maxFiles
        FROM companies
        INNER JOIN subscriptions ON companies.subscriptionId = subscriptions.id
        ORDER BY companies.id
      `),

      // Recent activities (last 20 files created)
      query(`
        SELECT
          files.id,
          files.refNumber,
          files.fileType,
          files.fileStatus,
          files.createdAt,
          clients.name as clientName,
          companies.name as companyName,
          users.name as createdByName
        FROM files
        INNER JOIN clients ON files.clientId = clients.id
        INNER JOIN companies ON clients.companyId = companies.id
        LEFT JOIN users ON files.createdBy = users.id
        ORDER BY files.createdAt DESC
        LIMIT 20
      `)
    ])

    return NextResponse.json({
      success: true,
      data: {
        stats: {
          totalCompanies: totalCompaniesResult?.count || 0,
          totalUsers: totalUsersResult?.count || 0,
          totalFiles: totalFilesResult?.count || 0,
          totalClients: totalClientsResult?.count || 0,
          totalRevenue: totalRevenueResult?.total || 0,
          activeSubscriptions: activeSubscriptionsResult?.count || 0
        },
        companies: companiesWithStats || [],
        recentActivities: recentActivities || []
      }
    })
  } catch (error: any) {
    console.error('[SuperAdmin Stats API Error]:', error)
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    )
  }
}
