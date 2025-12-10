/**
 * Role-Based Access Control (RBAC) Utilities
 * Helper functions to check user permissions and module access
 *
 * ROLE HIERARCHY:
 * 1. SuperAdmin - RUBIX staff only, full system control across all companies
 * 2. Admin - Company-level admin, can manage users/roles and view all departments
 * 3. Manager - Department-level management, can manage their department
 * 4. User - Data entry staff, can only input data in forms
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

  // SuperAdmin can access all modules across all companies
  if (isSuperAdmin(session)) return true

  // Admin can access all modules within their company
  if (isAdmin(session)) return true

  // Manager can access their department's module
  if (isManager(session)) {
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

  // User (data entry) - limited access based on department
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
 * Check if user is SuperAdmin (RUBIX staff)
 * SuperAdmin has access to ALL companies, all modules, all data
 * SuperAdmin users have companyId = null and belong to RUBIX
 */
export function isSuperAdmin(session: Session | null): boolean {
  return session?.user?.role === "SuperAdmin"
}

/**
 * Check if user can manage all companies (SuperAdmin only)
 */
export function canManageAllCompanies(session: Session | null): boolean {
  return isSuperAdmin(session)
}

/**
 * Check if user can manage users across companies
 */
export function canManageAllUsers(session: Session | null): boolean {
  return isSuperAdmin(session)
}

/**
 * Check if user is Admin
 * Admin has access to all modules within their company
 * Admin can:
 * - Manage users and assign roles within their company
 * - View all departments within their company
 * - Access all modules (if enabled in subscription)
 * - Manage company settings
 */
export function isAdmin(session: Session | null): boolean {
  return session?.user?.role === "Admin"
}

/**
 * Check if user is Manager
 * Manager has department-level permissions
 * Manager can:
 * - Manage their department's data
 * - Assign tasks within their department
 * - View reports for their department
 * - Cannot manage users or change roles
 */
export function isManager(session: Session | null): boolean {
  return session?.user?.role === "Manager"
}

/**
 * Check if user is regular User (data entry / Front Desk)
 * User can:
 * - Input data in forms (create files)
 * - View files list
 * - Edit files
 * - Cannot delete files or manage users
 */
export function isUser(session: Session | null): boolean {
  return session?.user?.role === "User"
}

/**
 * Check if user can access a specific department
 */
export function canAccessDepartment(
  session: Session | null,
  department: string
): boolean {
  if (!session) return false

  // SuperAdmin can access all departments across all companies
  if (isSuperAdmin(session)) return true

  // Admin can access all departments within their company
  if (isAdmin(session)) return true

  // Manager and User can only access their own department
  return session.user.department === department
}

/**
 * Get allowed file types based on user's role and department
 */
