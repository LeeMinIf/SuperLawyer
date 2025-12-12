/**
 * CSV Import Validation API
 * POST /api/front-desk/import/validate
 */

import { NextRequest, NextResponse } from "next/server"
import { requireAuth, successResponse, errorResponse, handleApiError } from "@/lib/api-utils"
import { validateCSVFile, CSVRow } from "@/lib/front-desk-helpers"
import { canImportCSV } from "@/lib/front-desk-rbac"

export async function POST(req: NextRequest) {
  try {
    const session = await requireAuth()

    // Check permission
    if (!canImportCSV(session)) {
      return errorResponse("Access denied - Cannot import CSV", 403)
    }

    const companyId = Number(session.user.companyId)
    const body = await req.json()

    if (!Array.isArray(body.rows)) {
      return errorResponse("Invalid request - rows array required", 400)
    }

    const csvData: CSVRow[] = body.rows

    // Validate all rows
    const validationResults = await validateCSVFile(csvData, companyId)

    const validCount = validationResults.filter(r => r.valid).length
    const errorCount = validationResults.filter(r => !r.valid).length

    return successResponse({
      results: validationResults,
      summary: {
        total: validationResults.length,
        valid: validCount,
        errors: errorCount
      }
    })
  } catch (error: any) {
    return handleApiError(error)
  }
}
