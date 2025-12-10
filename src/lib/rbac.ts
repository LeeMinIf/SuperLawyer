<<<<<<< HEAD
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
=======
import { Session } from "next-auth";
>>>>>>> 8e34604e690472477f8638f5c76f0a3fbdccb998

// Role-based route mappings
export const ROLE_ROUTES = {
  Admin: "/dashboard/admin",
  Manager: "/dashboard/manager",
  User: "/dashboard/user",
} as const;

// Get default route based on user role
export function getDefaultRoute(role: string): string {
  return ROLE_ROUTES[role as keyof typeof ROLE_ROUTES] || "/dashboard/user";
}

<<<<<<< HEAD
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
=======
// Check if user can access a specific route
export function canAccessRoute(session: Session | null, path: string): boolean {
  if (!session?.user) return false;

  const role = session.user.role;

  // Admin can access everything
  if (role === "Admin") return true;

  // Manager can access manager and user routes
  if (role === "Manager") {
    return path.startsWith("/dashboard/manager") || path.startsWith("/dashboard/user");
>>>>>>> 8e34604e690472477f8638f5c76f0a3fbdccb998
  }

  // Regular users can only access user routes
  if (role === "User") {
    return path.startsWith("/dashboard/user");
  }

  return false;
}

<<<<<<< HEAD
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
=======
// Check if user is admin
>>>>>>> 8e34604e690472477f8638f5c76f0a3fbdccb998
export function isAdmin(session: Session | null): boolean {
  if (!session?.user) return false;
  return session.user.role === "Admin";
}

<<<<<<< HEAD
/**
 * Check if user is Manager
 * Manager has department-level permissions
 * Manager can:
 * - Manage their department's data
 * - Assign tasks within their department
 * - View reports for their department
 * - Cannot manage users or change roles
 */
=======
// Check if user is manager or above
>>>>>>> 8e34604e690472477f8638f5c76f0a3fbdccb998
export function isManager(session: Session | null): boolean {
  if (!session?.user) return false;
  return ["Admin", "Manager"].includes(session.user.role);
}

<<<<<<< HEAD
/**
 * Check if user is regular User (data entry)
 * User can:
 * - Input data in forms
 * - View data in their department
 * - Cannot manage, edit, or delete (limited permissions)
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
=======
// Check if user is regular user
export function isUser(session: Session | null): boolean {
  if (!session?.user) return false;
  return session.user.role === "User";
}

// Get allowed file types based on department
>>>>>>> 8e34604e690472477f8638f5c76f0a3fbdccb998
export function getAllowedFileTypes(session: Session | null): string[] {
  if (!session?.user) return [];

  const department = session.user.department;

<<<<<<< HEAD
  // SuperAdmin and Admin can see all file types
  if (isSuperAdmin(session) || isAdmin(session)) {
    return ["SPA", "LOAN", "POT", "POC", "Litigation", "Developer"]
=======
  // Admin can see all file types
  if (isAdmin(session)) {
    return ["SPA", "LOAN", "POT", "POC", "Litigation", "Developer", "TAT"];
>>>>>>> 8e34604e690472477f8638f5c76f0a3fbdccb998
  }

  // Department-specific file types for Manager and User
  const departmentFileTypes: Record<string, string[]> = {
<<<<<<< HEAD
    "POT/POC": ["POT", "POC", "SPA", "LOAN", "Developer"],
    Convey: ["SPA", "LOAN", "Developer"],
    Litigation: ["Litigation"],
    Marketing: ["SPA", "LOAN", "POT", "POC", "Litigation", "Developer"], // Can see all for lead tracking
    Accounts: ["SPA", "LOAN", "POT", "POC", "Litigation", "Developer"], // Can see all for financial tracking
    "CO TAT": ["SPA", "LOAN", "POT", "POC", "Litigation", "Developer"], // Can see all for TAT monitoring
    HR: ["SPA", "LOAN", "POT", "POC", "Litigation", "Developer"], // Can see all for staff workload
    "Front Desk": ["SPA", "LOAN", "POT", "POC", "Litigation", "Developer"], // Can create all file types via intake form
  }
=======
    Marketing: ["SPA", "LOAN", "POT", "POC", "Litigation", "Developer"],
    "POT/POC": ["POT", "POC"],
    Litigation: ["Litigation"],
    "CO TAT": ["SPA", "LOAN", "POT", "POC", "TAT"],
    Accounts: ["SPA", "LOAN", "POT", "POC", "Litigation", "Developer"],
    HR: ["SPA", "LOAN", "POT", "POC", "Litigation", "Developer"],
  };
>>>>>>> 8e34604e690472477f8638f5c76f0a3fbdccb998

  return departmentFileTypes[department] || [];
}

// Check if user can access a specific module based on subscription
export function canAccessModule(
  session: Session | null,
  module: "marketing" | "pot" | "litigation" | "accounts" | "hr" | "cotat"
): boolean {
  if (!session?.user?.company?.subscription) return false;

<<<<<<< HEAD
  // SuperAdmin and Admin can edit all financial data
  if (isSuperAdmin(session) || isAdmin(session)) return true

  // Accounts Manager can edit financial data
  if (isManager(session) && session.user.department === "Accounts") return true

  // Regular users cannot edit financial data
  return false
=======
  const subscription = session.user.company.subscription;

  const moduleMap = {
    marketing: subscription.moduleMarketing,
    pot: subscription.modulePOT,
    litigation: subscription.moduleLitigation,
    accounts: subscription.moduleAccounts,
    hr: subscription.moduleHR,
    cotat: subscription.moduleCOTAT,
  };

  return moduleMap[module] || false;
>>>>>>> 8e34604e690472477f8638f5c76f0a3fbdccb998
}

// Get role badge color for UI
export function getRoleBadgeColor(role: string): string {
  const colors: Record<string, string> = {
    Admin: "bg-red-100 text-red-800",
    Manager: "bg-blue-100 text-blue-800",
    User: "bg-green-100 text-green-800",
  };

<<<<<<< HEAD
  // SuperAdmin and Admin can delete files
  if (isSuperAdmin(session) || isAdmin(session)) return true

  // Managers can delete files in their department
  if (isManager(session)) return true

  // Regular users cannot delete files
  return false
=======
  return colors[role] || "bg-gray-100 text-gray-800";
>>>>>>> 8e34604e690472477f8638f5c76f0a3fbdccb998
}

// Get department badge color for UI
export function getDepartmentBadgeColor(department: string): string {
  const colors: Record<string, string> = {
    Marketing: "bg-green-100 text-green-800",
    "POT/POC": "bg-purple-100 text-purple-800",
    Litigation: "bg-red-100 text-red-800",
    "CO TAT": "bg-orange-100 text-orange-800",
    Accounts: "bg-yellow-100 text-yellow-800",
    HR: "bg-blue-100 text-blue-800",
  };

<<<<<<< HEAD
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
 * Managers and above can edit, regular Users can only create
 */
