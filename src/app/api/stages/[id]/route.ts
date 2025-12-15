import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { query, queryOne, execute } from "@/lib/db"
import { buildUpdateQuery } from "@/lib/query-builder"

/**
 * GET /api/stages/[id]
 * Get a specific stage by ID
 */
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth()
    if (!session?.user?.companyId) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
    }

    const { id } = await params;
    const stageId = parseInt(id)
    const companyId = Number(session.user.companyId)

    const stage = await queryOne(
      'SELECT * FROM stage_masters WHERE id = ? AND companyId = ?',
      [stageId, companyId]
    )

    if (!stage) {
      return NextResponse.json(
        { success: false, error: "Stage not found" },
        { status: 404 }
      )
    }

    return NextResponse.json({
      success: true,
      data: stage,
    })
  } catch (error: any) {
    console.error("Error fetching stage:", error)
    return NextResponse.json(
      { success: false, error: error.message || "Failed to fetch stage" },
      { status: 500 }
    )
  }
}

/**
 * PUT /api/stages/[id]
 * Update a stage
 * Body: { stageName?, stageDescription?, category?, fileType?, sequenceOrder? }
 */
export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth()
    if (!session?.user?.companyId) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
    }

    // Only admins and managers can update stages
    if (!["Admin", "Manager"].includes(session.user.role)) {
      return NextResponse.json(
        { success: false, error: "Only admins and managers can update stages" },
        { status: 403 }
      )
    }

    const { id } = await params;
    const stageId = parseInt(id)
    const companyId = Number(session.user.companyId)
    const body = await req.json()

    // Check if stage exists and belongs to user's company
    const existingStage = await queryOne(
      'SELECT * FROM stage_masters WHERE id = ? AND companyId = ?',
      [stageId, companyId]
    )

    if (!existingStage) {
      return NextResponse.json(
        { success: false, error: "Stage not found" },
        { status: 404 }
      )
    }

    // Update stage (stageCode and companyId cannot be changed)
    const { stageName, stageDescription, category, fileType, sequenceOrder } = body

    const updateData: any = {}
    if (stageName) updateData.stageName = stageName
    if (stageDescription !== undefined) updateData.stageDescription = stageDescription
    if (category) updateData.category = category
    if (fileType !== undefined) updateData.fileType = fileType
    if (sequenceOrder !== undefined) updateData.sequenceOrder = sequenceOrder

    const { sql, params: queryParams } = buildUpdateQuery('stage_masters', updateData, { id: stageId })
    await execute(sql, queryParams)

    const updatedStage = await queryOne('SELECT * FROM stage_masters WHERE id = ?', [stageId])

    return NextResponse.json({
      success: true,
      data: updatedStage,
      message: "Stage updated successfully",
    })
  } catch (error: any) {
    console.error("Error updating stage:", error)
    return NextResponse.json(
      { success: false, error: error.message || "Failed to update stage" },
      { status: 500 }
    )
  }
}

/**
 * DELETE /api/stages/[id]
 * Delete a stage
 */
export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth()
    if (!session?.user?.companyId) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
    }

    // Only admins can delete stages
    if (session.user.role !== "Admin") {
      return NextResponse.json(
        { success: false, error: "Only admins can delete stages" },
        { status: 403 }
      )
    }

    const { id } = await params;
    const stageId = parseInt(id)
    const companyId = Number(session.user.companyId)

    // Check if stage exists and belongs to user's company
    const existingStage = await queryOne(
      'SELECT * FROM stage_masters WHERE id = ? AND companyId = ?',
      [stageId, companyId]
    )

    if (!existingStage) {
      return NextResponse.json(
        { success: false, error: "Stage not found" },
        { status: 404 }
      )
    }

    // Check if stage is being used by any files
    const fileStageCount = await queryOne(
      'SELECT COUNT(*) as count FROM file_stages WHERE stageId = ?',
      [stageId]
    )

    if (fileStageCount && fileStageCount.count > 0) {
      return NextResponse.json(
        {
          success: false,
          error: `Cannot delete stage. It is being used by ${fileStageCount.count} file(s).`,
        },
        { status: 400 }
      )
    }

    // Delete stage
    await execute('DELETE FROM stage_masters WHERE id = ?', [stageId])

    return NextResponse.json({
      success: true,
      message: "Stage deleted successfully",
    })
  } catch (error: any) {
    console.error("Error deleting stage:", error)
    return NextResponse.json(
      { success: false, error: error.message || "Failed to delete stage" },
      { status: 500 }
    )
  }
}
