import { Session } from "next-auth";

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

// Check if user can access a specific route
export function canAccessRoute(session: Session | null, path: string): boolean {
  if (!session?.user) return false;

  const role = session.user.role;

  // Admin can access everything
  if (role === "Admin") return true;

  // Manager can access manager and user routes
  if (role === "Manager") {
    return path.startsWith("/dashboard/manager") || path.startsWith("/dashboard/user");
  }

  // Regular users can only access user routes
  if (role === "User") {
    return path.startsWith("/dashboard/user");
  }

  return false;
}

// Check if user is admin
export function isAdmin(session: Session | null): boolean {
  if (!session?.user) return false;
  return session.user.role === "Admin";
}

// Check if user is manager or above
export function isManager(session: Session | null): boolean {
  if (!session?.user) return false;
  return ["Admin", "Manager"].includes(session.user.role);
}

// Check if user is regular user
export function isUser(session: Session | null): boolean {
  if (!session?.user) return false;
  return session.user.role === "User";
}

// Get allowed file types based on department
export function getAllowedFileTypes(session: Session | null): string[] {
  if (!session?.user) return [];

  const department = session.user.department;

  // Admin can see all file types
  if (isAdmin(session)) {
    return ["SPA", "LOAN", "POT", "POC", "Litigation", "Developer", "TAT"];
  }

  // Department-specific file types
  const departmentFileTypes: Record<string, string[]> = {
    Marketing: ["SPA", "LOAN", "POT", "POC", "Litigation", "Developer"],
    "POT/POC": ["POT", "POC"],
    Litigation: ["Litigation"],
    "CO TAT": ["SPA", "LOAN", "POT", "POC", "TAT"],
    Accounts: ["SPA", "LOAN", "POT", "POC", "Litigation", "Developer"],
    HR: ["SPA", "LOAN", "POT", "POC", "Litigation", "Developer"],
  };

  return departmentFileTypes[department] || [];
}

// Check if user can access a specific module based on subscription
export function canAccessModule(
  session: Session | null,
  module: "marketing" | "pot" | "litigation" | "accounts" | "hr" | "cotat"
): boolean {
  if (!session?.user?.company?.subscription) return false;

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
}

// Get role badge color for UI
export function getRoleBadgeColor(role: string): string {
  const colors: Record<string, string> = {
    Admin: "bg-red-100 text-red-800",
    Manager: "bg-blue-100 text-blue-800",
    User: "bg-green-100 text-green-800",
  };

  return colors[role] || "bg-gray-100 text-gray-800";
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

  return colors[department] || "bg-gray-100 text-gray-800";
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

  return [...routes.user, ...routes.shared];
}
