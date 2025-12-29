import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { query, queryOne } from "@/lib/db"
import { getAllowedStageCategories } from "@/lib/rbac"

/**
 * GET /api/stats/sidebar
 * Get counts for sidebar badges (Files, Clients, Stages)
 * Stage count is filtered based on user's department permissions
 */
export async function GET(req: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
    }

    const userRole = session.user.role
    const companyId = session.user.companyId ? Number(session.user.companyId) : null

    // Fetch counts in parallel
    let filesCount = 0
    let clientsCount = 0
    let stagesCount = 0
    let recycleBinCount = 0

    if (userRole === 'SuperAdmin') {
      // SuperAdmin can see all data
      const [filesResult, clientsResult, stagesResult, recycleBinResult] = await Promise.all([
        queryOne('SELECT COUNT(*) as count FROM files WHERE deletedAt IS NULL'),
        queryOne('SELECT COUNT(*) as count FROM clients'),
        queryOne('SELECT COUNT(*) as count FROM stage_masters'),
        queryOne('SELECT COUNT(*) as count FROM files WHERE deletedAt IS NOT NULL')
      ])
      filesCount = filesResult?.count || 0
      clientsCount = clientsResult?.count || 0
      stagesCount = stagesResult?.count || 0
      recycleBinCount = recycleBinResult?.count || 0
    } else if (companyId !== null) {
      // Regular users see only their company's data
      const [filesResult, clientsResult, stagesResult, recycleBinResult] = await Promise.all([
      // Regular users see only their company's data (excluding soft-deleted)
      const [filesResult, clientsResult] = await Promise.all([
        queryOne(`
          SELECT COUNT(*) as count
          FROM files
          INNER JOIN clients ON files.clientId = clients.id
          WHERE clients.companyId = ? AND files.deletedAt IS NULL
        `, [companyId]),
        queryOne('SELECT COUNT(*) as count FROM clients WHERE companyId = ?', [companyId]),
        queryOne('SELECT COUNT(*) as count FROM stage_masters WHERE companyId = ?', [companyId]),
        queryOne(`
          SELECT COUNT(*) as count
          FROM files
          INNER JOIN clients ON files.clientId = clients.id
          WHERE clients.companyId = ? AND files.deletedAt IS NOT NULL
        `, [companyId])
      ])
      filesCount = filesResult?.count || 0
      clientsCount = clientsResult?.count || 0
      stagesCount = stagesResult?.count || 0
      recycleBinCount = recycleBinResult?.count || 0
          WHERE clients.companyId = ?
            AND files.deletedAt IS NULL
            AND clients.deletedAt IS NULL
        `, [companyId]),
        queryOne('SELECT COUNT(*) as count FROM clients WHERE companyId = ? AND deletedAt IS NULL', [companyId])
      ])
      filesCount = filesResult?.count || 0
      clientsCount = clientsResult?.count || 0

      // Filter stages count based on user's department (for Managers)
      if (userRole === 'Manager') {
        const allowedCategories = getAllowedStageCategories(session)
        if (allowedCategories.length > 0) {
          // Get stages filtered by allowed categories
          const stages = await query(
            'SELECT id FROM stage_masters WHERE companyId = ?',
            [companyId]
          )
          // Filter by allowed categories
          const filteredStages = await query(
            `SELECT COUNT(*) as count FROM stage_masters
             WHERE companyId = ? AND category IN (${allowedCategories.map(() => '?').join(',')})`,
            [companyId, ...allowedCategories]
          )
          stagesCount = filteredStages[0]?.count || 0
        } else {
          stagesCount = 0
        }
      } else {
        // Admin, PIC, User see all stages
        const stagesResult = await queryOne('SELECT COUNT(*) as count FROM stage_masters WHERE companyId = ?', [companyId])
        stagesCount = stagesResult?.count || 0
      }
    }

    return NextResponse.json({
      success: true,
      data: {
        files: filesCount,
        clients: clientsCount,
        stages: stagesCount,
        recycleBin: recycleBinCount,
      }
    })
  } catch (error: any) {
    console.error("Error fetching sidebar stats:", error)
    return NextResponse.json(
      { success: false, error: error.message || "Failed to fetch stats" },
      { status: 500 }
    )
  }
}
