/**
 * CSV Import Execute API
 * POST /api/front-desk/import/execute
 */

import { NextRequest, NextResponse } from "next/server"
import { requireAuth, successResponse, errorResponse, handleApiError } from "@/lib/api-utils"
import { importValidRows, CSVRow } from "@/lib/front-desk-helpers"
import { canImportCSV } from "@/lib/front-desk-rbac"

export async function POST(req: NextRequest) {
  try {
    const session = await requireAuth()

    // Check permission
    if (!canImportCSV(session)) {
      return errorResponse("Access denied - Cannot import CSV", 403)
    }

    const companyId = Number(session.user.companyId)
    const userId = Number(session.user.id)
    const body = await req.json()

    if (!Array.isArray(body.validRows)) {
      return errorResponse("Invalid request - validRows array required", 400)
    }

    const validRows: CSVRow[] = body.validRows

    if (validRows.length === 0) {
      return errorResponse("No valid rows to import", 400)
    }

    // Import valid rows
    const results = await importValidRows(validRows, companyId, userId)

    return successResponse(results, `Successfully imported ${results.success} files`)
  } catch (error: any) {
    return handleApiError(error)
  }
}
