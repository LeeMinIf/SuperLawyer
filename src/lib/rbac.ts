/**
 * Role-Based Access Control (RBAC) Utilities
 * Helper functions to check user permissions and module access
 *
 * ROLE HIERARCHY (6 Roles):
 * 1. SuperAdmin - RUBIX staff only, full system control across all companies
 * 2. Admin - Company-level admin, can manage users/roles and view all departments
 * 3. Partner - Managing Partner/Boss, READ-ONLY firm-wide visibility (no departmentId)
 * 4. Manager - Department-level management, can manage their department
 * 5. PIC - Person In Charge, handles individual files (assigned files only)
 * 6. User - Data entry staff, can only input data in forms
 *
 * DEPARTMENT STRUCTURE (5 Departments):
 * 1. HR - Human Resources
 * 2. Marketing - Client acquisition & lead generation
 * 3. Accounts - Financial management
 * 4. Conveyancing - Property transactions (SPA, LOAN, POT, POC, Developer) + CO TAT compliance
 * 5. Litigation - Court cases & legal disputes
 */

import { Session } from "next-auth"

/**
 * Check if user can access a specific module
 * Note: This is a simplified version. For full module checking,
 * fetch subscription data from the database.
 */
export function canAccessModule(
  session: Session | null,
  module: "marketing" | "convey" | "litigation" | "accounts" | "hr"
): boolean {
  if (!session?.user) return false

  // SuperAdmin can access all modules across all companies
  if (isSuperAdmin(session)) return true

  // Admin can access all modules within their company
  if (isAdmin(session)) return true

  // Manager and PIC can access their department's module
  if (isManager(session) || isPIC(session)) {
    const departmentModuleMap: Record<string, string[]> = {
      Marketing: ["marketing"],
      Conveyancing: ["convey"], // Includes SPA, LOAN, POT, POC, Developer + CO TAT
      Litigation: ["litigation"],
      Accounts: ["accounts"],
      HR: ["hr"],
      "Front Desk": ["convey", "litigation"], // Can access all modules for data entry
    }
    const allowedModules = departmentModuleMap[session.user.department] ?? []
    return allowedModules.includes(module)
  }

  // User (data entry) - Front Desk can access all modules for file creation
  const departmentModuleMap: Record<string, string[]> = {
    Marketing: ["marketing"],
    Conveyancing: ["convey"], // Includes SPA, LOAN, POT, POC, Developer + CO TAT
    Litigation: ["litigation"],
    Accounts: ["accounts"],
    HR: ["hr"],
    "Front Desk": ["marketing", "convey", "litigation", "accounts", "hr"], // Can create files for all departments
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
 * Check if user is Partner (Managing Partner / Boss)
 * Partner has READ-ONLY access to all company data
 * Partner can:
 * - View ALL departments (firm-wide visibility)
 * - View ALL file types (no filtering)
 * - View KPIs, financial metrics, and performance reports
 * - Download board reports (PDF export)
 * - Monitor risks and compliance issues
 * Partner CANNOT:
 * - Edit files, stages, or financial data
 * - Manage users or roles
 * - Set KPI thresholds
 * - Assign PICs or tasks
 *
 * Note: Partner has no departmentId (NULL) - not assigned to any department
 */
export function isPartner(session: Session | null): boolean {
  return session?.user?.role === "Partner"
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
 * Check if user is PIC (Person In Charge)
 * PIC handles individual files assigned to them
 * PIC can:
 * - View files assigned to them (pic = their name)
 * - Edit their assigned files
 * - Update stages for their files
 * - Cannot delete files or manage users
 */
export function isPIC(session: Session | null): boolean {
  return session?.user?.role === "PIC"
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

  // Department-specific file types for Manager, PIC, and User
  const departmentFileTypes: Record<string, string[]> = {
    Conveyancing: ["SPA", "LOAN", "POT", "POC", "Developer"], // Conveyancing handles all property files + CO TAT
    Litigation: ["Litigation"],
    Marketing: ["SPA", "LOAN", "POT", "POC", "Litigation", "Developer"], // Can see all for lead tracking
    Accounts: ["SPA", "LOAN", "POT", "POC", "Litigation", "Developer"], // Can see all for financial tracking
    HR: ["SPA", "LOAN", "POT", "POC", "Litigation", "Developer"], // Can see all for staff workload
    "Front Desk": ["SPA", "LOAN", "POT", "POC", "Litigation", "Developer"], // Data entry for all file types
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

  // SuperAdmin and Admin can update all stages
  if (isSuperAdmin(session) || isAdmin(session)) return true

  // Conveyancing department can update all conveyancing stages (includes CO TAT monitoring)
  if (session.user.department === "Conveyancing") return true

  // Manager, PIC, and User can update their department's stages
  return isManager(session) || isPIC(session) || isUser(session)
}

/**
 * Check if user can view the stage list (read-only access)
 * PICs can view stages but cannot create/edit/delete them
 */
export function canViewStageList(session: Session | null): boolean {
  if (!session) return false

  // SuperAdmin, Admin, Manager can view and manage
  if (isSuperAdmin(session) || isAdmin(session) || isManager(session)) return true

  // PIC can VIEW stage list (read-only)
  if (isPIC(session)) return true

  // Regular users (Front Desk) cannot view stage management
  return false
}

/**
 * Check if user can manage stages (create/edit/delete)
 * Only Admin and Manager have this permission
 */
export function canManageStages(session: Session | null): boolean {
  if (!session) return false

  // SuperAdmin and Admin can manage all stages
  if (isSuperAdmin(session) || isAdmin(session)) return true

  // Managers can manage their department's stages
  if (isManager(session)) return true

  // PICs and Users cannot manage stages (only view/update on files)
  return false
}

/**
 * Get stage categories user can update based on department
 */
export function getAllowedStageCategories(session: Session | null): string[] {
  if (!session) return []

  // SuperAdmin and Admin can update all stages
  if (isSuperAdmin(session) || isAdmin(session)) {
    return ["CONVEYANCING", "POT_POC", "CIVIL_SYARIAH", "SMALL_ESTATE", "ORDER_FOR_SALE", "LETTER_OF_DEMAND"]
  }

  // Department-specific stage categories (updated to match requirements)
  const departmentStages: Record<string, string[]> = {
    Conveyancing: ["CONVEYANCING", "POT_POC"], // Handles Conveyancing and POT/POC files only
    Litigation: ["CIVIL_SYARIAH", "SMALL_ESTATE", "ORDER_FOR_SALE", "LETTER_OF_DEMAND"], // Handles all litigation categories
    Marketing: [], // Marketing doesn't update stages
    Accounts: [], // Accounts doesn't update stages
    HR: [], // HR doesn't update stages
  }

  return departmentStages[session.user.department] ?? []
}

/**
 * Get allowed stage categories based on file type for a specific department
 * This is used to filter stages in file management based on the file type
 */
export function getStagesCategoriesByFileType(fileType: string, department: string): string[] {
  // For Conveyancing department
  if (department === "Conveyancing") {
    // Map file types to their allowed stage categories
    const fileTypeStageMap: Record<string, string[]> = {
      "SPA": ["CONVEYANCING"],
      "LOAN": ["CONVEYANCING"],
      "Developer": ["CONVEYANCING"],
      "POT": ["POT_POC"],
      "POC": ["POT_POC"],
      "POT&POC": ["POT_POC"],
    }

    return fileTypeStageMap[fileType] ?? []
  }

  // For Litigation department
  if (department === "Litigation") {
    if (fileType === "Litigation") {
      return ["CIVIL_SYARIAH", "SMALL_ESTATE", "ORDER_FOR_SALE", "LETTER_OF_DEMAND"]
    }
  }

  return []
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

  // Partner (Managing Partner) can view all files within their company (READ-ONLY)
  if (isPartner(session)) return true

  // These departments can view all files (cross-department visibility)
  const allAccessDepartments = ["Marketing", "Accounts", "Conveyancing", "HR"]

  // Managers in these departments can view all files
  // Note: Conveyancing includes CO TAT monitoring (TAT compliance tracking)
  if (isManager(session) && allAccessDepartments.includes(session.user.department)) {
    return true
  }

  // PIC can only view files assigned to them (pic = their name)
  if (isPIC(session)) {
    return false // Will be filtered by pic field in queries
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
 * All authenticated users (SuperAdmin, Admin, Manager, PIC, User) can create files
 */
export function canCreateFile(session: Session | null): boolean {
  if (!session) return false

  // All roles can create files (SuperAdmin, Admin, Manager, PIC, User)
  return isSuperAdmin(session) || isAdmin(session) || isManager(session) || isPIC(session) || isUser(session)
}

/**
 * Check if user can edit files
 * All authenticated users can edit files (SuperAdmin, Admin, Manager, PIC, User)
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

  // Role-specific widgets
  if (isSuperAdmin(session)) {
    widgets.push("total-users", "total-companies", "system-health")
    return widgets
  }

  // Department-specific widgets
  switch (session.user.department) {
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
    case "Conveyancing":
      widgets.push(
        "conveyancing-files-progress",
        "pot-poc-stages",
        "tat-compliance", // CO TAT monitoring
        "overdue-stages",
        "bottleneck-analysis"
      )
      break
    case "Litigation":
      widgets.push("active-court-cases", "upcoming-court-dates")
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

  // Conveyancing Module (includes POT/POC + CO TAT)
  if (dept === "Conveyancing" || isAdmin(session)) {
    items.push(
      { label: "SPA Files", href: "/dashboard/spa-files", icon: "FileText", module: "convey" },
      { label: "LOAN Files", href: "/dashboard/loan-files", icon: "DollarSign", module: "convey" },
      { label: "POT Files", href: "/dashboard/pot-files", icon: "Home", module: "convey" },
      { label: "POC Files", href: "/dashboard/poc-files", icon: "Home", module: "convey" },
      { label: "TAT Monitoring", href: "/dashboard/tat-monitoring", icon: "TrendingUp", module: "convey" },
      { label: "Stage Timeline", href: "/dashboard/stage-timeline", icon: "GitBranch", module: "convey" }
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
