import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { queryOne, execute, insert } from "@/lib/db"

/**
 * POST /api/payment-requests/[id]/approve
 * Manager approves payment request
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

    // Only Manager can approve
    if (session.user.role !== 'Manager') {
      return NextResponse.json(
        { success: false, error: "Only Manager can approve payment requests" },
        { status: 403 }
      )
    }

    const { id } = await params
    const requestId = parseInt(id)
    const userId = Number(session.user.id)
    const companyId = Number(session.user.companyId)

    const body = await req.json()
    const { approvalRemarks } = body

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

    // Approve the request
    await execute(
      `UPDATE payment_requests SET
        status = 'Approved',
        approvedBy = ?,
        approvalDate = NOW(),
        approvalRemarks = ?
      WHERE id = ?`,
      [userId, approvalRemarks || null, requestId]
    )

    // Log activity
    await insert(
      `INSERT INTO activity_logs (userId, action, targetType, targetId, details, companyId)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        userId,
        'APPROVE',
        'payment_request',
        requestId,
        `Approved payment request ${existing.requestNumber} for file ${existing.refNumber}`,
        companyId
      ]
    )

    return NextResponse.json({
      success: true,
      message: "Payment request approved successfully"
    })
  } catch (error: any) {
    console.error("Error approving payment request:", error)
    return NextResponse.json(
      { success: false, error: error.message || "Failed to approve payment request" },
      { status: 500 }
    )
  }
}
