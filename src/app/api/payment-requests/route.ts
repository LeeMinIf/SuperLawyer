import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { query, insert } from "@/lib/db"

/**
 * GET /api/payment-requests
 * List payment requests with filtering based on user role
 * - PIC: Only their own requests
 * - Manager: All requests from their department (for approval)
 * - Accounts: All approved requests (for processing)
 * - Admin/SuperAdmin: All requests
 */
export async function GET(req: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
    }

    const { searchParams } = new URL(req.url)
    const status = searchParams.get('status') // Pending, Approved, Rejected, Paid
    const fileId = searchParams.get('fileId')
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '20')
    const offset = (page - 1) * limit

    const userRole = session.user.role
    const userId = Number(session.user.id)
    const companyId = Number(session.user.companyId)
    const department = session.user.department || ''

    // Build WHERE conditions
    const whereParts: string[] = []
    const params: any[] = []

    // Company isolation (except SuperAdmin)
    if (userRole !== 'SuperAdmin') {
      whereParts.push('pr.companyId = ?')
      params.push(companyId)
    }

    // Soft delete filter
    whereParts.push('pr.deletedAt IS NULL')
    whereParts.push('files.deletedAt IS NULL')

    // Role-based filtering
    if (userRole === 'PIC') {
      // PIC: Only their own requests
      whereParts.push('pr.requestedBy = ?')
      params.push(userId)

      // Department file type filtering
      if (department === 'Litigation') {
        whereParts.push('files.fileType = ?')
        params.push('Litigation')
      } else if (department === 'Conveyancing') {
        whereParts.push('files.fileType IN (?, ?, ?, ?, ?)')
        params.push('SPA', 'LOAN', 'POT', 'POC', 'Developer')
      }
    } else if (userRole === 'Manager') {
      // Manager: Requests from their department's PICs (for approval)
      // Get PICs from the same department
      const picUsers = await query(
        'SELECT id FROM users WHERE companyId = ? AND departmentId = (SELECT departmentId FROM users WHERE id = ?) AND role = ?',
        [companyId, userId, 'PIC']
      )
      const picIds = picUsers.map((u: any) => u.id)

      if (picIds.length > 0) {
        whereParts.push(`pr.requestedBy IN (${picIds.map(() => '?').join(',')})`)
        params.push(...picIds)
      } else {
        // No PICs in department, return empty
        whereParts.push('1 = 0')
      }

      // Department file type filtering
      if (department === 'Litigation') {
        whereParts.push('files.fileType = ?')
        params.push('Litigation')
      } else if (department === 'Conveyancing') {
        whereParts.push('files.fileType IN (?, ?, ?, ?, ?)')
        params.push('SPA', 'LOAN', 'POT', 'POC', 'Developer')
      }
    }
    // Admin, Accounts, SuperAdmin see all requests (no additional filter)

    // Status filter
    if (status) {
      whereParts.push('pr.status = ?')
      params.push(status)
    }

    // File filter
    if (fileId) {
      whereParts.push('pr.fileId = ?')
      params.push(parseInt(fileId))
    }

    const whereClause = whereParts.length > 0 ? `WHERE ${whereParts.join(' AND ')}` : ''

    // Fetch payment requests with file and client details
    const sql = `
      SELECT
        pr.*,
        files.refNumber,
        files.fileType,
        files.fileStatus,
        clients.name as clientName,
        clients.nric as clientNric,
        clients.phone as clientPhone,
        requestedByUser.name as requestedByName,
        approvedByUser.name as approvedByName,
        processedByUser.name as processedByName
      FROM payment_requests pr
      INNER JOIN files ON pr.fileId = files.id
      INNER JOIN clients ON files.clientId = clients.id
      INNER JOIN users requestedByUser ON pr.requestedBy = requestedByUser.id
      LEFT JOIN users approvedByUser ON pr.approvedBy = approvedByUser.id
      LEFT JOIN users processedByUser ON pr.processedBy = processedByUser.id
      ${whereClause}
      ORDER BY pr.createdAt DESC
      LIMIT ? OFFSET ?
    `

    const requests = await query(sql, [...params, limit, offset])

    // Get total count
    const countSql = `
      SELECT COUNT(*) as total
      FROM payment_requests pr
      INNER JOIN files ON pr.fileId = files.id
      ${whereClause}
    `
    const countResult = await query(countSql, params)
    const total = countResult[0]?.total || 0

    return NextResponse.json({
      success: true,
      data: requests,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    })
  } catch (error: any) {
    console.error("Error fetching payment requests:", error)
    return NextResponse.json(
      { success: false, error: error.message || "Failed to fetch payment requests" },
      { status: 500 }
    )
  }
}

/**
 * POST /api/payment-requests
 * Create new payment request (PIC only)
 */
export async function POST(req: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
    }

    // Only PIC can create payment requests
    if (session.user.role !== 'PIC') {
      return NextResponse.json(
        { success: false, error: "Only PIC can create payment requests" },
        { status: 403 }
      )
    }

    const userId = Number(session.user.id)
    const companyId = Number(session.user.companyId)

    const body = await req.json()
    const {
      fileId,
      requestType,
      requestedAmount,
      description,
      legalFees,
      disbursement,
      sst,
      stampDuty,
      otherCharges,
      dueDate
    } = body

    // Validate required fields
    if (!fileId || !requestedAmount) {
      return NextResponse.json(
        { success: false, error: "File and amount are required" },
        { status: 400 }
      )
    }

    // Verify PIC owns this file
    const file = await query(
      'SELECT id, refNumber FROM files WHERE id = ? AND picId = ? AND deletedAt IS NULL',
      [fileId, userId]
    )

    if (file.length === 0) {
      return NextResponse.json(
        { success: false, error: "File not found or not assigned to you" },
        { status: 404 }
      )
    }

    // Generate request number (PR-YYYY-XXX)
    const year = new Date().getFullYear()
    const lastRequest = await query(
      `SELECT requestNumber FROM payment_requests
       WHERE requestNumber LIKE ?
       ORDER BY id DESC LIMIT 1`,
      [`PR-${year}-%`]
    )

    let requestNumber = `PR-${year}-001`
    if (lastRequest.length > 0) {
      const lastNum = parseInt(lastRequest[0].requestNumber.split('-')[2])
      requestNumber = `PR-${year}-${String(lastNum + 1).padStart(3, '0')}`
    }

    // Insert payment request
    const insertId = await insert(
      `INSERT INTO payment_requests (
        fileId, requestedBy, companyId, requestNumber,
        requestType, requestedAmount, description,
        legalFees, disbursement, sst, stampDuty, otherCharges,
        status, dueDate
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        fileId,
        userId,
        companyId,
        requestNumber,
        requestType || 'Invoice',
        requestedAmount,
        description || null,
        legalFees || 0,
        disbursement || 0,
        sst || 0,
        stampDuty || 0,
        otherCharges || 0,
        'Pending',
        dueDate || null
      ]
    )

    // Log activity
    await insert(
      `INSERT INTO activity_logs (userId, action, targetType, targetId, details, companyId)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        userId,
        'CREATE',
        'payment_request',
        insertId,
        `Created payment request ${requestNumber} for file ${file[0].refNumber}`,
        companyId
      ]
    )

    return NextResponse.json({
      success: true,
      message: "Payment request created successfully",
      data: { id: insertId, requestNumber }
    }, { status: 201 })
  } catch (error: any) {
    console.error("Error creating payment request:", error)
    return NextResponse.json(
      { success: false, error: error.message || "Failed to create payment request" },
      { status: 500 }
    )
  }
}
