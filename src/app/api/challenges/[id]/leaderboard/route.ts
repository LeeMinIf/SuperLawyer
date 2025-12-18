import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { query, queryOne } from "@/lib/db"

// GET /api/challenges/[id]/leaderboard - Get challenge leaderboard
export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const companyId = parseInt(session.user.companyId as string)
    const challengeId = parseInt(params.id)

    // Verify challenge exists and belongs to company
    const challenge = await queryOne(
      "SELECT * FROM challenges WHERE id = ? AND companyId = ?",
      [challengeId, companyId]
    )

    if (!challenge) {
      return NextResponse.json({ error: "Challenge not found" }, { status: 404 })
    }

    // Get leaderboard results
    const results = await query(
      `SELECT
        cr.*,
        COALESCE(a.agencyName, ag.agentName) as participantName,
        COALESCE(a.agencyCode, ag.agentCode) as participantCode,
        CASE
          WHEN cr.agencyId IS NOT NULL THEN 'agency'
          ELSE 'agent'
        END as participantType
      FROM challenge_results cr
      LEFT JOIN agencies a ON cr.agencyId = a.id
      LEFT JOIN agents ag ON cr.agentId = ag.id
      WHERE cr.challengeId = ?
      ORDER BY cr.ranking ASC`,
      [challengeId]
    )

    return NextResponse.json({
      success: true,
      data: {
        challenge,
        leaderboard: results
      }
    })
  } catch (error: any) {
    console.error("GET /api/challenges/[id]/leaderboard error:", error)
    return NextResponse.json(
      { error: error.message || "Failed to fetch leaderboard" },
      { status: 500 }
    )
  }
}
