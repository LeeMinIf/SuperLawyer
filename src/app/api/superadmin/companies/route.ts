/**
 * SuperAdmin API - Company Management
 * GET /api/superadmin/companies - List all companies
 * POST /api/superadmin/companies - Create new company with subscription
 * Only accessible by SuperAdmin (RUBIX staff)
 */

import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { isSuperAdmin } from "@/lib/rbac"

/**
 * GET /api/superadmin/companies
 * Fetch all companies with their subscription details and user counts
 */
export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    // Only SuperAdmin can access
    if (!isSuperAdmin(session)) {
      return NextResponse.json(
        { success: false, error: "Unauthorized - SuperAdmin access required" },
        { status: 403 }
      )
    }

    // Fetch all companies with subscription and user count
    const companies = await prisma.company.findMany({
      include: {
        subscription: true,
        _count: {
          select: {
            users: true,
            clients: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    })

    // Transform data for frontend
    const companiesData = companies.map((company) => ({
      id: company.id,
      name: company.name,
      subscriptionId: company.subscriptionId,
      userCount: company._count.users,
      clientCount: company._count.clients,
      subscription: {
        moduleMarketing: company.subscription.moduleMarketing,
        modulePOT: company.subscription.modulePOT,
        moduleConvey: company.subscription.moduleConvey,
        moduleLitigation: company.subscription.moduleLitigation,
        moduleAccounts: company.subscription.moduleAccounts,
        moduleHR: company.subscription.moduleHR,
        moduleCOTAT: company.subscription.moduleCOTAT,
        maxUsers: company.subscription.maxUsers,
        maxFiles: company.subscription.maxFiles,
        isActive: company.subscription.isActive,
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
    const session = await getServerSession(authOptions)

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
      modulePOT,
      moduleConvey,
      moduleLitigation,
      moduleAccounts,
      moduleHR,
      moduleCOTAT,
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
    const existingCompany = await prisma.company.findFirst({
      where: { name },
    })

    if (existingCompany) {
      return NextResponse.json(
        { success: false, error: "Company name already exists" },
        { status: 400 }
      )
    }

    // Create subscription first
    const subscription = await prisma.subscription.create({
      data: {
        moduleMarketing: moduleMarketing ?? false,
        modulePOT: modulePOT ?? false,
        moduleConvey: moduleConvey ?? false,
        moduleLitigation: moduleLitigation ?? false,
        moduleAccounts: moduleAccounts ?? false,
        moduleHR: moduleHR ?? false,
        moduleCOTAT: moduleCOTAT ?? false,
        maxUsers: maxUsers ?? 5,
        maxFiles: maxFiles ?? 1000,
        isActive: isActive ?? true,
      },
    })

    // Create company linked to subscription
    const newCompany = await prisma.company.create({
      data: {
        name,
        subscriptionId: subscription.id,
      },
      include: {
        subscription: true,
        _count: {
          select: {
            users: true,
            clients: true,
          },
        },
      },
    })

    // Transform response
    const companyResponse = {
      id: newCompany.id,
      name: newCompany.name,
      subscriptionId: newCompany.subscriptionId,
      userCount: newCompany._count.users,
      clientCount: newCompany._count.clients,
      subscription: {
        moduleMarketing: newCompany.subscription.moduleMarketing,
        modulePOT: newCompany.subscription.modulePOT,
        moduleConvey: newCompany.subscription.moduleConvey,
        moduleLitigation: newCompany.subscription.moduleLitigation,
        moduleAccounts: newCompany.subscription.moduleAccounts,
        moduleHR: newCompany.subscription.moduleHR,
        moduleCOTAT: newCompany.subscription.moduleCOTAT,
        maxUsers: newCompany.subscription.maxUsers,
        maxFiles: newCompany.subscription.maxFiles,
        isActive: newCompany.subscription.isActive,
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
