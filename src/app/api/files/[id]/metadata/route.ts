/**
 * File Metadata API
 * PATCH /api/files/:id/metadata - Update file metadata (Front Desk only)
 */

import { NextRequest, NextResponse } from "next/server"
import { requireAuth, successResponse, errorResponse, handleApiError } from "@/lib/api-utils"
import { updateFileMetadata } from "@/lib/front-desk-helpers"
import { canEditFileMetadata } from "@/lib/front-desk-rbac"
import { z } from "zod"

const metadataSchema = z.object({
  title: z.string().max(200).optional(),
  description: z.string().max(1000).optional(),
  tags: z.array(z.string()).max(10).optional(),
  notes: z.string().max(2000).optional(),
})

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await requireAuth()

    // Check permission
    if (!canEditFileMetadata(session)) {
      return errorResponse("Access denied - Cannot edit file metadata", 403)
    }

    const { id } = await params
    const fileId = parseInt(id)
    if (isNaN(fileId)) {
      return errorResponse("Invalid file ID", 400)
    }

    const body = await req.json()
    const validated = metadataSchema.parse(body)

    const metadata = await updateFileMetadata(fileId, validated, session)

    return successResponse(metadata, "Metadata updated successfully")
  } catch (error: any) {
    if (error.name === "ZodError") {
      return errorResponse(error.errors[0].message, 400)
    }
    return handleApiError(error)
  }
}
