import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { query, insert } from "@/lib/db"
import { buildSelectQuery, buildInsertQuery } from "@/lib/query-builder"

// GET /api/agents - Get all agents for the current company
export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const companyId = parseInt(session.user.companyId as string)
    const searchParams = req.nextUrl.searchParams
    const search = searchParams.get("search") || ""
    const departmentId = searchParams.get("departmentId")
    const isActive = searchParams.get("isActive")

    // Build query with filters
    const whereClause: any = { companyId }

    if (search) {
      whereClause.agentName = { like: `%${search}%` }
    }

    if (departmentId) {
      whereClause.departmentId = parseInt(departmentId)
    }

    if (isActive !== null && isActive !== undefined) {
      whereClause.isActive = isActive === "true"
    }

    // Fetch agents with department info
    const sql = `
      SELECT
        ag.*,
        d.name as departmentName,
        d.color as departmentColor
      FROM agents ag
      LEFT JOIN departments d ON ag.departmentId = d.id
      WHERE ag.companyId = ?
      ${search ? "AND ag.agentName LIKE ?" : ""}
      ${departmentId ? "AND ag.departmentId = ?" : ""}
      ${isActive !== null && isActive !== undefined ? "AND ag.isActive = ?" : ""}
      ORDER BY ag.totalFilesIntroduced DESC
    `

    const params = [companyId]
    if (search) params.push(`%${search}%`)
    if (departmentId) params.push(parseInt(departmentId))
    if (isActive !== null && isActive !== undefined) params.push(isActive === "true" ? 1 : 0)

    const agents = await query(sql, params)

    return NextResponse.json({
      success: true,
      data: agents,
      total: agents.length
    })
  } catch (error: any) {
    console.error("GET /api/agents error:", error)
    return NextResponse.json(
      { error: error.message || "Failed to fetch agents" },
      { status: 500 }
    )
  }
}

// POST /api/agents - Create new agent
export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Only Admin and SuperAdmin can create agents
    if (!["Admin", "SuperAdmin"].includes(session.user.role as string)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    }

    const companyId = parseInt(session.user.companyId as string)
    const body = await req.json()

    const { agentCode, agentName, contact, email, departmentId } = body

    // Validate required fields
    if (!agentCode || !agentName) {
      return NextResponse.json(
        { error: "agentCode and agentName are required" },
        { status: 400 }
      )
    }

    // Check if agent code already exists
    const existing = await query(
      "SELECT id FROM agents WHERE agentCode = ? OR (companyId = ? AND agentName = ?)",
      [agentCode, companyId, agentName]
    )

    if (existing.length > 0) {
      return NextResponse.json(
        { error: "Agent code or name already exists" },
        { status: 409 }
      )
    }

    // If departmentId provided, verify it belongs to the company
    if (departmentId) {
      const dept = await query(
        "SELECT id FROM departments WHERE id = ? AND companyId = ?",
        [departmentId, companyId]
      )

      if (dept.length === 0) {
        return NextResponse.json(
          { error: "Invalid department" },
          { status: 400 }
        )
      }
    }

    // Insert new agent
    const { sql, params } = buildInsertQuery("agents", {
      companyId,
      agentCode,
      agentName,
      contact: contact || null,
      email: email || null,
      departmentId: departmentId || null,
      isActive: true,
      totalFilesIntroduced: 0
    })

    const agentId = await insert(sql, params)

    // Fetch the created agent with department info
    const newAgent = await query(
      `SELECT ag.*, d.name as departmentName, d.color as departmentColor
       FROM agents ag
       LEFT JOIN departments d ON ag.departmentId = d.id
       WHERE ag.id = ?`,
      [agentId]
    )

    return NextResponse.json({
      success: true,
      data: newAgent[0],
      message: "Agent created successfully"
    }, { status: 201 })
  } catch (error: any) {
    console.error("POST /api/agents error:", error)
    return NextResponse.json(
      { error: error.message || "Failed to create agent" },
      { status: 500 }
    )
  }
}
