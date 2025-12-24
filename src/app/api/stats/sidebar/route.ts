import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { queryOne } from "@/lib/db"

/**
 * GET /api/stats/sidebar
 * Get counts for sidebar badges (Files, Clients, Stages)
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
