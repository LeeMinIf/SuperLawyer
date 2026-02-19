import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { query, queryOne, insert, execute } from "@/lib/db"

// GET - List account items (optionally filtered by type)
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

    const { searchParams } = new URL(req.url)
    const typeId = searchParams.get("typeId")

    let sql = `
      SELECT
        ai.*,
        at.name as accountTypeName,
        at.code as accountTypeCode,
        at.color as accountTypeColor,
        creator.name as createdByName,
        updater.name as updatedByName
      FROM account_items ai
      JOIN account_types at ON ai.accountTypeId = at.id
      LEFT JOIN users creator ON ai.createdBy = creator.id
      LEFT JOIN users updater ON ai.updatedBy = updater.id
      WHERE ai.companyId = ? AND ai.isActive = TRUE
    `
    const params: (string | number)[] = [user.companyId]

    if (typeId) {
      sql += " AND ai.accountTypeId = ?"
      params.push(typeId)
    }

    sql += " ORDER BY at.sortOrder ASC, ai.sortOrder ASC, ai.name ASC"

    const items = await query(sql, params)

    return NextResponse.json({ success: true, data: items })
  } catch (error) {
    console.error("Error fetching account items:", error)
    return NextResponse.json(
      { error: "Failed to fetch account items" },
      { status: 500 }
    )
  }
}

