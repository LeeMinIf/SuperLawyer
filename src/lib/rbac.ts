/**
 * Role-Based Access Control (RBAC) Utilities
 * Helper functions to check user permissions and module access
 */

import { Session } from "next-auth"

/**
 * Check if user can access a specific module
 * Note: This is a simplified version. For full module checking,
 * fetch subscription data from the database.
 */
export function canAccessModule(
  session: Session | null,
  module: "marketing" | "pot" | "convey" | "litigation" | "accounts" | "hr" | "cotat"
): boolean {
  if (!session?.user) return false

  // SuperAdmin and Admin can access all modules
  if (isSuperAdmin(session) || isAdmin(session)) return true

  // For now, allow access based on department
  // In production, you should fetch subscription data from database
  const departmentModuleMap: Record<string, string[]> = {
    Marketing: ["marketing"],
    "POT/POC": ["pot"],
    Convey: ["convey"],
    Litigation: ["litigation"],
    Accounts: ["accounts"],
    HR: ["hr"],
    "CO TAT": ["cotat"],
  }

  const allowedModules = departmentModuleMap[session.user.department] ?? []
  return allowedModules.includes(module)
}

/**
 * Check if user is SuperAdmin
 * SuperAdmin has access to ALL companies, all modules, all data
 */
export function isSuperAdmin(session: Session | null): boolean {
  return session?.user?.role === "SuperAdmin"
}

/**
 * Check if user is Admin
 * Admin has access to all modules within their company
 */
export function isAdmin(session: Session | null): boolean {
  return session?.user?.role === "Admin"
}

/**
 * Check if user is Manager
 */
export function isManager(session: Session | null): boolean {
  return session?.user?.role === "Manager"
}

/**
 * Check if user can access a specific department
 */
export function canAccessDepartment(
  session: Session | null,
  department: string
): boolean {
  if (!session) return false

  // SuperAdmin and Admin can access all departments
  if (isSuperAdmin(session) || isAdmin(session)) return true

  // Users can only access their own department
  return session.user.department === department
}

/**
 * Get allowed file types based on user's department
 */
export function getAllowedFileTypes(session: Session | null): string[] {
  if (!session) return []

  // Admin can see all file types
  if (isAdmin(session)) {
    return ["SPA", "LOAN", "POT", "POC", "Litigation", "Developer"]
  }

  // Department-specific file types
  const departmentFileTypes: Record<string, string[]> = {
    "POT/POC": ["POT", "POC", "SPA", "LOAN", "Developer"],
    Litigation: ["Litigation"],
    Marketing: ["SPA", "LOAN", "POT", "POC", "Litigation", "Developer"], // Can see all for lead tracking
    Accounts: ["SPA", "LOAN", "POT", "POC", "Litigation", "Developer"], // Can see all for financial tracking
    "CO TAT": ["SPA", "LOAN", "POT", "POC", "Litigation", "Developer"], // Can see all for TAT monitoring
    HR: ["SPA", "LOAN", "POT", "POC", "Litigation", "Developer"], // Can see all for staff workload
    "Front Desk": ["SPA", "LOAN", "POT", "POC", "Litigation", "Developer"], // Can create all file types via intake form
  }

  return departmentFileTypes[session.user.department] ?? []
}

/**
 * Check if user can edit financial data
 */
export function canEditFinancial(session: Session | null): boolean {
  if (!session) return false

  // Admin can edit
  if (isAdmin(session)) return true

  // Only Accounts department can edit financial data
  return session.user.department === "Accounts"
}

/**
 * Check if user can delete files
 */
export function canDeleteFiles(session: Session | null): boolean {
  if (!session) return false

  // Only Admin and Managers can delete
  return isAdmin(session) || isManager(session)
}

/**
 * Check if user can assign files to other users
 */
export function canAssignFiles(session: Session | null): boolean {
  if (!session) return false

  // Admin, Managers, and Marketing can assign files
  return (
    isAdmin(session) ||
    isManager(session) ||
    session.user.department === "Marketing"
  )
}

/**
 * Check if user can update file stages
 */
export function canUpdateStages(session: Session | null): boolean {
  if (!session) return false

  // Admin can update all stages
  if (isAdmin(session)) return true

  // CO TAT can update all stages
  if (session.user.department === "CO TAT") return true

  // Department users can only update their own department's stages
  return true
}

/**
 * Get stage categories user can update based on department
 */
export function getAllowedStageCategories(session: Session | null): string[] {
  if (!session) return []

  // Admin and CO TAT can update all stages
  if (isAdmin(session) || session.user.department === "CO TAT") {
    return ["SE", "OFS", "LOD", "POT", "TAT", "Litigation"]
  }

  // Department-specific stage categories
  const departmentStages: Record<string, string[]> = {
    "POT/POC": ["SE", "OFS", "LOD", "POT"],
    Litigation: ["Litigation"],
    Marketing: ["SE"], // Only search-related stages
  }

  return departmentStages[session.user.department] ?? []
}

