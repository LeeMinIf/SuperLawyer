import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { query, queryOne, insert, execute } from "@/lib/db"
import { logActivity, ActivityActions, ActivityModules, EntityTypes } from "@/lib/activity-logger"

/**
 * PUT /api/stages/[id]/approve
 * Manager Convey approves or rejects a stage submission
 *
 * Body:
 * - action: 'approve' | 'reject' (optional, defaults to 'approve')
 * - reviewRemarks: string (optional)
 */
export async function PUT(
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

    const userId = parseInt(session.user.id as string)
    const companyId = parseInt(session.user.companyId as string)
    const userRole = session.user.role
    const userDepartment = session.user.department

    // Only Manager in Conveyancing department, Admin, or SuperAdmin can approve
    const isAuthorized =
      (userRole === 'Manager' && userDepartment === 'Conveyancing') ||
      userRole === 'Admin' ||
      userRole === 'SuperAdmin'

    if (!isAuthorized) {
      return NextResponse.json(
        { success: false, error: "Only Manager Convey can approve submissions" },
        { status: 403 }
      )
    }

    const { id } = await params
    const submissionId = parseInt(id)
    if (!submissionId) {
      return NextResponse.json(
        { success: false, error: "Invalid submission ID" },
        { status: 400 }
      )
    }

    // Parse request body
    const body = await req.json()
    const action = body.action || 'approve' // 'approve' or 'reject'
    const reviewRemarks = body.reviewRemarks || (action === 'approve' ? "Approved by Manager" : "Rejected by Manager")

    // Get submission details
    const submission = await queryOne(
      `SELECT
        ss.*,
        f.refNumber,
        sm.stageName,
        sm.stageCode,
        submitter.name AS submittedByName
      FROM stage_submissions ss
      JOIN files f ON ss.fileId = f.id
      JOIN file_stages fs ON ss.fileStageId = fs.id
      JOIN stage_masters sm ON fs.stageId = sm.id
      JOIN users submitter ON ss.submittedBy = submitter.id
      WHERE ss.id = ? AND ss.companyId = ?`,
      [submissionId, companyId]
    )

    if (!submission) {
      return NextResponse.json(
        { success: false, error: "Submission not found" },
        { status: 404 }
      )
    }

    // Check if already reviewed
    if (submission.status !== 'pending') {
      return NextResponse.json(
        { success: false, error: `This submission has already been ${submission.status}` },
        { status: 400 }
      )
    }

    // Determine the new status
    const newStatus = action === 'approve' ? 'approved' : 'rejected'

    // Update submission status
    await execute(
      `UPDATE stage_submissions
       SET status = ?,
           reviewedBy = ?,
           reviewRemarks = ?,
           reviewedAt = NOW(),
           updatedAt = NOW()
       WHERE id = ?`,
      [newStatus, userId, reviewRemarks, submissionId]
    )

    // Create notification for PIC
    const stageName = submission.stageName || `Stage ${submission.stageNumber}`
    const notificationType = action === 'approve' ? 'stage_approved' : 'stage_rejected'
    const notificationTitle = action === 'approve' ? 'Stage Submission Approved' : 'Stage Submission Rejected'
    const notificationMessage = action === 'approve'
      ? `Manager ${session.user.name} approved your submission for "${stageName}" (File: ${submission.refNumber}). You can now complete the stage.`
      : `Manager ${session.user.name} rejected your submission for "${stageName}" (File: ${submission.refNumber}). Reason: ${reviewRemarks}`

    await insert(
      `INSERT INTO notifications
       (userId, type, title, message, relatedEntityType, relatedEntityId, createdBy, companyId, actionUrl)
       VALUES (?, ?, ?, ?, 'stage_submission', ?, ?, ?, ?)`,
      [
        submission.submittedBy,
        notificationType,
        notificationTitle,
        notificationMessage,
        submissionId,
        userId,
        companyId,
        `/dashboard/files/${submission.fileId}`
      ]
    )

    // Log activity
    const activityAction = action === 'approve' ? ActivityActions.APPROVE : ActivityActions.REJECT
    const activityDetails = `${action === 'approve' ? 'Approved' : 'Rejected'} "${stageName}" for file ${submission.refNumber}${reviewRemarks ? ` - ${reviewRemarks}` : ''}`

    await logActivity(
      userId,
      companyId,
      activityAction,
      ActivityModules.SUBMISSIONS,
      activityDetails,
      EntityTypes.SUBMISSION,
      submissionId,
      null,
      req
    )

    return NextResponse.json({
      success: true,
      message: `Stage submission ${action === 'approve' ? 'approved' : 'rejected'} successfully`,
      data: {
        submissionId,
        status: newStatus,
        reviewedBy: session.user.name,
        reviewedAt: new Date().toISOString()
      }
    })

  } catch (error: any) {
    console.error("Error approving submission:", error)
    return NextResponse.json(
      { success: false, error: error.message || "Failed to approve submission" },
      { status: 500 }
    )
  }
}
