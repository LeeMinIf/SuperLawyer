/**
 * Activity Logs Export API Route
 * GET /api/activity-logs/export - Export activity logs to CSV
 */

import { NextRequest, NextResponse } from 'next/server'
import { query } from '@/lib/db'
import { requireAuth, handleApiError } from '@/lib/api-utils'

export async function GET(req: NextRequest) {
  try {
    // Require authentication
    const session = await requireAuth()
    const userRole = session.user.role
    const companyId = session.user.companyId ? parseInt(session.user.companyId as string) : null

    // Get query parameters
    const { searchParams } = new URL(req.url)
    const module = searchParams.get('module')
    const action = searchParams.get('action')
    const dateRange = searchParams.get('dateRange')

    // Build WHERE clause
    const conditions: string[] = []
    const params: any[] = []

    // Company filter
    if (userRole !== 'SuperAdmin' && companyId !== null) {
      conditions.push('al.companyId = ?')
      params.push(companyId)
    }

    // Module filter
    if (module) {
      conditions.push('al.module = ?')
      params.push(module)
    }

    // Action filter
    if (action && action !== 'all') {
      conditions.push('al.action = ?')
      params.push(action)
    }

    // Date range filter
    if (dateRange && dateRange !== 'all') {
      let dateCondition = ''
      switch (dateRange) {
        case 'today':
          dateCondition = 'DATE(al.createdAt) = CURDATE()'
          break
        case 'yesterday':
          dateCondition = 'DATE(al.createdAt) = DATE_SUB(CURDATE(), INTERVAL 1 DAY)'
          break
        case 'week':
          dateCondition = 'al.createdAt >= DATE_SUB(NOW(), INTERVAL 7 DAY)'
          break
        case 'month':
          dateCondition = 'al.createdAt >= DATE_SUB(NOW(), INTERVAL 30 DAY)'
          break
        case 'year':
          dateCondition = 'al.createdAt >= DATE_SUB(NOW(), INTERVAL 365 DAY)'
          break
      }
      if (dateCondition) {
        conditions.push(dateCondition)
      }
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : ''

    // Fetch all logs for export
    const logs = await query(
      `SELECT
        al.id,
        u.name as userName,
        al.action,
        al.module,
        al.description,
        al.ipAddress,
        al.createdAt
      FROM activity_logs al
      LEFT JOIN users u ON al.userId = u.id
      ${whereClause}
      ORDER BY al.createdAt DESC`,
      params
    )

    // Generate CSV
    const headers = ['ID', 'User', 'Action', 'Module', 'Description', 'IP Address', 'Date & Time']
    const csvRows = [headers.join(',')]

    logs.forEach((log: any) => {
      const row = [
        log.id,
        `"${log.userName || 'N/A'}"`,
        `"${log.action}"`,
        `"${log.module}"`,
        `"${log.description.replace(/"/g, '""')}"`, // Escape quotes
        `"${log.ipAddress || 'N/A'}"`,
        `"${new Date(log.createdAt).toLocaleString('en-MY')}"`,
      ]
      csvRows.push(row.join(','))
    })

    const csvContent = csvRows.join('\n')

    // Return CSV file
    return new NextResponse(csvContent, {
      status: 200,
      headers: {
        'Content-Type': 'text/csv',
        'Content-Disposition': `attachment; filename="activity-logs-${new Date().toISOString().split('T')[0]}.csv"`,
      },
    })
  } catch (error: any) {
    return handleApiError(error)
  }
}
