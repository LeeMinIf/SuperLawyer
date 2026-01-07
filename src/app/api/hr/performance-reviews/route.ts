import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
// NextAuth v5 - using auth() instead
import { query, insert } from "@/lib/db"

// GET /api/hr/performance-reviews - Get performance reviews
export async function GET(req: NextRequest) {
  try {
    const session = await auth()

    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const companyId = parseInt(session.user.companyId as string)
    const searchParams = req.nextUrl.searchParams
    const employeeId = searchParams.get("employeeId")
    const status = searchParams.get("status")

    let whereClause = "pr.companyId = ?"
    const params: any[] = [companyId]

    if (employeeId) {
      whereClause += " AND pr.employeeId = ?"
      params.push(parseInt(employeeId))
    }

    if (status) {
      whereClause += " AND pr.status = ?"
      params.push(status)
    }

    const reviews = await query(
      `SELECT
        pr.*,
        e.fullName as employeeName,
        e.employeeNumber,
        e.jobTitle,
        eu.email as employeeEmail,
        ed.name as departmentName,
        ed.color as departmentColor,
        reviewer.name as reviewerName,
        reviewer.email as reviewerEmail

      FROM performance_reviews pr
      INNER JOIN employees e ON pr.employeeId = e.id
      INNER JOIN users eu ON e.userId = eu.id
      LEFT JOIN departments ed ON eu.departmentId = ed.id
      INNER JOIN users reviewer ON pr.reviewerId = reviewer.id
      WHERE ${whereClause}
      ORDER BY pr.reviewDate DESC`,
      params
    )

    return NextResponse.json({
      success: true,
      data: reviews
    })
  } catch (error: any) {
    console.error("GET /api/hr/performance-reviews error:", error)
    return NextResponse.json(
      { error: error.message || "Failed to fetch performance reviews" },
      { status: 500 }
    )
  }
}

// POST /api/hr/performance-reviews - Create new performance review
export async function POST(req: NextRequest) {
  try {
    const session = await auth()

    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const role = session.user.role as string
    if (!['SuperAdmin', 'Admin', 'Manager'].includes(role)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    }

    const companyId = parseInt(session.user.companyId as string)
    const reviewerId = parseInt(session.user.id as string)
    const body = await req.json()

    const {
      employeeId,
      reviewPeriodStart,
      reviewPeriodEnd,
      reviewDate,
      reviewType,
      goalsAchievement,
      technicalSkills,
      softSkills,
      productivity,
      teamwork,
      initiative,
      overallRating,
      strengths,
      areasForImprovement,
      developmentPlan,
      reviewerComments,
      status = 'Pending'
    } = body

    // Validate required fields
    if (!employeeId || !reviewPeriodStart || !reviewPeriodEnd || !reviewDate) {
      return NextResponse.json(
        { error: "Missing required fields: employeeId, reviewPeriodStart, reviewPeriodEnd, reviewDate" },
        { status: 400 }
      )
    }

    const insertQuery = `
      INSERT INTO performance_reviews (
        employeeId, reviewerId, reviewPeriodStart, reviewPeriodEnd, reviewDate,
        reviewType, goalsAchievement, technicalSkills, softSkills, productivity,
        teamwork, initiative, overallRating, strengths, areasForImprovement,
        developmentPlan, reviewerComments, status, companyId
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `

    const reviewId = await insert(insertQuery, [
      employeeId,
      reviewerId,
      reviewPeriodStart,
      reviewPeriodEnd,
      reviewDate,
      reviewType || 'Annual',
      goalsAchievement || null,
      technicalSkills || null,
      softSkills || null,
      productivity || null,
      teamwork || null,
      initiative || null,
      overallRating || null,
      strengths || null,
      areasForImprovement || null,
      developmentPlan || null,
      reviewerComments || null,
      status,
      companyId
    ])

    return NextResponse.json({
      success: true,
      data: { id: reviewId },
      message: "Performance review created successfully"
    })

  } catch (error: any) {
    console.error("POST /api/hr/performance-reviews error:", error)
    return NextResponse.json(
      { error: error.message || "Failed to create performance review" },
      { status: 500 }
    )
  }
}
