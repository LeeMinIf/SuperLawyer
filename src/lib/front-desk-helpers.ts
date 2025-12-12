/**
 * Front Desk Helper Functions
 * Specialized utilities for Front Desk operations
 */

import { prisma } from "@/lib/prisma"
import { Session } from "next-auth"

// ============================================
// STATS CALCULATION
// ============================================

export async function getFrontDeskStats(session: Session) {
  const companyId = Number(session.user.companyId)

  const today = new Date()
  today.setHours(0, 0, 0, 0)

  const thisWeekStart = new Date()
  thisWeekStart.setDate(today.getDate() - 7)

  const [
    totalFiles,
    todayFiles,
    pendingReviews,
    completedThisWeek,
    exportedToday,
    importedThisWeek
  ] = await Promise.all([
    // Total files in company
    prisma.file.count({
      where: { client: { companyId } }
    }),

    // Files created today
    prisma.file.count({
      where: {
        client: { companyId },
        createdAt: { gte: today }
      }
    }),

    // Files with status "Pending Review"
    prisma.file.count({
      where: {
        client: { companyId },
        fileStatus: "Pending Review"
      }
    }),

    // Files completed this week
    prisma.file.count({
      where: {
        client: { companyId },
        fileStatus: "Completed",
        updatedAt: { gte: thisWeekStart }
      }
    }),

    // Export logs today
    prisma.exportLog.count({
      where: {
        userId: Number(session.user.id),
        createdAt: { gte: today }
      }
    }),

    // Import logs this week
    prisma.importLog.count({
      where: {
        userId: Number(session.user.id),
        createdAt: { gte: thisWeekStart }
      }
    })
  ])

  return {
    totalFiles,
    todayFiles,
    pendingReviews,
    completedThisWeek,
    exportedToday,
    importedThisWeek
  }
}

// ============================================
// CSV VALIDATION
// ============================================

export interface CSVRow {
  row: number
  refNumber: string
  clientName: string
  fileType: string
  dof?: string
  fileStatus?: string
  department?: string
  typeOfCase?: string
  propertyAddress?: string
  propertyType?: string
  [key: string]: any
}

export interface ValidationResult {
  valid: boolean
  errors: string[]
  data: CSVRow
}

export async function validateCSVRow(
  row: CSVRow,
  companyId: number
): Promise<ValidationResult> {
  const errors: string[] = []

  // 1. Check required fields
  if (!row.refNumber || row.refNumber.trim() === '') {
    errors.push("Reference number is required")
  }

  if (!row.clientName || row.clientName.trim() === '') {
    errors.push("Client name is required")
  }

  if (!row.fileType || row.fileType.trim() === '') {
    errors.push("File type is required")
  }

  // 2. Validate file type
  const validFileTypes = ["SPA", "LOAN", "POT", "POC", "Litigation", "Developer"]
  if (row.fileType && !validFileTypes.includes(row.fileType.toUpperCase())) {
    errors.push(`Invalid file type. Must be one of: ${validFileTypes.join(", ")}`)
  }

  // 3. Check if ref number already exists
  if (row.refNumber && row.refNumber.trim() !== '') {
    const existingFile = await prisma.file.findUnique({
      where: { refNumber: row.refNumber.trim() }
    })

    if (existingFile) {
      errors.push("Reference number already exists")
    }
  }

  return {
    valid: errors.length === 0,
    errors,
    data: row
  }
}

export async function validateCSVFile(
  csvData: CSVRow[],
  companyId: number
): Promise<ValidationResult[]> {
  const results: ValidationResult[] = []

  for (const row of csvData) {
    const validation = await validateCSVRow(row, companyId)
    results.push(validation)
  }

  return results
}

// ============================================
// CSV IMPORT
// ============================================

