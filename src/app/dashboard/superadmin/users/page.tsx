/**
 * SuperAdmin - Users Dashboard
 * View and manage all users across all companies
 * Only accessible by SuperAdmin (RUBIX staff)
 */

import { auth } from "@/lib/auth"
import { redirect } from "next/navigation"
import { isSuperAdmin } from "@/lib/rbac"
import { prisma } from "@/lib/prisma"
import UserManagementClient from "./UserManagementClient"

export default async function SuperAdminUsersPage() {
  const session = await auth()

  // Check if user is SuperAdmin
  if (!isSuperAdmin(session)) {
    redirect("/dashboard")
  }

  // Fetch all users with company info
  const users = await prisma.user.findMany({
    include: {
      company: {
        select: {
          id: true,
          name: true,
        },
      },
    },
    orderBy: {
      createdAt: "desc",
    },
  })

  // Fetch all companies for the filter dropdown
  const companies = await prisma.company.findMany({
    select: {
      id: true,
      name: true,
    },
    orderBy: {
      name: "asc",
    },
  })

  // Remove passwords from users data
  const usersData = users.map((user) => ({
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    department: user.department,
    isActive: user.isActive,
    companyId: user.companyId,
    company: user.company,
    createdAt: user.createdAt.toISOString(),
    updatedAt: user.updatedAt.toISOString(),
  }))

  return (
    <UserManagementClient users={usersData} companies={companies} />
  )
}
