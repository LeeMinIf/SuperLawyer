import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { query } from "@/lib/db"

/**
 * GET /api/stages/pending
 * Manager Convey gets all pending stage submissions for approval
 *
 * Query params:
 * - status: 'pending' | 'approved' | 'rejected' (default: 'pending')
 */
export async function GET(req: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      )
    }

    const companyId = parseInt(session.user.companyId as string)
    const userRole = session.user.role
    const userDepartment = session.user.department

    // Only Manager in Conveyancing department, Admin, or SuperAdmin can view
    const isAuthorized =
      (userRole === 'Manager' && userDepartment === 'Conveyancing') ||
      userRole === 'Admin' ||
      userRole === 'SuperAdmin'

    if (!isAuthorized) {
      return NextResponse.json(
        { success: false, error: "Only Manager Convey can view pending submissions" },
        { status: 403 }
      )
    }

    // Get status filter from query params
    const searchParams = req.nextUrl.searchParams
    const statusFilter = searchParams.get("status") || "pending"

    // Query pending submissions with related data
    const submissions = await query(
      `SELECT
        ss.*,
        f.refNumber,
        f.fileType,
        sm.stageName,
        sm.stageCode,
        sm.sequenceOrder,
        submitter.name AS submittedByName,
        submitter.email AS submittedByEmail,
        reviewer.name AS reviewedByName,
        c.name AS clientName
      FROM stage_submissions ss
      JOIN files f ON ss.fileId = f.id
      JOIN file_stages fs ON ss.fileStageId = fs.id
      JOIN stage_masters sm ON fs.stageId = sm.id
      JOIN users submitter ON ss.submittedBy = submitter.id
      LEFT JOIN users reviewer ON ss.reviewedBy = reviewer.id
      LEFT JOIN clients c ON f.clientId = c.id
      WHERE ss.companyId = ? AND ss.status = ?
      ORDER BY ss.createdAt DESC`,
      [companyId, statusFilter]
    )

    // Transform flat SQL rows into nested objects for frontend
    const transformedSubmissions = submissions.map((sub: any) => {
      const daysWaiting = Math.floor((Date.now() - new Date(sub.createdAt).getTime()) / (1000 * 60 * 60 * 24))

      return {
        id: sub.id,
        fileStageId: sub.fileStageId,
        fileId: sub.fileId,
        submittedBy: sub.submittedBy,
        documentPath: sub.documentPath,
        submissionRemarks: sub.submissionRemarks,
        status: sub.status,
        submittedAt: sub.createdAt, // Use createdAt as submittedAt
        createdAt: sub.createdAt,
        reviewedBy: sub.reviewedBy,
        reviewRemarks: sub.reviewRemarks,
        reviewedAt: sub.reviewedAt,
        file: {
          refNumber: sub.refNumber,
          fileType: sub.fileType,
          client: {
            name: sub.clientName
          }
        },
        stage: {
          stageName: sub.stageName,
          stageCode: sub.stageCode,
          sequenceOrder: sub.sequenceOrder
        },
        submitter: {
          name: sub.submittedByName,
          email: sub.submittedByEmail
        },
        reviewer: sub.reviewedByName ? {
          name: sub.reviewedByName
        } : null,
        daysWaiting,
        isUrgent: daysWaiting > 3 // 3+ days is urgent
      }
    })

    // Get count by status
    const statusCounts = await query(
      `SELECT
        status,
        COUNT(*) AS count
      FROM stage_submissions
      WHERE companyId = ?
      GROUP BY status`,
      [companyId]
    )

    const counts = {
      pending: 0,
      approved: 0,
      rejected: 0,
    }

    statusCounts.forEach((row: any) => {
      counts[row.status as keyof typeof counts] = row.count
    })

    return NextResponse.json({
      success: true,
      data: {
        submissions: transformedSubmissions,
        total: transformedSubmissions.length,
        counts,
      }
    })

  } catch (error: any) {
    console.error("Error fetching pending submissions:", error)
    return NextResponse.json(
      { success: false, error: error.message || "Failed to fetch pending submissions" },
      { status: 500 }
    )
  }
}
