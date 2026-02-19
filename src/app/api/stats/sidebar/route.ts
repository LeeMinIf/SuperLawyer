import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { query, queryOne } from "@/lib/db"
import { getAllowedStageCategories } from "@/lib/rbac"

/**
 * GET /api/stats/sidebar
 * Get counts for sidebar badges (Files, Clients, Stages, History)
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
    let historyCount = 0

    if (userRole === 'SuperAdmin') {
      // SuperAdmin can see all data
      const [filesResult, clientsResult, stagesResult, historyResult] = await Promise.all([
        queryOne('SELECT COUNT(*) as count FROM files WHERE deletedAt IS NULL'),
        queryOne('SELECT COUNT(*) as count FROM clients'),
        queryOne('SELECT COUNT(*) as count FROM stage_masters'),
        queryOne('SELECT COUNT(*) as count FROM files WHERE deletedAt IS NOT NULL')
      ])
      filesCount = filesResult?.count || 0
      clientsCount = clientsResult?.count || 0
      stagesCount = stagesResult?.count || 0
      historyCount = historyResult?.count || 0
    } else if (companyId !== null) {
      const userId = session.user.id ? Number(session.user.id) : null
      const department = session.user.department || ''

      // PIC role: Only count files assigned to them, filtered by department
      if (userRole === 'PIC' && userId) {
        // Build file type filter based on department
        let fileTypeFilter = ''
        const fileTypeParams: string[] = []

        if (department === 'Litigation') {
          fileTypeFilter = 'AND files.fileType = ?'
          fileTypeParams.push('Litigation')
        } else if (department === 'Conveyancing') {
          fileTypeFilter = 'AND files.fileType IN (?, ?, ?, ?, ?)'
          fileTypeParams.push('SPA', 'LOAN', 'POT', 'POC', 'Developer')
        }

        const [filesResult, clientsResult, historyResult] = await Promise.all([
          queryOne(`
            SELECT COUNT(*) as count
            FROM files
            INNER JOIN clients ON files.clientId = clients.id
            WHERE clients.companyId = ?
              AND files.picId = ?
              AND files.deletedAt IS NULL
              AND clients.deletedAt IS NULL
              ${fileTypeFilter}
          `, [companyId, userId, ...fileTypeParams]),
          queryOne('SELECT COUNT(*) as count FROM clients WHERE companyId = ? AND deletedAt IS NULL', [companyId]),
          queryOne(`
            SELECT COUNT(*) as count
            FROM files
            INNER JOIN clients ON files.clientId = clients.id
            WHERE clients.companyId = ?
              AND files.picId = ?
              AND files.deletedAt IS NOT NULL
              ${fileTypeFilter}
          `, [companyId, userId, ...fileTypeParams])
        ])
        filesCount = filesResult?.count || 0
        clientsCount = clientsResult?.count || 0
        historyCount = historyResult?.count || 0
      } else {
        // Regular users (Admin, Manager) see all company data (excluding soft-deleted)
        const [filesResult, clientsResult, historyResult] = await Promise.all([
          queryOne(`
            SELECT COUNT(*) as count
            FROM files
            INNER JOIN clients ON files.clientId = clients.id
            WHERE clients.companyId = ?
              AND files.deletedAt IS NULL
              AND clients.deletedAt IS NULL
          `, [companyId]),
          queryOne('SELECT COUNT(*) as count FROM clients WHERE companyId = ? AND deletedAt IS NULL', [companyId]),
          queryOne(`
            SELECT COUNT(*) as count
            FROM files
            INNER JOIN clients ON files.clientId = clients.id
            WHERE clients.companyId = ? AND files.deletedAt IS NOT NULL
          `, [companyId])
        ])
        filesCount = filesResult?.count || 0
        clientsCount = clientsResult?.count || 0
        historyCount = historyResult?.count || 0
      }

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
        history: historyCount,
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
