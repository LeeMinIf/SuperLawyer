import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { query, queryOne, execute } from "@/lib/db"
import { buildUpdateQuery } from "@/lib/query-builder"

// GET /api/challenges/[id] - Get single challenge with participants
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

    const challenge = await queryOne(
      "SELECT * FROM challenges WHERE id = ? AND companyId = ?",
      [challengeId, companyId]
    )

    if (!challenge) {
      return NextResponse.json({ error: "Challenge not found" }, { status: 404 })
    }

    // Get participants
    const participants = await query(
      `SELECT
        cp.*,
        a.agencyName,
        ag.agentName
      FROM challenge_participants cp
      LEFT JOIN agencies a ON cp.agencyId = a.id
      LEFT JOIN agents ag ON cp.agentId = ag.id
      WHERE cp.challengeId = ?`,
      [challengeId]
    )

    return NextResponse.json({
      success: true,
      data: {
        ...challenge,
        participants
      }
    })
  } catch (error: any) {
    console.error("GET /api/challenges/[id] error:", error)
    return NextResponse.json(
      { error: error.message || "Failed to fetch challenge" },
      { status: 500 }
    )
  }
}

// PUT /api/challenges/[id] - Update challenge
export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Only Admin and SuperAdmin can update challenges
    if (!["Admin", "SuperAdmin"].includes(session.user.role as string)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    }

    const companyId = parseInt(session.user.companyId as string)
    const challengeId = parseInt(params.id)
    const body = await req.json()

    // Verify challenge exists and belongs to company
    const existing = await queryOne(
      "SELECT id FROM challenges WHERE id = ? AND companyId = ?",
      [challengeId, companyId]
    )

    if (!existing) {
      return NextResponse.json({ error: "Challenge not found" }, { status: 404 })
    }

    const {
      challengeName,
      challengeType,
      description,
      startDate,
      endDate,
      targetMetric,
      targetValue,
      prizeDetails,
      isActive
    } = body

    // Validate dates if provided
    if (startDate && endDate && new Date(startDate) >= new Date(endDate)) {
      return NextResponse.json(
        { error: "End date must be after start date" },
        { status: 400 }
      )
    }

    // Build update query (only update provided fields)
    const updateData: any = {}
    if (challengeName) updateData.challengeName = challengeName
    if (challengeType) updateData.challengeType = challengeType
    if (description !== undefined) updateData.description = description
    if (startDate) updateData.startDate = startDate
    if (endDate) updateData.endDate = endDate
    if (targetMetric) updateData.targetMetric = targetMetric
    if (targetValue !== undefined) updateData.targetValue = targetValue
    if (prizeDetails !== undefined) updateData.prizeDetails = prizeDetails
    if (isActive !== undefined) updateData.isActive = isActive

    const { sql, params: updateParams } = buildUpdateQuery(
      "challenges",
      updateData,
      { id: challengeId, companyId }
    )

    await execute(sql, updateParams)

    // Fetch updated challenge
    const updatedChallenge = await queryOne(
      "SELECT * FROM challenges WHERE id = ?",
      [challengeId]
    )

    return NextResponse.json({
      success: true,
      data: updatedChallenge,
      message: "Challenge updated successfully"
    })
  } catch (error: any) {
    console.error("PUT /api/challenges/[id] error:", error)
    return NextResponse.json(
      { error: error.message || "Failed to update challenge" },
      { status: 500 }
    )
  }
}

// DELETE /api/challenges/[id] - Delete challenge
export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Only Admin and SuperAdmin can delete challenges
    if (!["Admin", "SuperAdmin"].includes(session.user.role as string)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    }

    const companyId = parseInt(session.user.companyId as string)
    const challengeId = parseInt(params.id)

    // Verify challenge exists and belongs to company
    const existing = await queryOne(
      "SELECT id FROM challenges WHERE id = ? AND companyId = ?",
      [challengeId, companyId]
    )

    if (!existing) {
      return NextResponse.json({ error: "Challenge not found" }, { status: 404 })
    }

    // Delete challenge (cascade will handle participants and results)
    await execute("DELETE FROM challenges WHERE id = ? AND companyId = ?", [
      challengeId,
      companyId
    ])

    return NextResponse.json({
      success: true,
      message: "Challenge deleted successfully"
    })
  } catch (error: any) {
    console.error("DELETE /api/challenges/[id] error:", error)
    return NextResponse.json(
      { error: error.message || "Failed to delete challenge" },
      { status: 500 }
    )
  }
}
