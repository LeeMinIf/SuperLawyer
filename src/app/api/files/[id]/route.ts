/**
 * Single File API Route
 * Handles operations on individual files
 *
 * Endpoints:
 * - GET /api/files/[id] - Get file by ID
 * - PUT /api/files/[id] - Update file
 * - DELETE /api/files/[id] - Delete file
 */

import { NextRequest, NextResponse } from "next/server"
import { query, queryOne, execute } from "@/lib/db"
import { buildSelectQuery, buildUpdateQuery } from "@/lib/query-builder"
import {
  successResponse,
  errorResponse,
  requireAuth,
  handleApiError,
} from "@/lib/api-utils"
import { fileIncludesSQL, fileJoinsSQL, transformFileRows } from "@/lib/db-helpers"
import { fileSchema } from "@/lib/validations"
import { getFileCategoryByType } from "@/lib/utils"
import { logActivity } from "@/lib/activity-logger"

/**
 * GET /api/files/[id]
 * Fetch a single file by ID with RBAC
 */
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // Require authentication
    const session = await requireAuth()
    const userRole = session.user.role
    const isSuperAdmin = userRole === 'SuperAdmin'
    const companyId = isSuperAdmin ? null : parseInt(session.user.companyId as string)
    const department = session.user.department as string

    const { id } = await params;
    const fileId = parseInt(id)

    if (isNaN(fileId)) {
      return errorResponse("Invalid file ID", 400)
    }

    // Fetch file with company isolation (skip for SuperAdmin)
    const sql = isSuperAdmin
      ? `
        SELECT ${fileIncludesSQL()}
        FROM files
        ${fileJoinsSQL()}
        WHERE files.id = ?
        LIMIT 1
      `
      : `
        SELECT ${fileIncludesSQL()}
        FROM files
        ${fileJoinsSQL()}
        WHERE files.id = ?
          AND clients.companyId = ?
        LIMIT 1
      `

    const rows = isSuperAdmin
      ? await query(sql, [fileId])
      : await query(sql, [fileId, companyId])

    if (rows.length === 0) {
      return errorResponse("File not found", 404)
    }

    const [file] = transformFileRows(rows)

    if (!file) {
      return errorResponse("File not found", 404)
    }

    // Check department-based access (RBAC) - Skip for SuperAdmin
    if (!isSuperAdmin) {
      // Litigation users can only see Litigation files
      if (department === "Litigation" && file.fileType !== "Litigation") {
        return errorResponse("Access denied - Department restriction", 403)
      }

      // Conveyancing users can see all property files (SPA, LOAN, POT, POC, Developer)
      if (
        department === "Conveyancing" &&
        !["SPA", "LOAN", "POT", "POC", "Developer"].includes(file.fileType)
      ) {
        return errorResponse("Access denied - Department restriction", 403)
      }
    }

    // Fetch all file stages for this file
    const fileStagesSQL = `
      SELECT
        fs.id,
        fs.startDate,
        fs.status,
        fs.remarks,
        fs.completedDate,
        fs.requiresApproval,
        sm.id as stage_id,
        sm.stageCode,
        sm.stageName,
        sm.category,
        sm.sequenceOrder,
        ss.id as submission_id,
        ss.status as submission_status,
        ss.submissionRemarks,
        ss.documentPath,
        ss.reviewRemarks,
        ss.reviewedAt,
        ss.createdAt as submittedAt
      FROM file_stages fs
      INNER JOIN stage_masters sm ON fs.stageId = sm.id
      LEFT JOIN stage_submissions ss ON fs.id = ss.fileStageId
      WHERE fs.fileId = ?
      ORDER BY sm.stageCode ASC, fs.id ASC
    `

    const stagesRows = await query(fileStagesSQL, [fileId])

    // Transform stages to nested structure
    const fileStages = stagesRows.map((stage: any) => ({
      id: stage.id,
      startDate: stage.startDate,
      status: stage.status,
      remarks: stage.remarks,
      completedDate: stage.completedDate,
      requiresApproval: stage.requiresApproval,
      stage: {
        id: stage.stage_id,
        stageCode: stage.stageCode,
        stageName: stage.stageName,
        category: stage.category,
        sequenceOrder: stage.sequenceOrder,
      },
      // Include submission data if exists
      submission: stage.submission_id ? {
        id: stage.submission_id,
        status: stage.submission_status,
        submissionRemarks: stage.submissionRemarks,
        documentPath: stage.documentPath,
        reviewRemarks: stage.reviewRemarks,
        reviewedAt: stage.reviewedAt,
        submittedAt: stage.submittedAt,
      } : null
    }))

    // Fetch ALL possible stages for this file type (for progress timeline)
    // Map fileType to category using utility function
    const category = getFileCategoryByType(file.fileType)

    const allStagesSQL = `
      SELECT DISTINCT
        id,
        stageCode,
        stageName,
        category,
        sequenceOrder
      FROM stage_masters
      WHERE category = ? AND companyId = ?
      ORDER BY sequenceOrder ASC
    `

    const allStagesRows = await query(allStagesSQL, [category, companyId])

    // Check if quotations table exists
    let useQuotationsTable = false
    try {
      await query('SELECT 1 FROM quotations LIMIT 1')
      useQuotationsTable = true
    } catch {
      useQuotationsTable = false
    }

    let quotationsData: any[] = []
    let quotationItemsRows: any[] = []

    if (useQuotationsTable) {
      // NEW FLOW: Fetch quotations from quotations table
      const quotationsSQL = `
        SELECT
          q.id,
          q.quotationNumber,
          q.purpose,
          q.legalFees,
          q.disbursement,
          q.reimbursement,
          q.sst,
          q.totalQuotation,
          q.status,
          q.validUntil,
          q.remarks,
          q.createdAt
        FROM quotations q
        WHERE q.fileId = ? AND q.deletedAt IS NULL
        ORDER BY q.createdAt DESC
      `
      quotationsData = await query(quotationsSQL, [fileId])

      // Fetch quotation items with quotationId
      const quotationItemsSQL = `
        SELECT
          qi.id,
          qi.quotationId,
          qi.itemCode,
          qi.name,
          qi.description,
          qi.billItemType,
          qi.quantity,
          qi.unitPrice,
          qi.amount,
          qi.taxRate,
          qi.taxAmount,
          qi.totalAmount,
          qi.measurement,
          qi.sortOrder
        FROM quotation_items qi
        WHERE qi.fileId = ?
        ORDER BY qi.quotationId, qi.billItemType, qi.sortOrder ASC
      `
      quotationItemsRows = await query(quotationItemsSQL, [fileId])
    } else {
      // LEGACY FLOW: Fetch quotation items without quotationId
      const quotationItemsSQL = `
        SELECT
          qi.id,
          qi.itemCode,
          qi.name,
          qi.description,
          qi.billItemType,
          qi.quantity,
          qi.unitPrice,
          qi.amount,
          qi.taxRate,
          qi.taxAmount,
          qi.totalAmount,
          qi.measurement,
          qi.sortOrder
        FROM quotation_items qi
        WHERE qi.fileId = ?
        ORDER BY qi.billItemType, qi.sortOrder ASC
      `
      quotationItemsRows = await query(quotationItemsSQL, [fileId])
    }

    // Add file stages, all stages, quotations, and quotation items to file object
    const fileWithStages = {
      ...file,
      fileStages,
      allStages: allStagesRows,
      quotations: quotationsData,
      quotationItems: quotationItemsRows
    }

    // Note: No activity logging for viewing files (Front Desk policy)
    // Only track create, update, delete, and restore actions

    return successResponse(fileWithStages)
  } catch (error: any) {
    return handleApiError(error)
  }
}

