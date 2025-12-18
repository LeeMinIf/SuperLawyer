/**
 * RBAC (Role-Based Access Control) Middleware
 * Production-grade permission system for Super Lawyer System
 *
 * @module rbac-middleware
 * @description Provides middleware functions for protecting API routes and checking permissions
 */

import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';

/**
 * User roles in order of hierarchy (lowest to highest)
 */
export const ROLES = {
  USER: 'User',
  PIC: 'PIC',
  MANAGER: 'Manager',
  ADMIN: 'Admin',
  SUPERADMIN: 'SuperAdmin',
} as const;

export type UserRole = (typeof ROLES)[keyof typeof ROLES];

/**
 * Role hierarchy for permission checking
 * Lower index = lower privilege
 */
const ROLE_HIERARCHY: UserRole[] = [
  ROLES.USER,
  ROLES.PIC,
  ROLES.MANAGER,
  ROLES.ADMIN,
  ROLES.SUPERADMIN,
];

/**
 * Check if a role has sufficient privileges
 * @param userRole - The user's current role
 * @param requiredRole - The minimum required role
 * @returns True if user has sufficient privileges
 */
export function hasRole(userRole: string, requiredRole: UserRole): boolean {
  const userLevel = ROLE_HIERARCHY.indexOf(userRole as UserRole);
  const requiredLevel = ROLE_HIERARCHY.indexOf(requiredRole);

  if (userLevel === -1 || requiredLevel === -1) {
    return false;
  }

  return userLevel >= requiredLevel;
}

/**
 * Check if user has any of the specified roles
 * @param userRole - The user's current role
 * @param allowedRoles - Array of allowed roles
 * @returns True if user has one of the allowed roles
 */
export function hasAnyRole(userRole: string, allowedRoles: UserRole[]): boolean {
  return allowedRoles.includes(userRole as UserRole);
}

/**
 * Middleware to require authentication
 * Returns session if authenticated, throws 401 if not
 */
export async function requireAuth() {
  const session = await auth();

  if (!session?.user) {
    throw new UnauthorizedError('Authentication required');
  }

  return session;
}

/**
 * Middleware to require specific role(s)
 * @param allowedRoles - Array of roles allowed to access this resource
 * @example
 * const session = await requireRole([ROLES.ADMIN, ROLES.SUPERADMIN]);
 */
export async function requireRole(allowedRoles: UserRole[]) {
  const session = await requireAuth();

  if (!hasAnyRole(session.user.role, allowedRoles)) {
    throw new ForbiddenError(
      `Insufficient permissions. Required: ${allowedRoles.join(' or ')}`
    );
  }

  return session;
}

/**
 * Middleware to require minimum role level
 * @param minimumRole - Minimum role required
 * @example
 * const session = await requireMinimumRole(ROLES.MANAGER);
 */
export async function requireMinimumRole(minimumRole: UserRole) {
  const session = await requireAuth();

  if (!hasRole(session.user.role, minimumRole)) {
    throw new ForbiddenError(
      `Insufficient permissions. Minimum role required: ${minimumRole}`
    );
  }

  return session;
}

/**
 * Middleware to require company isolation (non-SuperAdmin users must have companyId)
 */
export async function requireCompanyAccess() {
  const session = await requireAuth();

  if (session.user.role !== ROLES.SUPERADMIN && !session.user.companyId) {
    throw new ForbiddenError('Access denied: No company association');
  }

  return session;
}

/**
 * Verify user belongs to the specified company
 * @param session - User session
 * @param companyId - Company ID to check
 * @throws ForbiddenError if user doesn't belong to company (unless SuperAdmin)
 */
export function verifyCompanyAccess(
  session: any,
  companyId: number | string
): void {
  // SuperAdmin can access all companies
  if (session.user.role === ROLES.SUPERADMIN) {
    return;
  }

  const userCompanyId = parseInt(session.user.companyId as string);
  const targetCompanyId = typeof companyId === 'string' ? parseInt(companyId) : companyId;

  if (userCompanyId !== targetCompanyId) {
    throw new ForbiddenError('Access denied: Company mismatch');
  }
}

/**
 * Verify user can modify another user (role-based)
 * Users can only modify users with equal or lower role levels
 * @param modifierRole - Role of the user making the modification
 * @param targetRole - Role of the user being modified
 * @throws ForbiddenError if modification not allowed
 */