export function canEditData(session: Session | null): boolean {
  if (!session) return false

  // SuperAdmin, Admin, and Manager can edit data
  if (isSuperAdmin(session) || isAdmin(session) || isManager(session)) return true

  // Regular users can only create (input) data, not edit
  return false
}

/**
 * Check if user can only create data (data entry role)
 */
export function isDataEntryOnly(session: Session | null): boolean {
  if (!session) return false

  // Regular User role is data entry only
  return isUser(session)
=======
  return colors[department] || "bg-gray-100 text-gray-800";
>>>>>>> 8e34604e690472477f8638f5c76f0a3fbdccb998
}

// Get role display name
export function getRoleDisplayName(role: string): string {
  const names: Record<string, string> = {
    Admin: "Admin",
    Manager: "Manager",
    User: "User",
  };

  return names[role] || role;
}

// Get accessible navigation items based on role
export function getAccessibleRoutes(session: Session | null) {
  if (!session?.user) return [];

  const role = session.user.role;

  // Define navigation structure
  const routes = {
    admin: [
      { href: "/dashboard/admin", label: "Admin Panel", icon: "shield" },
      { href: "/dashboard/admin/users", label: "User Management", icon: "users" },
      { href: "/dashboard/admin/departments", label: "Departments", icon: "building" },
      { href: "/dashboard/admin/settings", label: "Settings", icon: "settings" },
    ],
    manager: [
      { href: "/dashboard/manager", label: "Manager Dashboard", icon: "layout-dashboard" },
      { href: "/dashboard/manager/team", label: "My Team", icon: "users" },
      { href: "/dashboard/manager/reports", label: "Reports", icon: "file-text" },
    ],
    user: [
      { href: "/dashboard/user", label: "Dashboard", icon: "home" },
      { href: "/dashboard/user/my-files", label: "My Files", icon: "folder" },
      { href: "/dashboard/user/tasks", label: "Tasks", icon: "check-square" },
    ],
    shared: [
      { href: "/dashboard/files", label: "Files", icon: "folder" },
      { href: "/dashboard/clients", label: "Clients", icon: "users" },
      { href: "/dashboard/stages", label: "Stages", icon: "list" },
    ],
  };

  // Return routes based on role
  if (role === "Admin") {
    return [...routes.admin, ...routes.shared];
  }

  if (role === "Manager") {
    return [...routes.manager, ...routes.shared];
  }

<<<<<<< HEAD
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
=======
  return [...routes.user, ...routes.shared];
>>>>>>> 8e34604e690472477f8638f5c76f0a3fbdccb998
}
