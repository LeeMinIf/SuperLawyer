import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { query, queryOne, execute } from "@/lib/db"

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth()
    if (!session?.user) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
    }

    const companyId = parseInt(session.user.companyId as string)
    const { id } = await params;
    const reviewId = parseInt(id)

    const reviewQuery = `
      SELECT
        pr.*,
        e.fullName as employeeName,
        e.employeeNumber,
        e.jobTitle,
        d.name as departmentName,
        d.color as departmentColor,
        reviewer.name as reviewerName
      FROM performance_reviews pr
      JOIN employees e ON pr.employeeId = e.id
      LEFT JOIN users u ON e.userId = u.id
      LEFT JOIN departments d ON u.departmentId = d.id
      LEFT JOIN users reviewer ON pr.reviewerId = reviewer.id
      WHERE pr.id = ? AND pr.companyId = ?
    `

    const review = await queryOne(reviewQuery, [reviewId, companyId])

    if (!review) {
      return NextResponse.json(
        { success: false, error: "Performance review not found" },
        { status: 404 }
      )
    }

    return NextResponse.json({
      success: true,
      data: review
    })

  } catch (error: any) {
    console.error("Error fetching performance review:", error)
    return NextResponse.json(
      { success: false, error: error.message || "Failed to fetch performance review" },
      { status: 500 }
    )
  }
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth()
    if (!session?.user) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
    }

    const role = session.user.role as string
    if (!['SuperAdmin', 'Admin', 'Manager'].includes(role)) {
      return NextResponse.json({ success: false, error: "Forbidden" }, { status: 403 })
    }

    const companyId = parseInt(session.user.companyId as string)
    const { id } = await params;
    const reviewId = parseInt(id)
    const body = await req.json()

    // Verify review exists
    const existing = await queryOne(
      'SELECT id FROM performance_reviews WHERE id = ? AND companyId = ?',
      [reviewId, companyId]
    )

    if (!existing) {
      return NextResponse.json(
        { success: false, error: "Performance review not found" },
        { status: 404 }
      )
    }

    const {
      reviewPeriodStart,
      reviewPeriodEnd,
      reviewDate,
      status,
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
      employeeComments,
    } = body

    const updateQuery = `
      UPDATE performance_reviews SET
        reviewPeriodStart = COALESCE(?, reviewPeriodStart),
        reviewPeriodEnd = COALESCE(?, reviewPeriodEnd),
        reviewDate = COALESCE(?, reviewDate),
        status = COALESCE(?, status),
        goalsAchievement = COALESCE(?, goalsAchievement),
        technicalSkills = COALESCE(?, technicalSkills),
        softSkills = COALESCE(?, softSkills),
        productivity = COALESCE(?, productivity),
        teamwork = COALESCE(?, teamwork),
        initiative = COALESCE(?, initiative),
        overallRating = COALESCE(?, overallRating),
        strengths = COALESCE(?, strengths),
        areasForImprovement = COALESCE(?, areasForImprovement),
        developmentPlan = COALESCE(?, developmentPlan),
        reviewerComments = COALESCE(?, reviewerComments),
        employeeComments = COALESCE(?, employeeComments),
        updatedAt = CURRENT_TIMESTAMP
      WHERE id = ? AND companyId = ?
    `

    await execute(updateQuery, [
      reviewPeriodStart,
      reviewPeriodEnd,
      reviewDate,
      status,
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
      employeeComments,
      reviewId,
      companyId
    ])

    return NextResponse.json({
      success: true,
      message: "Performance review updated successfully"
    })

  } catch (error: any) {
    console.error("Error updating performance review:", error)
    return NextResponse.json(
      { success: false, error: error.message || "Failed to update performance review" },
      { status: 500 }
    )
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth()
    if (!session?.user) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
    }

    const role = session.user.role as string
    if (!['SuperAdmin', 'Admin'].includes(role)) {
      return NextResponse.json({ success: false, error: "Forbidden - Admin only" }, { status: 403 })
    }

    const companyId = parseInt(session.user.companyId as string)
    const { id } = await params;
    const reviewId = parseInt(id)

    // Verify review exists
    const existing = await queryOne(
      'SELECT id FROM performance_reviews WHERE id = ? AND companyId = ?',
      [reviewId, companyId]
    )

    if (!existing) {
      return NextResponse.json(
        { success: false, error: "Performance review not found" },
        { status: 404 }
      )
    }

    await execute(
      'DELETE FROM performance_reviews WHERE id = ? AND companyId = ?',
      [reviewId, companyId]
    )

    return NextResponse.json({
      success: true,
      message: "Performance review deleted successfully"
    })

  } catch (error: any) {
    console.error("Error deleting performance review:", error)
    return NextResponse.json(
      { success: false, error: error.message || "Failed to delete performance review" },
      { status: 500 }
    )
  }
}
