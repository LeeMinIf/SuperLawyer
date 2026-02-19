/**
 * Court Date by ID API Route (Native MySQL)
 * Handles single court date operations
 *
 * Endpoints:
 * - GET /api/court-dates/[id] - Get court date by ID
 * - PUT /api/court-dates/[id] - Update court date
 * - DELETE /api/court-dates/[id] - Soft delete court date
 */

import { NextRequest, NextResponse } from "next/server"
import { query, queryOne, execute } from "@/lib/db"
import {
  successResponse,
  errorResponse,
  requireAuth,
  handleApiError,
} from "@/lib/api-utils"
import { logActivity } from "@/lib/activity-logger"
import { z } from "zod"

// Update schema
const updateCourtDateSchema = z.object({
  caseNumber: z.string().optional().nullable(),
  courtName: z.string().min(1, "Court name is required").optional(),
  courtType: z.string().optional().nullable(),
  dateType: z.string().min(1, "Date type is required").optional(),
  scheduledDate: z.string().optional(),
  scheduledTime: z.string().optional().nullable(),
  endDate: z.string().optional().nullable(),
  status: z.string().optional(),
  priority: z.string().optional(),
  description: z.string().optional().nullable(),
  venue: z.string().optional().nullable(),
  judgeName: z.string().optional().nullable(),
  opposingCounsel: z.string().optional().nullable(),
  opposingParty: z.string().optional().nullable(),
  reminderDays: z.number().int().optional(),
  outcome: z.string().optional().nullable(),
  nextActionRequired: z.string().optional().nullable(),
  nextCourtDateId: z.number().int().optional().nullable(),
  picId: z.number().int().optional().nullable(),
  attendees: z.string().optional().nullable(),
  documentPaths: z.string().optional().nullable(),
})

/**
 * GET /api/court-dates/[id]
 * Get single court date by ID
 */
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await requireAuth()
    const { id } = await params
    const courtDateId = parseInt(id)

    const userRole = session.user.role
    const companyIdStr = session.user.companyId as string | undefined
    const companyId = companyIdStr && !isNaN(parseInt(companyIdStr)) ? parseInt(companyIdStr) : null

    // Build query with company isolation
    let sql = `
      SELECT
        cd.*,
        f.refNumber as fileRefNumber,
        f.fileType,
        f.fileStatus,
        c.name as clientName,
        c.phone as clientPhone,
        c.email as clientEmail,
        pic.name as picName,
        pic.email as picEmail,
        creator.name as createdByName,
        updater.name as updatedByName
      FROM court_dates cd
      INNER JOIN files f ON cd.fileId = f.id
      INNER JOIN clients c ON f.clientId = c.id
      LEFT JOIN users pic ON cd.picId = pic.id
      LEFT JOIN users creator ON cd.createdBy = creator.id
      LEFT JOIN users updater ON cd.updatedBy = updater.id
      WHERE cd.id = ? AND cd.deletedAt IS NULL
    `
    const queryParams: any[] = [courtDateId]

    // Company isolation for non-SuperAdmin
    if (userRole !== 'SuperAdmin' && companyId) {
      sql += ' AND cd.companyId = ?'
      queryParams.push(companyId)
    }

    const courtDate = await queryOne(sql, queryParams)

    if (!courtDate) {
      return errorResponse("Court date not found", 404)
    }

    // Get related court date reminders
    const reminders = await query(
      `SELECT cdr.*, u.name as userName
       FROM court_date_reminders cdr
       LEFT JOIN users u ON cdr.userId = u.id
       WHERE cdr.courtDateId = ?
       ORDER BY cdr.sentAt DESC`,
      [courtDateId]
    )

    // Transform result
    const result = {
      id: courtDate.id,
      fileId: courtDate.fileId,
      caseNumber: courtDate.caseNumber,
      courtName: courtDate.courtName,
      courtType: courtDate.courtType,
      dateType: courtDate.dateType,
      scheduledDate: courtDate.scheduledDate,
      scheduledTime: courtDate.scheduledTime,
      endDate: courtDate.endDate,
      status: courtDate.status,
      priority: courtDate.priority,
      description: courtDate.description,
      venue: courtDate.venue,
      judgeName: courtDate.judgeName,
      opposingCounsel: courtDate.opposingCounsel,
      opposingParty: courtDate.opposingParty,
      reminderDays: courtDate.reminderDays,
      reminderSent: courtDate.reminderSent,
      reminderSentAt: courtDate.reminderSentAt,
      outcome: courtDate.outcome,
      nextActionRequired: courtDate.nextActionRequired,
      nextCourtDateId: courtDate.nextCourtDateId,
      picId: courtDate.picId,
      attendees: courtDate.attendees,
      documentPaths: courtDate.documentPaths,
      createdAt: courtDate.createdAt,
      updatedAt: courtDate.updatedAt,
      // Related data
      file: {
        refNumber: courtDate.fileRefNumber,
        fileType: courtDate.fileType,
        fileStatus: courtDate.fileStatus,
      },
      client: {
        name: courtDate.clientName,
        phone: courtDate.clientPhone,
        email: courtDate.clientEmail,
      },
      pic: courtDate.picName ? {
        name: courtDate.picName,
        email: courtDate.picEmail,
      } : null,
      createdBy: courtDate.createdByName ? { name: courtDate.createdByName } : null,
      updatedBy: courtDate.updatedByName ? { name: courtDate.updatedByName } : null,
      reminders: reminders.map((r: any) => ({
        id: r.id,
        reminderType: r.reminderType,
        daysBefore: r.daysBefore,
        sentAt: r.sentAt,
        acknowledged: r.acknowledged,
        acknowledgedAt: r.acknowledgedAt,
        user: r.userName ? { name: r.userName } : null,
      })),
    }

    return successResponse(result)
  } catch (error: any) {
    return handleApiError(error)
  }
}

