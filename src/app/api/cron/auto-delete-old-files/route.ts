/**
 * Auto-Delete Old Files Cron Job API
 * DELETE /api/cron/auto-delete-old-files
 *
 * Automatically deletes files that have been in Recycle Bin for more than 90 days
 * This endpoint should be called by a cron job scheduler (e.g., Vercel Cron, AWS EventBridge)
 */

import { execute, query } from "@/lib/db"
import {
  successResponse,
  errorResponse,
  handleApiError,
} from "@/lib/api-utils"
import { NextRequest } from "next/server"

/**
 * DELETE /api/cron/auto-delete-old-files
 * Permanently delete files older than 90 days in Recycle Bin
 */
export async function DELETE(req: NextRequest) {
  try {
    // Verify cron secret (for security)
    const authHeader = req.headers.get('authorization')
    const cronSecret = process.env.CRON_SECRET || 'your-secret-key'

    if (authHeader !== `Bearer ${cronSecret}`) {
      return errorResponse("Unauthorized - Invalid cron secret", 401)
    }

    // Find files that have been deleted for more than 90 days
    const filesToDelete = await query(`
      SELECT id, refNumber, deletedAt,
             DATEDIFF(NOW(), deletedAt) as daysInBin
      FROM files
      WHERE deletedAt IS NOT NULL
        AND DATEDIFF(NOW(), deletedAt) > 90
    `)

    if (filesToDelete.length === 0) {
      return successResponse({
        deleted: 0,
        message: "No files to auto-delete"
      })
    }

    // Delete files permanently
    const fileIds = filesToDelete.map((f: any) => f.id)
    const placeholders = fileIds.map(() => '?').join(',')

    await execute(
      `DELETE FROM files WHERE id IN (${placeholders})`,
      fileIds
    )

    // Log deleted files
    console.log('🗑️ Auto-deleted old files from Recycle Bin:')
    filesToDelete.forEach((file: any) => {
      console.log(`  - ${file.refNumber} (deleted ${file.daysInBin} days ago)`)
    })

    return successResponse({
      deleted: filesToDelete.length,
      files: filesToDelete.map((f: any) => ({
        id: f.id,
        refNumber: f.refNumber,
        daysInBin: f.daysInBin
      })),
      message: `Successfully deleted ${filesToDelete.length} file(s)`
    })
  } catch (error: any) {
    return handleApiError(error)
  }
}

/**
 * GET /api/cron/auto-delete-old-files
 * Preview files that would be deleted (for testing)
 */
export async function GET(req: NextRequest) {
  try {
    // Verify cron secret (for security)
    const authHeader = req.headers.get('authorization')
    const cronSecret = process.env.CRON_SECRET || 'your-secret-key'

    if (authHeader !== `Bearer ${cronSecret}`) {
      return errorResponse("Unauthorized - Invalid cron secret", 401)
    }

    // Find files that have been deleted for more than 90 days
    const filesToDelete = await query(`
      SELECT id, refNumber, deletedAt,
             DATEDIFF(NOW(), deletedAt) as daysInBin
      FROM files
      WHERE deletedAt IS NOT NULL
        AND DATEDIFF(NOW(), deletedAt) > 90
    `)

    return successResponse({
      count: filesToDelete.length,
      files: filesToDelete.map((f: any) => ({
        id: f.id,
        refNumber: f.refNumber,
        daysInBin: f.daysInBin,
        deletedAt: f.deletedAt
      })),
      message: `Found ${filesToDelete.length} file(s) ready for auto-deletion`
    })
  } catch (error: any) {
    return handleApiError(error)
  }
}
