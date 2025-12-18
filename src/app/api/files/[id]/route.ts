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

    // Fetch file stages
    const fileStages = await query(`
      SELECT
        fs.*,
        sm.stageName,
        sm.category,
        sm.sequenceOrder
      FROM file_stages fs
      INNER JOIN stage_masters sm ON fs.stageId = sm.id
      WHERE fs.fileId = ?
      ORDER BY fs.createdAt DESC
    `, [fileId])

    // Add stages to file
    file.fileStages = fileStages.map((stage: any) => ({
      ...stage,
      stage: {
        stageName: stage.stageName,
        category: stage.category,
        sequenceOrder: stage.sequenceOrder
      }
    }))

    // Fetch all file stages for this file
    const fileStagesSQL = `
      SELECT
        fs.id,
        fs.startDate,
        fs.status,
        fs.remarks,
        fs.completedDate,
        sm.id as stage_id,
        sm.stageCode,
        sm.stageName,
        sm.category
      FROM file_stages fs
      INNER JOIN stage_masters sm ON fs.stageId = sm.id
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
      stage: {
        id: stage.stage_id,
        stageCode: stage.stageCode,
        stageName: stage.stageName,
        category: stage.category,
      }
    }))

    // Fetch ALL possible stages for this file type (for progress timeline)
    const category = file.fileType === 'POT' || file.fileType === 'POC' ? 'POT_POC' :
                     file.fileType === 'SPA' ? 'SPA' :
                     file.fileType === 'LOAN' ? 'LOAN' :
                     file.fileType === 'Litigation' ? 'LITIGATION' :
                     file.fileType === 'Developer' ? 'DEVELOPER' :
                     'SPA' // default

    const allStagesSQL = `
      SELECT DISTINCT
        id,
        stageCode,
        stageName,
        category
      FROM stage_masters
      WHERE category = ?
      ORDER BY stageCode ASC
    `

    const allStagesRows = await query(allStagesSQL, [category])

    // Add file stages and all stages to file object
    file.fileStages = fileStages
    file.allStages = allStagesRows

    return successResponse(file)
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
    await execute(sql, queryParams)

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
 * Delete a file (soft delete by updating status)
 * Note: Admins can hard delete, others soft delete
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

    // Hard delete for Admin & SuperAdmin, soft delete for others
    if (role === "Admin" || isSuperAdmin) {
      // Hard delete: Remove from database
      await execute('DELETE FROM files WHERE id = ?', [fileId])

      return successResponse(null, "File permanently deleted")
    } else {
      // Soft delete: Update status to Cancelled
      await execute(
        'UPDATE files SET fileStatus = ? WHERE id = ?',
        ["Cancelled", fileId]
      )

      // Fetch updated file
      const softDeletedFile = await queryOne(
        'SELECT * FROM files WHERE id = ?',
        [fileId]
      )

      return successResponse(softDeletedFile, "File cancelled successfully")
    }
  } catch (error: any) {
    return handleApiError(error)
  }
}
