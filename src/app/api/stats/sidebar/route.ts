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
    if (!session?.user?.companyId) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
    }

    const companyId = Number(session.user.companyId)

    // Fetch counts in parallel
    const [filesCount, clientsCount, stagesCount] = await Promise.all([
      // Total files for this company
      prisma.file.count({
        where: {
          client: {
            companyId: companyId
          }
        }
      }),

      // Total clients for this company
      prisma.client.count({
        where: { companyId: companyId }
      }),

      // Total stages for this company
      prisma.stageMaster.count({
        where: { companyId: companyId }
      })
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
