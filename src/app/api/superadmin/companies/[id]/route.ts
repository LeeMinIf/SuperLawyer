/**
 * SuperAdmin API - Company Management (Single Company)
 * GET /api/superadmin/companies/[id] - Get company by ID
 * PUT /api/superadmin/companies/[id] - Update company and subscription
 * DELETE /api/superadmin/companies/[id] - Delete company
 * Only accessible by SuperAdmin (RUBIX staff)
 */

import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"

import { query, queryOne, execute } from "@/lib/db"
import { buildUpdateQuery } from "@/lib/query-builder"
import { isSuperAdmin } from "@/lib/rbac"

/**
 * GET /api/superadmin/companies/[id]
 * Fetch a single company by ID with subscription details
 */
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth()

    // Only SuperAdmin can access
    if (!isSuperAdmin(session)) {
      return NextResponse.json(
        { success: false, error: "Unauthorized - SuperAdmin access required" },
        { status: 403 }
      )
    }

    const { id } = await params;
    const companyId = parseInt(id)

    // Fetch company with subscription and counts
    const companyData = await queryOne(`
      SELECT
        companies.*,
        subscriptions.moduleMarketing AS sub_moduleMarketing,
        subscriptions.moduleConvey AS sub_moduleConvey,
        subscriptions.moduleLitigation AS sub_moduleLitigation,
        subscriptions.moduleAccounts AS sub_moduleAccounts,
        subscriptions.moduleHR AS sub_moduleHR,
        subscriptions.maxUsers AS sub_maxUsers,
        subscriptions.maxFiles AS sub_maxFiles,
        subscriptions.isActive AS sub_isActive,
        (SELECT COUNT(*) FROM users WHERE users.companyId = companies.id) AS userCount,
        (SELECT COUNT(*) FROM clients WHERE clients.companyId = companies.id) AS clientCount
      FROM companies
      INNER JOIN subscriptions ON companies.subscriptionId = subscriptions.id
      WHERE companies.id = ?
    `, [companyId])

    if (!companyData) {
      return NextResponse.json(
        { success: false, error: "Company not found" },
        { status: 404 }
      )
    }

    // Transform response
    const company = {
      id: companyData.id,
      name: companyData.name,
      subscriptionId: companyData.subscriptionId,
      userCount: companyData.userCount,
      clientCount: companyData.clientCount,
      subscription: {
        moduleMarketing: Boolean(companyData.sub_moduleMarketing),
        moduleConvey: Boolean(companyData.sub_moduleConvey),
        moduleLitigation: Boolean(companyData.sub_moduleLitigation),
        moduleAccounts: Boolean(companyData.sub_moduleAccounts),
        moduleHR: Boolean(companyData.sub_moduleHR),
        maxUsers: companyData.sub_maxUsers,
        maxFiles: companyData.sub_maxFiles,
        isActive: Boolean(companyData.sub_isActive),
      },
      createdAt: companyData.createdAt,
      updatedAt: companyData.updatedAt,
    }

    return NextResponse.json({
      success: true,
      data: company,
    })
  } catch (error) {
    console.error("Error fetching company:", error)
    return NextResponse.json(
      { success: false, error: "Failed to fetch company" },
      { status: 500 }
    )
  }
}

/**
 * PUT /api/superadmin/companies/[id]
 * Update company name and subscription settings
 */
