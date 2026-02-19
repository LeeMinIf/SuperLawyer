import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { queryOne, execute, insert, beginTransaction } from "@/lib/db"

/**
 * POST /api/payment-requests/[id]/process-payment
 * Accounts processes payment (records payment received)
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

    // Only Accounts role can process payment
    const userRole = session.user.role
    const department = session.user.department || ''

    if (userRole !== 'Admin' && userRole !== 'SuperAdmin' && department !== 'Accounts') {
      return NextResponse.json(
        { success: false, error: "Only Accounts department can process payments" },
        { status: 403 }
      )
    }

    const { id } = await params
    const requestId = parseInt(id)
    const userId = Number(session.user.id)
    const companyId = Number(session.user.companyId)

    const body = await req.json()
    const {
      paymentDate,
      paymentMethod,
      paymentReference,
      processingRemarks
    } = body

    if (!paymentDate || !paymentMethod) {
      return NextResponse.json(
        { success: false, error: "Payment date and method are required" },
        { status: 400 }
      )
    }

    // Fetch existing request with financial details
    const existing = await queryOne(
      `SELECT pr.*, files.refNumber, files.financialId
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

    // Must be Approved first
    if (existing.status !== 'Approved') {
      return NextResponse.json(
        { success: false, error: "Payment request must be approved first" },
        { status: 400 }
      )
    }

    // Company isolation
    if (userRole !== 'SuperAdmin' && existing.companyId !== companyId) {
      return NextResponse.json(
        { success: false, error: "Access denied" },
        { status: 403 }
      )
    }

    // Use transaction to update payment request AND financial record
    const tx = await beginTransaction()

    try {
      // 1. Update payment request status to Paid
      await tx.execute(
        `UPDATE payment_requests SET
          status = 'Paid',
          processedBy = ?,
          paymentDate = ?,
          paymentMethod = ?,
          paymentReference = ?,
          processingRemarks = ?
        WHERE id = ?`,
        [
          userId,
          paymentDate,
          paymentMethod,
          paymentReference || null,
          processingRemarks || null,
          requestId
        ]
      )

      // 2. Update financial record - add to paidToDate and reduce balanceUnpaid
      if (existing.financialId) {
        await tx.execute(
          `UPDATE financials SET
            paidToDate = paidToDate + ?,
            balanceUnpaid = balanceUnpaid - ?
          WHERE id = ?`,
          [existing.requestedAmount, existing.requestedAmount, existing.financialId]
        )
      }

      // 3. Log activity
      await tx.insert(
        `INSERT INTO activity_logs (userId, action, targetType, targetId, details, companyId)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [
          userId,
          'PROCESS_PAYMENT',
          'payment_request',
          requestId,
          `Processed payment RM${existing.requestedAmount.toFixed(2)} for ${existing.requestNumber} (${existing.refNumber}) via ${paymentMethod}`,
          companyId
        ]
      )

      // Commit transaction
      await tx.commit()

      return NextResponse.json({
        success: true,
        message: "Payment processed successfully"
      })
    } catch (error) {
      // Rollback on error
      await tx.rollback()
      throw error
    }
  } catch (error: any) {
    console.error("Error processing payment:", error)
    return NextResponse.json(
      { success: false, error: error.message || "Failed to process payment" },
      { status: 500 }
    )
  }
}
