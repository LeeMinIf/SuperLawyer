import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { query } from "@/lib/db"

// GET /api/departments - Get all departments for the current company
export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const companyId = parseInt(session.user.companyId as string)

    const departments = await query(
      "SELECT id, name, description, headOfDepartment, color FROM departments WHERE companyId = ? ORDER BY name",
      [companyId]
    )

    return NextResponse.json({
      success: true,
      data: departments
    })
  } catch (error: any) {
    console.error("GET /api/departments error:", error)
    return NextResponse.json(
      { error: error.message || "Failed to fetch departments" },
      { status: 500 }
    )
  }
}
