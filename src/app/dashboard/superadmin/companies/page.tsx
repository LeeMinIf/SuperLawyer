/**
 * SuperAdmin - Companies Dashboard
 * View and manage all companies in the system
 * Only accessible by SuperAdmin (RUBIX staff)
 */

import { auth } from "@/lib/auth"
import { redirect } from "next/navigation"
import { isSuperAdmin } from "@/lib/rbac"
import { query } from "@/lib/db"
import CompanyManagementClient from "./CompanyManagementClient"

export default async function SuperAdminCompaniesPage() {
  const session = await auth()

  // Check if user is SuperAdmin
  if (!isSuperAdmin(session)) {
    redirect("/dashboard")
  }

  // Fetch all companies with their subscriptions and counts
  const companies = await query(`
    SELECT
      c.id,
      c.name,
      c.subscriptionId,
      c.createdAt,
      c.updatedAt,
      s.moduleMarketing,
      s.moduleConvey,
      s.moduleLitigation,
      s.moduleAccounts,
      s.moduleHR,
      s.maxUsers,
      s.maxFiles,
      s.isActive as subscriptionActive,
      (SELECT COUNT(*) FROM users WHERE companyId = c.id) as userCount,
      (SELECT COUNT(*) FROM clients WHERE companyId = c.id) as clientCount
    FROM companies c
    INNER JOIN subscriptions s ON c.subscriptionId = s.id
    ORDER BY c.name
  `)

  // Transform data for client component
  const companiesData = companies.map((company: any) => ({
    id: company.id,
    name: company.name,
    subscriptionId: company.subscriptionId,
    userCount: company.userCount || 0,
    clientCount: company.clientCount || 0,
    subscription: {
      moduleMarketing: company.moduleMarketing,
      moduleConvey: company.moduleConvey,
      moduleLitigation: company.moduleLitigation,
      moduleAccounts: company.moduleAccounts,
      moduleHR: company.moduleHR,
      maxUsers: company.maxUsers,
      maxFiles: company.maxFiles,
      isActive: company.subscriptionActive,
    },
    createdAt: new Date(company.createdAt).toISOString(),
    updatedAt: new Date(company.updatedAt).toISOString(),
  }))

  return <CompanyManagementClient companies={companiesData} />
}
