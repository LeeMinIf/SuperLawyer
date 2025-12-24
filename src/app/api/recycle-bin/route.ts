/**
 * Recycle Bin API Route
 * Handles listing deleted files (soft deleted with deletedAt timestamp)
 *
 * Endpoints:
 * - GET /api/recycle-bin - List deleted files
 */

import { NextRequest, NextResponse } from "next/server"
import { query } from "@/lib/db"
import { fileIncludesSQL, fileJoinsSQL, transformFileRows } from "@/lib/db-helpers"
import {
  successResponse,
  errorResponse,
  requireAuth,
  handleApiError,
} from "@/lib/api-utils"

/**
 * GET /api/recycle-bin
 * Fetch all deleted files (in Recycle Bin)
 * Shows days remaining before auto-delete (90 days)
 */
export async function GET(req: NextRequest) {
  try {
    // Require authentication
    const session = await requireAuth()
    const userRole = session.user.role
    const isSuperAdmin = userRole === 'SuperAdmin'
    const companyId = isSuperAdmin ? null : parseInt(session.user.companyId as string)

    // Build query to get deleted files
    const sql = isSuperAdmin
      ? `
        SELECT
          ${fileIncludesSQL()},
          files.deletedAt,
          DATEDIFF(NOW(), files.deletedAt) as daysInBin,
          90 - DATEDIFF(NOW(), files.deletedAt) as daysRemaining
        FROM files
        ${fileJoinsSQL()}
        WHERE files.deletedAt IS NOT NULL
        ORDER BY files.deletedAt DESC
      `
      : `
        SELECT
          ${fileIncludesSQL()},
          files.deletedAt,
          DATEDIFF(NOW(), files.deletedAt) as daysInBin,
          90 - DATEDIFF(NOW(), files.deletedAt) as daysRemaining
        FROM files
        ${fileJoinsSQL()}
        WHERE files.deletedAt IS NOT NULL
          AND clients.companyId = ?
        ORDER BY files.deletedAt DESC
      `

    const params = isSuperAdmin ? [] : [companyId]
    const rows = await query(sql, params)

    // Transform rows to nested structure
    const files = transformFileRows(rows)

    // Add metadata to each file
    const filesWithMetadata = files.map((file: any, index: number) => ({
      ...file,
      deletedAt: rows[index].deletedAt,
      daysInBin: rows[index].daysInBin,
      daysRemaining: rows[index].daysRemaining,
      willAutoDeleteOn: new Date(new Date(rows[index].deletedAt).getTime() + 90 * 24 * 60 * 60 * 1000).toISOString()
    }))

    return successResponse({
      files: filesWithMetadata,
      total: filesWithMetadata.length
    })
  } catch (error: any) {
    return handleApiError(error)
  }
}
