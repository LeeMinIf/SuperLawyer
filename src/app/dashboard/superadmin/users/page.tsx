/**
 * SuperAdmin - Users Dashboard
 * View and manage all users across all companies
 * Only accessible by SuperAdmin (RUBIX staff)
 */

import { auth } from "@/lib/auth"
import { redirect } from "next/navigation"
import { isSuperAdmin } from "@/lib/rbac"
import { query } from "@/lib/db"
import UserManagementClient from "./UserManagementClient"

export default async function SuperAdminUsersPage() {
  const session = await auth()

  // Check if user is SuperAdmin
  if (!isSuperAdmin(session)) {
    redirect("/dashboard")
  }

  // Fetch all users across all companies (excluding SuperAdmin users)
  const users = await query(`
    SELECT
      u.id,
      u.email,
      u.name,
      u.role,
      u.isActive,
      u.companyId,
      u.departmentId,
      u.createdAt,
      u.updatedAt,
      c.name as companyName,
      d.name as departmentName
    FROM users u
    LEFT JOIN companies c ON u.companyId = c.id
    LEFT JOIN departments d ON u.departmentId = d.id
    WHERE u.role != 'SuperAdmin'
    ORDER BY u.createdAt DESC
  `)

  // Fetch all companies for the dropdown
  const companies = await query(`
    SELECT
      c.id,
      c.name,
      c.subscriptionId,
      s.isActive as subscriptionActive,
      s.maxUsers,
      (SELECT COUNT(*) FROM users WHERE companyId = c.id) as userCount
    FROM companies c
    INNER JOIN subscriptions s ON c.subscriptionId = s.id
    ORDER BY c.name
  `)

  // Transform users data for client component
  const usersData = users.map((user: any) => ({
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    department: user.departmentName || null,
    isActive: user.isActive,
    companyId: user.companyId,
    company: user.companyName ? { id: user.companyId, name: user.companyName } : null,
    createdAt: new Date(user.createdAt).toISOString(),
    updatedAt: new Date(user.updatedAt).toISOString(),
  }))

  return (
    <UserManagementClient users={usersData} companies={companies} />
  )
}
