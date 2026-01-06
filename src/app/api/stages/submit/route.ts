import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { query, queryOne, insert } from "@/lib/db"
import { writeFile, mkdir } from "fs/promises"
import path from "path"
import { logActivity, ActivityActions, ActivityModules, EntityTypes } from "@/lib/activity-logger"

/**
 * POST /api/stages/submit
 * PIC submits a stage for Manager approval
 *
 * Body:
 * - fileStageId: number
 * - fileId: number
 * - submissionRemarks: string (optional)
 * - documents: File[] (optional, multiple files)
 */
export async function POST(req: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      )
    }

    const userId = parseInt(session.user.id as string)
    const companyId = parseInt(session.user.companyId as string)
    const userRole = session.user.role

    // Only PIC or PIC Convey can submit stages
    if (userRole !== "PIC Convey" && userRole !== "PIC") {
      return NextResponse.json(
        { success: false, error: "Only PIC can submit stages" },
        { status: 403 }
      )
    }

    // Parse form data
    const formData = await req.formData()
    const fileStageId = parseInt(formData.get("fileStageId") as string)
    const fileId = parseInt(formData.get("fileId") as string)
    const submissionRemarks = formData.get("submissionRemarks") as string || ""
    const documentFiles = formData.getAll("documents") as File[]

    if (!fileStageId || !fileId) {
      return NextResponse.json(
        { success: false, error: "fileStageId and fileId are required" },
        { status: 400 }
      )
    }

    // Verify file stage exists and belongs to this company
    const fileStage = await queryOne(
      `SELECT fs.*, f.refNumber, f.companyId, sm.stageName, sm.stageCode
       FROM file_stages fs
       JOIN files f ON fs.fileId = f.id
       JOIN stage_masters sm ON fs.stageId = sm.id
       WHERE fs.id = ? AND f.companyId = ?`,
      [fileStageId, companyId]
    )

    if (!fileStage) {
      return NextResponse.json(
        { success: false, error: "File stage not found" },
        { status: 404 }
      )
    }

    // Check if there's already a pending submission for this stage
    const existingSubmission = await queryOne(
      `SELECT * FROM stage_submissions
       WHERE fileStageId = ? AND status = 'pending'`,
      [fileStageId]
    )

    if (existingSubmission) {
      return NextResponse.json(
        { success: false, error: "This stage already has a pending submission awaiting approval" },
        { status: 400 }
      )
    }

    // Handle multiple document uploads (optional)
    let documentPaths: string[] = []
    if (documentFiles && documentFiles.length > 0) {
      // Upload directory
      const uploadDir = path.join(process.cwd(), "public/uploads/stage-documents")

      // Create directory if not exists
      try {
        await mkdir(uploadDir, { recursive: true })
      } catch (error) {
        // Directory might already exist, ignore error
      }

      // Process each file
      for (let i = 0; i < documentFiles.length; i++) {
        const documentFile = documentFiles[i]

        if (documentFile && documentFile.size > 0) {
          const bytes = await documentFile.arrayBuffer()
          const buffer = Buffer.from(bytes)

          // Create unique filename
          const timestamp = Date.now()
          const originalName = documentFile.name
          const fileExtension = path.extname(originalName)
          const fileName = `stage-${fileStageId}-${timestamp}-${i}${fileExtension}`

          // Save file
          const filePath = path.join(uploadDir, fileName)
          await writeFile(filePath, buffer)

          // Store relative path
          documentPaths.push(`/uploads/stage-documents/${fileName}`)
        }
      }
    }

    // Convert document paths array to JSON string for storage
    const documentPathJSON = documentPaths.length > 0 ? JSON.stringify(documentPaths) : null

    // Insert stage submission
    const submissionId = await insert(
      `INSERT INTO stage_submissions
       (fileStageId, fileId, submittedBy, documentPath, submissionRemarks, status, companyId)
       VALUES (?, ?, ?, ?, ?, 'pending', ?)`,
      [fileStageId, fileId, userId, documentPathJSON, submissionRemarks, companyId]
    )

    // Update file_stage to mark as requiring approval
    await query(
      `UPDATE file_stages
       SET requiresApproval = TRUE, updatedAt = NOW()
       WHERE id = ?`,
      [fileStageId]
    )

    // Get all Manager in Conveyancing department in this company
    const managers = await query(
      `SELECT u.id, u.name
       FROM users u
       JOIN departments d ON u.departmentId = d.id
       WHERE u.role = 'Manager'
       AND d.name = 'Conveyancing'
       AND u.companyId = ?
       AND u.isActive = TRUE`,
      [companyId]
    )

    // Get stage name for notification
    const stageName = fileStage.stageName || fileStage.stageCode || 'the stage'

    // Create notifications for all Manager Conveyancing users
    if (managers.length > 0) {
      const notificationPromises = managers.map((manager: any) => {
        return insert(
          `INSERT INTO notifications
           (userId, type, title, message, relatedEntityType, relatedEntityId, createdBy, companyId, actionUrl)
           VALUES (?, 'stage_submitted', ?, ?, 'stage_submission', ?, ?, ?, ?)`,
          [
            manager.id,
            'New Stage Submission',
            `PIC ${session.user.name} submitted "${stageName}" for file ${fileStage.refNumber}. Please review and approve.`,
            submissionId,
            userId,
            companyId,
            `/dashboard/conveyancing/pending-approvals`
          ]
        )
      })

      await Promise.all(notificationPromises)
    }

    // Log activity
    await logActivity(
      userId,
      companyId,
      ActivityActions.SUBMIT,
      ActivityModules.SUBMISSIONS,
      `Submitted stage "${stageName}" for approval (File: ${fileStage.refNumber})`,
      EntityTypes.SUBMISSION,
      submissionId,
      null,
      req
    )

    return NextResponse.json({
      success: true,
      message: "Stage submitted successfully. Waiting for Manager approval.",
      data: {
        submissionId,
        status: 'pending',
        documentPaths: documentPaths,
        documentCount: documentPaths.length
      }
    })

  } catch (error: any) {
    console.error("Error submitting stage:", error)
    return NextResponse.json(
      { success: false, error: error.message || "Failed to submit stage" },
      { status: 500 }
    )
  }
}
