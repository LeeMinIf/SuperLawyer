import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { query, queryOne, execute, insert } from "@/lib/db"

/**
 * GET /api/payment-requests/[id]
 * Get single payment request details
 */
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth()
    if (!session?.user) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
    }

    const { id } = await params
    const requestId = parseInt(id)
    const userRole = session.user.role
    const userId = Number(session.user.id)
    const companyId = Number(session.user.companyId)

    // Fetch payment request with relations
    const sql = `
      SELECT
        pr.*,
        files.refNumber,
        files.fileType,
        files.fileStatus,
        files.picId,
        clients.name as clientName,
        clients.nric as clientNric,
        clients.phone as clientPhone,
        clients.email as clientEmail,
        property.propertyAddress,
        financial.totalQuotation,
        financial.paidToDate,
        financial.balanceUnpaid,
        requestedByUser.name as requestedByName,
        requestedByUser.email as requestedByEmail,
        approvedByUser.name as approvedByName,
        processedByUser.name as processedByName
      FROM payment_requests pr
      INNER JOIN files ON pr.fileId = files.id
      INNER JOIN clients ON files.clientId = clients.id
      LEFT JOIN properties ON files.propertyId = properties.id
      LEFT JOIN financials ON files.financialId = financials.id
      INNER JOIN users requestedByUser ON pr.requestedBy = requestedByUser.id
      LEFT JOIN users approvedByUser ON pr.approvedBy = approvedByUser.id
      LEFT JOIN users processedByUser ON pr.processedBy = processedByUser.id
      WHERE pr.id = ? AND pr.deletedAt IS NULL
    `

    const result = await queryOne(sql, [requestId])

    if (!result) {
      return NextResponse.json(
        { success: false, error: "Payment request not found" },
        { status: 404 }
      )
    }

    // Authorization check
    if (userRole !== 'SuperAdmin' && userRole !== 'Admin') {
      // Company isolation
      if (result.companyId !== companyId) {
        return NextResponse.json(
          { success: false, error: "Access denied" },
          { status: 403 }
        )
      }

      // PIC can only view their own requests
      if (userRole === 'PIC' && result.requestedBy !== userId) {
        return NextResponse.json(
          { success: false, error: "Access denied" },
          { status: 403 }
        )
      }
    }

    return NextResponse.json({
      success: true,
      data: result
    })
  } catch (error: any) {
    console.error("Error fetching payment request:", error)
    return NextResponse.json(
      { success: false, error: error.message || "Failed to fetch payment request" },
      { status: 500 }
    )
  }
}

/**
 * PUT /api/payment-requests/[id]
 * Update payment request (PIC can edit only Pending requests)
 */
export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth()
    if (!session?.user) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
    }

    const { id } = await params
    const requestId = parseInt(id)
    const userId = Number(session.user.id)
    const companyId = Number(session.user.companyId)
    const userRole = session.user.role

    const body = await req.json()

    // Fetch existing request
    const existing = await queryOne(
      'SELECT * FROM payment_requests WHERE id = ? AND deletedAt IS NULL',
      [requestId]
    )

    if (!existing) {
      return NextResponse.json(
        { success: false, error: "Payment request not found" },
        { status: 404 }
      )
    }

    // Authorization
    if (userRole === 'PIC') {
      // PIC can only edit their own pending requests
      if (existing.requestedBy !== userId) {
        return NextResponse.json(
          { success: false, error: "You can only edit your own requests" },
          { status: 403 }
        )
      }

      if (existing.status !== 'Pending') {
        return NextResponse.json(
          { success: false, error: "You can only edit pending requests" },
          { status: 403 }
        )
      }

      // PIC can update these fields
      const {
        requestedAmount,
        description,
        legalFees,
        disbursement,
        sst,
        stampDuty,
        otherCharges,
        dueDate
      } = body

      await execute(
        `UPDATE payment_requests SET
          requestedAmount = ?,
          description = ?,
          legalFees = ?,
          disbursement = ?,
          sst = ?,
          stampDuty = ?,
          otherCharges = ?,
          dueDate = ?
        WHERE id = ?`,
        [
          requestedAmount !== undefined ? requestedAmount : existing.requestedAmount,
          description !== undefined ? description : existing.description,
          legalFees !== undefined ? legalFees : existing.legalFees,
          disbursement !== undefined ? disbursement : existing.disbursement,
          sst !== undefined ? sst : existing.sst,
          stampDuty !== undefined ? stampDuty : existing.stampDuty,
          otherCharges !== undefined ? otherCharges : existing.otherCharges,
          dueDate !== undefined ? dueDate : existing.dueDate,
          requestId
        ]
      )
    } else {
      // Admin/Manager can update more fields (but not used in normal flow)
      return NextResponse.json(
        { success: false, error: "Use specific endpoints for approval/processing" },
        { status: 400 }
      )
    }

    // Log activity
    await insert(
      `INSERT INTO activity_logs (userId, action, targetType, targetId, details, companyId)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        userId,
        'UPDATE',
        'payment_request',
        requestId,
        `Updated payment request ${existing.requestNumber}`,
        companyId
      ]
    )

    return NextResponse.json({
      success: true,
      message: "Payment request updated successfully"
    })
  } catch (error: any) {
    console.error("Error updating payment request:", error)
    return NextResponse.json(
      { success: false, error: error.message || "Failed to update payment request" },
      { status: 500 }
    )
  }
}

/**
 * DELETE /api/payment-requests/[id]
 * Soft delete payment request (PIC can delete only Pending requests)
 */
export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth()
    if (!session?.user) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
    }

    const { id } = await params
    const requestId = parseInt(id)
    const userId = Number(session.user.id)
    const companyId = Number(session.user.companyId)
    const userRole = session.user.role

    // Fetch existing request
    const existing = await queryOne(
      'SELECT * FROM payment_requests WHERE id = ? AND deletedAt IS NULL',
      [requestId]
    )

    if (!existing) {
      return NextResponse.json(
        { success: false, error: "Payment request not found" },
        { status: 404 }
      )
    }

    // Authorization
    if (userRole === 'PIC') {
      if (existing.requestedBy !== userId) {
        return NextResponse.json(
          { success: false, error: "You can only delete your own requests" },
          { status: 403 }
        )
      }

      if (existing.status !== 'Pending') {
        return NextResponse.json(
          { success: false, error: "You can only delete pending requests" },
          { status: 403 }
        )
      }
    } else if (userRole !== 'Admin' && userRole !== 'SuperAdmin') {
      return NextResponse.json(
        { success: false, error: "Insufficient permissions" },
        { status: 403 }
      )
    }

    // Soft delete
    await execute(
      'UPDATE payment_requests SET deletedAt = NOW(), deletedBy = ? WHERE id = ?',
      [userId, requestId]
    )

    // Log activity
    await insert(
      `INSERT INTO activity_logs (userId, action, targetType, targetId, details, companyId)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        userId,
        'DELETE',
        'payment_request',
        requestId,
        `Deleted payment request ${existing.requestNumber}`,
        companyId
      ]
    )

    return NextResponse.json({
      success: true,
      message: "Payment request deleted successfully"
    })
  } catch (error: any) {
    console.error("Error deleting payment request:", error)
    return NextResponse.json(
      { success: false, error: error.message || "Failed to delete payment request" },
      { status: 500 }
    )
  }
}
