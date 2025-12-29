/**
 * Clients API Route
 * Handles CRUD operations for clients with RBAC and multi-tenant isolation
 *
 * Endpoints:
 * - GET /api/clients - List clients with filters and pagination
 * - POST /api/clients - Create new client
 */

import { NextRequest, NextResponse } from "next/server"
import { query, queryOne, insert } from "@/lib/db"
import {
  successResponse,
  errorResponse,
  requireAuth,
  parsePagination,
  handleApiError,
} from "@/lib/api-utils"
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

    // Build SQL query with company isolation and search
    const offset = (page - 1) * limit
    const conditions: string[] = []
    const params: any[] = []

    // Search filter - only matches beginning of name, NRIC, phone, or email
    // Exclude soft-deleted clients
    conditions.push('c.deletedAt IS NULL')

    // Search filter
    if (search) {
      conditions.push('(c.name LIKE ? OR c.nric LIKE ? OR c.phone LIKE ? OR c.email LIKE ?)')
      const searchPattern = `${search}%`
      params.push(searchPattern, searchPattern, searchPattern, searchPattern)
    }

    // Company filter (SuperAdmin can see all, others restricted to their company)
    if (userRole !== 'SuperAdmin' && companyId !== null) {
      conditions.push('c.companyId = ?')
      params.push(companyId)
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : ''

    // Execute queries in parallel for better performance
    const [clientsData, totalData] = await Promise.all([
      // Fetch clients with pagination
      query(`
        SELECT
          c.*,
          comp.name AS company_name
        FROM clients c
        LEFT JOIN companies comp ON c.companyId = comp.id
        ${whereClause}
        ORDER BY c.createdAt DESC
        LIMIT ? OFFSET ?
      `, [...params, limit, offset]),
      // Count total matching clients
      query(`
        SELECT COUNT(*) AS total
        FROM clients c
        ${whereClause}
      `, params),
    ])

    const total = totalData[0]?.total || 0

    // Transform clients to include company relation
    const clients = clientsData.map((c: any) => ({
      ...c,
      company: c.company_name ? {
        name: c.company_name
      } : null
    }))

    // Calculate pagination metadata
    const pagination = {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
      hasMore: page < Math.ceil(total / limit)
    }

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
      const existingClient = await queryOne(`
        SELECT id FROM clients
        WHERE companyId = ? AND nric = ?
      `, [validatedData.companyId, validatedData.nric])

      if (existingClient) {
        return errorResponse(
          "Client with this NRIC already exists",
          409
        )
      }
    }

    // Create client in database
    const clientId = await insert(`
      INSERT INTO clients (name, nric, phone, email, address, companyId)
      VALUES (?, ?, ?, ?, ?, ?)
    `, [
      validatedData.name,
      validatedData.nric || null,
      validatedData.phone || null,
      validatedData.email || null,
      validatedData.address || null,
      validatedData.companyId
    ])

    // Fetch created client with company info
    const clientData = await queryOne(`
      SELECT
        c.*,
        comp.name AS company_name
      FROM clients c
      LEFT JOIN companies comp ON c.companyId = comp.id
      WHERE c.id = ?
    `, [clientId])

    const client = {
      ...clientData,
      company: clientData.company_name ? {
        name: clientData.company_name
      } : null
    }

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
