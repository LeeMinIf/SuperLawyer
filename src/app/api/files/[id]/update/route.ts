/**
 * Comprehensive File Update API Route
 * PUT /api/files/[id]/update
 * Updates file, client, property, and financial information
 */

import { NextRequest, NextResponse } from "next/server"
import { query, queryOne, execute, beginTransaction } from "@/lib/db"
import { requireAuth, handleApiError, successResponse, errorResponse } from "@/lib/api-utils"
import { logActivity } from "@/lib/activity-logger"

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  let tx: any = null

  try {
    // Require authentication
    const session = await requireAuth()
    const userRole = session.user.role
    const isSuperAdmin = userRole === 'SuperAdmin'
    const companyId = isSuperAdmin ? null : parseInt(session.user.companyId as string)

    const { id } = await params
    const fileId = parseInt(id)

    if (isNaN(fileId)) {
      return errorResponse("Invalid file ID", 400)
    }

    // Parse request body
    const body = await req.json()
    console.log('📝 File Update Request:', { fileId, body })

    // Verify file exists and belongs to user's company
    const existingFile = isSuperAdmin
      ? await queryOne(`
          SELECT files.*, clients.companyId
          FROM files
          INNER JOIN clients ON files.clientId = clients.id
          WHERE files.id = ?
        `, [fileId])
      : await queryOne(`
          SELECT files.*, clients.companyId
          FROM files
          INNER JOIN clients ON files.clientId = clients.id
          WHERE files.id = ? AND clients.companyId = ?
        `, [fileId, companyId])

    if (!existingFile) {
      return errorResponse("File not found", 404)
    }

    // Start transaction
    tx = await beginTransaction()

    // 1. Update Client Information
    if (body.client) {
      const { name, nric, phone, email, address } = body.client

      await tx.execute(
        `UPDATE clients
         SET name = ?, nric = ?, phone = ?, email = ?, address = ?, updatedAt = CURRENT_TIMESTAMP
         WHERE id = ?`,
        [name, nric, phone, email, address || null, existingFile.clientId]
      )
    }

    // 2. Update Property Information (if exists)
    if (body.property && existingFile.propertyId) {
      const {
        propertyAddress,
        propertyType,
        unitNo,
        developerName,
        purchasePrice,
        loanAmount,
        markupPrice,
        consent,
        title,
        titleType,
      } = body.property

      await tx.execute(
        `UPDATE properties
         SET propertyAddress = ?,
             propertyType = ?,
             unitNo = ?,
             developerName = ?,
             purchasePrice = ?,
             loanAmount = ?,
             markupPrice = ?,
             consent = ?,
             title = ?,
             titleType = ?,
             updatedAt = CURRENT_TIMESTAMP
         WHERE id = ?`,
        [
          propertyAddress || null,
          propertyType || null,
          unitNo || null,
          developerName || null,
          purchasePrice || null,
          loanAmount || null,
          markupPrice || null,
          consent || null,
          title || null,
          titleType || null,
          existingFile.propertyId,
        ]
      )
    } else if (body.property && !existingFile.propertyId) {
      // Create new property if doesn't exist
      const {
        propertyAddress,
        propertyType,
        unitNo,
        developerName,
        purchasePrice,
        loanAmount,
        markupPrice,
        consent,
        title,
        titleType,
      } = body.property

      const propertyId = await tx.insert(
        `INSERT INTO properties
         (propertyAddress, propertyType, unitNo, developerName, purchasePrice, loanAmount, markupPrice, consent, title, titleType, companyId)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          propertyAddress || null,
          propertyType || null,
          unitNo || null,
          developerName || null,
          purchasePrice || null,
          loanAmount || null,
          markupPrice || null,
          consent || null,
          title || null,
          titleType || null,
          existingFile.companyId,
        ]
      )

      // Update file with new propertyId
      await tx.execute(
        'UPDATE files SET propertyId = ? WHERE id = ?',
        [propertyId, fileId]
      )
    }

    // 3. Update Financial Information (if exists)
    if (body.financial && existingFile.financialId) {
      const {
        totalQuotation,
        legalFees,
        disbursement,
        sst,
        stampDuty,
        balanceUnpaid,
        paidToDate,
        statusPayment,
        remarks,
      } = body.financial

      await tx.execute(
        `UPDATE financials
         SET totalQuotation = ?,
             legalFees = ?,
             disbursement = ?,
             sst = ?,
             stampDuty = ?,
             balanceUnpaid = ?,
             paidToDate = ?,
             statusPayment = ?,
             remarks = ?,
             updatedAt = CURRENT_TIMESTAMP
         WHERE id = ?`,
        [
          totalQuotation || null,
          legalFees || null,
          disbursement || null,
          sst || null,
          stampDuty || null,
          balanceUnpaid || null,
          paidToDate || null,
          statusPayment || null,
          remarks || null,
          existingFile.financialId,
        ]
      )
    } else if (body.financial && !existingFile.financialId) {
      // Create new financial record if doesn't exist
      const {
        totalQuotation,
        legalFees,
        disbursement,
        sst,
        stampDuty,
        balanceUnpaid,
        paidToDate,
        statusPayment,
        remarks,
      } = body.financial

      const financialId = await tx.insert(
        `INSERT INTO financials
         (totalQuotation, legalFees, disbursement, sst, stampDuty, balanceUnpaid, paidToDate, statusPayment, remarks, companyId)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          totalQuotation || null,
          legalFees || null,
          disbursement || null,
          sst || null,
          stampDuty || null,
          balanceUnpaid || null,
          paidToDate || null,
          statusPayment || null,
          remarks || null,
          existingFile.companyId,
        ]
      )

      // Update file with new financialId
      await tx.execute(
        'UPDATE files SET financialId = ? WHERE id = ?',
        [financialId, fileId]
      )
    }

    // 4. Update File Information
    const updateFields: string[] = []
    const updateValues: any[] = []

    // File type
    if (body.fileType) {
      updateFields.push('fileType = ?')
      updateValues.push(body.fileType)
    }

    // Law Firm and Branch
    if (body.lawFirmId) {
      updateFields.push('lawFirmId = ?')
      updateValues.push(body.lawFirmId)
    }

    if (body.branchId) {
      updateFields.push('branchId = ?')
      updateValues.push(body.branchId)
    }

    // Reference number (usually shouldn't change, but allow it)
    if (body.refNumber && body.refNumber !== existingFile.refNumber) {
      // Check for duplicates
      const duplicate = await tx.queryOne(
        'SELECT id FROM files WHERE refNumber = ? AND id != ?',
        [body.refNumber, fileId]
      )

      if (duplicate) {
        await tx.rollback()
        return errorResponse("Reference number already exists", 409)
      }

      updateFields.push('refNumber = ?')
      updateValues.push(body.refNumber)
    }

    // Other file fields
    const fileFieldMappings = [
      { key: 'pic', column: 'picId' },
      { key: 'dof', column: 'dof' },
      { key: 'handoverDate', column: 'handoverDate' },
      { key: 'quotationNumber', column: 'quotationNumber' },
      { key: 'fileStatus', column: 'fileStatus' },
      { key: 'typeOfMatter', column: 'typeOfMatter' },
      { key: 'projectName', column: 'projectName' },
      { key: 'sancoBranch', column: 'sancoBranch' },
      { key: 'actingFor', column: 'actingFor' },
      { key: 'bank', column: 'bank' },
      { key: 'bankBranch', column: 'bankBranch' },
      { key: 'agentBanker', column: 'agentBanker' },
      { key: 'agencyBank', column: 'agencyBank' },
      { key: 'loanSolicitor', column: 'loanSolicitor' },
      { key: 'purchaserSolicitor', column: 'purchaserSolicitor' },
      { key: 'vendorSolicitor', column: 'vendorSolicitor' },
      { key: 'dateReceivedLI', column: 'dateReceivedLI' },
      { key: 'dateClosedFile', column: 'dateClosedFile' },
      { key: 'spaDate', column: 'spaDate' },
      { key: 'completionDate', column: 'completionDate' },
    ]

    for (const mapping of fileFieldMappings) {
      if (body[mapping.key] !== undefined) {
        updateFields.push(`${mapping.column} = ?`)
        updateValues.push(body[mapping.key] || null)
      }
    }

    // Always update updatedAt
    updateFields.push('updatedAt = CURRENT_TIMESTAMP')

    // Execute file update if there are fields to update
    if (updateFields.length > 1) { // More than just updatedAt
      updateValues.push(fileId)
      const updateSQL = `UPDATE files SET ${updateFields.join(', ')} WHERE id = ?`
      console.log('🔄 Executing SQL:', updateSQL, updateValues)
      await tx.execute(updateSQL, updateValues)
    }

    // Commit transaction
    await tx.commit()
    console.log('✅ File update committed successfully')

    // Log activity for file update
    const userId = session.user.id ? parseInt(session.user.id as string) : null
    if (userId) {
      try {
        const { logActivity, ActivityActions, EntityTypes } = await import('@/lib/activity-logger')
        await logActivity(
          userId,
          ActivityActions.FILE_UPDATED,
          EntityTypes.FILE,
          fileId,
          `Updated file "${existingFile.refNumber}"`,
          req
        )
      } catch (logError) {
        console.error("Error logging file update activity:", logError)
        // Don't fail the request if logging fails
      }
    }

    // Log activity after successful file update
    try {
      await logActivity({
        userId: parseInt(session.user.id as string),
        companyId: existingFile.companyId,
        action: 'update',
        module: 'Front Desk',
        description: `Updated file ${existingFile.refNumber}`,
        ipAddress: req.headers.get('x-forwarded-for') || req.headers.get('x-real-ip') || null,
        userAgent: req.headers.get('user-agent') || null,
        metadata: {
          fileId,
          refNumber: existingFile.refNumber,
          updatedFields: Object.keys(body),
        }
      })
    } catch (logError) {
      console.error('Failed to log activity:', logError)
      // Don't fail the request if logging fails
    }

    return successResponse(
      { id: fileId },
      "File updated successfully"
    )
  } catch (error: any) {
    // Rollback transaction on error
    if (tx) {
      try {
        await tx.rollback()
      } catch (rollbackError) {
        console.error('Error rolling back transaction:', rollbackError)
      }
    }

    return handleApiError(error)
  }
}
