import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { query, queryOne, execute } from "@/lib/db"
import { buildUpdateQuery } from "@/lib/query-builder"

// GET /api/agents/[id] - Get single agent
export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const companyId = parseInt(session.user.companyId as string)
    const agentId = parseInt(params.id)

    const agent = await queryOne(
      `SELECT ag.*, d.name as departmentName, d.color as departmentColor
       FROM agents ag
       LEFT JOIN departments d ON ag.departmentId = d.id
       WHERE ag.id = ? AND ag.companyId = ?`,
      [agentId, companyId]
    )

    if (!agent) {
      return NextResponse.json({ error: "Agent not found" }, { status: 404 })
    }

    return NextResponse.json({
      success: true,
      data: agent
    })
  } catch (error: any) {
    console.error("GET /api/agents/[id] error:", error)
    return NextResponse.json(
      { error: error.message || "Failed to fetch agent" },
      { status: 500 }
    )
  }
}

// PUT /api/agents/[id] - Update agent
export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Only Admin and SuperAdmin can update agents
    if (!["Admin", "SuperAdmin"].includes(session.user.role as string)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    }

    const companyId = parseInt(session.user.companyId as string)
    const agentId = parseInt(params.id)
    const body = await req.json()

    // Verify agent exists and belongs to company
    const existing = await queryOne(
      "SELECT id FROM agents WHERE id = ? AND companyId = ?",
      [agentId, companyId]
    )

    if (!existing) {
      return NextResponse.json({ error: "Agent not found" }, { status: 404 })
    }

    const { agentCode, agentName, contact, email, departmentId, isActive } = body

    // Check for duplicate agent code or name (excluding current agent)
    if (agentCode || agentName) {
      const duplicate = await query(
        "SELECT id FROM agents WHERE (agentCode = ? OR agentName = ?) AND companyId = ? AND id != ?",
        [agentCode, agentName, companyId, agentId]
      )

      if (duplicate.length > 0) {
        return NextResponse.json(
          { error: "Agent code or name already exists" },
          { status: 409 }
        )
      }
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

    // Build update query (only update provided fields)
    const updateData: any = {}
    if (agentCode) updateData.agentCode = agentCode
    if (agentName) updateData.agentName = agentName
    if (contact !== undefined) updateData.contact = contact
    if (email !== undefined) updateData.email = email
    if (departmentId !== undefined) updateData.departmentId = departmentId
    if (isActive !== undefined) updateData.isActive = isActive

    const { sql, params: updateParams } = buildUpdateQuery(
      "agents",
      updateData,
      { id: agentId, companyId }
    )

    await execute(sql, updateParams)

    // Fetch updated agent with department info
    const updatedAgent = await queryOne(
      `SELECT ag.*, d.name as departmentName, d.color as departmentColor
       FROM agents ag
       LEFT JOIN departments d ON ag.departmentId = d.id
       WHERE ag.id = ?`,
      [agentId]
    )

    return NextResponse.json({
      success: true,
      data: updatedAgent,
      message: "Agent updated successfully"
    })
  } catch (error: any) {
    console.error("PUT /api/agents/[id] error:", error)
    return NextResponse.json(
      { error: error.message || "Failed to update agent" },
      { status: 500 }
    )
  }
}

// DELETE /api/agents/[id] - Delete agent
export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Only Admin and SuperAdmin can delete agents
    if (!["Admin", "SuperAdmin"].includes(session.user.role as string)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    }

    const companyId = parseInt(session.user.companyId as string)
    const agentId = parseInt(params.id)

    // Verify agent exists and belongs to company
    const existing = await queryOne(
      "SELECT id FROM agents WHERE id = ? AND companyId = ?",
      [agentId, companyId]
    )

    if (!existing) {
      return NextResponse.json({ error: "Agent not found" }, { status: 404 })
    }

    // Check if agent has associated files
    const filesCount = await queryOne(
      "SELECT COUNT(*) as count FROM files WHERE agentId = ?",
      [agentId]
    )

    if (filesCount && filesCount.count > 0) {
      return NextResponse.json(
        { error: `Cannot delete agent. ${filesCount.count} files are associated with this agent.` },
        { status: 409 }
      )
    }

    // Delete agent
    await execute("DELETE FROM agents WHERE id = ? AND companyId = ?", [
      agentId,
      companyId
    ])

    return NextResponse.json({
      success: true,
      message: "Agent deleted successfully"
    })
  } catch (error: any) {
    console.error("DELETE /api/agents/[id] error:", error)
    return NextResponse.json(
      { error: error.message || "Failed to delete agent" },
      { status: 500 }
    )
  }
}
