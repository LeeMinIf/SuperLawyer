/**
 * SuperAdmin API - Company Management (Single Company)
 * GET /api/superadmin/companies/[id] - Get company by ID
 * PUT /api/superadmin/companies/[id] - Update company and subscription
 * DELETE /api/superadmin/companies/[id] - Delete company
 * Only accessible by SuperAdmin (RUBIX staff)
 */

import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { isSuperAdmin } from "@/lib/rbac"

/**
 * GET /api/superadmin/companies/[id]
 * Fetch a single company by ID with subscription details
 */
export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)

    // Only SuperAdmin can access
    if (!isSuperAdmin(session)) {
      return NextResponse.json(
        { success: false, error: "Unauthorized - SuperAdmin access required" },
        { status: 403 }
      )
    }

    const companyId = parseInt(params.id)

    const company = await prisma.company.findUnique({
      where: { id: companyId },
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

    if (!company) {
      return NextResponse.json(
        { success: false, error: "Company not found" },
        { status: 404 }
      )
    }

    // Transform response
    const companyData = {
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
    }

    return NextResponse.json({
      success: true,
      data: companyData,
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
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)

    // Only SuperAdmin can update companies
    if (!isSuperAdmin(session)) {
      return NextResponse.json(
        { success: false, error: "Unauthorized - SuperAdmin access required" },
        { status: 403 }
      )
    }

    const companyId = parseInt(params.id)
    const body = await req.json()

    // Check if company exists
    const existingCompany = await prisma.company.findUnique({
      where: { id: companyId },
      include: { subscription: true },
    })

    if (!existingCompany) {
      return NextResponse.json(
        { success: false, error: "Company not found" },
        { status: 404 }
      )
    }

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

    // Update company name if provided
    if (name && name !== existingCompany.name) {
      // Check if new name already exists
      const nameExists = await prisma.company.findFirst({
        where: {
          name,
          id: { not: companyId },
        },
      })

      if (nameExists) {
        return NextResponse.json(
          { success: false, error: "Company name already exists" },
          { status: 400 }
        )
      }

      await prisma.company.update({
        where: { id: companyId },
        data: { name },
      })
    }

    // Update subscription settings
    const subscriptionUpdateData: any = {}

    if (moduleMarketing !== undefined) subscriptionUpdateData.moduleMarketing = moduleMarketing
    if (modulePOT !== undefined) subscriptionUpdateData.modulePOT = modulePOT
    if (moduleConvey !== undefined) subscriptionUpdateData.moduleConvey = moduleConvey
    if (moduleLitigation !== undefined) subscriptionUpdateData.moduleLitigation = moduleLitigation
    if (moduleAccounts !== undefined) subscriptionUpdateData.moduleAccounts = moduleAccounts
    if (moduleHR !== undefined) subscriptionUpdateData.moduleHR = moduleHR
    if (moduleCOTAT !== undefined) subscriptionUpdateData.moduleCOTAT = moduleCOTAT
    if (maxUsers !== undefined) subscriptionUpdateData.maxUsers = maxUsers
    if (maxFiles !== undefined) subscriptionUpdateData.maxFiles = maxFiles
    if (isActive !== undefined) subscriptionUpdateData.isActive = isActive

    if (Object.keys(subscriptionUpdateData).length > 0) {
      await prisma.subscription.update({
        where: { id: existingCompany.subscriptionId },
        data: subscriptionUpdateData,
      })
    }

    // Fetch updated company
    const updatedCompany = await prisma.company.findUnique({
      where: { id: companyId },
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
      id: updatedCompany!.id,
      name: updatedCompany!.name,
      subscriptionId: updatedCompany!.subscriptionId,
      userCount: updatedCompany!._count.users,
      clientCount: updatedCompany!._count.clients,
      subscription: {
        moduleMarketing: updatedCompany!.subscription.moduleMarketing,
        modulePOT: updatedCompany!.subscription.modulePOT,
        moduleConvey: updatedCompany!.subscription.moduleConvey,
        moduleLitigation: updatedCompany!.subscription.moduleLitigation,
        moduleAccounts: updatedCompany!.subscription.moduleAccounts,
        moduleHR: updatedCompany!.subscription.moduleHR,
        moduleCOTAT: updatedCompany!.subscription.moduleCOTAT,
        maxUsers: updatedCompany!.subscription.maxUsers,
        maxFiles: updatedCompany!.subscription.maxFiles,
        isActive: updatedCompany!.subscription.isActive,
      },
      createdAt: updatedCompany!.createdAt,
      updatedAt: updatedCompany!.updatedAt,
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
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)

    // Only SuperAdmin can delete companies
    if (!isSuperAdmin(session)) {
      return NextResponse.json(
        { success: false, error: "Unauthorized - SuperAdmin access required" },
        { status: 403 }
      )
    }

    const companyId = parseInt(params.id)

    // Check if company exists
    const existingCompany = await prisma.company.findUnique({
      where: { id: companyId },
      include: {
        _count: {
          select: {
            users: true,
            clients: true,
          },
        },
      },
    })

    if (!existingCompany) {
      return NextResponse.json(
        { success: false, error: "Company not found" },
        { status: 404 }
      )
    }

    // Warn if company has users or clients
    if (existingCompany._count.users > 0 || existingCompany._count.clients > 0) {
      return NextResponse.json(
        {
          success: false,
          error: `Cannot delete company with existing users (${existingCompany._count.users}) or clients (${existingCompany._count.clients}). Please delete or reassign them first.`,
        },
        { status: 400 }
      )
    }

    // Delete subscription first (if not cascaded)
    await prisma.subscription.delete({
      where: { id: existingCompany.subscriptionId },
    })

    // Delete company
    await prisma.company.delete({
      where: { id: companyId },
    })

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
