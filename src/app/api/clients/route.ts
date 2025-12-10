/**
 * Clients API Route
 * Handles CRUD operations for clients with RBAC and multi-tenant isolation
 *
 * Endpoints:
 * - GET /api/clients - List clients with filters and pagination
 * - POST /api/clients - Create new client
 */

import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import {
  successResponse,
  errorResponse,
  requireAuth,
  parsePagination,
  handleApiError,
} from "@/lib/api-utils"
import {
  withCompanyFilter,
  withPagination,
  getPaginationMeta,
  buildClientSearchFilter,
  clientIncludes,
} from "@/lib/db-helpers"
import { clientSchema } from "@/lib/validations"

/**
 * GET /api/clients
 * Fetch clients with pagination and search
 *
 * Query Parameters:
 * - page: Page number (default: 1)
 * - limit: Items per page (default: 20, max: 100)
 * - search: Search in name, NRIC, phone
 */
export async function GET(req: NextRequest) {
  try {
    // Require authentication
    const session = await requireAuth()
    const userRole = session.user.role
    const companyId = session.user.companyId ? parseInt(session.user.companyId as string) : null

    // Parse pagination from URL
    const { searchParams } = new URL(req.url)
    const { page, limit } = parsePagination(searchParams)
    const search = searchParams.get("search") || ""

    // Build where clause with company isolation and search
    // SuperAdmin can see all clients, others are restricted to their company
    const where: any = {
      ...buildClientSearchFilter(search),
    }

    // Only add company filter if not SuperAdmin
    if (userRole !== 'SuperAdmin' && companyId !== null) {
      where.companyId = companyId
    }

    // Execute queries in parallel for better performance
    const [clients, total] = await Promise.all([
      // Fetch clients with pagination
      prisma.client.findMany({
        where,
        ...withPagination(page, limit),
        include: clientIncludes,
        orderBy: {
          createdAt: "desc",
        },
      }),
      // Count total matching clients
      prisma.client.count({ where }),
    ])

    // Calculate pagination metadata
    const pagination = getPaginationMeta(total, page, limit)

    return NextResponse.json({
      success: true,
      data: clients,
      pagination,
    })
  } catch (error: any) {
    return handleApiError(error)
  }
}

/**
 * POST /api/clients
 * Create a new client
 *
 * Body:
 * - name: Required, client name
 * - nric, phone, address: Optional fields
 */
export async function POST(req: NextRequest) {
  try {
    // Require authentication
    const session = await requireAuth()
    const userRole = session.user.role
    const companyId = session.user.companyId ? parseInt(session.user.companyId as string) : null

    // Parse request body
    const body = await req.json()

    // SuperAdmin must specify companyId in request body
    if (userRole === 'SuperAdmin') {
      if (!body.companyId) {
        return errorResponse("SuperAdmin must specify companyId when creating clients", 400)
      }
    } else {
      // Regular users: Add their companyId to the data
      body.companyId = companyId
    }

    // Validate input data using Zod schema
    const validatedData = clientSchema.parse(body)

    // Check for duplicate client (same name and NRIC in same company)
    if (validatedData.nric) {
      const existingClient = await prisma.client.findFirst({
        where: {
          companyId: validatedData.companyId,
          nric: validatedData.nric,
        },
      })

      if (existingClient) {
        return errorResponse(
          "Client with this NRIC already exists",
          409
        )
      }
    }

    // Create client in database
    const client = await prisma.client.create({
      data: validatedData,
      include: clientIncludes,
    })

    return successResponse(client, "Client created successfully")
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
