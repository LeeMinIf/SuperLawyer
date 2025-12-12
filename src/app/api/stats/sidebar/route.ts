import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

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

    // Build WHERE clause based on role
    const fileWhere: any = {}
    const clientWhere: any = {}

    // SuperAdmin can see all data, others are restricted to their company
    if (userRole !== 'SuperAdmin' && companyId !== null) {
      fileWhere.client = { companyId }
      clientWhere.companyId = companyId
    }

    // Fetch counts in parallel
    const [filesCount, clientsCount, stagesCount] = await Promise.all([
      // Total files
      prisma.file.count({ where: fileWhere }),

      // Total clients
      prisma.client.count({ where: clientWhere }),

      // Total stages (shared across all companies - no company filter)
      prisma.stageMaster.count()
    ])

    return NextResponse.json({
      success: true,
      data: {
        files: filesCount,
        clients: clientsCount,
        stages: stagesCount,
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
