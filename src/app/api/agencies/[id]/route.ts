import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { query, queryOne, execute } from "@/lib/db"
import { buildUpdateQuery } from "@/lib/query-builder"

// GET /api/agencies/[id] - Get single agency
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
    const agencyId = parseInt(params.id)

    const agency = await queryOne(
      "SELECT * FROM agencies WHERE id = ? AND companyId = ?",
      [agencyId, companyId]
    )

    if (!agency) {
      return NextResponse.json({ error: "Agency not found" }, { status: 404 })
    }

    return NextResponse.json({
      success: true,
      data: agency
    })
  } catch (error: any) {
    console.error("GET /api/agencies/[id] error:", error)
    return NextResponse.json(
      { error: error.message || "Failed to fetch agency" },
      { status: 500 }
    )
  }
}

// PUT /api/agencies/[id] - Update agency
export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Only Admin and SuperAdmin can update agencies
    if (!["Admin", "SuperAdmin"].includes(session.user.role as string)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    }

    const companyId = parseInt(session.user.companyId as string)
    const agencyId = parseInt(params.id)
    const body = await req.json()

    // Verify agency exists and belongs to company
    const existing = await queryOne(
      "SELECT id FROM agencies WHERE id = ? AND companyId = ?",
      [agencyId, companyId]
    )

    if (!existing) {
      return NextResponse.json({ error: "Agency not found" }, { status: 404 })
    }

    const { agencyCode, agencyName, contact, email, address, isActive } = body

    // Check for duplicate agency code or name (excluding current agency)
    if (agencyCode || agencyName) {
      const duplicate = await query(
        "SELECT id FROM agencies WHERE (agencyCode = ? OR agencyName = ?) AND companyId = ? AND id != ?",
        [agencyCode, agencyName, companyId, agencyId]
      )

      if (duplicate.length > 0) {
        return NextResponse.json(
          { error: "Agency code or name already exists" },
          { status: 409 }
        )
      }
    }

    // Build update query (only update provided fields)
    const updateData: any = {}
    if (agencyCode) updateData.agencyCode = agencyCode
    if (agencyName) updateData.agencyName = agencyName
    if (contact !== undefined) updateData.contact = contact
    if (email !== undefined) updateData.email = email
    if (address !== undefined) updateData.address = address
    if (isActive !== undefined) updateData.isActive = isActive

    const { sql, params: updateParams } = buildUpdateQuery(
      "agencies",
      updateData,
      { id: agencyId, companyId }
    )

    await execute(sql, updateParams)

    // Fetch updated agency
    const updatedAgency = await queryOne(
      "SELECT * FROM agencies WHERE id = ?",
      [agencyId]
    )

    return NextResponse.json({
      success: true,
      data: updatedAgency,
      message: "Agency updated successfully"
    })
  } catch (error: any) {
    console.error("PUT /api/agencies/[id] error:", error)
    return NextResponse.json(
      { error: error.message || "Failed to update agency" },
      { status: 500 }
    )
  }
}

// DELETE /api/agencies/[id] - Delete agency
export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Only Admin and SuperAdmin can delete agencies
    if (!["Admin", "SuperAdmin"].includes(session.user.role as string)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    }

    const companyId = parseInt(session.user.companyId as string)
    const agencyId = parseInt(params.id)

    // Verify agency exists and belongs to company
    const existing = await queryOne(
      "SELECT id FROM agencies WHERE id = ? AND companyId = ?",
      [agencyId, companyId]
    )

    if (!existing) {
      return NextResponse.json({ error: "Agency not found" }, { status: 404 })
    }

    // Check if agency has associated files
    const filesCount = await queryOne(
      "SELECT COUNT(*) as count FROM files WHERE agencyId = ?",
      [agencyId]
    )

    if (filesCount && filesCount.count > 0) {
      return NextResponse.json(
        { error: `Cannot delete agency. ${filesCount.count} files are associated with this agency.` },
        { status: 409 }
      )
    }

    // Delete agency
    await execute("DELETE FROM agencies WHERE id = ? AND companyId = ?", [
      agencyId,
      companyId
    ])

    return NextResponse.json({
      success: true,
      message: "Agency deleted successfully"
    })
  } catch (error: any) {
    console.error("DELETE /api/agencies/[id] error:", error)
    return NextResponse.json(
      { error: error.message || "Failed to delete agency" },
      { status: 500 }
    )
  }
}
