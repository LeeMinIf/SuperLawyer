import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { query, insert } from "@/lib/db"
import { buildSelectQuery, buildInsertQuery } from "@/lib/query-builder"

// GET /api/challenges - Get all challenges for the current company
export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const companyId = parseInt(session.user.companyId as string)
    const searchParams = req.nextUrl.searchParams
    const isActive = searchParams.get("isActive")
    const challengeType = searchParams.get("challengeType")

    // Fetch challenges with participant count
    let sql = `
      SELECT
        ch.*,
        COUNT(DISTINCT cp.id) as participantCount
      FROM challenges ch
      LEFT JOIN challenge_participants cp ON ch.id = cp.challengeId
      WHERE ch.companyId = ?
    `

    const params: any[] = [companyId]

    if (isActive !== null && isActive !== undefined) {
      sql += " AND ch.isActive = ?"
      params.push(isActive === "true" ? 1 : 0)
    }

    if (challengeType) {
      sql += " AND ch.challengeType = ?"
      params.push(challengeType)
    }

    sql += " GROUP BY ch.id ORDER BY ch.startDate DESC"

    const challenges = await query(sql, params)

    return NextResponse.json({
      success: true,
      data: challenges,
      total: challenges.length
    })
  } catch (error: any) {
    console.error("GET /api/challenges error:", error)
    return NextResponse.json(
      { error: error.message || "Failed to fetch challenges" },
      { status: 500 }
    )
  }
}

// POST /api/challenges - Create new challenge
export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Only Admin and SuperAdmin can create challenges
    if (!["Admin", "SuperAdmin"].includes(session.user.role as string)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    }

    const companyId = parseInt(session.user.companyId as string)
    const body = await req.json()

    const {
      challengeName,
      challengeType,
      description,
      startDate,
      endDate,
      targetMetric,
      targetValue,
      prizeDetails
    } = body

    // Validate required fields
    if (!challengeName || !challengeType || !startDate || !endDate || !targetMetric) {
      return NextResponse.json(
        { error: "challengeName, challengeType, startDate, endDate, and targetMetric are required" },
        { status: 400 }
      )
    }

    // Validate dates
    if (new Date(startDate) >= new Date(endDate)) {
      return NextResponse.json(
        { error: "End date must be after start date" },
        { status: 400 }
      )
    }

    // Insert new challenge
    const { sql, params } = buildInsertQuery("challenges", {
      companyId,
      challengeName,
      challengeType,
      description: description || null,
      startDate,
      endDate,
      targetMetric,
      targetValue: targetValue || null,
      prizeDetails: prizeDetails || null,
      isActive: true
    })

    const challengeId = await insert(sql, params)

    // Fetch the created challenge
    const newChallenge = await query(
      "SELECT * FROM challenges WHERE id = ?",
      [challengeId]
    )

    return NextResponse.json({
      success: true,
      data: newChallenge[0],
      message: "Challenge created successfully"
    }, { status: 201 })
  } catch (error: any) {
    console.error("POST /api/challenges error:", error)
    return NextResponse.json(
      { error: error.message || "Failed to create challenge" },
      { status: 500 }
    )
  }
}