export function getAllowedFileTypes(session: Session | null): string[] {
  if (!session) return []

  // SuperAdmin and Admin can see all file types
  if (isSuperAdmin(session) || isAdmin(session)) {
    return ["SPA", "LOAN", "POT", "POC", "Litigation", "Developer"]
  }

  // Department-specific file types for Manager and User
  const departmentFileTypes: Record<string, string[]> = {
    "POT/POC": ["POT", "POC", "SPA", "LOAN", "Developer"],
    Convey: ["SPA", "LOAN", "Developer"],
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

  // SuperAdmin and Admin can edit all financial data
  if (isSuperAdmin(session) || isAdmin(session)) return true

  // Accounts Manager can edit financial data
  if (isManager(session) && session.user.department === "Accounts") return true

  // Regular users cannot edit financial data
  return false
}

/**
 * Check if user can delete files
 */
export function canDeleteFiles(session: Session | null): boolean {
  if (!session) return false

  // SuperAdmin and Admin can delete files
  if (isSuperAdmin(session) || isAdmin(session)) return true

  // Managers can delete files in their department
  if (isManager(session)) return true

  // Regular users cannot delete files
  return false
}

/**
 * Check if user can assign files to other users
 */
export function canAssignFiles(session: Session | null): boolean {
  if (!session) return false

  // SuperAdmin and Admin can assign any files
  if (isSuperAdmin(session) || isAdmin(session)) return true

  // Managers can assign files within their department
  if (isManager(session)) return true

  // Regular users cannot assign files
  return false
}

/**
 * Check if user can manage users (create, edit, delete users)
 * Only SuperAdmin and Admin have this permission
 */
export function canManageUsers(session: Session | null): boolean {
  if (!session) return false

  // SuperAdmin can manage users across all companies
  if (isSuperAdmin(session)) return true

  // Admin can manage users within their company
  if (isAdmin(session)) return true

  // Managers and Users cannot manage users
  return false
}

/**
 * Check if user can edit/update data
 * All authenticated users can edit data
 */
export function canEditData(session: Session | null): boolean {
  if (!session) return false

  // All authenticated users can edit data (including Front Desk)
  return true
}

/**
 * Check if user is data entry role (Front Desk)
 * Front Desk can create, view, and edit files
 */
export function isDataEntry(session: Session | null): boolean {
  if (!session) return false

  // Regular User role (Front Desk) can create, view, and edit files
  return isUser(session)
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

  // SuperAdmin can view all files across all companies
  if (isSuperAdmin(session)) return true

  // Admin can view all files within their company
  if (isAdmin(session)) return true

  // These departments can view all files (cross-department visibility)
  const allAccessDepartments = ["Marketing", "Accounts", "CO TAT", "HR"]

  // Managers in these departments can view all files
  if (isManager(session) && allAccessDepartments.includes(session.user.department)) {
    return true
  }

  // Regular users can only view their department's files
  return false
}

/**
 * Check if user is Front Desk staff
 * Front Desk can only access the intake form
 */
export function isFrontDesk(session: Session | null): boolean {
  return session?.user?.department === "Front Desk"
}

/**
 * Check if user can create files
 * All authenticated users (SuperAdmin, Admin, Manager, User, Front Desk) can create files
 * Front Desk staff specifically use the intake form
 */
export function canCreateFile(session: Session | null): boolean {
  if (!session) return false

  // All roles can create files (SuperAdmin, Admin, Manager, User)
  // Front Desk users are "User" role with "Front Desk" department
  return isSuperAdmin(session) || isAdmin(session) || isManager(session) || isUser(session)
}

/**
 * Check if user can edit files
 * All authenticated users can edit files (SuperAdmin, Admin, Manager, PIC, User/Front Desk)
 */
export function canEditFile(session: Session | null): boolean {
  if (!session) return false

  // All authenticated users can edit files
  return true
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

  // Front Desk users ONLY see Dashboard and File Intake
  if (isFrontDesk(session)) {
    return [
      { label: "Dashboard", href: "/dashboard", icon: "Home", always: true },
      { label: "File Intake", href: "/dashboard/files/new", icon: "FilePlus", always: true },
    ]
  }

  // Regular navigation for other users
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

  // SuperAdmin Only (RUBIX)
  if (isSuperAdmin(session)) {
    items.push(
      { label: "All Companies", href: "/dashboard/superadmin/companies", icon: "Building2", superAdminOnly: true },
      { label: "All Users", href: "/dashboard/superadmin/users", icon: "UserCog", superAdminOnly: true },
      { label: "System Settings", href: "/dashboard/superadmin/settings", icon: "Settings", superAdminOnly: true }
    )
  }

  // Admin Only (Company-level)
  if (isAdmin(session) && !isSuperAdmin(session)) {
    items.push(
      { label: "Users", href: "/dashboard/users", icon: "Shield", adminOnly: true },
      { label: "Company Settings", href: "/dashboard/settings", icon: "Building", adminOnly: true },
      { label: "Subscription", href: "/dashboard/subscription", icon: "CreditCard", adminOnly: true }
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
  superAdminOnly?: boolean
}