export function verifyRoleModificationPermission(
  modifierRole: string,
  targetRole: string
): void {
  const modifierLevel = ROLE_HIERARCHY.indexOf(modifierRole as UserRole);
  const targetLevel = ROLE_HIERARCHY.indexOf(targetRole as UserRole);

  if (modifierLevel === -1 || targetLevel === -1) {
    throw new ForbiddenError('Invalid role');
  }

  if (modifierLevel < targetLevel) {
    throw new ForbiddenError(
      'Cannot modify user with higher privilege level'
    );
  }
}

/**
 * Custom error classes for RBAC
 */
export class UnauthorizedError extends Error {
  constructor(message: string = 'Unauthorized') {
    super(message);
    this.name = 'UnauthorizedError';
  }
}

export class ForbiddenError extends Error {
  constructor(message: string = 'Forbidden') {
    super(message);
    this.name = 'ForbiddenError';
  }
}

/**
 * Error handler for API routes
 * Converts RBAC errors to proper HTTP responses
 * @param error - Error object
 * @returns NextResponse with appropriate status code
 */
export function handleRBACError(error: unknown): NextResponse {
  console.error('RBAC Error:', error);

  if (error instanceof UnauthorizedError) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 401 }
    );
  }

  if (error instanceof ForbiddenError) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 403 }
    );
  }

  // Generic error
  return NextResponse.json(
    { success: false, error: 'Internal server error' },
    { status: 500 }
  );
}

/**
 * Logging utility for RBAC events
 * @param action - Action being performed
 * @param userId - User performing the action
 * @param details - Additional details
 */
export function logRBACEvent(
  action: string,
  userId: number | string,
  details?: Record<string, any>
) {
  const timestamp = new Date().toISOString();
  const logEntry = {
    timestamp,
    action,
    userId,
    ...details,
  };

  // In production, send to logging service (e.g., CloudWatch, Sentry)
  console.log('[RBAC Event]', JSON.stringify(logEntry));

  // TODO: Implement database logging to activity_logs table
  // await execute('INSERT INTO activity_logs (userId, action, details) VALUES (?, ?, ?)', [userId, action, JSON.stringify(details)]);
}

/**
 * Wrapper for API route handlers with RBAC protection
 * @param handler - API route handler function
 * @param options - RBAC options (required roles, etc.)
 * @example
 * export const GET = withRBAC(
 *   async (req, session) => {
 *     // Your handler code
 *   },
 *   { roles: [ROLES.ADMIN, ROLES.SUPERADMIN] }
 * );
 */
export function withRBAC(
  handler: (req: NextRequest, session: any, params?: any) => Promise<NextResponse>,
  options?: {
    roles?: UserRole[];
    minimumRole?: UserRole;
    requireCompany?: boolean;
  }
) {
  return async (
    req: NextRequest,
    context?: { params: Promise<any> }
  ): Promise<NextResponse> => {
    try {
      // Authenticate user
      let session = await requireAuth();

      // Check role requirements
      if (options?.roles) {
        session = await requireRole(options.roles);
      } else if (options?.minimumRole) {
        session = await requireMinimumRole(options.minimumRole);
      }

      // Check company access requirement
      if (options?.requireCompany) {
        session = await requireCompanyAccess();
      }

      // Resolve params if context is provided
      const params = context?.params ? await context.params : undefined;

      // Log RBAC event
      logRBACEvent('API_ACCESS', session.user.id, {
        path: req.nextUrl.pathname,
        method: req.method,
        role: session.user.role,
      });

      // Call the handler
      return await handler(req, session, params);
    } catch (error) {
      return handleRBACError(error);
    }
  };
}

/**
 * Utility to check if current user is admin or superadmin
 * @param session - User session
 * @returns True if user is admin or superadmin
 */
export function isAdmin(session: any): boolean {
  return hasAnyRole(session.user.role, [ROLES.ADMIN, ROLES.SUPERADMIN]);
}

/**
 * Utility to check if current user is superadmin
 * @param session - User session
 * @returns True if user is superadmin
 */
export function isSuperAdmin(session: any): boolean {
  return session.user.role === ROLES.SUPERADMIN;
}
