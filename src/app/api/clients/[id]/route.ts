/**
 * Single Client API Route
 * Handles operations on individual clients
 *
 * Endpoints:
 * - GET /api/clients/[id] - Get client by ID
 * - PUT /api/clients/[id] - Update client
 * - DELETE /api/clients/[id] - Delete client
 */

import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import {
  successResponse,
  errorResponse,
  requireAuth,
  handleApiError,
} from "@/lib/api-utils"
import { clientIncludes } from "@/lib/db-helpers"
import { clientSchema } from "@/lib/validations"

/**
 * GET /api/clients/[id]
 * Fetch a single client by ID
 */
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // Require authentication
    const session = await requireAuth()
    const companyId = parseInt(session.user.companyId as string)

    const { id } = await params;
    const clientId = parseInt(id)

    if (isNaN(clientId)) {
      return errorResponse("Invalid client ID", 400)
    }

    // Fetch client with company isolation
    const client = await prisma.client.findFirst({
      where: {
        id: clientId,
        companyId, // Ensure client belongs to user's company
      },
      include: {
        ...clientIncludes,
        files: {
          include: {
            property: true,
            financial: true,
          },
          orderBy: {
            createdAt: "desc",
          },
        },
      },
    })

    if (!client) {
      return errorResponse("Client not found", 404)
    }

    return successResponse(client)
  } catch (error: any) {
    return handleApiError(error)
  }
}

/**
 * PUT /api/clients/[id]
 * Update an existing client
 */
export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // Require authentication
    const session = await requireAuth()
    const companyId = parseInt(session.user.companyId as string)

    const { id } = await params;
    const clientId = parseInt(id)

    if (isNaN(clientId)) {
      return errorResponse("Invalid client ID", 400)
    }

    // Parse request body
    const body = await req.json()

    // Ensure companyId cannot be changed
    body.companyId = companyId

    // Validate input data (partial schema for updates)
    const validatedData = clientSchema.partial().parse(body)

    // Check if client exists and belongs to user's company
    const existingClient = await prisma.client.findFirst({
      where: {
        id: clientId,
        companyId,
      },
    })

    if (!existingClient) {
      return errorResponse("Client not found", 404)
    }

    // Check for duplicate NRIC (if updating NRIC)
    if (validatedData.nric && validatedData.nric !== existingClient.nric) {
      const duplicate = await prisma.client.findFirst({
        where: {
          companyId,
          nric: validatedData.nric,
          id: { not: clientId }, // Exclude current client
        },
      })

      if (duplicate) {
        return errorResponse("Client with this NRIC already exists", 409)
      }
    }

    // Update client in database
    const updatedClient = await prisma.client.update({
      where: { id: clientId },
      data: validatedData,
      include: clientIncludes,
    })

    return successResponse(updatedClient, "Client updated successfully")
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
 * DELETE /api/clients/[id]
 * Delete a client (only if no associated files)
 */
export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // Require authentication
    const session = await requireAuth()
    const companyId = parseInt(session.user.companyId as string)
    const role = session.user.role

    const { id } = await params;
    const clientId = parseInt(id)

    if (isNaN(clientId)) {
      return errorResponse("Invalid client ID", 400)
    }

    // Check if client exists and belongs to user's company
    const existingClient = await prisma.client.findFirst({
      where: {
        id: clientId,
        companyId,
      },
      include: {
        files: true,
      },
    })

    if (!existingClient) {
      return errorResponse("Client not found", 404)
    }

    // Prevent deletion if client has associated files
    if (existingClient.files.length > 0) {
      return errorResponse(
        `Cannot delete client with ${existingClient.files.length} associated file(s)`,
        409
      )
    }

    // Only Admins and Managers can delete clients
    if (role !== "Admin" && role !== "Manager") {
      return errorResponse("Insufficient permissions to delete clients", 403)
    }

    // Delete client from database
    await prisma.client.delete({
      where: { id: clientId },
    })

    return successResponse(null, "Client deleted successfully")
  } catch (error: any) {
    return handleApiError(error)
  }
}
