/**
 * Activity Logs API Route
 * GET /api/activity-logs - Fetch activity logs with filters
 */

import { NextRequest, NextResponse } from 'next/server'
import { query } from '@/lib/db'
import { requireAuth, handleApiError, successResponse } from '@/lib/api-utils'
import { logActivity } from '@/lib/activity-logger'

export async function GET(req: NextRequest) {
  try {
    // Require authentication
    const session = await requireAuth()
    const userRole = session.user.role
    const userId = session.user.id ? parseInt(session.user.id as string) : null
    const companyId = session.user.companyId ? parseInt(session.user.companyId as string) : null

    // Get query parameters
    const { searchParams } = new URL(req.url)
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '20')
    const module = searchParams.get('module') // 'Front Desk' filter
    const action = searchParams.get('action')
    const dateRange = searchParams.get('dateRange')
    const search = searchParams.get('search')
    const picId = searchParams.get('picId') // Staff filter (for managers)

    const offset = (page - 1) * limit

    // Build WHERE clause
    const conditions: string[] = []
    const params: any[] = []

    // Company filter (SuperAdmin can see all, others restricted to their company)
    if (userRole !== 'SuperAdmin' && companyId !== null) {
      conditions.push('u.companyId = ?')
      params.push(companyId)
    }

    // Department filter - Only show activities from users in the same department
    // SuperAdmin and Admin can see all departments
    if (userRole !== 'SuperAdmin' && userRole !== 'Admin' && userId) {
      // Get current user's department
      const currentUser = await query(
        'SELECT departmentId FROM users WHERE id = ?',
        [userId]
      )

      if (currentUser.length > 0 && currentUser[0].departmentId) {
        const departmentId = currentUser[0].departmentId
        // Filter activities to only show from users in same department
        conditions.push('u.departmentId = ?')
        params.push(departmentId)
      }
    }

    // Module filter
    if (module) {
      conditions.push('al.module = ?')
      params.push(module)
    }

    // Action filter (case-insensitive partial match)
    if (action && action !== 'all') {
      conditions.push('LOWER(al.action) LIKE ?')
      params.push(`%${action.toLowerCase()}%`)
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

    // Search filter
    if (search) {
      conditions.push('(u.name LIKE ? OR al.description LIKE ?)')
      params.push(`%${search}%`, `%${search}%`)
    }

    // Staff filter (for managers filtering by specific staff member)
    if (picId && picId !== 'all') {
      conditions.push('al.userId = ?')
      params.push(parseInt(picId))
    }

    // Start date filter
    const startDate = searchParams.get('startDate')
    if (startDate) {
      conditions.push('DATE(al.createdAt) >= ?')
      params.push(startDate)
    }

    // End date filter
    const endDate = searchParams.get('endDate')
    if (endDate) {
      conditions.push('DATE(al.createdAt) <= ?')
      params.push(endDate)
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : ''

    // Get total count
    const countParams = [...params]
    const countResult = await query(
      `SELECT COUNT(*) as total
       FROM activity_logs al
       LEFT JOIN users u ON al.userId = u.id
       ${whereClause}`,
      countParams
    )
    const total = countResult[0]?.total || 0

    // Get paginated logs
    params.push(limit, offset)
    const logs = await query(
      `SELECT
        al.id,
        al.userId,
        u.name as userName,
        u.role as userRole,
        al.action,
        al.module,
        al.description,
        al.entityType,
        al.entityId,
        al.details,
        al.ipAddress,
        al.userAgent,
        al.createdAt
      FROM activity_logs al
      LEFT JOIN users u ON al.userId = u.id
      ${whereClause}
      ORDER BY al.createdAt DESC
      LIMIT ? OFFSET ?`,
      params
    )

    // Log activity - View activity logs (avoid infinite loop by not logging this action)
    // We skip logging "view activity logs" to prevent recursive logging

    // Check if user is Manager (to show staff filter)
    const isManager = userRole === 'Manager' || userRole === 'Admin' || userRole === 'SuperAdmin'

    // If manager, get list of staff in their department for filtering
    let staffList: any[] = []
    if (isManager && companyId) {
      // Get current user's department if not SuperAdmin/Admin
      let departmentFilter = ''
      let departmentParams: any[] = [companyId]

      if (userRole === 'Manager') {
        const currentUser = await query(
          'SELECT departmentId FROM users WHERE id = ?',
          [userId]
        )
        if (currentUser.length > 0 && currentUser[0].departmentId) {
          departmentFilter = ' AND departmentId = ?'
          departmentParams.push(currentUser[0].departmentId)
        }
      }

      staffList = await query(
        `SELECT id, name, role
         FROM users
         WHERE companyId = ?${departmentFilter}
           AND isActive = TRUE
         ORDER BY name ASC`,
        departmentParams
      )
    }

    return NextResponse.json({
      success: true,
      data: {
        logs,
        pics: staffList,
        isManager
      },
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    })
  } catch (error: any) {
    return handleApiError(error)
  }
}
