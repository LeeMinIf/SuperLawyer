import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { query } from "@/lib/db"

// GET /api/hr/training - Get training programs and participants
export async function GET(req: NextRequest) {
  try {
    const session = await auth()

    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const companyId = parseInt(session.user.companyId as string)
    const searchParams = req.nextUrl.searchParams
    const status = searchParams.get("status") // Planned, Ongoing, Completed, Cancelled

    let whereClause = "tp.companyId = ?"
    const params: any[] = [companyId]

    if (status) {
      whereClause += " AND tp.status = ?"
      params.push(status)
    }

    // Get training programs
    const programs = await query(
      `SELECT
        tp.id,
        tp.programName,
        tp.programCode,
        tp.description,
        tp.trainingProvider,
        tp.startDate,
        tp.endDate,
        tp.duration,
        tp.location,
        tp.costPerPerson,
        tp.totalBudget,
        tp.maxParticipants,
        tp.currentEnrollment,
        tp.status,
        tp.category,

        -- Count participants by status
        COUNT(DISTINCT CASE WHEN part.enrollmentStatus = 'Enrolled' THEN part.id END) as enrolledCount,
        COUNT(DISTINCT CASE WHEN part.enrollmentStatus = 'Completed' THEN part.id END) as completedCount,
        COUNT(DISTINCT CASE WHEN part.certificateIssued = TRUE THEN part.id END) as certificatesIssued,
        AVG(part.assessmentScore) as avgAssessmentScore,
        AVG(part.feedbackRating) as avgFeedbackRating

      FROM training_programs tp
      LEFT JOIN training_participants part ON tp.id = part.trainingProgramId
      WHERE ${whereClause}
      GROUP BY tp.id
      ORDER BY tp.startDate DESC`,
      params
    )

    // Convert numeric fields to numbers (MySQL returns them as strings)
    const transformedPrograms = programs.map((p: any) => ({
      ...p,
      duration: parseInt(p.duration) || 0,
      costPerPerson: parseFloat(p.costPerPerson) || 0,
      totalBudget: parseFloat(p.totalBudget) || 0,
      maxParticipants: parseInt(p.maxParticipants) || 0,
      currentEnrollment: parseInt(p.currentEnrollment) || 0,
      enrolledCount: parseInt(p.enrolledCount) || 0,
      completedCount: parseInt(p.completedCount) || 0,
      certificatesIssued: parseInt(p.certificatesIssued) || 0,
      avgAssessmentScore: p.avgAssessmentScore ? parseFloat(p.avgAssessmentScore) : null,
      avgFeedbackRating: p.avgFeedbackRating ? parseFloat(p.avgFeedbackRating) : null,
    }))

    return NextResponse.json({
      success: true,
      data: transformedPrograms
    })
  } catch (error: any) {
    console.error("GET /api/hr/training error:", error)
    return NextResponse.json(
      { error: error.message || "Failed to fetch training programs" },
      { status: 500 }
    )
  }
}
