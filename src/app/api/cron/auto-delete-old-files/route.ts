/**
 * Cron Job: Auto-Delete Old Files from Recycle Bin
 * DELETE /api/cron/auto-delete-old-files
 *
 * This endpoint should be called by a cron job (daily)
 * to automatically delete files that have been in the Recycle Bin for 90+ days
 *
 * Security: Should use API key or internal cron authentication
 */

import { NextRequest, NextResponse } from "next/server"
import { query, execute } from "@/lib/db"
import { successResponse, errorResponse, handleApiError } from "@/lib/api-utils"

/**
 * POST /api/cron/auto-delete-old-files
 * Permanently delete files that have been deleted for 90+ days
 */
export async function POST(req: NextRequest) {
  try {
    // Simple API key auth for cron jobs
    // In production, use proper cron authentication
    const authHeader = req.headers.get("authorization")
    const cronApiKey = process.env.CRON_API_KEY || "super-lawyer-cron-key-2024"

    if (authHeader !== `Bearer ${cronApiKey}`) {
      return errorResponse("Unauthorized - Invalid API key", 401)
    }

    // Find files that have been deleted for 90+ days
    const filesToDelete = await query(`
      SELECT
        id,
        refNumber,
        deletedAt,
        DATEDIFF(NOW(), deletedAt) as daysDeleted
      FROM files
      WHERE deletedAt IS NOT NULL
        AND DATEDIFF(NOW(), deletedAt) >= 90
    `)

    if (filesToDelete.length === 0) {
      return successResponse({
        deleted: 0,
        message: "No files to auto-delete"
      })
    }

    // Permanently delete these files
    const fileIds = filesToDelete.map((f: any) => f.id)
    const placeholders = fileIds.map(() => '?').join(',')

    await execute(
      `DELETE FROM files WHERE id IN (${placeholders})`,
      fileIds
    )

    // Log deleted files
    const deletedFiles = filesToDelete.map((f: any) => ({
      id: f.id,
      refNumber: f.refNumber,
      deletedAt: f.deletedAt,
      daysDeleted: f.daysDeleted
    }))

    console.log(`[Cron] Auto-deleted ${fileIds.length} files:`, deletedFiles)

    return successResponse({
      deleted: fileIds.length,
      files: deletedFiles,
      message: `Successfully auto-deleted ${fileIds.length} file(s) that were in Recycle Bin for 90+ days`
    })
  } catch (error: any) {
    console.error("[Cron] Auto-delete error:", error)
    return handleApiError(error)
  }
}

/**
 * GET /api/cron/auto-delete-old-files
 * Check how many files are eligible for auto-delete (dry run)
 */
export async function GET(req: NextRequest) {
  try {
    // Simple API key auth
    const authHeader = req.headers.get("authorization")
    const cronApiKey = process.env.CRON_API_KEY || "super-lawyer-cron-key-2024"

    if (authHeader !== `Bearer ${cronApiKey}`) {
      return errorResponse("Unauthorized - Invalid API key", 401)
    }

    // Find files eligible for auto-delete
    const eligibleFiles = await query(`
      SELECT
        id,
        refNumber,
        deletedAt,
        DATEDIFF(NOW(), deletedAt) as daysDeleted,
        90 - DATEDIFF(NOW(), deletedAt) as daysRemaining
      FROM files
      WHERE deletedAt IS NOT NULL
        AND DATEDIFF(NOW(), deletedAt) >= 90
    `)

    return successResponse({
      count: eligibleFiles.length,
      files: eligibleFiles,
      message: `${eligibleFiles.length} file(s) are eligible for auto-delete`
    })
  } catch (error: any) {
    return handleApiError(error)
  }
}
