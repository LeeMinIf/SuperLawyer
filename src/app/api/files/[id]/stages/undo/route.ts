import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { beginTransaction } from '@/lib/db'
import { logActivity, ActivityActions, ActivityModules, EntityTypes } from '@/lib/activity-logger'

/**
 * POST /api/files/[id]/stages/undo
 * Undo a completed stage (revert to In Progress, remove next stages)
 * Allows PIC to redo the stage if completed by mistake
 */
export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth()

    if (!session?.user) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      )
    }

    // Only PIC can undo completed stages
    if (session.user.role !== 'PIC') {
      return NextResponse.json(
        { success: false, error: 'Only PIC can undo completed stages' },
        { status: 403 }
      )
    }

    const { id } = await params
    const fileId = parseInt(id)
    const body = await req.json()
    const { fileStageId } = body

    if (!fileStageId) {
      return NextResponse.json(
        { success: false, error: 'File stage ID is required' },
        { status: 400 }
      )
    }

    const companyId = parseInt(session.user.companyId as string)
    const userId = parseInt(session.user.id as string)

    // Start transaction
    const tx = await beginTransaction()

    try {
      // 1. Get the file stage to undo
      const fileStages = await tx.query<any>(
        `SELECT fs.*, sm.sequenceOrder, sm.category
         FROM file_stages fs
         JOIN stage_masters sm ON fs.stageId = sm.id
         WHERE fs.id = ? AND fs.fileId = ? AND fs.companyId = ?`,
        [fileStageId, fileId, companyId]
      )

      if (!fileStages || fileStages.length === 0) {
        await tx.rollback()
        return NextResponse.json(
          { success: false, error: 'Stage not found' },
          { status: 404 }
        )
      }

      const stageToUndo = fileStages[0]

      // Verify stage is completed
      if (stageToUndo.status !== 'Completed') {
        await tx.rollback()
        return NextResponse.json(
          { success: false, error: 'Can only undo completed stages' },
          { status: 400 }
        )
      }

      // 2. Get all stages for this file (to find next stages)
      const allFileStages = await tx.query<any>(
        `SELECT fs.*, sm.sequenceOrder
         FROM file_stages fs
         JOIN stage_masters sm ON fs.stageId = sm.id
         WHERE fs.fileId = ? AND fs.companyId = ? AND sm.category = ?
         ORDER BY sm.sequenceOrder ASC`,
        [fileId, companyId, stageToUndo.category]
      )

      // 3. Find stages that come AFTER the stage we're undoing
      const nextStages = allFileStages.filter(
        (fs: any) => fs.sequenceOrder > stageToUndo.sequenceOrder
      )

      console.log('🔄 [Undo Complete Stage] Debug:', {
        fileId,
        stageToUndo: {
          id: stageToUndo.id,
          sequenceOrder: stageToUndo.sequenceOrder,
          status: stageToUndo.status
        },
        nextStages: nextStages.map((s: any) => ({
          id: s.id,
          sequenceOrder: s.sequenceOrder,
          status: s.status
        }))
      })

      // 4. Delete next stages (if any)
      if (nextStages.length > 0) {
        const nextStageIds = nextStages.map((s: any) => s.id)

        // Delete stage submissions for next stages first (foreign key)
        await tx.execute(
          `DELETE FROM stage_submissions WHERE fileStageId IN (${nextStageIds.join(',')})`
        )

        // Delete next stages
        await tx.execute(
          `DELETE FROM file_stages WHERE id IN (${nextStageIds.join(',')})`
        )

        console.log('🗑️ [Undo Complete Stage] Deleted next stages:', nextStageIds)
      }

      // 5. Revert current stage to "In Progress"
      await tx.execute(
        `UPDATE file_stages
         SET status = 'In Progress',
             completedDate = NULL,
             updatedAt = NOW()
         WHERE id = ?`,
        [fileStageId]
      )

      // 6. Delete any stage submission for this stage (if exists)
      await tx.execute(
        `DELETE FROM stage_submissions WHERE fileStageId = ?`,
        [fileStageId]
      )

      // Commit transaction
      await tx.commit()

      console.log('✅ [Undo Complete Stage] Success:', {
        fileId,
        fileStageId,
        deletedNextStages: nextStages.length,
        userId
      })

      // Log activity
      await logActivity(
        userId,
        companyId,
        ActivityActions.UNDO,
        ActivityModules.STAGES,
        `Undone stage for file #${fileId}${nextStages.length > 0 ? ` (removed ${nextStages.length} next stage${nextStages.length > 1 ? 's' : ''})` : ''}`,
        EntityTypes.FILE_STAGE,
        fileStageId,
        null,
        req
      )

      return NextResponse.json({
        success: true,
        message: `Stage reverted to "In Progress". ${nextStages.length > 0 ? `${nextStages.length} next stage(s) removed.` : ''}`,
        data: {
          fileStageId,
          deletedNextStagesCount: nextStages.length
        }
      })

    } catch (error: any) {
      // Rollback on error
      await tx.rollback()
      throw error
    }

  } catch (error: any) {
    console.error('❌ [Undo Complete Stage] Error:', error)
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to undo complete stage' },
      { status: 500 }
    )
  }
}