/**
 * PUT /api/court-dates/[id]
 * Update court date
 */
export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await requireAuth()
    const { id } = await params
    const courtDateId = parseInt(id)
    const userId = parseInt(session.user.id as string)
    const companyId = parseInt(session.user.companyId as string)

    // Verify court date exists and belongs to company
    const existing = await queryOne<any>(
      `SELECT cd.*, f.refNumber
       FROM court_dates cd
       INNER JOIN files f ON cd.fileId = f.id
       WHERE cd.id = ? AND cd.companyId = ? AND cd.deletedAt IS NULL`,
      [courtDateId, companyId]
    )

    if (!existing) {
      return errorResponse("Court date not found", 404)
    }

    // Parse and validate request body
    const body = await req.json()
    const validatedData = updateCourtDateSchema.parse(body)

    // Build UPDATE query dynamically
    const updateFields: string[] = []
    const updateParams: any[] = []

    Object.entries(validatedData).forEach(([key, value]) => {
      if (value !== undefined) {
        // Convert camelCase to snake_case for database columns
        const dbColumn = key.replace(/[A-Z]/g, letter => `_${letter.toLowerCase()}`)
        updateFields.push(`${key} = ?`)
        updateParams.push(value)
      }
    })

    // Always update updatedBy and updatedAt
    updateFields.push('updatedBy = ?', 'updatedAt = NOW()')
    updateParams.push(userId)

    // Add court date ID for WHERE clause
    updateParams.push(courtDateId)

    // Execute update
    await execute(
      `UPDATE court_dates SET ${updateFields.join(', ')} WHERE id = ?`,
      updateParams
    )

    // Log activity
    await logActivity(
      userId,
      companyId,
      'update',
      'Court Dates',
      `Updated court date for file ${existing.refNumber}`,
      'court_date',
      courtDateId
    )

    // Fetch updated court date
    const updated = await queryOne(`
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
      ...updated,
      file: {
        refNumber: updated?.fileRefNumber,
        fileType: updated?.fileType,
      },
      client: {
        name: updated?.clientName,
      },
      pic: updated?.picName ? { name: updated.picName } : null,
    }, "Court date updated successfully")
  } catch (error: any) {
    if (error.name === "ZodError") {
      return errorResponse(
        error.errors.map((e: any) => e.message).join(", "),
        400
      )
    }
    return handleApiError(error)
  }
}

/**
 * DELETE /api/court-dates/[id]
 * Soft delete court date
 */
export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await requireAuth()
    const { id } = await params
    const courtDateId = parseInt(id)
    const userId = parseInt(session.user.id as string)
    const companyId = parseInt(session.user.companyId as string)

    // Verify court date exists and belongs to company
    const existing = await queryOne<any>(
      `SELECT cd.*, f.refNumber
       FROM court_dates cd
       INNER JOIN files f ON cd.fileId = f.id
       WHERE cd.id = ? AND cd.companyId = ? AND cd.deletedAt IS NULL`,
      [courtDateId, companyId]
    )

    if (!existing) {
      return errorResponse("Court date not found", 404)
    }

    // Soft delete
    await execute(
      `UPDATE court_dates SET deletedAt = NOW(), deletedBy = ?, updatedAt = NOW() WHERE id = ?`,
      [userId, courtDateId]
    )

    // Log activity
    await logActivity(
      userId,
      companyId,
      'delete',
      'Court Dates',
      `Deleted court date for file ${existing.refNumber} - ${existing.dateType} on ${existing.scheduledDate}`,
      'court_date',
      courtDateId
    )

    return successResponse(null, "Court date deleted successfully")
  } catch (error: any) {
    return handleApiError(error)
  }
}
