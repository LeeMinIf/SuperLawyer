/**
 * API Utility Functions
 * Reusable helpers for API routes to maintain consistency across the application
 */

import { NextResponse } from "next/server"
import { auth } from "@/lib/auth"

/**
 * Standard success response format
 * @param data - The data to return
 * @param message - Optional success message
 * @returns NextResponse with standardized format
 */
export function successResponse(data: any, message?: string) {
  return NextResponse.json({
    success: true,
    data,
    message: message || "Operation successful",
  })
}

/**
 * Standard error response format
 * @param error - Error message
 * @param status - HTTP status code (default: 400)
 * @returns NextResponse with error format
 */
export function errorResponse(error: string, status = 400) {
  return NextResponse.json(
    {
      success: false,
      error,
    },
    { status }
  )
}

/**
 * Require authentication for API routes
 * Throws error if user is not authenticated
 * @param req - Request object (optional, for future use)
 * @returns Session object with user data
 */
export async function requireAuth(req?: Request) {
  const session = await auth()

  if (!session || !session.user) {
    throw new Error("Unauthorized - Please log in")
  }

  return session
}

/**
 * Check if user has required role
 * @param session - User session
 * @param allowedRoles - Array of allowed roles
 * @returns true if user has permission
 */
export function hasRole(session: any, allowedRoles: string[]) {
  if (!session?.user?.role) {
    return false
  }

  return allowedRoles.includes(session.user.role)
}

/**
 * Check if user belongs to required department
 * @param session - User session
 * @param allowedDepartments - Array of allowed departments
 * @returns true if user belongs to department
 */
export function hasDepartment(session: any, allowedDepartments: string[]) {
  if (!session?.user?.department) {
    return false
  }

  return allowedDepartments.includes(session.user.department)
}

/**
 * Require specific role (throws error if not authorized)
 * @param session - User session
 * @param allowedRoles - Array of allowed roles
 */
export function requireRole(session: any, allowedRoles: string[]) {
  if (!hasRole(session, allowedRoles)) {
    throw new Error("Forbidden - Insufficient permissions")
  }
}

/**
 * Require specific department (throws error if not authorized)
 * @param session - User session
 * @param allowedDepartments - Array of allowed departments
 */
export function requireDepartment(session: any, allowedDepartments: string[]) {
  if (!hasDepartment(session, allowedDepartments)) {
    throw new Error("Forbidden - Department access denied")
  }
}

/**
 * Parse pagination parameters from URL
 * @param searchParams - URL search parameters
 * @returns Pagination object with page and limit
 */
export function parsePagination(searchParams: URLSearchParams) {
  const page = parseInt(searchParams.get("page") || "1")
  const limit = parseInt(searchParams.get("limit") || "20")

  return {
    page: page > 0 ? page : 1,
    limit: limit > 0 && limit <= 100 ? limit : 20,
  }
}

/**
 * Parse filter parameters from URL
 * @param searchParams - URL search parameters
 * @returns Filter object
 */
export function parseFilters(searchParams: URLSearchParams) {
  const filters: Record<string, any> = {}

  // Common filters
  const fileType = searchParams.get("fileType")
  const fileStatus = searchParams.get("fileStatus")
  const department = searchParams.get("department")
  const search = searchParams.get("search")
  const pic = searchParams.get("pic")

  console.log('[parseFilters] Raw params:', {
    fileType,
    fileStatus,
    department,
    search,
    pic,
  })

  if (fileType) filters.fileType = fileType
  if (fileStatus) filters.fileStatus = fileStatus
  if (department) filters.department = department
  if (search) filters.search = search
  if (pic) filters.pic = pic

  console.log('[parseFilters] Resulting filters:', filters)

  return filters
}

/**
 * Handle API errors consistently
 * @param error - Error object
 * @returns NextResponse with appropriate error message and status
 */
export function handleApiError(error: any) {
  console.error("API Error:", error)

  // Handle known error types
  if (error.message === "Unauthorized - Please log in") {
    return errorResponse(error.message, 401)
  }

  if (error.message.startsWith("Forbidden")) {
    return errorResponse(error.message, 403)
  }

  // Prisma errors
  if (error.code === "P2002") {
    return errorResponse("Record already exists", 409)
  }

  if (error.code === "P2025") {
    return errorResponse("Record not found", 404)
  }

  // Generic error
  return errorResponse(
    error.message || "Internal server error",
    error.status || 500
  )
}
