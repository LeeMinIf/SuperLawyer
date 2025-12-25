import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { query, queryOne, insert } from "@/lib/db"
import { buildSelectQuery, buildInsertQuery } from "@/lib/query-builder"
import { getAllowedStageCategories } from "@/lib/rbac"

/**
 * GET /api/stages
 * Get all stages for the current company, filtered by user's department
 * Query params:
 *   - category: Filter by category
 */
export async function GET(req: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user?.companyId) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
    }

    const { searchParams } = new URL(req.url)
    const fileType = searchParams.get("fileType")
    const category = searchParams.get("category")
    const companyId = Number(session.user.companyId)

    // Get allowed stage categories based on user's department
    const allowedCategories = getAllowedStageCategories(session)

    // Build where clause
    const where: any = {
      companyId: companyId,
    }

    // Filter by category if specified
    if (category && category !== "all") {
      where.category = category
    }

    // Fetch all stages for the company
    const { sql, params } = buildSelectQuery('stage_masters', {
      where,
      orderBy: {
        category: 'asc',
        sequenceOrder: 'asc',
      },
    })

    let stages = await query(sql, params)

    // Filter stages by allowed categories for Manager role
    // SuperAdmin and Admin see all stages
    if (session.user.role === "Manager" && allowedCategories.length > 0) {
      stages = stages.filter((stage: any) => allowedCategories.includes(stage.category))
    }

    return NextResponse.json({
      success: true,
      data: stages,
    })
  } catch (error: any) {
    console.error("Error fetching stages:", error)
    return NextResponse.json(
      { success: false, error: error.message || "Failed to fetch stages" },
      { status: 500 }
    )
  }
}

/**
 * POST /api/stages
 * Create a new stage
 * Body: { stageCode, stageName, stageDescription?, category, sequenceOrder }
 */
export async function POST(req: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user?.companyId) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
    }

    // Only admins and managers can create stages
    if (!["Admin", "Manager"].includes(session.user.role)) {
      return NextResponse.json(
        { success: false, error: "Only admins and managers can create stages" },
        { status: 403 }
      )
    }

    const body = await req.json()
    const { stageCode, stageName, stageDescription, category, sequenceOrder } = body
    const companyId = Number(session.user.companyId)

    // Validation
    if (!stageCode || !stageName || !category || sequenceOrder === undefined) {
      return NextResponse.json(
        { success: false, error: "Missing required fields: stageCode, stageName, category, sequenceOrder" },
        { status: 400 }
      )
    }

    // Check if manager can create stages in this category
    if (session.user.role === "Manager") {
      const allowedCategories = getAllowedStageCategories(session)
      if (!allowedCategories.includes(category)) {
        return NextResponse.json(
          { success: false, error: `You are not allowed to create stages in category "${category}"` },
          { status: 403 }
        )
      }
    }

    // Check if stage code already exists for this company
    const existingStage = await queryOne(
      'SELECT * FROM stage_masters WHERE companyId = ? AND stageCode = ?',
      [companyId, stageCode]
    )

    if (existingStage) {
      return NextResponse.json(
        { success: false, error: `Stage code "${stageCode}" already exists` },
        { status: 400 }
      )
    }

    // Create stage
    const { sql, params } = buildInsertQuery('stage_masters', {
      companyId: companyId,
      stageCode,
      stageName,
      stageDescription: stageDescription || null,
      category,
      sequenceOrder,
    })

    const stageId = await insert(sql, params)
    const stage = await queryOne('SELECT * FROM stage_masters WHERE id = ?', [stageId])

    return NextResponse.json({
      success: true,
      data: stage,
      message: "Stage created successfully",
    })
  } catch (error: any) {
    console.error("Error creating stage:", error)
    return NextResponse.json(
      { success: false, error: error.message || "Failed to create stage" },
      { status: 500 }
    )
  }
}
