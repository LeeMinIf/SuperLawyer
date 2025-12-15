/**
 * CSV Export API
 * POST /api/front-desk/export
 */

import { NextRequest, NextResponse } from "next/server"
import { requireAuth, successResponse, errorResponse, handleApiError } from "@/lib/api-utils"
import { exportFilesToCSV, ExportOptions, FRONT_DESK_SAFE_FIELDS } from "@/lib/front-desk-helpers"
import { canExportCSV } from "@/lib/front-desk-rbac"

export async function POST(req: NextRequest) {
  try {
    const session = await requireAuth()

    // Check permission
    if (!canExportCSV(session)) {
      return errorResponse("Access denied - Cannot export CSV", 403)
    }

    const companyId = Number(session.user.companyId)
    const userId = Number(session.user.id)
    const body = await req.json()

    const options: ExportOptions = {
      fileIds: body.fileIds || undefined,
      filters: body.filters || undefined,
      fields: body.fields || FRONT_DESK_SAFE_FIELDS
    }

    // Validate that only safe fields are exported
    const unsafeFields = options.fields.filter(
      field => !FRONT_DESK_SAFE_FIELDS.includes(field)
    )

    if (unsafeFields.length > 0) {
      return errorResponse(
        `Cannot export restricted fields: ${unsafeFields.join(", ")}`,
        403
      )
    }

    // Export files
    const files = await exportFilesToCSV(options, companyId, userId)

    // Format data for CSV
    const csvData = files.map((file: any) => {
      const row: any = {}

      options.fields.forEach((field: string) => {
        switch (field) {
          case "refNumber":
            row[field] = file.refNumber
            break
          case "clientName":
            row[field] = file.client.name
            break
          case "fileType":
            row[field] = file.fileType
            break
          case "fileStatus":
            row[field] = file.fileStatus
            break
          case "department":
            row[field] = file.department
            break
          case "dof":
            row[field] = file.dof ? new Date(file.dof).toISOString().split('T')[0] : ""
            break
          case "propertyAddress":
            row[field] = file.property?.propertyAddress || ""
            break
          case "propertyType":
            row[field] = file.property?.propertyType || ""
            break
          case "notes":
            row[field] = file.metadata?.notes || ""
            break
          case "tags":
            row[field] = file.metadata?.tags || ""
            break
          case "typeOfCase":
            row[field] = file.typeOfCase || ""
            break
          case "year":
            row[field] = file.year || ""
            break
          default:
            row[field] = ""
        }
      })

      return row
    })

    return successResponse({
      data: csvData,
      totalRows: csvData.length,
      fields: options.fields
    })
  } catch (error: any) {
    return handleApiError(error)
  }
}