/**
 * Check if user can view all files or only their department's files
 */
export function canViewAllFiles(session: Session | null): boolean {
  if (!session) return false

  // Admin can view all
  if (isAdmin(session)) return true

  // These departments can view all files
  const allAccessDepartments = ["Marketing", "Accounts", "CO TAT", "HR"]
  return allAccessDepartments.includes(session.user.department)
}

/**
 * Check if user is Front Desk staff
 * Front Desk can only access the intake form
 */
export function isFrontDesk(session: Session | null): boolean {
  return session?.user?.department === "Front Desk"
}

/**
 * Get dashboard widgets based on user's role and department
 */
export function getDashboardWidgets(session: Session | null): string[] {
  if (!session) return []

  const widgets: string[] = ["total-files", "recent-files"]

  // Department-specific widgets
  switch (session.user.department) {
    case "Admin":
      widgets.push("total-users", "total-companies", "system-health")
      break
    case "Marketing":
      widgets.push("lead-conversion", "file-sources", "introducer-performance")
      break
    case "Accounts":
      widgets.push(
        "total-revenue",
        "outstanding-payments",
        "payment-collection-rate"
      )
      break
    case "POT/POC":
      widgets.push("pot-files-progress", "title-perfection-stages")
      break
    case "Litigation":
      widgets.push("active-court-cases", "upcoming-court-dates")
      break
    case "CO TAT":
      widgets.push("tat-compliance", "overdue-stages", "bottleneck-analysis")
      break
    case "HR":
      widgets.push("staff-performance", "workload-distribution")
      break
    case "Front Desk":
      // Front Desk only sees intake form, no widgets
      return []
  }

  return widgets
}

/**
 * Get navigation menu items based on user's role and department
 * Note: For full subscription-based navigation, fetch subscription data from database
 */
export function getNavigationItems(session: Session | null): NavigationItem[] {
  if (!session) return []

  const items: NavigationItem[] = [
    { label: "Dashboard", href: "/dashboard", icon: "Home", always: true },
    { label: "Files", href: "/dashboard/files", icon: "FileText", always: true },
    { label: "Clients", href: "/dashboard/clients", icon: "Users", always: true },
  ]

  // Department-based navigation (simplified)
  // In production, fetch subscription data to enable/disable modules
  const dept = session.user.department

  // Marketing Module
  if (dept === "Marketing" || isAdmin(session)) {
    items.push(
      { label: "Leads", href: "/dashboard/leads", icon: "UserPlus", module: "marketing" },
      { label: "Introducers", href: "/dashboard/introducers", icon: "Users", module: "marketing" }
    )
  }

  // POT/POC Module
  if (dept === "POT/POC" || isAdmin(session)) {
    items.push(
      { label: "POT Files", href: "/dashboard/pot-files", icon: "Home", module: "pot" },
      { label: "POC Files", href: "/dashboard/poc-files", icon: "Home", module: "pot" }
    )
  }

  // Litigation Module
  if (dept === "Litigation" || isAdmin(session)) {
    items.push(
      { label: "Court Cases", href: "/dashboard/court-cases", icon: "Scale", module: "litigation" },
      { label: "Court Calendar", href: "/dashboard/court-dates", icon: "Calendar", module: "litigation" }
    )
  }

  // Accounts Module
  if (dept === "Accounts" || isAdmin(session)) {
    items.push(
      { label: "Quotations", href: "/dashboard/quotations", icon: "DollarSign", module: "accounts" },
      { label: "Invoices", href: "/dashboard/invoices", icon: "Receipt", module: "accounts" },
      { label: "Payments", href: "/dashboard/payments", icon: "CreditCard", module: "accounts" }
    )
  }

  // HR Module
  if (dept === "HR" || isAdmin(session)) {
    items.push(
      { label: "Staff", href: "/dashboard/staff", icon: "Users", module: "hr" },
      { label: "Attendance", href: "/dashboard/attendance", icon: "Clock", module: "hr" }
    )
  }

  // CO TAT Module
  if (dept === "CO TAT" || isAdmin(session)) {
    items.push(
      { label: "TAT Monitoring", href: "/dashboard/tat-monitoring", icon: "TrendingUp", module: "cotat" },
      { label: "Stage Timeline", href: "/dashboard/stage-timeline", icon: "GitBranch", module: "cotat" }
    )
  }

  // Admin Only
  if (isAdmin(session)) {
    items.push(
      { label: "Users", href: "/dashboard/users", icon: "Shield", adminOnly: true },
      { label: "Companies", href: "/dashboard/companies", icon: "Building", adminOnly: true },
      { label: "Subscriptions", href: "/dashboard/subscriptions", icon: "CreditCard", adminOnly: true }
    )
  }

  return items
}

interface NavigationItem {
  label: string
  href: string
  icon: string
  always?: boolean
  module?: string
  adminOnly?: boolean
}
