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
import { prisma } from "@/lib/prisma"
import {
  successResponse,
  errorResponse,
  requireAuth,
  handleApiError,
} from "@/lib/api-utils"
import { fileIncludes } from "@/lib/db-helpers"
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
    const companyId = parseInt(session.user.companyId as string)
    const department = session.user.department as string

    const { id } = await params;
    const fileId = parseInt(id)

    if (isNaN(fileId)) {
      return errorResponse("Invalid file ID", 400)
    }

    // Fetch file with company isolation
    const file = await prisma.file.findFirst({
      where: {
        id: fileId,
        client: {
          companyId, // Ensure file belongs to user's company
        },
      },
      include: fileIncludes,
    })

    if (!file) {
      return errorResponse("File not found", 404)
    }

    // Check department-based access (RBAC)
    // Litigation users can only see Litigation files
    if (department === "Litigation" && file.fileType !== "Litigation") {
      return errorResponse("Access denied - Department restriction", 403)
    }

    // POT/POC users can only see POT/POC files
    if (
      department === "POT/POC" &&
      !["POT", "POC"].includes(file.fileType)
    ) {
      return errorResponse("Access denied - Department restriction", 403)
    }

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
    const companyId = parseInt(session.user.companyId as string)

    const { id } = await params;
    const fileId = parseInt(id)

    if (isNaN(fileId)) {
      return errorResponse("Invalid file ID", 400)
    }

    // Parse request body
    const body = await req.json()

    // Validate input data (partial schema for updates)
    const validatedData = fileSchema.partial().parse(body)

    // Check if file exists and belongs to user's company
    const existingFile = await prisma.file.findFirst({
      where: {
        id: fileId,
        client: {
          companyId,
        },
      },
    })

    if (!existingFile) {
      return errorResponse("File not found", 404)
    }

    // If updating clientId, verify new client belongs to same company
    if (validatedData.clientId) {
      const newClient = await prisma.client.findFirst({
        where: {
          id: validatedData.clientId,
          companyId,
        },
      })

      if (!newClient) {
        return errorResponse("Client not found or access denied", 404)
      }
    }

    // Check for duplicate reference number (if updating refNumber)
    if (validatedData.refNumber && validatedData.refNumber !== existingFile.refNumber) {
      const duplicate = await prisma.file.findUnique({
        where: { refNumber: validatedData.refNumber },
      })

      if (duplicate) {
        return errorResponse("Reference number already exists", 409)
      }
    }

    // Prepare update data
    const updateData: any = { ...validatedData }

    // Convert date strings to Date objects
    if (validatedData.dof) {
      updateData.dof = new Date(validatedData.dof)
    }

    if (validatedData.handoverDate) {
      updateData.handoverDate = new Date(validatedData.handoverDate)
    }

    // Update property connection if provided
    if (validatedData.propertyId) {
      updateData.property = {
        connect: { id: validatedData.propertyId },
      }
      delete updateData.propertyId
    }

    // Update financial connection if provided
    if (validatedData.financialId) {
      updateData.financial = {
        connect: { id: validatedData.financialId },
      }
      delete updateData.financialId
    }

    // Update client connection if provided
    if (validatedData.clientId) {
      updateData.client = {
        connect: { id: validatedData.clientId },
      }
      delete updateData.clientId
    }

    // Update file in database
    const updatedFile = await prisma.file.update({
      where: { id: fileId },
      data: updateData,
      include: fileIncludes,
    })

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
    const companyId = parseInt(session.user.companyId as string)
    const role = session.user.role

    const { id } = await params;
    const fileId = parseInt(id)

    if (isNaN(fileId)) {
      return errorResponse("Invalid file ID", 400)
    }

    // Check if file exists and belongs to user's company
    const existingFile = await prisma.file.findFirst({
      where: {
        id: fileId,
        client: {
          companyId,
        },
      },
    })

    if (!existingFile) {
      return errorResponse("File not found", 404)
    }

    // Hard delete for Admins, soft delete for others
    if (role === "Admin") {
      // Hard delete: Remove from database
      await prisma.file.delete({
        where: { id: fileId },
      })

      return successResponse(null, "File permanently deleted")
    } else {
      // Soft delete: Update status to Cancelled
      const softDeletedFile = await prisma.file.update({
        where: { id: fileId },
        data: {
          fileStatus: "Cancelled",
        },
      })

      return successResponse(softDeletedFile, "File cancelled successfully")
    }
  } catch (error: any) {
    return handleApiError(error)
  }
}
