import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { query } from "@/lib/db"

// GET /api/hr/activity-logs - Get paginated activity logs with filters
export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const companyId = parseInt(session.user.companyId as string)
    const searchParams = req.nextUrl.searchParams

    // Pagination
    const page = parseInt(searchParams.get("page") || "1")
    const limit = parseInt(searchParams.get("limit") || "50")
    const offset = (page - 1) * limit

    // Filters
    const userId = searchParams.get("userId")
    const department = searchParams.get("department")
    const action = searchParams.get("action")
    const entityType = searchParams.get("entityType")
    const dateFrom = searchParams.get("dateFrom")
    const dateTo = searchParams.get("dateTo")
    const search = searchParams.get("search")

    // Build WHERE clause
    let whereConditions = ["u.companyId = ?"]
    const params: any[] = [companyId]

    if (userId && userId !== "all") {
      whereConditions.push("al.userId = ?")
      params.push(parseInt(userId))
    }

    if (department && department !== "all") {
      whereConditions.push("d.name = ?")
      params.push(department)
    }

    if (action && action !== "all") {
      whereConditions.push("al.action = ?")
      params.push(action)
    }

    if (entityType && entityType !== "all") {
      whereConditions.push("al.entityType = ?")
      params.push(entityType)
    }

    if (dateFrom) {
      whereConditions.push("DATE(al.createdAt) >= ?")
      params.push(dateFrom)
    }

    if (dateTo) {
      whereConditions.push("DATE(al.createdAt) <= ?")
      params.push(dateTo)
    }

    if (search) {
      whereConditions.push("al.details LIKE ?")
      params.push(`%${search}%`)
    }

    const whereClause = whereConditions.length > 0 ? `WHERE ${whereConditions.join(" AND ")}` : ""

    // Get total count
    const countResult = await query(
      `SELECT COUNT(*) as total
       FROM activity_logs al
       JOIN users u ON al.userId = u.id
       LEFT JOIN departments d ON u.departmentId = d.id
       ${whereClause}`,
      params
    )
    const total = countResult[0]?.total || 0
    const totalPages = Math.ceil(total / limit)

    // Get logs with pagination
    const logs = await query(
      `SELECT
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
        u.email as userEmail,
        u.role as userRole,
        d.name as department,
        d.color as departmentColor
      FROM activity_logs al
      JOIN users u ON al.userId = u.id
      LEFT JOIN departments d ON u.departmentId = d.id
      ${whereClause}
      ORDER BY al.createdAt DESC
      LIMIT ? OFFSET ?`,
      [...params, limit, offset]
    )

    // Get filter options (unique values for dropdowns)
    const users = await query(
      `SELECT DISTINCT u.id, u.name
       FROM users u
       JOIN activity_logs al ON u.id = al.userId
       WHERE u.companyId = ?
       ORDER BY u.name ASC`,
      [companyId]
    )

    const departments = await query(
      `SELECT DISTINCT d.name, d.color
       FROM departments d
       JOIN users u ON d.id = u.departmentId
       JOIN activity_logs al ON u.id = al.userId
       WHERE u.companyId = ?
       ORDER BY d.name ASC`,
      [companyId]
    )

    const actions = await query(
      `SELECT DISTINCT al.action
       FROM activity_logs al
       JOIN users u ON al.userId = u.id
       WHERE u.companyId = ?
       ORDER BY al.action ASC`,
      [companyId]
    )

    const entityTypes = await query(
      `SELECT DISTINCT al.entityType
       FROM activity_logs al
       JOIN users u ON al.userId = u.id
       WHERE u.companyId = ?
       ORDER BY al.entityType ASC`,
      [companyId]
    )

    return NextResponse.json({
      success: true,
      data: {
        logs,
        pagination: {
          total,
          page,
          limit,
          totalPages
        },
        filters: {
          users,
          departments,
          actions: actions.map((a: any) => a.action),
          entityTypes: entityTypes.map((e: any) => e.entityType)
        }
      }
    })
  } catch (error: any) {
    console.error("GET /api/hr/activity-logs error:", error)
    return NextResponse.json(
      { error: error.message || "Failed to fetch activity logs" },
      { status: 500 }
    )
  }
}
