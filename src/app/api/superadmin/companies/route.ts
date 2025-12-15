/**
 * SuperAdmin API - Company Management
 * GET /api/superadmin/companies - List all companies
 * POST /api/superadmin/companies - Create new company with subscription
 * Only accessible by SuperAdmin (RUBIX staff)
 */

import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { query, insert, beginTransaction } from "@/lib/db"
import { isSuperAdmin } from "@/lib/rbac"

/**
 * GET /api/superadmin/companies
 * Fetch all companies with their subscription details and user counts
 */
export async function GET(req: NextRequest) {
  try {
    const session = await auth()

    // Only SuperAdmin can access
    if (!isSuperAdmin(session)) {
      return NextResponse.json(
        { success: false, error: "Unauthorized - SuperAdmin access required" },
        { status: 403 }
      )
    }

    // Fetch all companies with subscription and user count
    const companies = await query(`
      SELECT
        companies.*,
        subscriptions.moduleMarketing,
        subscriptions.moduleConvey,
        subscriptions.moduleLitigation,
        subscriptions.moduleAccounts,
        subscriptions.moduleHR,
        subscriptions.maxUsers,
        subscriptions.maxFiles,
        subscriptions.isActive as subscriptionIsActive,
        (SELECT COUNT(*) FROM users WHERE users.companyId = companies.id) as userCount,
        (SELECT COUNT(*) FROM clients WHERE clients.companyId = companies.id) as clientCount
      FROM companies
      INNER JOIN subscriptions ON companies.subscriptionId = subscriptions.id
      ORDER BY companies.createdAt DESC
    `)

    // Transform data for frontend
    const companiesData = companies.map((company: any) => ({
      id: company.id,
      name: company.name,
      subscriptionId: company.subscriptionId,
      userCount: company.userCount,
      clientCount: company.clientCount,
      subscription: {
        moduleMarketing: company.moduleMarketing,
        moduleConvey: company.moduleConvey,
        moduleLitigation: company.moduleLitigation,
        moduleAccounts: company.moduleAccounts,
        moduleHR: company.moduleHR,
        maxUsers: company.maxUsers,
        maxFiles: company.maxFiles,
        isActive: company.subscriptionIsActive,
      },
      createdAt: company.createdAt,
      updatedAt: company.updatedAt,
    }))

    return NextResponse.json({
      success: true,
      data: companiesData,
      total: companiesData.length,
    })
  } catch (error) {
    console.error("Error fetching companies:", error)
    return NextResponse.json(
      { success: false, error: "Failed to fetch companies" },
      { status: 500 }
    )
  }
}

/**
 * POST /api/superadmin/companies
 * Create a new company with subscription settings
 */
export async function POST(req: NextRequest) {
  try {
    const session = await auth()

    // Only SuperAdmin can access
    if (!isSuperAdmin(session)) {
      return NextResponse.json(
        { success: false, error: "Unauthorized - SuperAdmin access required" },
        { status: 403 }
      )
    }

    const body = await req.json()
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

    // Validate required fields
    if (!name) {
      return NextResponse.json(
        { success: false, error: "Company name is required" },
        { status: 400 }
      )
    }

    // Check if company name already exists
    const existingCompanies = await query(
      'SELECT * FROM companies WHERE name = ?',
      [name]
    )

    if (existingCompanies.length > 0) {
      return NextResponse.json(
        { success: false, error: "Company name already exists" },
        { status: 400 }
      )
    }

    // Create subscription and company in a transaction
    const tx = await beginTransaction()
    let companyId: number

    try {
      // Create subscription first
      const subscriptionId = await tx.insert(`
        INSERT INTO subscriptions (
          moduleMarketing, moduleConvey, moduleLitigation,
          moduleAccounts, moduleHR, maxUsers, maxFiles, isActive
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `, [
        moduleMarketing ?? false,
        moduleConvey ?? false,
        moduleLitigation ?? false,
        moduleAccounts ?? false,
        moduleHR ?? false,
        maxUsers ?? 5,
        maxFiles ?? 1000,
        isActive ?? true
      ])

      // Create company linked to subscription
      companyId = await tx.insert(
        'INSERT INTO companies (name, subscriptionId) VALUES (?, ?)',
        [name, subscriptionId]
      )

      await tx.commit()
    } catch (txError) {
      await tx.rollback()
      throw txError
    }

      // Fetch the created company with subscription details
      const newCompanies = await query(`
        SELECT
          companies.*,
          subscriptions.moduleMarketing,
          subscriptions.moduleConvey,
          subscriptions.moduleLitigation,
          subscriptions.moduleAccounts,
          subscriptions.moduleHR,
          subscriptions.maxUsers,
          subscriptions.maxFiles,
          subscriptions.isActive as subscriptionIsActive
        FROM companies
        INNER JOIN subscriptions ON companies.subscriptionId = subscriptions.id
        WHERE companies.id = ?
      `, [companyId])

      const newCompany = newCompanies[0]

      // Transform response
      const companyResponse = {
        id: newCompany.id,
        name: newCompany.name,
        subscriptionId: newCompany.subscriptionId,
        userCount: 0,
        clientCount: 0,
        subscription: {
          moduleMarketing: newCompany.moduleMarketing,
          moduleConvey: newCompany.moduleConvey,
          moduleLitigation: newCompany.moduleLitigation,
          moduleAccounts: newCompany.moduleAccounts,
          moduleHR: newCompany.moduleHR,
          maxUsers: newCompany.maxUsers,
          maxFiles: newCompany.maxFiles,
          isActive: newCompany.subscriptionIsActive,
        },
        createdAt: newCompany.createdAt,
        updatedAt: newCompany.updatedAt,
      }

    return NextResponse.json({
      success: true,
      data: companyResponse,
      message: "Company created successfully",
    })
  } catch (error) {
    console.error("Error creating company:", error)
    return NextResponse.json(
      { success: false, error: "Failed to create company" },
      { status: 500 }
    )
  }
}
