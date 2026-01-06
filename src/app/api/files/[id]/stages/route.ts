import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { query, queryOne, insert, execute } from "@/lib/db"
import { getFileCategoryByType } from "@/lib/utils"
import { logActivity, ActivityActions, ActivityModules, EntityTypes } from "@/lib/activity-logger"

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
    const { stageId, startDate, submittedDate, completedDate, remarks, status } = body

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
    // CATEGORY VALIDATION - Ensure stage matches file type
    // ===================================================================
    const expectedCategory = getFileCategoryByType(file.fileType)
    if (newStage.category !== expectedCategory) {
      return NextResponse.json({
        success: false,
        error: `Invalid stage for file type "${file.fileType}". Expected category "${expectedCategory}", but got "${newStage.category}".`,
      }, { status: 400 })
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

    // Get all stages for this category, ordered by sequence
    const allStagesForType = await query(`
      SELECT *
      FROM stage_masters
      WHERE companyId = ?
        AND category = ?
      ORDER BY sequenceOrder ASC
    `, [companyId, newStage.category])

    if (allStagesForType.length === 0) {
      return NextResponse.json({
        success: false,
        error: `No stages found for category "${newStage.category}"`,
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
        SET startDate = ?, submittedDate = ?, completedDate = ?, remarks = ?, status = ?, updatedAt = NOW()
        WHERE fileId = ? AND stageId = ?
      `, [
        startDate || existingFileStage.startDate,
        submittedDate || existingFileStage.submittedDate,
        completedDate || existingFileStage.completedDate,
        remarks || existingFileStage.remarks,
        status || existingFileStage.status,
        fileId,
        stageId
      ])

      fileStageId = existingFileStage.id
    } else {
      // Create file stage entry
      fileStageId = await insert(`
        INSERT INTO file_stages (fileId, stageId, startDate, submittedDate, completedDate, remarks, status, companyId)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `, [
        fileId,
        stageId,
        startDate || new Date().toISOString().slice(0, 19).replace('T', ' '),
        submittedDate || null,
        completedDate || null,
        remarks || null,
        status || 'Pending',
        companyId,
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
          const now = new Date().toISOString().slice(0, 19).replace('T', ' ')
          await insert(`
            INSERT INTO file_stages (fileId, stageId, startDate, remarks, status, companyId)
            VALUES (?, ?, ?, 'Auto-started', 'In Progress', ?)
          `, [fileId, nextStage.id, now, companyId])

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

/**
 * PUT /api/files/:id/stages
 * Update file stage with sequential validation
 * Body: { fileStageId, startDate?, submittedDate?, completedDate?, remarks?, status? }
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

    const { id } = await params
    const fileId = parseInt(id)
    const companyId = Number(session.user.companyId)
    const userId = parseInt(session.user.id as string)

    console.log('🔧 [PUT /api/files/:id/stages] Request received:', { fileId, companyId, userId })

    // Verify file belongs to user's company
    const file = await queryOne(`
      SELECT files.*, files.fileType
      FROM files
      INNER JOIN clients ON files.clientId = clients.id
      WHERE files.id = ? AND clients.companyId = ?
    `, [fileId, companyId])

    if (!file) {
      console.log('❌ [PUT /api/files/:id/stages] File not found')
      return NextResponse.json({ success: false, error: "File not found" }, { status: 404 })
    }

    const body = await req.json()
    const { fileStageId, startDate, submittedDate, completedDate, remarks, status } = body

    console.log('📥 [PUT /api/files/:id/stages] Request body:', body)

    if (!fileStageId) {
      console.log('❌ [PUT /api/files/:id/stages] fileStageId is missing')
      return NextResponse.json({ success: false, error: "fileStageId is required" }, { status: 400 })
    }

    // Get the existing file stage
    const existingFileStage = await queryOne(`
      SELECT fs.*, sm.category, sm.sequenceOrder, sm.stageName
      FROM file_stages fs
      INNER JOIN stage_masters sm ON fs.stageId = sm.id
      WHERE fs.id = ? AND fs.fileId = ? AND fs.companyId = ?
    `, [fileStageId, fileId, companyId])

    console.log('🔍 [PUT /api/files/:id/stages] Existing file stage:', existingFileStage)

    if (!existingFileStage) {
      console.log('❌ [PUT /api/files/:id/stages] File stage not found')
      return NextResponse.json({ success: false, error: "File stage not found" }, { status: 404 })
    }

    // ===================================================================
    // SEQUENTIAL VALIDATION - Cannot mark as completed if previous stages aren't completed
    // ===================================================================

    // Only validate if status is being changed to 'Completed'
    console.log('🔍 [PUT /api/files/:id/stages] Checking sequential validation:', {
      newStatus: status,
      currentStatus: existingFileStage.status,
      shouldValidate: status === 'Completed' && existingFileStage.status !== 'Completed'
    })

    if (status === 'Completed' && existingFileStage.status !== 'Completed') {
      // Get all stages for THIS FILE (not all stages in category)
      const fileStagesWithMaster = await query(`
        SELECT
          fs.id as fileStageId,
          fs.stageId,
          fs.status,
          sm.sequenceOrder,
          sm.stageName,
          sm.category
        FROM file_stages fs
        INNER JOIN stage_masters sm ON fs.stageId = sm.id
        WHERE fs.fileId = ?
        ORDER BY sm.sequenceOrder ASC
      `, [fileId])

      console.log('🔍 [PUT /api/files/:id/stages] File stages:', fileStagesWithMaster)

      // Find the current stage being updated
      const currentStageEntry = fileStagesWithMaster.find(
        (s: any) => s.fileStageId === fileStageId
      )

      if (!currentStageEntry) {
        return NextResponse.json({
          success: false,
          error: "Current stage not found in file stages",
        }, { status: 400 })
      }

      // Get all stages that come BEFORE the current stage (in this file only)
      const previousStagesInFile = fileStagesWithMaster.filter(
        (s: any) => s.sequenceOrder < currentStageEntry.sequenceOrder
      )

      console.log('🔍 [PUT /api/files/:id/stages] Previous stages in file:', previousStagesInFile)

      // Check if all previous stages in THIS FILE are completed
      const incompletePreviousStages = previousStagesInFile.filter(
        (s: any) => s.status !== 'Completed'
      )

      if (incompletePreviousStages.length > 0) {
        const firstIncomplete = incompletePreviousStages[0]
        return NextResponse.json({
          success: false,
          error: `Cannot complete stage "${existingFileStage.stageName}". Please complete stage "${firstIncomplete.stageName}" first (sequence ${firstIncomplete.sequenceOrder}).`,
        }, { status: 400 })
      }
    }

    // Build update query
    const updates: string[] = []
    const values: any[] = []

    if (startDate !== undefined) {
      updates.push('startDate = ?')
      values.push(startDate)
    }
    if (submittedDate !== undefined) {
      updates.push('submittedDate = ?')
      values.push(submittedDate)
    }
    if (completedDate !== undefined) {
      updates.push('completedDate = ?')
      values.push(completedDate)
    }
    if (remarks !== undefined) {
      updates.push('remarks = ?')
      values.push(remarks)
    }
    if (status !== undefined) {
      updates.push('status = ?')
      values.push(status)
    }

    if (updates.length === 0) {
      console.log('❌ [PUT /api/files/:id/stages] No fields to update')
      return NextResponse.json({ success: false, error: "No fields to update" }, { status: 400 })
    }

    // Add WHERE clause parameters
    values.push(fileStageId)
    values.push(fileId)
    values.push(companyId)

    console.log('💾 [PUT /api/files/:id/stages] Executing update:', {
      updates: updates.join(', '),
      values
    })

    // Execute update
    await execute(`
      UPDATE file_stages
      SET ${updates.join(', ')}
      WHERE id = ? AND fileId = ? AND companyId = ?
    `, values)

    // ===================================================================
    // AUTO-CREATE NEXT STAGE AS "IN PROGRESS" (if current stage is "Completed")
    // ===================================================================
    if (status === 'Completed' && existingFileStage.status !== 'Completed') {
      // Get the correct category for this file type
      const expectedCategory = getFileCategoryByType(file.fileType)

      // Get all stages for this category
      const allStagesForType = await query(`
        SELECT *
        FROM stage_masters
        WHERE companyId = ? AND category = ?
        ORDER BY sequenceOrder ASC
      `, [companyId, expectedCategory])

      // Find current stage index
      const currentStageIndex = allStagesForType.findIndex(
        (s: any) => s.id === existingFileStage.stageId
      )

      if (currentStageIndex !== -1) {
        const nextStageIndex = currentStageIndex + 1
        if (nextStageIndex < allStagesForType.length) {
          const nextStage = allStagesForType[nextStageIndex]

          // Check if next stage already exists
          const nextStageExists = await queryOne(`
            SELECT * FROM file_stages
            WHERE fileId = ? AND stageId = ?
          `, [fileId, nextStage.id])

          if (!nextStageExists) {
            // Auto-create next stage as "In Progress"
            const now = new Date().toISOString().slice(0, 19).replace('T', ' ')
            await insert(`
              INSERT INTO file_stages (fileId, stageId, startDate, remarks, status, companyId)
              VALUES (?, ?, ?, 'Auto-started', 'In Progress', ?)
            `, [fileId, nextStage.id, now, companyId])

            console.log(`✅ [PUT] Auto-created next stage "${nextStage.stageName}" as "In Progress"`)
          }
        }
      }
    }

    // Fetch updated file stage with stage details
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

    console.log('✅ [PUT /api/files/:id/stages] Update successful:', updatedFileStage)

    // Log activity if stage was completed
    if (status === 'Completed' && existingFileStage.status !== 'Completed') {
      await logActivity(
        userId,
        companyId,
        ActivityActions.COMPLETE,
        ActivityModules.STAGES,
        `Completed stage "${updatedFileStage.stageName}" (File: ${file.refNumber})`,
        EntityTypes.FILE_STAGE,
        fileStageId,
        null,
        req
      )
    }

    return NextResponse.json({
      success: true,
      data: updatedFileStage,
      message: "Stage progress updated successfully",
    })
  } catch (error: any) {
    console.error("❌ [PUT /api/files/:id/stages] Error:", error)
    return NextResponse.json({ success: false, error: error.message }, { status: 500 })
  }
}

/**
 * DELETE /api/files/:id/stages
 * Delete a file stage (used for undo)
 * Body: { fileStageId }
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

    const { id } = await params
    const fileId = parseInt(id)
    const companyId = Number(session.user.companyId)

    console.log('🗑️ [DELETE /api/files/:id/stages] Request received:', { fileId, companyId })

    // Verify file belongs to user's company
    const file = await queryOne(`
      SELECT files.*
      FROM files
      INNER JOIN clients ON files.clientId = clients.id
      WHERE files.id = ? AND clients.companyId = ?
    `, [fileId, companyId])

    if (!file) {
      console.log('❌ [DELETE /api/files/:id/stages] File not found')
      return NextResponse.json({ success: false, error: "File not found" }, { status: 404 })
    }

    const body = await req.json()
    const { fileStageId } = body

    console.log('📥 [DELETE /api/files/:id/stages] Request body:', body)

    if (!fileStageId) {
      console.log('❌ [DELETE /api/files/:id/stages] fileStageId is missing')
      return NextResponse.json({ success: false, error: "fileStageId is required" }, { status: 400 })
    }

    // Get the file stage to verify it exists
    const fileStage = await queryOne(`
      SELECT fs.*, sm.stageName
      FROM file_stages fs
      INNER JOIN stage_masters sm ON fs.stageId = sm.id
      WHERE fs.id = ? AND fs.fileId = ? AND fs.companyId = ?
    `, [fileStageId, fileId, companyId])

    if (!fileStage) {
      console.log('❌ [DELETE /api/files/:id/stages] File stage not found')
      return NextResponse.json({ success: false, error: "File stage not found" }, { status: 404 })
    }

    // Delete the file stage
    await execute(`
      DELETE FROM file_stages
      WHERE id = ? AND fileId = ? AND companyId = ?
    `, [fileStageId, fileId, companyId])

    console.log(`✅ [DELETE] Deleted file stage: ${fileStage.stageName}`)

    return NextResponse.json({
      success: true,
      message: `Stage "${fileStage.stageName}" deleted successfully`,
    })
  } catch (error: any) {
    console.error("❌ [DELETE /api/files/:id/stages] Error:", error)
    return NextResponse.json({ success: false, error: error.message }, { status: 500 })
  }
}
