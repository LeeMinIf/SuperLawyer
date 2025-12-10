/**
 * SuperAdmin - Companies Dashboard
 * View and manage all companies in the system
 * Only accessible by SuperAdmin (RUBIX staff)
 */

import { auth } from "@/lib/auth"
import { redirect } from "next/navigation"
import { isSuperAdmin } from "@/lib/rbac"
import { prisma } from "@/lib/prisma"
import CompanyManagementClient from "./CompanyManagementClient"

export default async function SuperAdminCompaniesPage() {
  const session = await auth()

  // Check if user is SuperAdmin
  if (!isSuperAdmin(session)) {
    redirect("/dashboard")
  }

  // Fetch all companies with subscription and counts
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

  // Transform data for client component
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
    createdAt: company.createdAt.toISOString(),
    updatedAt: company.updatedAt.toISOString(),
  }))

  return <CompanyManagementClient companies={companiesData} />
}
