/**
 * Files API Route (Native MySQL - NO PRISMA)
 * Handles CRUD operations for files with RBAC and multi-tenant isolation
 *
 * Endpoints:
 * - GET /api/files - List files with filters and pagination
 * - POST /api/files - Create new file
 */

import { NextRequest, NextResponse } from "next/server"
import { query, queryOne, insert } from "@/lib/db"
import { buildSelectQuery, buildCountQuery, buildInsertQuery } from "@/lib/query-builder"
import {
  successResponse,
  errorResponse,
  requireAuth,
  parsePagination,
  parseFilters,
  handleApiError,
} from "@/lib/api-utils"
import { fileSchema } from "@/lib/validations"
import { notifyFileAssignment } from "@/lib/notifications"
import { logActivity } from "@/lib/activity-logger"

/**
 * GET /api/files
 * Fetch files with pagination, filters, and RBAC
 *
 * Query Parameters:
 * - page: Page number (default: 1)
 * - limit: Items per page (default: 20, max: 100)
 * - fileType: Filter by file type (SPA, LOAN, POT, POC, Litigation, Developer)
 * - fileStatus: Filter by status
 * - department: Filter by department
 * - search: Search in refNumber, PIC, client name
 * - pic: Filter by PIC name (exact match)
 */
export async function GET(req: NextRequest) {
  try {
    // Require authentication
    const session = await requireAuth()

    // Get user details from session
    const userRole = session.user.role
    const companyIdStr = session.user.companyId as string | undefined
    const companyId = companyIdStr && !isNaN(parseInt(companyIdStr)) ? parseInt(companyIdStr) : null
    const department = session.user.department as string

    console.log('[Files API] User details:', {
      userRole,
      companyIdStr,
      companyId,
      department
    })

    // Parse pagination and filters from URL
    const fullUrl = req.url
    console.log('[Files API] Full URL:', fullUrl)

    const { searchParams } = new URL(req.url)
    console.log('[Files API] All search params:', Object.fromEntries(searchParams.entries()))

    const { page, limit } = parsePagination(searchParams)
    const filters = parseFilters(searchParams)
    const picOnly = searchParams.get('picOnly') === 'true'

    console.log('[Files API] Pagination:', { page, limit, filters, picOnly })

    // Build WHERE conditions
    const whereConditions: any = {}

    // Multi-tenant isolation (SuperAdmin can see all)
    if (userRole !== 'SuperAdmin' && companyId) {
      // Regular users: filter by company through clients table
      // We'll handle this in the JOIN
    }

    // Department-based filtering (RBAC)
    if (userRole !== 'SuperAdmin' && department) {
      if (department === 'Litigation') {
        // Litigation users only see Litigation files
        whereConditions.fileType = 'Litigation'
      } else if (department === 'Conveyancing') {
        // Conveyancing users see all property files
        whereConditions.fileType = { in: ['SPA', 'LOAN', 'POT', 'POC', 'Developer'] }
      }
      // Front Desk users (User role) can see all file types - no filter
      // Marketing, Accounts, HR can also see all file types - no filter
    }

    // Apply user filters
    if (filters.fileType) {
      whereConditions.fileType = filters.fileType
    }
    if (filters.fileStatus) {
      whereConditions['files.fileStatus'] = filters.fileStatus
    }
    if (filters.department) {
      whereConditions['files.department'] = filters.department
    }

    // Build base SELECT query
    const baseSelect = `
      SELECT
        files.*,
        users.name as pic,
        clients.id as client_id,
        clients.name as client_name,
        clients.email as client_email,
        clients.phone as client_phone,
        properties.id as property_id,
        properties.propertyAddress as property_address,
        properties.propertyType as property_type,
        financials.id as financial_id,
        financials.totalQuotation as financial_totalQuotation,
        financials.balanceUnpaid as financial_balanceUnpaid
      FROM files
      INNER JOIN clients ON files.clientId = clients.id
      LEFT JOIN users ON files.picId = users.id
      LEFT JOIN properties ON files.propertyId = properties.id
      LEFT JOIN financials ON files.financialId = financials.id
    `

    // Build WHERE clause
    const whereParts: string[] = []
    const params: any[] = []

    // Exclude deleted files (only show active files, not in History)
    // Exclude soft-deleted files and clients (CRITICAL)
    whereParts.push('files.deletedAt IS NULL')
    whereParts.push('clients.deletedAt IS NULL')

    // Company isolation for non-SuperAdmin
    if (userRole !== 'SuperAdmin' && companyId) {
      whereParts.push('clients.companyId = ?')
      params.push(companyId)
    }

    // File type filter
    if (whereConditions.fileType) {
      if (typeof whereConditions.fileType === 'object' && whereConditions.fileType.in) {
        whereParts.push(`files.fileType IN (${whereConditions.fileType.in.map(() => '?').join(',')})`)
        params.push(...whereConditions.fileType.in)
      } else {
        whereParts.push('files.fileType = ?')
        params.push(whereConditions.fileType)
      }
    }

    // File status filter
    if (filters.fileStatus) {
      whereParts.push('files.fileStatus = ?')
      params.push(filters.fileStatus)
    }

    // Department filter
    if (filters.department) {
      whereParts.push('files.department = ?')
      params.push(filters.department)
    }

    // Search filter - only matches beginning of refNumber, PIC name, or client name
    if (filters.search) {
      whereParts.push('(files.refNumber LIKE ? OR users.name LIKE ? OR clients.name LIKE ?)')
      const searchTerm = `${filters.search}%`
      params.push(searchTerm, searchTerm, searchTerm)
    }

    // PIC filter (exact match by PIC name)
    if (filters.pic) {
      console.log('[Files API] PIC filter active:', filters.pic)
      whereParts.push('users.name = ?')
      params.push(filters.pic)
    }

    // PIC filter - For PIC role users, ALWAYS only show files assigned to them
    if (userRole === 'PIC' && session.user.id) {
      whereParts.push('files.picId = ?')
      params.push(parseInt(session.user.id as string))
    }

    const whereClause = whereParts.length > 0 ? `WHERE ${whereParts.join(' AND ')}` : ''

    // Ensure params is an array and filter out undefined values
    const queryParams = Array.isArray(params) ? params.filter(p => p !== undefined) : []
    const offset = (page - 1) * limit

    // Prepare pagination params
    const paginationParams = [...queryParams, limit, offset]

    // Debug logging
    console.log('[Files API] Query details:', {
      queryParams,
      limit,
      offset,
      whereClause,
      paramsLength: queryParams.length,
      paginationParamsLength: paginationParams.length
    })

    // Build final SQL queries with proper spacing
    const selectSQL = `
      ${baseSelect}
      ${whereClause}
      ORDER BY files.createdAt DESC
      LIMIT ? OFFSET ?
    `.trim()

    const countSQL = `
      SELECT COUNT(*) as count
      FROM files
      INNER JOIN clients ON files.clientId = clients.id
      LEFT JOIN users ON files.picId = users.id
      ${whereClause}
    `.trim()

    // Execute queries in parallel for better performance
    const [files, countResult] = await Promise.all([
      // Fetch files with pagination
      query(selectSQL, paginationParams).catch(err => {
        console.error('[Files API] Query error:', err)
        console.error('[Files API] SQL:', selectSQL)
        console.error('[Files API] Params:', paginationParams)
        throw err
      }),

      // Count total matching files
      queryOne(countSQL, queryParams).catch(err => {
        console.error('[Files API] Count query error:', err)
        console.error('[Files API] Count SQL:', countSQL)
        console.error('[Files API] Count Params:', queryParams)
        throw err
      })
    ])

    const total = countResult?.count || 0

    // Fetch file stages for all files (if needed for PIC view)
    let fileStagesMap: Record<number, any[]> = {}
    if (picOnly && files.length > 0) {
      const fileIds = files.map((f: any) => f.id)
      const fileStages = await query(`
        SELECT
          fs.id,
          fs.fileId,
          fs.startDate,
          fs.completedDate,
          fs.status,
          fs.remarks,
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
        WHERE fs.fileId IN (${fileIds.map(() => '?').join(',')})
        ORDER BY fs.createdAt DESC
      `, fileIds)

      // Group stages by fileId with nested structure
      fileStages.forEach((stage: any) => {
        if (!fileStagesMap[stage.fileId]) {
          fileStagesMap[stage.fileId] = []
        }
        fileStagesMap[stage.fileId].push({
          id: stage.id,
          startDate: stage.startDate,
          completedDate: stage.completedDate,
          status: stage.status,
          remarks: stage.remarks,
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
        })
      })
    }

    // Transform flat SQL results into nested objects (Prisma-like structure)
    const transformedFiles = files.map((row: any) => ({
      id: row.id,
      refNumber: row.refNumber,
      pic: row.pic,
      fileType: row.fileType,
      dof: row.dof,
      handoverDate: row.handoverDate,
      fileStatus: row.fileStatus,
      fileFrom: row.fileFrom,
      internalIntroducer: row.internalIntroducer,
      typeOfCase: row.typeOfCase,
      pairingFile: row.pairingFile,
      year: row.year,
      sourceSheet: row.sourceSheet,
      department: row.department,
      actingFor: row.actingFor,
      bank: row.bank,
      bankBranch: row.bankBranch,
      agentBanker: row.agentBanker,
      agencyBank: row.agencyBank,
      loanSolicitor: row.loanSolicitor,
      purchaserSolicitor: row.purchaserSolicitor,
      vendorSolicitor: row.vendorSolicitor,
      dateReceivedLI: row.dateReceivedLI,
      dateClosedFile: row.dateClosedFile,
      spaDate: row.spaDate,
      completionDate: row.completionDate,
      estimatedCompDate: row.estimatedCompDate,
      currentStageId: row.currentStageId,
      clientId: row.clientId,
      propertyId: row.propertyId,
      financialId: row.financialId,
      // PIC Submission tracking
      submittedToPIC: row.submittedToPIC || false,
      submittedDate: row.submittedDate || null,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
      // Nested relations
      client: row.client_id ? {
        id: row.client_id,
        name: row.client_name,
        email: row.client_email,
        phone: row.client_phone,
      } : null,
      property: row.property_id ? {
        id: row.property_id,
        propertyAddress: row.property_address,
        propertyType: row.property_type,
      } : null,
      financial: row.financial_id ? {
        id: row.financial_id,
        totalQuotation: row.financial_totalQuotation,
        balanceUnpaid: row.financial_balanceUnpaid,
      } : null,
      // File stages (if fetched)
      fileStages: fileStagesMap[row.id] || [],
    }))

    // Calculate pagination metadata
    const pagination = {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    }

    return NextResponse.json({
      success: true,
      data: transformedFiles,
      pagination,
    })
  } catch (error: any) {
    return handleApiError(error)
  }
}

