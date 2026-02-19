/**
 * Court Dates API Route (Native MySQL)
 * Handles CRUD operations for court dates with RBAC and multi-tenant isolation
 *
 * Endpoints:
 * - GET /api/court-dates - List court dates with filters and pagination
 * - POST /api/court-dates - Create new court date
 */

import { NextRequest, NextResponse } from "next/server"
import { query, queryOne, insert } from "@/lib/db"
import { buildInsertQuery } from "@/lib/query-builder"
import {
  successResponse,
  errorResponse,
  requireAuth,
  parsePagination,
  handleApiError,
} from "@/lib/api-utils"
import { logActivity } from "@/lib/activity-logger"
import { z } from "zod"

// Court Date validation schema
const courtDateSchema = z.object({
  fileId: z.number().int().positive("File ID is required"),
  caseNumber: z.string().optional().nullable(),
  courtName: z.string().min(1, "Court name is required"),
  courtType: z.string().optional().nullable(),
  dateType: z.string().min(1, "Date type is required"),
  scheduledDate: z.string().min(1, "Scheduled date is required"),
  scheduledTime: z.string().optional().nullable(),
  endDate: z.string().optional().nullable(),
  status: z.string().default("Upcoming"),
  priority: z.string().default("Normal"),
  description: z.string().optional().nullable(),
  venue: z.string().optional().nullable(),
  judgeName: z.string().optional().nullable(),
  opposingCounsel: z.string().optional().nullable(),
  opposingParty: z.string().optional().nullable(),
  reminderDays: z.number().int().default(7),
  picId: z.number().int().optional().nullable(),
  attendees: z.string().optional().nullable(),
})

/**
 * GET /api/court-dates
 * Fetch court dates with pagination, filters, and RBAC
 *
 * Query Parameters:
 * - page: Page number (default: 1)
 * - limit: Items per page (default: 20, max: 100)
 * - fileId: Filter by file ID
 * - status: Filter by status (Upcoming, Completed, Postponed, Cancelled)
 * - dateType: Filter by date type (Mention, Trial, Hearing, etc.)
 * - startDate: Filter court dates from this date
 * - endDate: Filter court dates until this date
 * - upcoming: If 'true', only show future dates
 * - search: Search in case number, court name, description
 */
export async function GET(req: NextRequest) {
  try {
    // Require authentication
    const session = await requireAuth()

    // Get user details from session
    const userRole = session.user.role
    const companyIdStr = session.user.companyId as string | undefined
    const companyId = companyIdStr && !isNaN(parseInt(companyIdStr)) ? parseInt(companyIdStr) : null

    // Parse query parameters
    const { searchParams } = new URL(req.url)
    const { page, limit } = parsePagination(searchParams)

    // Build WHERE conditions
    const whereParts: string[] = []
    const params: any[] = []

    // Exclude deleted court dates
    whereParts.push('cd.deletedAt IS NULL')

    // Company isolation for non-SuperAdmin
    if (userRole !== 'SuperAdmin' && companyId) {
      whereParts.push('cd.companyId = ?')
      params.push(companyId)
    }

    // Filter by file ID
    const fileId = searchParams.get('fileId')
    if (fileId) {
      whereParts.push('cd.fileId = ?')
      params.push(parseInt(fileId))
    }

    // Filter by status
    const status = searchParams.get('status')
    if (status && status !== 'all') {
      whereParts.push('cd.status = ?')
      params.push(status)
    }

    // Filter by date type
    const dateType = searchParams.get('dateType')
    if (dateType && dateType !== 'all') {
      whereParts.push('cd.dateType = ?')
      params.push(dateType)
    }

    // Filter by date range
    const startDate = searchParams.get('startDate')
    const endDate = searchParams.get('endDate')
    if (startDate) {
      whereParts.push('cd.scheduledDate >= ?')
      params.push(startDate)
    }
    if (endDate) {
      whereParts.push('cd.scheduledDate <= ?')
      params.push(endDate)
    }

    // Filter upcoming dates only
    const upcoming = searchParams.get('upcoming')
    if (upcoming === 'true') {
      whereParts.push('cd.scheduledDate >= CURDATE()')
      whereParts.push('cd.status = ?')
      params.push('Upcoming')
    }

    // Search filter
    const search = searchParams.get('search')
    if (search) {
      whereParts.push('(cd.caseNumber LIKE ? OR cd.courtName LIKE ? OR cd.description LIKE ? OR f.refNumber LIKE ?)')
      const searchTerm = `%${search}%`
      params.push(searchTerm, searchTerm, searchTerm, searchTerm)
    }

    // Filter by PIC (for PIC role users)
    if (userRole === 'PIC' && session.user.id) {
      whereParts.push('cd.picId = ?')
      params.push(parseInt(session.user.id as string))
    }

    const whereClause = whereParts.length > 0 ? `WHERE ${whereParts.join(' AND ')}` : ''
    const offset = (page - 1) * limit

    // Build SELECT query with JOINs
    const selectSQL = `
      SELECT
        cd.*,
        f.refNumber as fileRefNumber,
        f.fileType,
        f.fileStatus,
        c.name as clientName,
        c.phone as clientPhone,
        pic.name as picName,
        creator.name as createdByName,
        updater.name as updatedByName
      FROM court_dates cd
      INNER JOIN files f ON cd.fileId = f.id
      INNER JOIN clients c ON f.clientId = c.id
      LEFT JOIN users pic ON cd.picId = pic.id
      LEFT JOIN users creator ON cd.createdBy = creator.id
      LEFT JOIN users updater ON cd.updatedBy = updater.id
      ${whereClause}
      ORDER BY cd.scheduledDate ASC, cd.scheduledTime ASC
      LIMIT ? OFFSET ?
    `.trim()

    const countSQL = `
      SELECT COUNT(*) as count
      FROM court_dates cd
      INNER JOIN files f ON cd.fileId = f.id
      ${whereClause}
    `.trim()

    // Execute queries
    const queryParams = [...params]
    const paginationParams = [...params, limit, offset]

    const [courtDates, countResult] = await Promise.all([
      query(selectSQL, paginationParams),
      queryOne(countSQL, queryParams)
    ])

    const total = countResult?.count || 0

    // Transform results
    const transformedDates = courtDates.map((row: any) => ({
      id: row.id,
      fileId: row.fileId,
      caseNumber: row.caseNumber,
      courtName: row.courtName,
      courtType: row.courtType,
      dateType: row.dateType,
      scheduledDate: row.scheduledDate,
      scheduledTime: row.scheduledTime,
      endDate: row.endDate,
      status: row.status,
      priority: row.priority,
      description: row.description,
      venue: row.venue,
      judgeName: row.judgeName,
      opposingCounsel: row.opposingCounsel,
      opposingParty: row.opposingParty,
      reminderDays: row.reminderDays,
      reminderSent: row.reminderSent,
      reminderSentAt: row.reminderSentAt,
      outcome: row.outcome,
      nextActionRequired: row.nextActionRequired,
      nextCourtDateId: row.nextCourtDateId,
      picId: row.picId,
      attendees: row.attendees,
      documentPaths: row.documentPaths,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
      // Related data
      file: {
        refNumber: row.fileRefNumber,
        fileType: row.fileType,
        fileStatus: row.fileStatus,
      },
      client: {
        name: row.clientName,
        phone: row.clientPhone,
      },
      pic: row.picName ? { name: row.picName } : null,
      createdBy: row.createdByName ? { name: row.createdByName } : null,
      updatedBy: row.updatedByName ? { name: row.updatedByName } : null,
    }))

    // Pagination metadata
    const pagination = {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    }

    return NextResponse.json({
      success: true,
      data: transformedDates,
      pagination,
    })
  } catch (error: any) {
    return handleApiError(error)
  }
}

