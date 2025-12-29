/**
 * Admin Dashboard Stats API
 * Provides statistics for the admin dashboard
 */

import { NextRequest, NextResponse } from "next/server"
import { query, queryOne } from "@/lib/db"
import { requireAuth } from "@/lib/api-utils"

export async function GET(req: NextRequest) {
  try {
    // Require authentication and admin role
    const session = await requireAuth()

    if (session.user.role !== 'Admin' && session.user.role !== 'SuperAdmin') {
      return NextResponse.json(
        { success: false, error: 'Unauthorized - Admin access required' },
        { status: 403 }
      )
    }

    const companyId = session.user.companyId ? parseInt(session.user.companyId as string) : null

    if (!companyId && session.user.role !== 'SuperAdmin') {
      return NextResponse.json(
        { success: false, error: 'No company associated with user' },
        { status: 400 }
      )
    }

    // Fetch all stats in parallel
    const [
      totalUsersResult,
      activeUsersResult,
      totalFilesResult,
      totalClientsResult,
      totalDepartmentsResult,
      recentActivity
    ] = await Promise.all([
      // Total users in company
      queryOne<{ count: number }>(`
        SELECT COUNT(*) as count
        FROM users
        WHERE companyId = ? AND role != 'SuperAdmin'
      `, [companyId]),

      // Active users (logged in within last 24 hours)
      queryOne<{ count: number }>(`
        SELECT COUNT(*) as count
        FROM users
        WHERE companyId = ?
          AND role != 'SuperAdmin'
          AND lastActivity > DATE_SUB(NOW(), INTERVAL 24 HOUR)
      `, [companyId]),

      // Total files (excluding soft-deleted)
      queryOne<{ count: number }>(`
        SELECT COUNT(*) as count
        FROM files
        INNER JOIN clients ON files.clientId = clients.id
        WHERE clients.companyId = ?
          AND files.deletedAt IS NULL
          AND clients.deletedAt IS NULL
      `, [companyId]),

      // Total clients (excluding soft-deleted)
      queryOne<{ count: number }>(`
        SELECT COUNT(*) as count
        FROM clients
        WHERE companyId = ?
          AND deletedAt IS NULL
      `, [companyId]),

      // Total departments
      queryOne<{ count: number }>(`
        SELECT COUNT(*) as count
        FROM departments
        WHERE companyId = ?
      `, [companyId]),

      // Recent activity logs (last 10)
      query<any>(`
        SELECT
          id,
          action as type,
          details as message,
          createdAt as timestamp
        FROM activity_logs
        WHERE companyId = ?
        ORDER BY createdAt DESC
        LIMIT 10
      `, [companyId])
    ])

    // Format recent activity
    const formattedActivity = recentActivity.map((activity) => ({
      id: activity.id,
      type: activity.type,
      message: activity.message || `${activity.type} action performed`,
      timestamp: formatTimestamp(activity.timestamp)
    }))

    // Return dashboard stats
    return NextResponse.json({
      success: true,
      data: {
        totalUsers: totalUsersResult?.count || 0,
        activeUsers: activeUsersResult?.count || 0,
        totalFiles: totalFilesResult?.count || 0,
        totalClients: totalClientsResult?.count || 0,
        totalDepartments: totalDepartmentsResult?.count || 0,
        recentActivity: formattedActivity
      }
    })
  } catch (error: any) {
    console.error('[Admin Stats API] Error:', error)
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    )
  }
}

// Helper function to format timestamp
function formatTimestamp(timestamp: Date | string): string {
  const date = new Date(timestamp)
  const now = new Date()
  const diffMs = now.getTime() - date.getTime()
  const diffMins = Math.floor(diffMs / 60000)
  const diffHours = Math.floor(diffMs / 3600000)
  const diffDays = Math.floor(diffMs / 86400000)

  if (diffMins < 1) return 'Just now'
  if (diffMins < 60) return `${diffMins} minute${diffMins > 1 ? 's' : ''} ago`
  if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`
  if (diffDays < 7) return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`

  return date.toLocaleDateString('en-MY', {
    month: 'short',
    day: 'numeric',
    year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined
  })
}
