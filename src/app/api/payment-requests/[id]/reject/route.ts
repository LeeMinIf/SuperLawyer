import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { queryOne, execute, insert } from "@/lib/db"

/**
 * POST /api/payment-requests/[id]/reject
 * Manager rejects payment request
 */
export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth()
    if (!session?.user) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
    }

    // Only Manager can reject
    if (session.user.role !== 'Manager') {
      return NextResponse.json(
        { success: false, error: "Only Manager can reject payment requests" },
        { status: 403 }
      )
    }

    const { id } = await params
    const requestId = parseInt(id)
    const userId = Number(session.user.id)
    const companyId = Number(session.user.companyId)

    const body = await req.json()
    const { rejectionReason } = body

    if (!rejectionReason) {
      return NextResponse.json(
        { success: false, error: "Rejection reason is required" },
        { status: 400 }
      )
    }

    // Fetch existing request
    const existing = await queryOne(
      `SELECT pr.*, files.refNumber
       FROM payment_requests pr
       INNER JOIN files ON pr.fileId = files.id
       WHERE pr.id = ? AND pr.deletedAt IS NULL`,
      [requestId]
    )

    if (!existing) {
      return NextResponse.json(
        { success: false, error: "Payment request not found" },
        { status: 404 }
      )
    }

    // Check if already processed
    if (existing.status !== 'Pending') {
      return NextResponse.json(
        { success: false, error: `Request is already ${existing.status}` },
        { status: 400 }
      )
    }

    // Company isolation
    if (existing.companyId !== companyId) {
      return NextResponse.json(
        { success: false, error: "Access denied" },
        { status: 403 }
      )
    }

    // Reject the request
    await execute(
      `UPDATE payment_requests SET
        status = 'Rejected',
        approvedBy = ?,
        approvalDate = NOW(),
        rejectionReason = ?
      WHERE id = ?`,
      [userId, rejectionReason, requestId]
    )

    // Log activity
    await insert(
      `INSERT INTO activity_logs (userId, action, targetType, targetId, details, companyId)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        userId,
        'REJECT',
        'payment_request',
        requestId,
        `Rejected payment request ${existing.requestNumber} for file ${existing.refNumber}: ${rejectionReason}`,
        companyId
      ]
    )

    return NextResponse.json({
      success: true,
      message: "Payment request rejected"
    })
  } catch (error: any) {
    console.error("Error rejecting payment request:", error)
    return NextResponse.json(
      { success: false, error: error.message || "Failed to reject payment request" },
      { status: 500 }
    )
  }
}
