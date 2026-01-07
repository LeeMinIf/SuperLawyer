import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { query } from "@/lib/db"

// GET /api/hr/leave/types - Get leave types
export async function GET(req: NextRequest) {
  try {
    const session = await auth()

    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const companyId = parseInt(session.user.companyId as string)

    const leaveTypes = await query(
      `SELECT
        id,
        name,
        code,
        description,
        defaultDays,
        maxDaysPerYear,
        maxConsecutiveDays,
        advanceNoticeDays,
        isPaid,
        requiresApproval,
        requiresDocument,
        allowNegativeBalance,
        carryForwardDays,
        isActive,
        color,
        icon
      FROM leave_types
      WHERE companyId = ? AND isActive = TRUE
      ORDER BY name`,
      [companyId]
    )

    // Convert numeric fields to numbers (MySQL returns them as strings)
    const transformedTypes = leaveTypes.map((lt: any) => ({
      ...lt,
      defaultDays: parseInt(lt.defaultDays) || 0,
      maxDaysPerYear: lt.maxDaysPerYear ? parseInt(lt.maxDaysPerYear) : null,
      maxConsecutiveDays: lt.maxConsecutiveDays ? parseInt(lt.maxConsecutiveDays) : null,
      advanceNoticeDays: parseInt(lt.advanceNoticeDays) || 0,
      carryForwardDays: parseInt(lt.carryForwardDays) || 0,
    }))

    return NextResponse.json({
      success: true,
      data: transformedTypes
    })
  } catch (error: any) {
    console.error("GET /api/hr/leave/types error:", error)
    return NextResponse.json(
      { error: error.message || "Failed to fetch leave types" },
      { status: 500 }
    )
  }
}
