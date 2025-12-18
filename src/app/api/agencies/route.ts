import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { query, insert } from "@/lib/db"
import { buildSelectQuery, buildInsertQuery } from "@/lib/query-builder"

// GET /api/agencies - Get all agencies for the current company
export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const companyId = parseInt(session.user.companyId as string)
    const searchParams = req.nextUrl.searchParams
    const search = searchParams.get("search") || ""
    const isActive = searchParams.get("isActive")

    // Build query with filters
    const whereClause: any = { companyId }

    if (search) {
      whereClause.agencyName = { like: `%${search}%` }
    }

    if (isActive !== null && isActive !== undefined) {
      whereClause.isActive = isActive === "true"
    }

    const { sql, params } = buildSelectQuery("agencies", {
      where: whereClause,
      orderBy: { totalFilesReceived: "desc" }
    })

    const agencies = await query(sql, params)

    return NextResponse.json({
      success: true,
      data: agencies,
      total: agencies.length
    })
  } catch (error: any) {
    console.error("GET /api/agencies error:", error)
    return NextResponse.json(
      { error: error.message || "Failed to fetch agencies" },
      { status: 500 }
    )
  }
}

// POST /api/agencies - Create new agency
export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Only Admin and SuperAdmin can create agencies
    if (!["Admin", "SuperAdmin"].includes(session.user.role as string)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    }

    const companyId = parseInt(session.user.companyId as string)
    const body = await req.json()

    const { agencyCode, agencyName, contact, email, address } = body

    // Validate required fields
    if (!agencyCode || !agencyName) {
      return NextResponse.json(
        { error: "agencyCode and agencyName are required" },
        { status: 400 }
      )
    }

    // Check if agency code already exists
    const existing = await query(
      "SELECT id FROM agencies WHERE agencyCode = ? OR (companyId = ? AND agencyName = ?)",
      [agencyCode, companyId, agencyName]
    )

    if (existing.length > 0) {
      return NextResponse.json(
        { error: "Agency code or name already exists" },
        { status: 409 }
      )
    }

    // Insert new agency
    const { sql, params } = buildInsertQuery("agencies", {
      companyId,
      agencyCode,
      agencyName,
      contact: contact || null,
      email: email || null,
      address: address || null,
      isActive: true,
      totalFilesReceived: 0
    })

    const agencyId = await insert(sql, params)

    // Fetch the created agency
    const newAgency = await query("SELECT * FROM agencies WHERE id = ?", [agencyId])

    return NextResponse.json({
      success: true,
      data: newAgency[0],
      message: "Agency created successfully"
    }, { status: 201 })
  } catch (error: any) {
    console.error("POST /api/agencies error:", error)
    return NextResponse.json(
      { error: error.message || "Failed to create agency" },
      { status: 500 }
    )
  }
}
