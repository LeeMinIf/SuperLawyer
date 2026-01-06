import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { query, execute } from '@/lib/db'
import { logActivity, ActivityActions, ActivityModules, EntityTypes } from '@/lib/activity-logger'

/**
 * DELETE /api/stages/submit/undo
 * Undo a stage submission (delete stage_submissions record)
 * Allows PIC to resubmit with new document/remarks
 */
export async function DELETE(req: NextRequest) {
  try {
    const session = await auth()

    if (!session?.user) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      )
    }

    // Only PIC can undo their own submissions
    if (session.user.role !== 'PIC') {
      return NextResponse.json(
        { success: false, error: 'Only PIC can undo submissions' },
        { status: 403 }
      )
    }

    const body = await req.json()
    const { submissionId } = body

    if (!submissionId) {
      return NextResponse.json(
        { success: false, error: 'Submission ID is required' },
        { status: 400 }
      )
    }

    const companyId = parseInt(session.user.companyId as string)
    const userId = parseInt(session.user.id as string)

    // 1. Get submission details (verify ownership and company)
    const submissions = await query<any>(
      `SELECT id, fileStageId, submittedBy, status, companyId
       FROM stage_submissions
       WHERE id = ? AND companyId = ?`,
      [submissionId, companyId]
    )

    if (!submissions || submissions.length === 0) {
      return NextResponse.json(
        { success: false, error: 'Submission not found' },
        { status: 404 }
      )
    }

    const submission = submissions[0]

    // Verify PIC owns this submission
    if (submission.submittedBy !== userId) {
      return NextResponse.json(
        { success: false, error: 'You can only undo your own submissions' },
        { status: 403 }
      )
    }

    // 2. Delete the submission record (allows resubmit)
    await execute(
      `DELETE FROM stage_submissions WHERE id = ?`,
      [submissionId]
    )

    console.log('✅ [Undo Submission] Deleted submission:', {
      submissionId,
      fileStageId: submission.fileStageId,
      userId,
      status: submission.status
    })

    // Log activity
    await logActivity(
      userId,
      submission.companyId,
      ActivityActions.UNDO,
      ActivityModules.SUBMISSIONS,
      `Cancelled submission for file stage ID ${submission.fileStageId}`,
      EntityTypes.SUBMISSION,
      submissionId,
      null,
      req
    )

    return NextResponse.json({
      success: true,
      message: 'Submission undone successfully. You can now resubmit.',
      data: {
        submissionId,
        fileStageId: submission.fileStageId
      }
    })

  } catch (error: any) {
    console.error('❌ [Undo Submission] Error:', error)
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to undo submission' },
      { status: 500 }
    )
  }
}
