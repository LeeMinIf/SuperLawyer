/**
 * Front Desk Helper Functions
 * Specialized utilities for Front Desk operations
 */

import { Session } from "next-auth"
import { query, queryOne, insert, execute, beginTransaction } from "@/lib/db"
import { buildInsertQuery } from "@/lib/query-builder"

// ============================================
// STATS CALCULATION
// ============================================

export async function getFrontDeskStats(session: Session) {
  const companyId = Number(session.user.companyId)

  // Get all stats in parallel
  const [
    totalFilesResult,
    todayFilesResult,
    pendingReviewsResult,
    completedThisWeekResult,
    exportedTodayResult,
    importedThisWeekResult
  ] = await Promise.all([
    // Total files count
    queryOne(`
      SELECT COUNT(*) as count
      FROM files
      INNER JOIN clients ON files.clientId = clients.id
      WHERE clients.companyId = ?
    `, [companyId]),

    // Files created today
    queryOne(`
      SELECT COUNT(*) as count
      FROM files
      INNER JOIN clients ON files.clientId = clients.id
      WHERE clients.companyId = ?
        AND DATE(files.createdAt) = CURDATE()
    `, [companyId]),

    // Files pending review (fileStatus = 'Pending Review')
    queryOne(`
      SELECT COUNT(*) as count
      FROM files
      INNER JOIN clients ON files.clientId = clients.id
      WHERE clients.companyId = ?
        AND files.fileStatus = 'Pending Review'
    `, [companyId]),

    // Files completed this week (fileStatus = 'Completed')
    queryOne(`
      SELECT COUNT(*) as count
      FROM files
      INNER JOIN clients ON files.clientId = clients.id
      WHERE clients.companyId = ?
        AND files.fileStatus = 'Completed'
        AND YEARWEEK(files.updatedAt, 1) = YEARWEEK(CURDATE(), 1)
    `, [companyId]),

    // Export logs created today (join with users to filter by company)
    queryOne(`
      SELECT COUNT(*) as count
      FROM export_logs el
      INNER JOIN users u ON el.userId = u.id
      WHERE u.companyId = ?
        AND DATE(el.createdAt) = CURDATE()
    `, [companyId]),

    // Import logs created this week (join with users to filter by company)
    queryOne(`
      SELECT COUNT(*) as count
      FROM import_logs il
      INNER JOIN users u ON il.userId = u.id
      WHERE u.companyId = ?
        AND YEARWEEK(il.createdAt, 1) = YEARWEEK(CURDATE(), 1)
    `, [companyId])
  ])

  return {
    totalFiles: totalFilesResult?.count || 0,
    todayFiles: todayFilesResult?.count || 0,
    pendingReviews: pendingReviewsResult?.count || 0,
    completedThisWeek: completedThisWeekResult?.count || 0,
    exportedToday: exportedTodayResult?.count || 0,
    importedThisWeek: importedThisWeekResult?.count || 0
  }
}

// ============================================
// CSV IMPORT/EXPORT
// ============================================

export type ValidationError = {
  row: number
  field: string
  message: string
}

export type CSVRow = {
  [key: string]: any
}

/**
 * Validate a single CSV row
 */
export async function validateImportRow(
  row: CSVRow,
  rowIndex: number,
  companyId: number
): Promise<{ valid: boolean; errors: string[] }> {
  const errors: string[] = []

  // Required fields validation
  if (!row.refNumber || row.refNumber.trim() === "") {
    errors.push("Reference number is required")
  }

  if (!row.clientName || row.clientName.trim() === "") {
    errors.push("Client name is required")
  }

  if (!row.fileType || row.fileType.trim() === "") {
    errors.push("File type is required")
  }

  // Validate file type
  const validFileTypes = ["SPA", "LOAN", "POT", "POC", "Litigation", "Developer", "TAT"]
  if (row.fileType && !validFileTypes.includes(row.fileType)) {
    errors.push(`Invalid file type: ${row.fileType}`)
  }

  // Check if refNumber already exists
  if (row.refNumber) {
    const existingFile = await queryOne(`
      SELECT files.id
      FROM files
      INNER JOIN clients ON files.clientId = clients.id
      WHERE files.refNumber = ? AND clients.companyId = ?
    `, [row.refNumber, companyId])

    if (existingFile) {
      errors.push(`Reference number ${row.refNumber} already exists`)
    }
  }

  return {
    valid: errors.length === 0,
    errors
  }
}

/**
 * Validate entire CSV file
 */
export async function validateCSVFile(
  rows: CSVRow[],
  companyId: number
): Promise<Array<{ valid: boolean; row: CSVRow; errors: string[] }>> {
  const results = []

  for (let i = 0; i < rows.length; i++) {
    const validation = await validateImportRow(rows[i], i, companyId)
    results.push({
      valid: validation.valid,
      row: rows[i],
      errors: validation.errors
    })
  }

  return results
}