/**
 * PUT /api/files/[id]
 * Update an existing file
 */
export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // Require authentication
    const session = await requireAuth()
    const userRole = session.user.role
    const isSuperAdmin = userRole === 'SuperAdmin'
    const companyId = isSuperAdmin ? null : parseInt(session.user.companyId as string)

    const { id } = await params;
    const fileId = parseInt(id)

    if (isNaN(fileId)) {
      return errorResponse("Invalid file ID", 400)
    }

    // Parse request body
    const body = await req.json()
    console.log('📝 File Update Request:', { fileId, body })

    // Validate input data (partial schema for updates)
    const validatedData = fileSchema.partial().parse(body)

    // Check if file exists and belongs to user's company (skip company check for SuperAdmin)
    const existingFile = isSuperAdmin
      ? await queryOne(`
          SELECT files.*
          FROM files
          WHERE files.id = ?
        `, [fileId])
      : await queryOne(`
          SELECT files.*
          FROM files
          INNER JOIN clients ON files.clientId = clients.id
          WHERE files.id = ? AND clients.companyId = ?
        `, [fileId, companyId])

    if (!existingFile) {
      return errorResponse("File not found", 404)
    }

    // If updating clientId, verify new client belongs to same company (skip for SuperAdmin)
    if (validatedData.clientId && !isSuperAdmin) {
      const newClient = await queryOne(
        'SELECT * FROM clients WHERE id = ? AND companyId = ?',
        [validatedData.clientId, companyId]
      )

      if (!newClient) {
        return errorResponse("Client not found or access denied", 404)
      }
    } else if (validatedData.clientId && isSuperAdmin) {
      // SuperAdmin: Just verify client exists
      const newClient = await queryOne(
        'SELECT * FROM clients WHERE id = ?',
        [validatedData.clientId]
      )

      if (!newClient) {
        return errorResponse("Client not found", 404)
      }
    }

    // Check for duplicate reference number (if updating refNumber)
    if (validatedData.refNumber && validatedData.refNumber !== existingFile.refNumber) {
      const duplicate = await queryOne(
        'SELECT id FROM files WHERE refNumber = ?',
        [validatedData.refNumber]
      )

      if (duplicate) {
        return errorResponse("Reference number already exists", 409)
      }
    }

    // Prepare update data (remove nested relations as they're just IDs)
    const updateData: any = { ...validatedData }

    // Convert date strings to Date objects
    if (validatedData.dof) {
      updateData.dof = new Date(validatedData.dof)
    }

    if (validatedData.handoverDate) {
      updateData.handoverDate = new Date(validatedData.handoverDate)
    }

    // Update file in database
    const { sql, params: queryParams } = buildUpdateQuery('files', updateData, { id: fileId })
    console.log('🔄 Executing SQL:', sql, queryParams)

    const result = await execute(sql, queryParams)
    console.log('✅ Update result:', result)

    // Log activity for file update
    const userId = session.user.id ? parseInt(session.user.id as string) : null
    const logCompanyId = companyId ?? existingFile.companyId
    if (userId && logCompanyId) {
      try {
        const { logActivity, ActivityActions, ActivityModules, EntityTypes } = await import('@/lib/activity-logger')
        await logActivity(
          userId,
          logCompanyId,
          ActivityActions.UPDATE,
          ActivityModules.FILES,
          `Updated file "${existingFile.refNumber}"`,
          EntityTypes.FILE,
          fileId,
          null,
          req
        )
      } catch (logError) {
        console.error("Error logging file update activity:", logError)
        // Don't fail the request if logging fails
      }
    }

    // Fetch updated file with relations
    const updatedRows = await query(`
      SELECT ${fileIncludesSQL()}
      FROM files
      ${fileJoinsSQL()}
      WHERE files.id = ?
    `, [fileId])

    const [updatedFile] = transformFileRows(updatedRows)

    return successResponse(updatedFile, "File updated successfully")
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

