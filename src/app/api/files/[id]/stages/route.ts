import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { query, queryOne, insert } from "@/lib/db"

/**
 * GET /api/files/:id/stages
 * Fetch all stage progress for a specific file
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

    const { id } = await params
    const fileId = parseInt(id)
    const companyId = Number(session.user.companyId)

    // Verify file belongs to user's company
    const file = await queryOne(`
      SELECT files.*
      FROM files
      INNER JOIN clients ON files.clientId = clients.id
      WHERE files.id = ? AND clients.companyId = ?
    `, [fileId, companyId])

    if (!file) {
      return NextResponse.json({ success: false, error: "File not found" }, { status: 404 })
    }

    // Fetch file stages with stage master details
    const fileStages = await query(`
      SELECT
        fs.*,
        sm.stageCode,
        sm.stageName,
        sm.category,
        sm.sequenceOrder
      FROM file_stages fs
      INNER JOIN stage_masters sm ON fs.stageId = sm.id
      WHERE fs.fileId = ?
      ORDER BY sm.sequenceOrder ASC
    `, [fileId])

    return NextResponse.json({
      success: true,
      data: fileStages,
    })
  } catch (error: any) {
    console.error("Error fetching file stages:", error)
    return NextResponse.json({ success: false, error: error.message }, { status: 500 })
  }
}

/**
 * POST /api/files/:id/stages
 * Add a new stage progress to a file with sequential validation
 * Body: { stageId, date?, remarks?, status? }
 */
export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth()
    if (!session?.user?.companyId) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
    }

    const { id } = await params
    const fileId = parseInt(id)
    const companyId = Number(session.user.companyId)

    // Verify file belongs to user's company
    const file = await queryOne(`
      SELECT files.*, files.fileType
      FROM files
      INNER JOIN clients ON files.clientId = clients.id
      WHERE files.id = ? AND clients.companyId = ?
    `, [fileId, companyId])

    if (!file) {
      return NextResponse.json({ success: false, error: "File not found" }, { status: 404 })
    }

    const body = await req.json()
    const { stageId, date, remarks, status } = body

    if (!stageId) {
      return NextResponse.json({ success: false, error: "stageId is required" }, { status: 400 })
    }

    // Get the stage details
    const newStage = await queryOne(`
      SELECT * FROM stage_masters
      WHERE id = ? AND companyId = ?
    `, [stageId, companyId])

    if (!newStage) {
      return NextResponse.json({ success: false, error: "Stage not found" }, { status: 404 })
    }

    // ===================================================================
    // SEQUENTIAL VALIDATION - Cannot skip stages
    // ===================================================================

    // Get all completed stages for this file
    const completedStages = await query(`
      SELECT
        fs.stageId,
        sm.sequenceOrder,
        sm.category
      FROM file_stages fs
      INNER JOIN stage_masters sm ON fs.stageId = sm.id
      WHERE fs.fileId = ? AND fs.status = 'Completed'
      ORDER BY sm.sequenceOrder ASC
    `, [fileId])

    // Get all stages for this file type and category, ordered by sequence
    const allStagesForType = await query(`
      SELECT *
      FROM stage_masters
      WHERE companyId = ?
        AND category = ?
        AND (fileType IS NULL OR fileType LIKE ?)
      ORDER BY sequenceOrder ASC
    `, [companyId, newStage.category, `%${file.fileType}%`])

    if (allStagesForType.length === 0) {
      return NextResponse.json({
        success: false,
        error: `No stages found for category "${newStage.category}" and file type "${file.fileType}"`,
      }, { status: 400 })
    }

    // Find the position of the new stage in the sequence
    const newStageIndex = allStagesForType.findIndex((s: any) => s.id === newStage.id)

    if (newStageIndex === -1) {
      return NextResponse.json({
        success: false,
        error: "Stage not found in the sequence for this file type and category",
      }, { status: 400 })
    }

    // Check if previous stages are completed
    if (newStageIndex > 0) {
      // Get all previous stages in sequence
      const previousStages = allStagesForType.slice(0, newStageIndex)
      const completedStageIds = completedStages.map((cs: any) => cs.stageId)

      // Check if all previous stages are completed
      for (const prevStage of previousStages) {
        if (!completedStageIds.includes(prevStage.id)) {
          return NextResponse.json({
            success: false,
            error: `Cannot skip to stage "${newStage.stageName}". Please complete stage "${prevStage.stageName}" first (sequence ${prevStage.sequenceOrder}).`,
          }, { status: 400 })
        }
      }
    }

    // Check if stage already exists for this file
    const existingFileStage = await queryOne(`
      SELECT * FROM file_stages
      WHERE fileId = ? AND stageId = ?
    `, [fileId, stageId])

    if (existingFileStage) {
      return NextResponse.json({
        success: false,
        error: "This stage has already been added to the file",
      }, { status: 400 })
    }

    // Create file stage entry
    const fileStageId = await insert(`
      INSERT INTO file_stages (fileId, stageId, date, remarks, status)
      VALUES (?, ?, ?, ?, ?)
    `, [
      fileId,
      stageId,
      date || null,
      remarks || null,
      status || 'Pending',
    ])

    // Update file's current stage
    await query(`
      UPDATE files
      SET currentStageId = ?
      WHERE id = ?
    `, [stageId, fileId])

    // Fetch created file stage with stage details
    const createdFileStage = await queryOne(`
      SELECT
        fs.*,
        sm.stageCode,
        sm.stageName,
        sm.category,
        sm.sequenceOrder
      FROM file_stages fs
      INNER JOIN stage_masters sm ON fs.stageId = sm.id
      WHERE fs.id = ?
    `, [fileStageId])

    return NextResponse.json({
      success: true,
      data: createdFileStage,
      message: "Stage progress added successfully",
    })
  } catch (error: any) {
    console.error("Error creating file stage:", error)
    return NextResponse.json({ success: false, error: error.message }, { status: 500 })
  }
}
