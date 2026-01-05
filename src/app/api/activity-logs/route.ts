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

    const offset = (page - 1) * limit

    // Build WHERE clause
    const conditions: string[] = []
    const params: any[] = []

    // Company filter (SuperAdmin can see all, others restricted to their company)
    if (userRole !== 'SuperAdmin' && companyId !== null) {
      conditions.push('al.companyId = ?')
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

    // Search filter
    if (search) {
      conditions.push('(u.name LIKE ? OR al.description LIKE ?)')
      params.push(`%${search}%`, `%${search}%`)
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
        al.action,
        al.module,
        al.description,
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

    return NextResponse.json({
      success: true,
      data: logs,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    })
  } catch (error: any) {
    return handleApiError(error)
import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { query } from "@/lib/db"

/**
 * GET /api/activity-logs
 * Get activity logs for the current user or team (for Managers)
 *
 * Query params:
 * - limit: number (default: 100)
 * - offset: number (default: 0)
 * - picId: number (optional - filter by specific PIC, for Managers only)
 * - startDate: string (optional - ISO date string)
 * - endDate: string (optional - ISO date string)
 */
export async function GET(req: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      )
    }

    const userId = parseInt(session.user.id as string)
    const companyId = parseInt(session.user.companyId as string)
    const userRole = session.user.role
    const userDepartment = session.user.department

    const searchParams = req.nextUrl.searchParams
    const limit = parseInt(searchParams.get("limit") || "100")
    const offset = parseInt(searchParams.get("offset") || "0")
    const picId = searchParams.get("picId") ? parseInt(searchParams.get("picId")!) : null
    const startDate = searchParams.get("startDate")
    const endDate = searchParams.get("endDate")

    // Check if user is Manager in Conveyancing department
    const isManagerConvey = userRole === 'Manager' && userDepartment === 'Conveyancing'
    const isAdmin = userRole === 'Admin' || userRole === 'SuperAdmin'

    let logsQuery = ''
    let countQuery = ''
    let queryParams: any[] = []
    let countParams: any[] = []

    if (isManagerConvey || isAdmin) {
      // Manager Convey or Admin: Show all activities from PICs in Conveyancing department + Manager's own activities
      logsQuery = `
        SELECT
          al.id,
          al.userId,
          al.action,
          al.entityType,
          al.entityId,
          al.details,
          al.ipAddress,
          al.userAgent,
          al.createdAt,
          u.name as userName,
          u.role as userRole,
          d.name as userDepartment
        FROM activity_logs al
        JOIN users u ON al.userId = u.id
        LEFT JOIN departments d ON u.departmentId = d.id
        WHERE u.companyId = ?
          AND (
            d.name = 'Conveyancing'
            OR u.id = ?
          )
      `
      queryParams = [companyId, userId]
      countParams = [companyId, userId]

      // Filter by specific PIC if provided
      if (picId) {
        logsQuery += ` AND al.userId = ?`
        queryParams.push(picId)
        countParams.push(picId)
      }

      // Filter by date range
      if (startDate) {
        logsQuery += ` AND al.createdAt >= ?`
        queryParams.push(startDate)
        countParams.push(startDate)
      }
      if (endDate) {
        logsQuery += ` AND al.createdAt <= ?`
        queryParams.push(endDate)
        countParams.push(endDate)
      }

      logsQuery += ` ORDER BY al.createdAt DESC LIMIT ? OFFSET ?`
      queryParams.push(limit, offset)

      countQuery = `
        SELECT COUNT(*) as total
        FROM activity_logs al
        JOIN users u ON al.userId = u.id
        LEFT JOIN departments d ON u.departmentId = d.id
        WHERE u.companyId = ?
          AND (
            d.name = 'Conveyancing'
            OR u.id = ?
          )
      `

      // Apply same filters to count query
      if (picId) {
        countQuery += ` AND al.userId = ?`
      }
      if (startDate) {
        countQuery += ` AND al.createdAt >= ?`
      }
      if (endDate) {
        countQuery += ` AND al.createdAt <= ?`
      }

    } else {
      // Regular user/PIC: Show only their own activities
      logsQuery = `
        SELECT
          al.id,
          al.userId,
          al.action,
          al.entityType,
          al.entityId,
          al.details,
          al.ipAddress,
          al.userAgent,
          al.createdAt,
          u.name as userName,
          u.role as userRole,
          d.name as userDepartment
        FROM activity_logs al
        JOIN users u ON al.userId = u.id
        LEFT JOIN departments d ON u.departmentId = d.id
        WHERE al.userId = ?
      `
      queryParams = [userId]
      countParams = [userId]

      // Filter by date range
      if (startDate) {
        logsQuery += ` AND al.createdAt >= ?`
        queryParams.push(startDate)
        countParams.push(startDate)
      }
      if (endDate) {
        logsQuery += ` AND al.createdAt <= ?`
        queryParams.push(endDate)
        countParams.push(endDate)
      }

      logsQuery += ` ORDER BY al.createdAt DESC LIMIT ? OFFSET ?`
      queryParams.push(limit, offset)

      countQuery = `SELECT COUNT(*) as total FROM activity_logs WHERE userId = ?`

      // Apply same filters to count query
      if (startDate) {
        countQuery += ` AND createdAt >= ?`
      }
      if (endDate) {
        countQuery += ` AND createdAt <= ?`
      }
    }

    // Fetch activity logs
    const logs = await query(logsQuery, queryParams)

    // Get total count
    const countResult = await query(countQuery, countParams)
    const total = countResult[0]?.total || 0

    // If Manager, also fetch list of PICs for filter dropdown
    let pics = []
    if (isManagerConvey || isAdmin) {
      if (isManagerConvey) {
        // Manager Conveyancing: Only show Conveyancing department PICs + self
        pics = await query(
          `SELECT u.id, u.name, u.role, d.name as department
           FROM users u
           LEFT JOIN departments d ON u.departmentId = d.id
           WHERE u.companyId = ?
             AND (
               (d.name = 'Conveyancing' AND u.role IN ('PIC', 'PIC Convey'))
               OR u.id = ?
             )
             AND u.isActive = 1
           ORDER BY u.name ASC`,
          [companyId, userId]
        )
      } else {
        // Admin: Show all users
        pics = await query(
          `SELECT u.id, u.name, u.role, d.name as department
           FROM users u
           LEFT JOIN departments d ON u.departmentId = d.id
           WHERE u.companyId = ?
             AND u.isActive = 1
           ORDER BY u.name ASC`,
          [companyId]
        )
      }
    }

    return NextResponse.json({
      success: true,
      data: {
        logs,
        total,
        limit,
        offset,
        pics: isManagerConvey || isAdmin ? pics : [],
        isManager: isManagerConvey || isAdmin
      }
    })

  } catch (error: any) {
    console.error("Error fetching activity logs:", error)
    return NextResponse.json(
      { success: false, error: error.message || "Failed to fetch activity logs" },
      { status: 500 }
    )
  }
}