export async function importValidRows(
  validRows: CSVRow[],
  companyId: number,
  userId: number
) {
  const results = {
    success: 0,
    failed: 0,
    errors: [] as string[]
  }

  for (const row of validRows) {
    try {
      // 1. Find or create client
      let client = await prisma.client.findFirst({
        where: {
          name: row.clientName.trim(),
          companyId
        }
      })

      if (!client) {
        client = await prisma.client.create({
          data: {
            name: row.clientName.trim(),
            companyId
          }
        })
      }

      // 2. Create property if property data exists
      let propertyId: number | undefined = undefined
      if (row.propertyAddress || row.propertyType) {
        const property = await prisma.property.create({
          data: {
            propertyAddress: row.propertyAddress?.trim() || null,
            propertyType: row.propertyType?.trim() || null,
          }
        })
        propertyId = property.id
      }

      // 3. Create file
      await prisma.file.create({
        data: {
          refNumber: row.refNumber.trim(),
          fileType: row.fileType.toUpperCase(),
          clientId: client.id,
          propertyId,
          department: row.department?.trim() || "Front Desk",
          fileStatus: row.fileStatus?.trim() || "Pending Review",
          typeOfCase: row.typeOfCase?.trim() || null,
          dof: row.dof ? new Date(row.dof) : null,
          year: new Date().getFullYear(),
        }
      })

      results.success++
    } catch (error: any) {
      results.failed++
      results.errors.push(`Row ${row.row}: ${error.message}`)
    }
  }

  // Log import activity
  await prisma.importLog.create({
    data: {
      userId,
      totalRows: validRows.length,
      successRows: results.success,
      failedRows: results.failed,
      errors: results.errors.length > 0 ? JSON.stringify(results.errors) : null
    }
  })

  return results
}

// ============================================
// METADATA UPDATE (SAFE FIELDS ONLY)
// ============================================

export async function updateFileMetadata(
  fileId: number,
  metadata: {
    title?: string
    description?: string
    tags?: string[]
    notes?: string
  },
  session: Session
) {
  // Security check: Verify user has access to this file's company
  const file = await prisma.file.findUnique({
    where: { id: fileId },
    include: { client: true }
  })

  if (!file) {
    throw new Error("File not found")
  }

  if (file.client.companyId !== Number(session.user.companyId)) {
    throw new Error("Access denied")
  }

  // Convert tags array to JSON string
  const tagsJson = metadata.tags ? JSON.stringify(metadata.tags) : null

  // Update only metadata fields
  return await prisma.fileMetadata.upsert({
    where: { fileId },
    update: {
      title: metadata.title || null,
      description: metadata.description || null,
      tags: tagsJson,
      notes: metadata.notes || null,
      lastEditedBy: Number(session.user.id),
      lastEditedAt: new Date(),
      editCount: { increment: 1 }
    },
    create: {
      fileId,
      title: metadata.title || null,
      description: metadata.description || null,
      tags: tagsJson,
      notes: metadata.notes || null,
      lastEditedBy: Number(session.user.id),
      lastEditedAt: new Date(),
      editCount: 1
    }
  })
}

// ============================================
// EXPORT CSV
// ============================================

export interface ExportOptions {
  fileIds?: number[]
  filters?: {
    fileType?: string
    fileStatus?: string
    dateFrom?: Date
    dateTo?: Date
  }
  fields: string[]
}

export async function exportFilesToCSV(
  options: ExportOptions,
  companyId: number,
  userId: number
) {
  // Build query
  const where: any = {
    client: { companyId }
  }

  if (options.fileIds && options.fileIds.length > 0) {
    where.id = { in: options.fileIds }
  }

  if (options.filters) {
    if (options.filters.fileType) {
      where.fileType = options.filters.fileType
    }
    if (options.filters.fileStatus) {
      where.fileStatus = options.filters.fileStatus
    }
    if (options.filters.dateFrom || options.filters.dateTo) {
      where.createdAt = {}
      if (options.filters.dateFrom) {
        where.createdAt.gte = options.filters.dateFrom
      }
      if (options.filters.dateTo) {
        where.createdAt.lte = options.filters.dateTo
      }
    }
  }

  // Fetch files with safe fields only
  const files = await prisma.file.findMany({
    where,
    include: {
      client: true,
      property: true,
      metadata: true,
    },
    orderBy: { createdAt: "desc" }
  })

  // Log export activity
  await prisma.exportLog.create({
    data: {
      userId,
      totalRows: files.length,
      exportType: "CSV",
      filters: options.filters ? JSON.stringify(options.filters) : null
    }
  })

  return files
}

// ============================================
// SAFE FIELDS FOR FRONT DESK EXPORT
// ============================================

export const FRONT_DESK_SAFE_FIELDS = [
  "refNumber",
  "clientName",
  "fileType",
  "fileStatus",
  "department",
  "dof",
  "propertyAddress",
  "propertyType",
  "notes",
  "tags",
  "typeOfCase",
  "year",
]