// POST - Create new account item
export async function POST(req: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const user = await queryOne(
      "SELECT id, companyId, role FROM users WHERE email = ?",
      [session.user.email]
    )

    if (!user?.companyId) {
      return NextResponse.json({ error: "Company not found" }, { status: 404 })
    }

    if (!["SuperAdmin", "Admin", "Partner", "Manager"].includes(user.role)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    }

    const body = await req.json()
    const {
      accountTypeId,
      billItemType,
      itemCode,
      name,
      description,
      defaultPrice,
      defaultUnit,
      measurement,
      sstSetting,
      taxRate,
      isTaxExempt,
      originalTaxRate,
      taxExemptionDetails,
      supplyTaxCode,
      supplyTaxRate,
      purchaseTaxCode,
      purchaseTaxRate,
      state,
      category,
      inheritFrom,
      hasFormula,
      formulaCode,
      isNotApplicable,
      voucherDefaultUnit,
      voucherDefaultCost,
      defaultPayTo,
      serviceOrigin,
      priority,
      remark
    } = body

    if (!accountTypeId || !itemCode || !name) {
      return NextResponse.json(
        { error: "Account type, item code, and name are required" },
        { status: 400 }
      )
    }

    // Verify account type belongs to company
    const accountType = await queryOne(
      "SELECT id FROM account_types WHERE id = ? AND companyId = ?",
      [accountTypeId, user.companyId]
    )

    if (!accountType) {
      return NextResponse.json({ error: "Account type not found" }, { status: 404 })
    }

    // Check if item code exists under this type
    const existing = await queryOne(
      "SELECT id FROM account_items WHERE accountTypeId = ? AND itemCode = ?",
      [accountTypeId, itemCode]
    )

    if (existing) {
      return NextResponse.json({ error: "Item code already exists under this type" }, { status: 400 })
    }

    // Get max sortOrder
    const maxSort = await queryOne(
      "SELECT MAX(sortOrder) as maxSort FROM account_items WHERE accountTypeId = ?",
      [accountTypeId]
    )

    const id = await insert(
      `INSERT INTO account_items (
        accountTypeId, billItemType, itemCode, name, description,
        defaultPrice, defaultUnit, measurement, sstSetting, taxRate,
        isTaxExempt, originalTaxRate, taxExemptionDetails,
        supplyTaxCode, supplyTaxRate, purchaseTaxCode, purchaseTaxRate,
        state, category, inheritFrom, hasFormula, formulaCode,
        isNotApplicable, voucherDefaultUnit, voucherDefaultCost, defaultPayTo,
        serviceOrigin, priority, remark, companyId, createdBy, sortOrder
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        accountTypeId,
        billItemType || 'Disbursement',
        itemCode,
        name,
        description || null,
        defaultPrice || 0,
        defaultUnit || 1,
        measurement || 'Unit',
        sstSetting || 'No Tax (0%)',
        taxRate || 0,
        isTaxExempt ? 1 : 0,
        originalTaxRate || 0,
        taxExemptionDetails || null,
        supplyTaxCode || 'OS',
        supplyTaxRate || 0,
        purchaseTaxCode || 'OP',
        purchaseTaxRate || 0,
        state || 'Common',
        category || 'Conveyancing',
        inheritFrom || null,
        hasFormula ? 1 : 0,
        formulaCode || null,
        isNotApplicable ? 1 : 0,
        voucherDefaultUnit || 0,
        voucherDefaultCost || 0,
        defaultPayTo || null,
        serviceOrigin || 'MYS - Malaysia',
        priority || 1,
        remark || null,
        user.companyId,
        user.id,
        (maxSort?.maxSort || 0) + 1
      ]
    )

    return NextResponse.json({
      success: true,
      message: "Account item created",
      data: { id }
    })
  } catch (error) {
    console.error("Error creating account item:", error)
    return NextResponse.json(
      { error: "Failed to create account item" },
      { status: 500 }
    )
  }
}

// PUT - Update account item
export async function PUT(req: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const user = await queryOne(
      "SELECT id, companyId, role FROM users WHERE email = ?",
      [session.user.email]
    )

    if (!user?.companyId) {
      return NextResponse.json({ error: "Company not found" }, { status: 404 })
    }

    if (!["SuperAdmin", "Admin", "Partner", "Manager"].includes(user.role)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    }

    const body = await req.json()
    const {
      id,
      accountTypeId,
      billItemType,
      itemCode,
      name,
      description,
      defaultPrice,
      defaultUnit,
      measurement,
      sstSetting,
      taxRate,
      isTaxExempt,
      originalTaxRate,
      taxExemptionDetails,
      supplyTaxCode,
      supplyTaxRate,
      purchaseTaxCode,
      purchaseTaxRate,
      state,
      category,
      inheritFrom,
      hasFormula,
      formulaCode,
      isNotApplicable,
      voucherDefaultUnit,
      voucherDefaultCost,
      defaultPayTo,
      serviceOrigin,
      priority,
      remark,
      sortOrder
    } = body

    if (!id) {
      return NextResponse.json({ error: "ID is required" }, { status: 400 })
    }

    await execute(
      `UPDATE account_items SET
        accountTypeId = ?, billItemType = ?, itemCode = ?, name = ?, description = ?,
        defaultPrice = ?, defaultUnit = ?, measurement = ?, sstSetting = ?, taxRate = ?,
        isTaxExempt = ?, originalTaxRate = ?, taxExemptionDetails = ?,
        supplyTaxCode = ?, supplyTaxRate = ?, purchaseTaxCode = ?, purchaseTaxRate = ?,
        state = ?, category = ?, inheritFrom = ?, hasFormula = ?, formulaCode = ?,
        isNotApplicable = ?, voucherDefaultUnit = ?, voucherDefaultCost = ?, defaultPayTo = ?,
        serviceOrigin = ?, priority = ?, remark = ?, sortOrder = ?, updatedBy = ?
      WHERE id = ? AND companyId = ?`,
      [
        accountTypeId,
        billItemType || 'Disbursement',
        itemCode,
        name,
        description || null,
        defaultPrice || 0,
        defaultUnit || 1,
        measurement || 'Unit',
        sstSetting || 'No Tax (0%)',
        taxRate || 0,
        isTaxExempt ? 1 : 0,
        originalTaxRate || 0,
        taxExemptionDetails || null,
        supplyTaxCode || 'OS',
        supplyTaxRate || 0,
        purchaseTaxCode || 'OP',
        purchaseTaxRate || 0,
        state || 'Common',
        category || 'Conveyancing',
        inheritFrom || null,
        hasFormula ? 1 : 0,
        formulaCode || null,
        isNotApplicable ? 1 : 0,
        voucherDefaultUnit || 0,
        voucherDefaultCost || 0,
        defaultPayTo || null,
        serviceOrigin || 'MYS - Malaysia',
        priority || 1,
        remark || null,
        sortOrder || 0,
        user.id,
        id,
        user.companyId
      ]
    )

    return NextResponse.json({ success: true, message: "Account item updated" })
  } catch (error) {
    console.error("Error updating account item:", error)
    return NextResponse.json(
      { error: "Failed to update account item" },
      { status: 500 }
    )
  }
}

// DELETE - Soft delete account item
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

    if (!["SuperAdmin", "Admin", "Partner", "Manager"].includes(user.role)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    }

    const { searchParams } = new URL(req.url)
    const id = searchParams.get("id")

    if (!id) {
      return NextResponse.json({ error: "ID is required" }, { status: 400 })
    }

    await execute(
      "UPDATE account_items SET isActive = FALSE WHERE id = ? AND companyId = ?",
      [id, user.companyId]
    )

    return NextResponse.json({ success: true, message: "Account item deleted" })
  } catch (error) {
    console.error("Error deleting account item:", error)
    return NextResponse.json(
      { error: "Failed to delete account item" },
      { status: 500 }
    )
  }
}
