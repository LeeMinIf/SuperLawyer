/**
 * Trash/History Bin API Route
 * Handles fetching deleted items (soft-deleted clients and files)
 *
 * Endpoints:
 * - GET /api/trash - Get all soft-deleted items
 */

import { NextRequest, NextResponse } from "next/server"
import { query } from "@/lib/db"
import {
  successResponse,
  errorResponse,
  requireAuth,
  handleApiError,
} from "@/lib/api-utils"

/**
 * GET /api/trash
 * Fetch all soft-deleted items (clients and files)
 */
export async function GET(req: NextRequest) {
  try {
    // Require authentication
    const session = await requireAuth()
    const userRole = session.user.role
    const companyId = session.user.companyId ? parseInt(session.user.companyId as string) : null

    // Get search query parameter
    const searchParams = req.nextUrl.searchParams
    const search = searchParams.get("search") || ""

    // Build where clause for clients
    let clientWhereClause = "WHERE c.deletedAt IS NOT NULL"
    let clientParams: any[] = []

    if (userRole !== "SuperAdmin") {
      clientWhereClause += " AND c.companyId = ?"
      clientParams.push(companyId)
    }

    if (search) {
      clientWhereClause += " AND c.name LIKE ?"
      clientParams.push(`%${search}%`)
    }

    // Build where clause for files
    let fileWhereClause = "WHERE f.deletedAt IS NOT NULL"
    let fileParams: any[] = []

    if (userRole !== "SuperAdmin") {
      fileWhereClause += " AND f.companyId = ?"
      fileParams.push(companyId)
    }

    if (search) {
      fileWhereClause += " AND f.refNumber LIKE ?"
      fileParams.push(`%${search}%`)
    }

    // Fetch deleted clients with file count
    const deletedClients = await query(`
      SELECT
        c.id,
        'client' AS itemType,
        c.name AS itemName,
        c.deletedAt,
        u.name AS deletedBy,
        (SELECT COUNT(*) FROM files WHERE clientId = c.id AND deletedAt IS NOT NULL) AS filesCount
      FROM clients c
      LEFT JOIN users u ON c.deletedBy = u.id
      ${clientWhereClause}
      ORDER BY c.deletedAt DESC
    `, clientParams)

    // Fetch deleted files (ONLY those deleted independently, not cascaded from client deletion)
    // Logic: Show file in trash ONLY IF:
    //   1. File is deleted (f.deletedAt IS NOT NULL) - already filtered by fileWhereClause
    //   2. Client is NOT deleted (cl.deletedAt IS NULL) - file deleted independently
    //   3. OR file has no client (cl.id IS NULL) - orphaned file edge case
    // This prevents showing files that were auto-deleted when their client was deleted
    // (those files will be auto-restored when client is restored)
    const deletedFiles = await query(`
      SELECT
        f.id,
        'file' AS itemType,
        f.refNumber AS itemName,
        f.deletedAt,
        u.name AS deletedBy,
        cl.name AS relatedInfo
      FROM files f
      LEFT JOIN users u ON f.deletedBy = u.id
      LEFT JOIN clients cl ON f.clientId = cl.id
      ${fileWhereClause}
        AND (cl.deletedAt IS NULL OR cl.id IS NULL)
      ORDER BY f.deletedAt DESC
    `, fileParams)

    // Combine and sort by deletion date
    const deletedItems = [...deletedClients, ...deletedFiles].sort((a, b) => {
      return new Date(b.deletedAt).getTime() - new Date(a.deletedAt).getTime()
    })

    return successResponse(deletedItems)
  } catch (error: any) {
    return handleApiError(error)
  }
}
