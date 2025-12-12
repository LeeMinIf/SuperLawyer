/**
 * Files API Route
 * Handles CRUD operations for files with RBAC and multi-tenant isolation
 *
 * Endpoints:
 * - GET /api/files - List files with filters and pagination
 * - POST /api/files - Create new file
 */

import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import {
  successResponse,
  errorResponse,
  requireAuth,
  parsePagination,
  parseFilters,
  handleApiError,
} from "@/lib/api-utils"
import {
  combineFileFilters,
  withPagination,
  getPaginationMeta,
  fileIncludes,
} from "@/lib/db-helpers"
import { fileSchema } from "@/lib/validations"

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
 */
export async function GET(req: NextRequest) {
  try {
    // Require authentication
    const session = await requireAuth()

    // Get user details from session
    const userRole = session.user.role
    const companyId = session.user.companyId ? parseInt(session.user.companyId as string) : null
    const department = session.user.department as string

    // Parse pagination and filters from URL
    const { searchParams } = new URL(req.url)
    const { page, limit } = parsePagination(searchParams)
    const filters = parseFilters(searchParams)

    // Combine filters with company isolation and department-based access
    // SuperAdmin can see all files, others are restricted to their company
    const where = combineFileFilters(companyId, department, filters, userRole === 'SuperAdmin')

    // Execute queries in parallel for better performance
    const [files, total] = await Promise.all([
      // Fetch files with pagination
      prisma.file.findMany({
        where,
        ...withPagination(page, limit),
        include: fileIncludes,
        orderBy: {
          createdAt: "desc",
        },
      }),
      // Count total matching files
      prisma.file.count({ where }),
    ])

    // Calculate pagination metadata
    const pagination = getPaginationMeta(total, page, limit)

    return NextResponse.json({
      success: true,
      data: files,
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
    const client = await prisma.client.findFirst({
      where: {
        id: validatedData.clientId,
        companyId,
      },
    })

    if (!client) {
      return errorResponse("Client not found or access denied", 404)
    }

    // Check for duplicate reference number
    const existingFile = await prisma.file.findUnique({
      where: { refNumber: validatedData.refNumber },
    })

    if (existingFile) {
      return errorResponse("Reference number already exists", 409)
    }

    // Prepare file data
    const fileData: any = {
      refNumber: validatedData.refNumber,
      pic: validatedData.pic,
      fileType: validatedData.fileType,
      dof: validatedData.dof ? new Date(validatedData.dof) : null,
      handoverDate: validatedData.handoverDate
        ? new Date(validatedData.handoverDate)
        : null,
      fileStatus: validatedData.fileStatus || "Active",
      fileFrom: validatedData.fileFrom,
      internalIntroducer: validatedData.internalIntroducer,
      typeOfCase: validatedData.typeOfCase,
      pairingFile: validatedData.pairingFile,
      year: validatedData.year || new Date().getFullYear(),
      department: validatedData.department || department,
      client: {
        connect: { id: validatedData.clientId },
      },
    }

    // Connect property if provided
    if (validatedData.propertyId) {
      fileData.property = {
        connect: { id: validatedData.propertyId },
      }
    }

    // Connect financial if provided
    if (validatedData.financialId) {
      fileData.financial = {
        connect: { id: validatedData.financialId },
      }
    }

    // Create file in database
    const file = await prisma.file.create({
      data: fileData,
      include: fileIncludes,
    })

    return successResponse(file, "File created successfully")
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