/**
 * Import a single file from CSV row
 */
async function importFileFromCSV(
  row: CSVRow,
  companyId: number,
  userId: number,
  tx: any
): Promise<number> {
  // 1. Find or create client
  let clientId: number

  const existingClient = await tx.queryOne(`
    SELECT id FROM clients WHERE name = ? AND companyId = ?
  `, [row.clientName, companyId])

  if (existingClient) {
    clientId = existingClient.id
  } else {
    // Create new client
    clientId = await tx.insert(`
      INSERT INTO clients (name, nric, phone, email, companyId)
      VALUES (?, ?, ?, ?, ?)
    `, [
      row.clientName,
      row.clientNRIC || null,
      row.clientPhone || null,
      row.clientEmail || null,
      companyId
    ])
  }

  // 2. Create property if property data exists
  let propertyId: number | null = null

  if (row.propertyAddress) {
    propertyId = await tx.insert(`
      INSERT INTO properties (
        propertyAddress, propertyType, unitNo, titleType,
        purchasePrice, loanAmount, companyId
      )
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `, [
      row.propertyAddress,
      row.propertyType || null,
      row.unitNo || null,
      row.titleType || null,
      row.purchasePrice || null,
      row.loanAmount || null,
      companyId
    ])
  }

  // 3. Create file
  const fileId = await tx.insert(`
    INSERT INTO files (
      refNumber, fileType, fileStatus, department, year,
      clientId, propertyId, pic, dof, createdBy
    )
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `, [
    row.refNumber,
    row.fileType,
    row.fileStatus || 'Active',
    row.department || null,
    row.year || new Date().getFullYear(),
    clientId,
    propertyId,
    row.pic || null,
    row.dof ? new Date(row.dof) : new Date(),
    userId
  ])

  // 4. Create financial record if financial data exists
  if (row.totalQuotation || row.legalFees || row.disbursement) {
    await tx.insert(`
      INSERT INTO financials (
        fileId, totalQuotation, legalFees, disbursement,
        sst, stampDuty, balanceUnpaid, paidToDate, statusPayment
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      fileId,
      row.totalQuotation || null,
      row.legalFees || null,
      row.disbursement || null,
      row.sst || null,
      row.stampDuty || null,
      row.balanceUnpaid || null,
      row.paidToDate || null,
      row.statusPayment || 'Pending'
    ])
  }

  return fileId
}

/**
 * Import valid CSV rows
 */
export async function importValidRows(
  rows: CSVRow[],
  companyId: number,
  userId: number
): Promise<{ success: number; failed: number; errors: string[] }> {
  const tx = await beginTransaction()
  const errors: string[] = []
  let successCount = 0
  let failedCount = 0

  try {
    for (let i = 0; i < rows.length; i++) {
      try {
        await importFileFromCSV(rows[i], companyId, userId, tx)
        successCount++
      } catch (error: any) {
        failedCount++
        errors.push(`Row ${i + 1}: ${error.message}`)
      }
    }

    // Log the import
    await tx.insert(`
      INSERT INTO import_logs (
        companyId, userId, fileName, totalRows, successRows, failedRows, importType
      )
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `, [
      companyId,
      userId,
      'CSV Import',
      rows.length,
      successCount,
      failedCount,
      'CSV'
    ])

    await tx.commit()

    return {
      success: successCount,
      failed: failedCount,
      errors
    }
  } catch (error: any) {
    await tx.rollback()
    throw new Error(`Import failed: ${error.message}`)
  }
}

// ============================================
// FILE METADATA
// ============================================

export async function getFileMetadata(fileId: number) {
  const metadata = await queryOne(`
    SELECT * FROM file_metadata WHERE fileId = ?
  `, [fileId])

  return metadata
}

export async function updateFileMetadata(fileId: number, data: any, session: Session) {
  const companyId = Number(session.user.companyId)

  // Verify file belongs to user's company
  const file = await queryOne(`
    SELECT files.id
    FROM files
    INNER JOIN clients ON files.clientId = clients.id
    WHERE files.id = ? AND clients.companyId = ?
  `, [fileId, companyId])

  if (!file) {
    throw new Error("File not found or access denied")
  }

  // Check if metadata exists
  const existingMetadata = await queryOne(`
    SELECT id FROM file_metadata WHERE fileId = ?
  `, [fileId])

  if (existingMetadata) {
    // Update existing metadata
    const updates: string[] = []
    const queryParams: any[] = []

    if (data.notes !== undefined) {
      updates.push("notes = ?")
      queryParams.push(data.notes)
    }

    if (data.tags !== undefined) {
      updates.push("tags = ?")
      queryParams.push(JSON.stringify(data.tags))
    }

    if (data.customFields !== undefined) {
      updates.push("customFields = ?")
      queryParams.push(JSON.stringify(data.customFields))
    }

    queryParams.push(fileId)

    await execute(`
      UPDATE file_metadata
      SET ${updates.join(", ")}
      WHERE fileId = ?
    `, queryParams)
  } else {
    // Create new metadata
    await insert(`
      INSERT INTO file_metadata (fileId, notes, tags, customFields)
      VALUES (?, ?, ?, ?)
    `, [
      fileId,
      data.notes || null,
      data.tags ? JSON.stringify(data.tags) : null,
      data.customFields ? JSON.stringify(data.customFields) : null
    ])
  }

  return await getFileMetadata(fileId)
}

// ============================================
// EXPORT
// ============================================

export type ExportOptions = {
  fileIds?: number[]
  filters?: any
  fields: string[]
}

export const FRONT_DESK_SAFE_FIELDS = [
  "refNumber",
  "clientName",
  "fileType",
  "fileStatus",
  "dof",
  "pic",
  "department",
  "year",
  "typeOfCase",
  "propertyAddress",
  "propertyType",
  "notes",
  "tags"
]

export async function exportFilesToCSV(
  options: ExportOptions,
  companyId: number,
  userId: number
) {
  // Build WHERE clause
  const whereClauses: string[] = ["clients.companyId = ?"]
  const queryParams: any[] = [companyId]

  // Filter by specific file IDs
  if (options.fileIds && options.fileIds.length > 0) {
    whereClauses.push(`files.id IN (${options.fileIds.map(() => '?').join(',')})`)
    queryParams.push(...options.fileIds)
  }

  // Apply additional filters
  if (options.filters) {
    if (options.filters.fileType) {
      whereClauses.push("files.fileType = ?")
      queryParams.push(options.filters.fileType)
    }

    if (options.filters.fileStatus) {
      whereClauses.push("files.fileStatus = ?")
      queryParams.push(options.filters.fileStatus)
    }

    if (options.filters.department) {
      whereClauses.push("files.department = ?")
      queryParams.push(options.filters.department)
    }

    if (options.filters.year) {
      whereClauses.push("files.year = ?")
      queryParams.push(options.filters.year)
    }

    if (options.filters.pic) {
      whereClauses.push("users.name = ?")
      queryParams.push(options.filters.pic)
    }
  }

  // Fetch files with related data
  const files = await query(`
    SELECT
      files.*,
      users.name AS pic,
      clients.id AS client_id,
      clients.name AS client_name,
      clients.nric AS client_nric,
      clients.phone AS client_phone,
      clients.email AS client_email,
      properties.id AS property_id,
      properties.propertyAddress AS property_propertyAddress,
      properties.propertyType AS property_propertyType,
      properties.unitNo AS property_unitNo,
      file_metadata.notes AS metadata_notes,
      file_metadata.tags AS metadata_tags
    FROM files
    INNER JOIN clients ON files.clientId = clients.id
    LEFT JOIN users ON files.picId = users.id
    LEFT JOIN properties ON files.propertyId = properties.id
    LEFT JOIN file_metadata ON files.id = file_metadata.fileId
    WHERE ${whereClauses.join(" AND ")}
    ORDER BY files.createdAt DESC
  `, queryParams)

  // Transform to include nested objects
  const transformedFiles = files.map((row: any) => ({
    id: row.id,
    refNumber: row.refNumber,
    fileType: row.fileType,
    fileStatus: row.fileStatus,
    department: row.department,
    year: row.year,
    typeOfCase: row.typeOfCase,
    pic: row.pic,
    dof: row.dof,
    client: {
      id: row.client_id,
      name: row.client_name,
      nric: row.client_nric,
      phone: row.client_phone,
      email: row.client_email
    },
    property: row.property_id ? {
      id: row.property_id,
      propertyAddress: row.property_propertyAddress,
      propertyType: row.property_propertyType,
      unitNo: row.property_unitNo
    } : null,
    metadata: row.metadata_notes || row.metadata_tags ? {
      notes: row.metadata_notes,
      tags: row.metadata_tags ? JSON.parse(row.metadata_tags) : null
    } : null
  }))

  // Log the export
  await insert(`
    INSERT INTO export_logs (
      companyId, userId, fileName, totalRows, exportType, filters
    )
    VALUES (?, ?, ?, ?, ?, ?)
  `, [
    companyId,
    userId,
    `Files-Export-${new Date().toISOString().split('T')[0]}.csv`,
    transformedFiles.length,
    'CSV',
    JSON.stringify(options.filters || {})
  ])

  return transformedFiles
}
