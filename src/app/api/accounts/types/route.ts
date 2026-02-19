import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { query, queryOne, insert, execute } from "@/lib/db"

// GET - List all account types
export async function GET(req: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const user = await queryOne(
      "SELECT companyId FROM users WHERE email = ?",
      [session.user.email]
    )

    if (!user?.companyId) {
      return NextResponse.json({ error: "Company not found" }, { status: 404 })
    }

    const types = await query(`
      SELECT
        at.*,
        (SELECT COUNT(*) FROM account_items ai WHERE ai.accountTypeId = at.id AND ai.isActive = TRUE) as itemCount
      FROM account_types at
      WHERE at.companyId = ? AND at.isActive = TRUE
      ORDER BY at.sortOrder ASC, at.name ASC
    `, [user.companyId])

    return NextResponse.json({ success: true, data: types })
  } catch (error) {
    console.error("Error fetching account types:", error)
    return NextResponse.json(
      { error: "Failed to fetch account types" },
      { status: 500 }
    )
  }
}

// POST - Create new account type
export async function POST(req: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const user = await queryOne(
      "SELECT companyId, role FROM users WHERE email = ?",
      [session.user.email]
    )

    if (!user?.companyId) {
      return NextResponse.json({ error: "Company not found" }, { status: 404 })
    }

    // Only Admin and above can create
    if (!["SuperAdmin", "Admin", "Partner"].includes(user.role)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    }

    const body = await req.json()
    const { code, name, description, color } = body

    if (!code || !name) {
      return NextResponse.json({ error: "Code and name are required" }, { status: 400 })
    }

    // Check if code exists
    const existingCode = await queryOne(
      "SELECT id FROM account_types WHERE code = ? AND companyId = ?",
      [code, user.companyId]
    )

    if (existingCode) {
      return NextResponse.json({ error: "Account type code already exists" }, { status: 400 })
    }

    // Check if name exists
    const existingName = await queryOne(
      "SELECT id FROM account_types WHERE name = ? AND companyId = ?",
      [name, user.companyId]
    )

    if (existingName) {
      return NextResponse.json({ error: "Account type name already exists" }, { status: 400 })
    }

    // Get max sortOrder
    const maxSort = await queryOne(
      "SELECT MAX(sortOrder) as maxSort FROM account_types WHERE companyId = ?",
      [user.companyId]
    )

    const id = await insert(
      `INSERT INTO account_types (code, name, description, color, companyId, sortOrder)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [code, name, description || null, color || "#6B7280", user.companyId, (maxSort?.maxSort || 0) + 1]
    )

    return NextResponse.json({
      success: true,
      message: "Account type created",
      data: { id }
    })
  } catch (error) {
    console.error("Error creating account type:", error)
    return NextResponse.json(
      { error: "Failed to create account type" },
      { status: 500 }
    )
  }
}

// PUT - Update account type
export async function PUT(req: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const user = await queryOne(
      "SELECT companyId, role FROM users WHERE email = ?",
      [session.user.email]
    )

    if (!user?.companyId) {
      return NextResponse.json({ error: "Company not found" }, { status: 404 })
    }

    if (!["SuperAdmin", "Admin", "Partner"].includes(user.role)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    }

    const body = await req.json()
    const { id, code, name, description, color, sortOrder } = body

    if (!id) {
      return NextResponse.json({ error: "ID is required" }, { status: 400 })
    }

    await execute(
      `UPDATE account_types
       SET code = ?, name = ?, description = ?, color = ?, sortOrder = ?
       WHERE id = ? AND companyId = ?`,
      [code, name, description || null, color || "#6B7280", sortOrder || 0, id, user.companyId]
    )

    return NextResponse.json({ success: true, message: "Account type updated" })
  } catch (error) {
    console.error("Error updating account type:", error)
    return NextResponse.json(
      { error: "Failed to update account type" },
      { status: 500 }
    )
  }
}

// DELETE - Soft delete account type
export async function DELETE(req: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const user = await queryOne(
      "SELECT companyId, role FROM users WHERE email = ?",
      [session.user.email]
    )

    if (!user?.companyId) {
      return NextResponse.json({ error: "Company not found" }, { status: 404 })
    }

    if (!["SuperAdmin", "Admin", "Partner"].includes(user.role)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    }

    const { searchParams } = new URL(req.url)
    const id = searchParams.get("id")

    if (!id) {
      return NextResponse.json({ error: "ID is required" }, { status: 400 })
    }

    // Soft delete - set isActive to false
    await execute(
      "UPDATE account_types SET isActive = FALSE WHERE id = ? AND companyId = ?",
      [id, user.companyId]
    )

    // Also deactivate items under this type
    await execute(
      "UPDATE account_items SET isActive = FALSE WHERE accountTypeId = ? AND companyId = ?",
      [id, user.companyId]
    )

    return NextResponse.json({ success: true, message: "Account type deleted" })
  } catch (error) {
    console.error("Error deleting account type:", error)
    return NextResponse.json(
      { error: "Failed to delete account type" },
      { status: 500 }
    )
  }
}
