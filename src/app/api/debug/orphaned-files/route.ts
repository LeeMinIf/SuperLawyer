import { NextResponse } from "next/server"
import { query } from "@/lib/db"

/**
 * DEBUG ENDPOINT: Find orphaned files (files with deleted clients)
 * GET /api/debug/orphaned-files
 */
export async function GET() {
  try {
    // Find files where clientId doesn't exist in clients table
    const orphanedFiles = await query(`
      SELECT
        f.id,
        f.refNumber,
        f.clientId,
        f.fileType,
        f.fileStatus,
        f.createdAt
      FROM files f
      LEFT JOIN clients c ON f.clientId = c.id
      WHERE c.id IS NULL
      LIMIT 50
    `)

    // Count total orphaned files
    const countResult = await query(`
      SELECT COUNT(*) as total
      FROM files f
      LEFT JOIN clients c ON f.clientId = c.id
      WHERE c.id IS NULL
    `)

    const totalOrphaned = countResult[0]?.total || 0

    return NextResponse.json({
      success: true,
      totalOrphaned,
      orphanedFiles,
      message: totalOrphaned > 0
        ? `Found ${totalOrphaned} orphaned files`
        : "No orphaned files found"
    })
  } catch (error: any) {
    console.error("Error finding orphaned files:", error)
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    )
  }
}

/**
 * DELETE: Clean up orphaned files
 * DELETE /api/debug/orphaned-files
 */
export async function DELETE() {
  try {
    // Delete files where clientId doesn't exist in clients table
    const result = await query(`
      DELETE f FROM files f
      LEFT JOIN clients c ON f.clientId = c.id
      WHERE c.id IS NULL
    `)

    return NextResponse.json({
      success: true,
      deletedCount: result.affectedRows || 0,
      message: `Deleted ${result.affectedRows || 0} orphaned files`
    })
  } catch (error: any) {
    console.error("Error deleting orphaned files:", error)
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    )
  }
}