/**
 * POST /api/files
 * Create a new file
 *
 * Body:
 * - refNumber: Required, unique reference number
 * - fileType: Required (SPA, LOAN, POT, POC, Litigation, Developer)
 * - clientId: Required
 * - pic, dof, handoverDate, etc.: Optional fields
 */
export async function POST(req: NextRequest) {
  try {
    // Require authentication
    const session = await requireAuth()
    const companyId = parseInt(session.user.companyId as string)
    const department = session.user.department as string

    // Parse request body
    const body = await req.json()

    // Validate input data using Zod schema
    const validatedData = fileSchema.parse(body)

    // Check if client belongs to user's company (security check)
    const client = await queryOne<any>(
      'SELECT * FROM clients WHERE id = ? AND companyId = ?',
      [validatedData.clientId, companyId]
    )

    if (!client) {
      return errorResponse("Client not found or access denied", 404)
    }

    // Check for duplicate reference number
    const existingFile = await queryOne<any>(
      'SELECT id FROM files WHERE refNumber = ?',
      [validatedData.refNumber]
    )

    if (existingFile) {
      return errorResponse("Reference number already exists", 409)
    }

    // Prepare file data
    const fileData: any = {
      refNumber: validatedData.refNumber,
      picId: validatedData.picId || null,
      fileType: validatedData.fileType,
      dof: validatedData.dof ? new Date(validatedData.dof) : null,
      handoverDate: validatedData.handoverDate ? new Date(validatedData.handoverDate) : null,
      fileStatus: validatedData.fileStatus || 'Active',
      fileFrom: validatedData.fileFrom || null,
      internalIntroducer: validatedData.internalIntroducer || null,
      typeOfCase: validatedData.typeOfCase || null,
      pairingFile: validatedData.pairingFile || null,
      year: validatedData.year || new Date().getFullYear(),
      department: validatedData.department || department,
      clientId: validatedData.clientId,
      propertyId: validatedData.propertyId || null,
      financialId: validatedData.financialId || null,
      companyId: companyId,
      createdAt: new Date(),
      updatedAt: new Date(),
    }

    // Build INSERT query
    const { sql, params } = buildInsertQuery('files', fileData)

    // Create file in database
    const fileId = await insert(sql, params)

    // Send notification to PIC if assigned
    if (validatedData.picId) {
      try {
        const userId = parseInt(session.user.id as string)
        await notifyFileAssignment(
          validatedData.picId,
          fileId,
          validatedData.refNumber,
          client.name,
          companyId,
          userId
        )
      } catch (notifError) {
        console.error("Error sending file assignment notification:", notifError)
        // Don't fail the request if notification fails
      }
    }

    // Fetch created file with relations
    const file = await queryOne(`
      SELECT
        files.*,
        clients.id as client_id,
        clients.name as client_name,
        clients.email as client_email,
        properties.id as property_id,
        properties.propertyAddress as property_address,
        financials.id as financial_id,
        financials.totalQuotation as financial_totalQuotation
      FROM files
      INNER JOIN clients ON files.clientId = clients.id
      LEFT JOIN properties ON files.propertyId = properties.id
      LEFT JOIN financials ON files.financialId = financials.id
      WHERE files.id = ?
    `, [fileId])

    // Transform to nested structure
    const transformedFile = file ? {
      ...file,
      client: {
        id: file.client_id,
        name: file.client_name,
        email: file.client_email,
      },
      property: file.property_id ? {
        id: file.property_id,
        propertyAddress: file.property_address,
      } : null,
      financial: file.financial_id ? {
        id: file.financial_id,
        totalQuotation: file.financial_totalQuotation,
      } : null,
    } : null

    return successResponse(transformedFile, "File created successfully")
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