/**
 * POST /api/court-dates
 * Create a new court date
 */
export async function POST(req: NextRequest) {
  try {
    // Require authentication
    const session = await requireAuth()
    const companyId = parseInt(session.user.companyId as string)
    const userId = parseInt(session.user.id as string)

    // Parse request body
    const body = await req.json()

    // Validate input data
    const validatedData = courtDateSchema.parse(body)

    // Verify file belongs to user's company
    const file = await queryOne<any>(
      `SELECT f.id, f.refNumber, c.name as clientName
       FROM files f
       INNER JOIN clients c ON f.clientId = c.id
       WHERE f.id = ? AND f.companyId = ? AND f.deletedAt IS NULL`,
      [validatedData.fileId, companyId]
    )

    if (!file) {
      return errorResponse("File not found or access denied", 404)
    }

    // Prepare court date data
    const courtDateData: any = {
      fileId: validatedData.fileId,
      caseNumber: validatedData.caseNumber || null,
      courtName: validatedData.courtName,
      courtType: validatedData.courtType || null,
      dateType: validatedData.dateType,
      scheduledDate: validatedData.scheduledDate,
      scheduledTime: validatedData.scheduledTime || null,
      endDate: validatedData.endDate || null,
      status: validatedData.status,
      priority: validatedData.priority,
      description: validatedData.description || null,
      venue: validatedData.venue || null,
      judgeName: validatedData.judgeName || null,
      opposingCounsel: validatedData.opposingCounsel || null,
      opposingParty: validatedData.opposingParty || null,
      reminderDays: validatedData.reminderDays,
      picId: validatedData.picId || null,
      attendees: validatedData.attendees || null,
      companyId: companyId,
      createdBy: userId,
      updatedBy: userId,
      createdAt: new Date(),
      updatedAt: new Date(),
    }

    // Build INSERT query
    const { sql, params } = buildInsertQuery('court_dates', courtDateData)

    // Create court date
    const courtDateId = await insert(sql, params)

    // Log activity
    await logActivity(
      userId,
      companyId,
      'create',
      'Court Dates',
      `Created court date for file ${file.refNumber} - ${validatedData.dateType} on ${validatedData.scheduledDate}`,
      'court_date',
      courtDateId
    )

    // Fetch created court date with relations
    const createdDate = await queryOne(`
      SELECT
        cd.*,
        f.refNumber as fileRefNumber,
        f.fileType,
        c.name as clientName,
        pic.name as picName
      FROM court_dates cd
      INNER JOIN files f ON cd.fileId = f.id
      INNER JOIN clients c ON f.clientId = c.id
      LEFT JOIN users pic ON cd.picId = pic.id
      WHERE cd.id = ?
    `, [courtDateId])

    return successResponse({
      ...createdDate,
      file: {
        refNumber: createdDate?.fileRefNumber,
        fileType: createdDate?.fileType,
      },
      client: {
        name: createdDate?.clientName,
      },
      pic: createdDate?.picName ? { name: createdDate.picName } : null,
    }, "Court date created successfully")
  } catch (error: any) {
    // Handle Zod validation errors
    if (error.name === "ZodError") {
      return errorResponse(
        error.errors.map((e: any) => e.message).join(", "),
        400
      )
    }

    return handleApiError(error)
  }
}