export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth()

    // Only SuperAdmin can update companies
    if (!isSuperAdmin(session)) {
      return NextResponse.json(
        { success: false, error: "Unauthorized - SuperAdmin access required" },
        { status: 403 }
      )
    }

    const { id } = await params;
    const companyId = parseInt(id)
    const body = await req.json()

    // Check if company exists
    const existingCompany = await queryOne(`
      SELECT companies.*, companies.subscriptionId
      FROM companies
      WHERE companies.id = ?
    `, [companyId])

    if (!existingCompany) {
      return NextResponse.json(
        { success: false, error: "Company not found" },
        { status: 404 }
      )
    }

    const {
      name,
      moduleMarketing,
      moduleConvey,
      moduleLitigation,
      moduleAccounts,
      moduleHR,
      maxUsers,
      maxFiles,
      isActive,
    } = body

    // Update company name if provided
    if (name && name !== existingCompany.name) {
      // Check if new name already exists
      const nameExists = await queryOne(
        'SELECT id FROM companies WHERE name = ? AND id != ?',
        [name, companyId]
      )

      if (nameExists) {
        return NextResponse.json(
          { success: false, error: "Company name already exists" },
          { status: 400 }
        )
      }

      await execute(
        'UPDATE companies SET name = ? WHERE id = ?',
        [name, companyId]
      )
    }

    // Update subscription settings
    const subscriptionUpdateData: any = {}

    if (moduleMarketing !== undefined) subscriptionUpdateData.moduleMarketing = moduleMarketing
    if (moduleConvey !== undefined) subscriptionUpdateData.moduleConvey = moduleConvey
    if (moduleLitigation !== undefined) subscriptionUpdateData.moduleLitigation = moduleLitigation
    if (moduleAccounts !== undefined) subscriptionUpdateData.moduleAccounts = moduleAccounts
    if (moduleHR !== undefined) subscriptionUpdateData.moduleHR = moduleHR
    if (maxUsers !== undefined) subscriptionUpdateData.maxUsers = maxUsers
    if (maxFiles !== undefined) subscriptionUpdateData.maxFiles = maxFiles
    if (isActive !== undefined) subscriptionUpdateData.isActive = isActive

    if (Object.keys(subscriptionUpdateData).length > 0) {
      const { sql, params: queryParams } = buildUpdateQuery(
        'subscriptions',
        subscriptionUpdateData,
        { id: existingCompany.subscriptionId }
      )
      await execute(sql, queryParams)
    }

    // Fetch updated company
    const updatedCompanyData = await queryOne(`
      SELECT
        companies.*,
        subscriptions.moduleMarketing AS sub_moduleMarketing,
        subscriptions.moduleConvey AS sub_moduleConvey,
        subscriptions.moduleLitigation AS sub_moduleLitigation,
        subscriptions.moduleAccounts AS sub_moduleAccounts,
        subscriptions.moduleHR AS sub_moduleHR,
        subscriptions.maxUsers AS sub_maxUsers,
        subscriptions.maxFiles AS sub_maxFiles,
        subscriptions.isActive AS sub_isActive,
        (SELECT COUNT(*) FROM users WHERE users.companyId = companies.id) AS userCount,
        (SELECT COUNT(*) FROM clients WHERE clients.companyId = companies.id) AS clientCount
      FROM companies
      INNER JOIN subscriptions ON companies.subscriptionId = subscriptions.id
      WHERE companies.id = ?
    `, [companyId])

    // Transform response
    const companyResponse = {
      id: updatedCompanyData.id,
      name: updatedCompanyData.name,
      subscriptionId: updatedCompanyData.subscriptionId,
      userCount: updatedCompanyData.userCount,
      clientCount: updatedCompanyData.clientCount,
      subscription: {
        moduleMarketing: Boolean(updatedCompanyData.sub_moduleMarketing),
        moduleConvey: Boolean(updatedCompanyData.sub_moduleConvey),
        moduleLitigation: Boolean(updatedCompanyData.sub_moduleLitigation),
        moduleAccounts: Boolean(updatedCompanyData.sub_moduleAccounts),
        moduleHR: Boolean(updatedCompanyData.sub_moduleHR),
        maxUsers: updatedCompanyData.sub_maxUsers,
        maxFiles: updatedCompanyData.sub_maxFiles,
        isActive: Boolean(updatedCompanyData.sub_isActive),
      },
      createdAt: updatedCompanyData.createdAt,
      updatedAt: updatedCompanyData.updatedAt,
    }

    return NextResponse.json({
      success: true,
      data: companyResponse,
      message: "Company updated successfully",
    })
  } catch (error) {
    console.error("Error updating company:", error)
    return NextResponse.json(
      { success: false, error: "Failed to update company" },
      { status: 500 }
    )
  }
}

/**
 * DELETE /api/superadmin/companies/[id]
 * Delete company (cascades to users and subscription)
 */
export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth()

    // Only SuperAdmin can delete companies
    if (!isSuperAdmin(session)) {
      return NextResponse.json(
        { success: false, error: "Unauthorized - SuperAdmin access required" },
        { status: 403 }
      )
    }

    const { id } = await params;
    const companyId = parseInt(id)

    // Check if company exists
    const existingCompany = await queryOne(`
      SELECT
        companies.*,
        (SELECT COUNT(*) FROM users WHERE users.companyId = companies.id) AS userCount,
        (SELECT COUNT(*) FROM clients WHERE clients.companyId = companies.id) AS clientCount
      FROM companies
      WHERE companies.id = ?
    `, [companyId])

    if (!existingCompany) {
      return NextResponse.json(
        { success: false, error: "Company not found" },
        { status: 404 }
      )
    }

    // Warn if company has users or clients
    if (existingCompany.userCount > 0 || existingCompany.clientCount > 0) {
      return NextResponse.json(
        {
          success: false,
          error: `Cannot delete company with existing users (${existingCompany.userCount}) or clients (${existingCompany.clientCount}). Please delete or reassign them first.`,
        },
        { status: 400 }
      )
    }

    // Delete subscription first
    await execute(
      'DELETE FROM subscriptions WHERE id = ?',
      [existingCompany.subscriptionId]
    )

    // Delete company (CASCADE will handle related records)
    await execute(
      'DELETE FROM companies WHERE id = ?',
      [companyId]
    )

    return NextResponse.json({
      success: true,
      message: "Company deleted successfully",
    })
  } catch (error) {
    console.error("Error deleting company:", error)
    return NextResponse.json(
      { success: false, error: "Failed to delete company" },
      { status: 500 }
    )
  }
}
