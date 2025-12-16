import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { query, queryOne, insert, execute } from "@/lib/db"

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

    // Get all existing stages for this file (any status)
    // We check if stage EXISTS, not just if it's completed
    // This allows flexibility: user can add "In Progress" then later add next stage
    const existingStages = await query(`
      SELECT
        fs.stageId,
        sm.sequenceOrder,
        sm.category
      FROM file_stages fs
      INNER JOIN stage_masters sm ON fs.stageId = sm.id
      WHERE fs.fileId = ?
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

    // Check if previous stages exist (not necessarily completed, just need to exist)
    if (newStageIndex > 0) {
      // Get all previous stages in sequence
      const previousStages = allStagesForType.slice(0, newStageIndex)
      const existingStageIds = existingStages.map((es: any) => es.stageId)

      // Check if all previous stages have been added
      for (const prevStage of previousStages) {
        if (!existingStageIds.includes(prevStage.id)) {
          return NextResponse.json({
            success: false,
            error: `Cannot skip to stage "${newStage.stageName}". Please add stage "${prevStage.stageName}" first (sequence ${prevStage.sequenceOrder}).`,
          }, { status: 400 })
        }
      }
    }

    // Check if stage already exists for this file
    const existingFileStage = await queryOne(`
      SELECT * FROM file_stages
      WHERE fileId = ? AND stageId = ?
    `, [fileId, stageId])

    let fileStageId: number

    if (existingFileStage) {
      // Stage exists - UPDATE it instead of inserting
      await execute(`
        UPDATE file_stages
        SET date = ?, remarks = ?, status = ?, updatedAt = NOW()
        WHERE fileId = ? AND stageId = ?
      `, [
        date || existingFileStage.date,
        remarks || existingFileStage.remarks,
        status || existingFileStage.status,
        fileId,
        stageId
      ])

      fileStageId = existingFileStage.id
    } else {
      // Stage doesn't exist - INSERT new one
      fileStageId = await insert(`
        INSERT INTO file_stages (fileId, stageId, date, remarks, status)
        VALUES (?, ?, ?, ?, ?)
      `, [
        fileId,
        stageId,
        date || null,
        remarks || null,
        status || 'Pending',
      ])
    }

    // Update file's current stage
    await execute(`
      UPDATE files
      SET currentStageId = ?
      WHERE id = ?
    `, [stageId, fileId])

    // ===================================================================
    // AUTO-CREATE NEXT STAGE AS "IN PROGRESS" (if current stage is "Completed")
    // ===================================================================
    if (status === 'Completed') {
      // Find the next stage in sequence
      const nextStageIndex = newStageIndex + 1
      if (nextStageIndex < allStagesForType.length) {
        const nextStage = allStagesForType[nextStageIndex]

        // Check if next stage already exists
        const nextStageExists = await queryOne(`
          SELECT * FROM file_stages
          WHERE fileId = ? AND stageId = ?
        `, [fileId, nextStage.id])

        if (!nextStageExists) {
          // Auto-create next stage as "In Progress"
          await insert(`
            INSERT INTO file_stages (fileId, stageId, date, remarks, status)
            VALUES (?, ?, NULL, NULL, 'In Progress')
          `, [fileId, nextStage.id])

          console.log(`✅ Auto-created next stage "${nextStage.stageName}" as "In Progress"`)
        }
      }
    }

    // Fetch updated/created file stage with stage details
    const updatedFileStage = await queryOne(`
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
      data: updatedFileStage,
      message: existingFileStage
        ? "Stage updated successfully"
        : "Stage added successfully",
    })
  } catch (error: any) {
    console.error("Error creating file stage:", error)
    return NextResponse.json({ success: false, error: error.message }, { status: 500 })
  }
}