/**
 * DELETE /api/files/[id]
 * Soft delete a file (move to History)
 */
export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // Require authentication
    const session = await requireAuth()
    const role = session.user.role
    const isSuperAdmin = role === 'SuperAdmin'
    const companyId = isSuperAdmin ? null : parseInt(session.user.companyId as string)

    const { id } = await params;
    const fileId = parseInt(id)

    if (isNaN(fileId)) {
      return errorResponse("Invalid file ID", 400)
    }

    // Check if file exists, is not already deleted, and belongs to user's company
    const existingFile = isSuperAdmin
      ? await queryOne(`
          SELECT files.*
          FROM files
          WHERE files.id = ? AND files.deletedAt IS NULL
        `, [fileId])
      : await queryOne(`
          SELECT files.*
          FROM files
          INNER JOIN clients ON files.clientId = clients.id
          WHERE files.id = ?
            AND files.deletedAt IS NULL
            AND clients.companyId = ?
        `, [fileId, companyId])

    if (!existingFile) {
      return errorResponse("File not found", 404)
    }

    // Soft delete: Set deletedAt timestamp and deletedBy user (moves to History)
    const userId = parseInt(session.user.id as string)
    await execute(
      'UPDATE files SET deletedAt = NOW(), deletedBy = ? WHERE id = ?',
      [userId, fileId]
    )

    // Log activity for file deletion
    if (companyId) {
      try {
        const { logActivity, ActivityActions, ActivityModules, EntityTypes } = await import('@/lib/activity-logger')
        await logActivity(
          userId,
          companyId,
          ActivityActions.DELETE,
          ActivityModules.FILES,
          `Deleted file ${existingFile.refNumber}`,
          EntityTypes.FILE,
          fileId,
          null,
          req
        )
      } catch (logError) {
        console.error('Failed to log activity:', logError)
        // Don't fail the request if logging fails
      }
    }

    return successResponse(null, "File moved to History")
  } catch (error: any) {
    return handleApiError(error)
  }
}
