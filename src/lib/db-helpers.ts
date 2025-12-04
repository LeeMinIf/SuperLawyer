/**
 * Database Query Helpers
 * Reusable Prisma query patterns for consistent data access
 */

import { Prisma } from "@prisma/client"

/**
 * Add company filter for multi-tenant isolation
 * Ensures users only see data from their company
 * @param companyId - Company ID from session
 * @returns Prisma where clause
 */
export function withCompanyFilter(companyId: number) {
  return {
    where: {
      companyId,
    },
  }
}

/**
 * Add pagination to query
 * @param page - Page number (1-indexed)
 * @param limit - Items per page
 * @returns Prisma pagination object
 */
export function withPagination(page: number, limit: number) {
  return {
    skip: (page - 1) * limit,
    take: limit,
  }
}

/**
 * Get file type filter based on department
 * Implements department-based file filtering per RBAC rules
 * @param department - User's department
 * @returns Prisma where clause for file types
 */
export function getFileTypeFilter(department: string) {
  switch (department) {
    case "Litigation":
      return { fileType: "Litigation" }

    case "POT/POC":
      return {
        fileType: {
          in: ["POT", "POC"],
        },
      }

    // Marketing, Accounts, HR, CO TAT see all file types
    default:
      return {}
  }
}

/**
 * Get stage category filter based on department
 * @param department - User's department
 * @returns Prisma where clause for stage categories
 */
export function getStageCategoryFilter(department: string) {
  switch (department) {
    case "POT/POC":
      return { category: "POT" }

    case "Litigation":
      return { category: "Litigation" }

    case "CO TAT":
      return {} // CO TAT can access all stages

    default:
      return {}
  }
}

/**
 * Build search filter for files
 * @param search - Search term
 * @returns Prisma where clause with OR conditions
 */
export function buildFileSearchFilter(search: string) {
  if (!search) return {}

  return {
    OR: [
      { refNumber: { contains: search, mode: "insensitive" as Prisma.QueryMode } },
      { pic: { contains: search, mode: "insensitive" as Prisma.QueryMode } },
      { fileStatus: { contains: search, mode: "insensitive" as Prisma.QueryMode } },
      { fileFrom: { contains: search, mode: "insensitive" as Prisma.QueryMode } },
      { client: { name: { contains: search, mode: "insensitive" as Prisma.QueryMode } } },
    ],
  }
}

/**
 * Build search filter for clients
 * @param search - Search term
 * @returns Prisma where clause with OR conditions
 */
export function buildClientSearchFilter(search: string) {
  if (!search) return {}

  return {
    OR: [
      { name: { contains: search, mode: "insensitive" as Prisma.QueryMode } },
      { nric: { contains: search, mode: "insensitive" as Prisma.QueryMode } },
      { phone: { contains: search, mode: "insensitive" as Prisma.QueryMode } },
    ],
  }
}

/**
 * Standard file includes for API responses
 * Include related data commonly needed when fetching files
 */
export const fileIncludes = {
  client: true,
  property: true,
  financial: true,
  fileStages: {
    include: {
      stage: true,
    },
    orderBy: {
      createdAt: "desc" as Prisma.SortOrder,
    },
  },
}

/**
 * Standard client includes for API responses
 */
export const clientIncludes = {
  _count: {
    select: {
      files: true,
    },
  },
}

/**
 * Calculate pagination metadata
 * @param total - Total number of records
 * @param page - Current page
 * @param limit - Items per page
 * @returns Pagination metadata
 */
export function getPaginationMeta(total: number, page: number, limit: number) {
  const totalPages = Math.ceil(total / limit)

  return {
    total,
    page,
    limit,
    totalPages,
    hasNextPage: page < totalPages,
    hasPrevPage: page > 1,
  }
}

/**
 * Combine filters for file queries
 * @param companyId - Company ID
 * @param department - User department
 * @param filters - Additional filters
 * @returns Combined Prisma where clause
 */
export function combineFileFilters(
  companyId: number,
  department: string,
  filters: {
    fileType?: string
    fileStatus?: string
    department?: string
    search?: string
  }
) {
  const where: any = {
    client: {
      companyId, // Company isolation through client relationship
    },
  }

  // Add department-based file type filter
  const departmentFilter = getFileTypeFilter(department)
  Object.assign(where, departmentFilter)

  // Add specific filters
  if (filters.fileType) {
    where.fileType = filters.fileType
  }

  if (filters.fileStatus) {
    where.fileStatus = filters.fileStatus
  }

  if (filters.department) {
    where.department = filters.department
  }

  // Add search filter
  if (filters.search) {
    const searchFilter = buildFileSearchFilter(filters.search)
    where.AND = searchFilter.OR ? [searchFilter] : []
  }

  return where
}
