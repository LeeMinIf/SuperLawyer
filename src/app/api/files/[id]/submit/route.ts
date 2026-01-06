/**
 * API Route: File Submission by PIC
 * POST /api/files/[id]/submit
 *
 * Allows PIC to submit a file after completing initial work.
 * This marks the file as ready for stage progression.
 */

import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { queryOne, execute } from "@/lib/db"

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth()

    if (!session?.user) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      )
    }

    const { id } = await params
    const fileId = parseInt(id)
    const companyId = parseInt(session.user.companyId as string)
    const userId = parseInt(session.user.id as string)

    // Verify user is PIC role
    if (session.user.role !== "PIC") {
      return NextResponse.json(
        { success: false, error: "Only PIC users can submit files" },
        { status: 403 }
      )
    }

    // Check if file exists and belongs to company
    const file = await queryOne(
      `SELECT id, refNumber, submittedToPIC, picId, fileType
       FROM files
       WHERE id = ? AND companyId = ?`,
      [fileId, companyId]
    )

    if (!file) {
      return NextResponse.json(
        { success: false, error: "File not found" },
        { status: 404 }
      )
    }

    // Check if file is assigned to this PIC
    if (file.picId && file.picId !== userId) {
      return NextResponse.json(
        { success: false, error: "This file is not assigned to you" },
        { status: 403 }
      )
    }

    // Check if already submitted
    if (file.submittedToPIC) {
      return NextResponse.json(
        { success: false, error: "File has already been submitted" },
        { status: 400 }
      )
    }

    // Update file submission status
    await execute(
      `UPDATE files
       SET submittedToPIC = TRUE,
           submittedDate = NOW(),
           picId = ?
       WHERE id = ? AND companyId = ?`,
      [userId, fileId, companyId]
    )

    // Get the first stage for this file type to auto-create it as "In Progress"
    const firstStage = await queryOne(
      `SELECT id, stageCode, stageName, category
       FROM stage_masters
       WHERE companyId = ?
       AND category = ?
       ORDER BY sequenceOrder ASC
       LIMIT 1`,
      [
        companyId,
        file.fileType === 'Litigation' ? 'Litigation' :
        file.fileType === 'POT' ? 'POT' :
        file.fileType === 'POC' ? 'POC' : 'Conveyancing'
      ]
    )

    if (firstStage) {
      // Check if stage already exists
      const existingStage = await queryOne(
        `SELECT id FROM file_stages
         WHERE fileId = ? AND stageId = ?`,
        [fileId, firstStage.id]
      )

      if (!existingStage) {
        // Create first stage as "In Progress"
        await execute(
          `INSERT INTO file_stages (fileId, stageId, startDate, status, companyId)
           VALUES (?, ?, NOW(), 'In Progress', ?)`,
          [fileId, firstStage.id, companyId]
        )
      } else {
        // Update existing stage to "In Progress" if it was pending
        await execute(
          `UPDATE file_stages
           SET status = 'In Progress', startDate = COALESCE(startDate, NOW())
           WHERE id = ? AND status = 'Pending'`,
          [existingStage.id]
        )
      }
    }

    // Log activity using standardized action
    const { logActivity, ActivityActions, ActivityModules, EntityTypes } = await import('@/lib/activity-logger')
    await logActivity(
      userId,
      companyId,
      ActivityActions.START,
      ActivityModules.FILES,
      `Started file ${file.refNumber}`,
      EntityTypes.FILE,
      fileId,
      null,
      req
    )

    return NextResponse.json({
      success: true,
      message: "File submitted successfully. Stage 1 is now in progress.",
      data: {
        fileId,
        submittedDate: new Date().toISOString(),
        firstStage: firstStage ? {
          stageCode: firstStage.stageCode,
          stageName: firstStage.stageName
        } : null
      }
    })
  } catch (error) {
    console.error("Error submitting file:", error)
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Failed to submit file"
      },
      { status: 500 }
    )
  }
}

/**
 * GET /api/files/[id]/submit
 * Check if file can be submitted (status check)
 */
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth()

    if (!session?.user) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      )
    }

    const { id } = await params
    const fileId = parseInt(id)
    const companyId = parseInt(session.user.companyId as string)

    const file = await queryOne(
      `SELECT id, refNumber, submittedToPIC, submittedDate, picId
       FROM files
       WHERE id = ? AND companyId = ?`,
      [fileId, companyId]
    )

    if (!file) {
      return NextResponse.json(
        { success: false, error: "File not found" },
        { status: 404 }
      )
    }

    return NextResponse.json({
      success: true,
      data: {
        canSubmit: !file.submittedToPIC,
        isSubmitted: file.submittedToPIC,
        submittedDate: file.submittedDate,
        picId: file.picId
      }
    })
  } catch (error) {
    console.error("Error checking file submission status:", error)
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Failed to check status"
      },
      { status: 500 }
    )
  }
}
