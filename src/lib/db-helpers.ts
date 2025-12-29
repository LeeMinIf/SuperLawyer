/**
 * Database Query Helpers (Native SQL)
 * Reusable SQL query patterns for consistent data access
 * Replaces Prisma-based db-helpers.ts
 */

/**
 * Add company filter for multi-tenant isolation (SQL WHERE clause)
 * Ensures users only see data from their company
 * @param companyId - Company ID from session
 * @param tableAlias - Table alias (e.g., 'clients', 'files')
 * @returns SQL WHERE clause string
 */
export function withCompanyFilter(companyId: number, tableAlias: string = ''): string {
  const prefix = tableAlias ? `${tableAlias}.` : ''
  return `${prefix}companyId = ${companyId}`
}

/**
 * Add pagination to query (SQL LIMIT/OFFSET)
 * @param page - Page number (1-indexed)
 * @param limit - Items per page
 * @returns Object with limit and offset values
 */
export function withPagination(page: number, limit: number) {
  return {
    limit,
    offset: (page - 1) * limit,
  }
}

/**
 * Get pagination metadata
 * @param total - Total number of items
 * @param page - Current page
 * @param limit - Items per page
 * @returns Pagination metadata object
 */
export function getPaginationMeta(total: number, page: number, limit: number) {
  return {
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit),
    hasMore: page * limit < total,
  }
}

/**
 * Get file type filter based on department (SQL WHERE clause)
 * Implements department-based file filtering per RBAC rules
 * @param department - User's department
 * @param tableAlias - Table alias (default: 'files')
 * @returns Object with SQL clause and parameters
 */
export function getFileTypeFilter(department: string, tableAlias: string = 'files'): {
  sql: string
  params: string[]
} {
  const prefix = tableAlias ? `${tableAlias}.` : ''

  switch (department) {
    case "Litigation":
      return {
        sql: `${prefix}fileType = ?`,
        params: ["Litigation"],
      }

    case "Conveyancing":
      // Conveyancing handles all property-related files + TAT monitoring
      return {
        sql: `${prefix}fileType IN (?, ?, ?, ?, ?)`,
        params: ["SPA", "LOAN", "POT", "POC", "Developer"],
      }

    default:
      // Other departments see all file types
      return {
        sql: "1=1",
        params: [],
      }
  }
}

/**
 * Combine multiple WHERE conditions for file queries
 * Handles company isolation, department filtering, and user filters
 * @param companyId - Company ID (null for SuperAdmin)
 * @param department - User department
 * @param filters - Additional user filters
 * @param isSuperAdmin - Whether user is SuperAdmin
 * @returns Object with SQL WHERE clause and parameters
 */
export function combineFileFilters(
  companyId: number | null,
  department: string,
  filters: Record<string, any>,
  isSuperAdmin: boolean = false
): { sql: string; params: any[] } {
  const whereParts: string[] = []
  const params: any[] = []

  // Exclude deleted files (files in Recycle Bin)
  whereParts.push('files.deletedAt IS NULL')

  // Company isolation (skip for SuperAdmin)
  if (!isSuperAdmin && companyId) {
    whereParts.push('clients.companyId = ?')
    params.push(companyId)
  }

  // Department-based file type filtering
  if (!isSuperAdmin && department) {
    const departmentFilter = getFileTypeFilter(department, 'files')
    if (departmentFilter.sql !== '1=1') {
      whereParts.push(departmentFilter.sql)
      params.push(...departmentFilter.params)
    }
  }

  // User-provided filters
  if (filters.fileType) {
    whereParts.push('files.fileType = ?')
    params.push(filters.fileType)
  }

  if (filters.fileStatus) {
    whereParts.push('files.fileStatus = ?')
    params.push(filters.fileStatus)
  }

  if (filters.department) {
    whereParts.push('files.department = ?')
    params.push(filters.department)
  }

  if (filters.search) {
    whereParts.push('(files.refNumber LIKE ? OR users.name LIKE ? OR clients.name LIKE ?)')
    const searchTerm = `%${filters.search}%`
    params.push(searchTerm, searchTerm, searchTerm)
  }

  if (filters.year) {
    whereParts.push('files.year = ?')
    params.push(filters.year)
  }

  if (filters.clientId) {
    whereParts.push('files.clientId = ?')
    params.push(filters.clientId)
  }

  const sql = whereParts.length > 0 ? `WHERE ${whereParts.join(' AND ')}` : ''
  return { sql, params }
}

/**
 * Standard file includes for SELECT queries
 * Returns the SQL SELECT clause with all related fields
 * @returns SQL SELECT clause string
 */
export function fileIncludesSQL(): string {
  return `
    files.*,
    users.name as pic,
    clients.id as client_id,
    clients.name as client_name,
    clients.email as client_email,
    clients.phone as client_phone,
    clients.nric as client_nric,
    clients.address as client_address,
    properties.id as property_id,
    properties.propertyAddress as property_address,
    properties.propertyType as property_type,
    properties.purchasePrice as property_purchasePrice,
    properties.loanAmount as property_loanAmount,
    properties.unitNo as property_unitNo,
    properties.developerName as property_developerName,
    properties.projectName as property_projectName,
    properties.title as property_title,
    properties.titleType as property_titleType,
    properties.markupPrice as property_markupPrice,
    properties.consent as property_consent,
    financials.id as financial_id,
    financials.totalQuotation as financial_totalQuotation,
    financials.legalFees as financial_legalFees,
    financials.subsidiaryFees as financial_subsidiaryFees,
    financials.disbursement as financial_disbursement,
    financials.sst as financial_sst,
    financials.stampDuty as financial_stampDuty,
    financials.balanceUnpaid as financial_balanceUnpaid,
    financials.paidToDate as financial_paidToDate,
    financials.statusPayment as financial_statusPayment,
    financials.remarks as financial_remarks,
    stage_masters.id as currentStage_id,
    stage_masters.stageName as currentStage_name,
    stage_masters.category as currentStage_category,
    law_firms.id as lawFirm_id,
    law_firms.name as lawFirm_name,
    law_firms.shortName as lawFirm_shortName,
    branches.id as branch_id,
    branches.name as branch_name
  `
}

/**
 * Standard file JOINs
 * @returns SQL JOIN clause string
 */
export function fileJoinsSQL(): string {
  return `
    INNER JOIN clients ON files.clientId = clients.id
    LEFT JOIN users ON files.picId = users.id
    LEFT JOIN properties ON files.propertyId = properties.id
    LEFT JOIN financials ON files.financialId = financials.id
    LEFT JOIN stage_masters ON files.currentStageId = stage_masters.id
    LEFT JOIN law_firms ON files.lawFirmId = law_firms.id
    LEFT JOIN branches ON files.branchId = branches.id
  `
}

/**
 * Transform flat SQL row into nested file object (Prisma-like structure)
 * @param row - Raw SQL result row
 * @returns Nested file object with relations
 */
export function transformFileRow(row: any) {
  if (!row) return null

  return {
    id: row.id,
    refNumber: row.refNumber,
    pic: row.pic || null, // PIC name from users table JOIN (users.name)
    picId: row.picId || null, // PIC ID from files table
    fileType: row.fileType,
    dof: row.dof,
    handoverDate: row.handoverDate,
    fileStatus: row.fileStatus,
    fileFrom: row.fileFrom,
    internalIntroducer: row.internalIntroducer,
    typeOfCase: row.typeOfCase,
    pairingFile: row.pairingFile,
    year: row.year,
    sourceSheet: row.sourceSheet,
    department: row.department,
    actingFor: row.actingFor,
    bank: row.bank,
    bankBranch: row.bankBranch,
    agentBanker: row.agentBanker,
    agencyBank: row.agencyBank,
    loanSolicitor: row.loanSolicitor,
    purchaserSolicitor: row.purchaserSolicitor,
    vendorSolicitor: row.vendorSolicitor,
    dateReceivedLI: row.dateReceivedLI,
    dateClosedFile: row.dateClosedFile,
    spaDate: row.spaDate,
    completionDate: row.completionDate,
    estimatedCompDate: row.estimatedCompDate,
    denningNumber: row.denningNumber,
    quotationNumber: row.quotationNumber,
    typeOfMatter: row.typeOfMatter,
    projectName: row.projectName,
    sancoBranch: row.sancoBranch,
    currentStageId: row.currentStageId,
    clientId: row.clientId,
    propertyId: row.propertyId,
    financialId: row.financialId,
    lawFirmId: row.lawFirmId,
    branchId: row.branchId,
    // PIC Submission tracking fields
    submittedToPIC: row.submittedToPIC || false,
    submittedDate: row.submittedDate || null,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
    // Nested relations
    client: row.client_id ? {
      id: row.client_id,
      name: row.client_name,
      email: row.client_email,
      phone: row.client_phone,
      nric: row.client_nric,
      address: row.client_address,
    } : null,
    property: row.property_id ? {
      id: row.property_id,
      propertyAddress: row.property_address,
      propertyType: row.property_type,
      purchasePrice: row.property_purchasePrice,
      loanAmount: row.property_loanAmount,
      unitNo: row.property_unitNo,
      developerName: row.property_developerName,
      projectName: row.property_projectName,
      title: row.property_title,
      titleType: row.property_titleType,
      markupPrice: row.property_markupPrice,
      consent: row.property_consent,
    } : null,
    financial: row.financial_id ? {
      id: row.financial_id,
      totalQuotation: row.financial_totalQuotation,
      legalFees: row.financial_legalFees,
      subsidiaryFees: row.financial_subsidiaryFees,
      disbursement: row.financial_disbursement,
      sst: row.financial_sst,
      stampDuty: row.financial_stampDuty,
      balanceUnpaid: row.financial_balanceUnpaid,
      paidToDate: row.financial_paidToDate,
      statusPayment: row.financial_statusPayment,
      remarks: row.financial_remarks,
    } : null,
    currentStage: row.currentStage_id ? {
      id: row.currentStage_id,
      stageName: row.currentStage_name,
      category: row.currentStage_category,
    } : null,
    lawFirm: row.lawFirm_id ? {
      id: row.lawFirm_id,
      name: row.lawFirm_name,
      shortName: row.lawFirm_shortName,
    } : null,
    branch: row.branch_id ? {
      id: row.branch_id,
      name: row.branch_name,
    } : null,
  }
}

/**
 * Transform array of SQL rows into nested file objects
 * @param rows - Array of raw SQL result rows
 * @returns Array of nested file objects
 */
export function transformFileRows(rows: any[]) {
  return rows.map(transformFileRow)
}

/**
 * Standard client includes for SELECT queries
 * @returns SQL SELECT clause string
 */
export function clientIncludesSQL(): string {
  return `
    clients.*,
    companies.name as company_name
  `
}

/**
 * Standard client JOINs
 * @returns SQL JOIN clause string
 */
export function clientJoinsSQL(): string {
  return `
    INNER JOIN companies ON clients.companyId = companies.id
  `
}

/**
 * Build ORDER BY clause
 * @param field - Field to order by
 * @param direction - 'asc' or 'desc'
 * @returns SQL ORDER BY clause
 */
export function orderBy(field: string, direction: 'asc' | 'desc' = 'desc'): string {
  return `ORDER BY ${field} ${direction.toUpperCase()}`
}

/**
 * Build LIMIT and OFFSET clause
 * @param limit - Number of rows to return
 * @param offset - Number of rows to skip
 * @returns SQL LIMIT OFFSET clause
 */
export function limitOffset(limit: number, offset: number = 0): string {
  return `LIMIT ${limit} OFFSET ${offset}`
}

/**
 * Safe table/column name escaping
 * @param identifier - Table or column name
 * @returns Escaped identifier
 */
export function escapeIdentifier(identifier: string): string {
  return `\`${identifier.replace(/`/g, '``')}\``
}

/**
 * Get allowed file types for user based on department
 * @param department - User's department
 * @returns Array of allowed file types
 */
export function getAllowedFileTypes(department: string): string[] {
  switch (department) {
    case "Litigation":
      return ["Litigation"]
    case "POT/POC":
      return ["POT", "POC"]
    default:
      return ["SPA", "LOAN", "POT", "POC", "Litigation", "Developer"]
  }
}

/**
 * Check if user can access a specific file type
 * @param department - User's department
 * @param fileType - File type to check
 * @returns Boolean
 */
export function canAccessFileType(department: string, fileType: string): boolean {
  const allowedTypes = getAllowedFileTypes(department)
  return allowedTypes.includes(fileType)
}

/**
 * Build a safe search condition (LIKE with wildcards)
 * @param fields - Array of field names to search
 * @param searchTerm - Search term
 * @param tableAlias - Optional table alias
 * @returns Object with SQL clause and parameters
 */
export function buildSearchCondition(
  fields: string[],
  searchTerm: string,
  tableAlias?: string
): { sql: string; params: string[] } {
  const prefix = tableAlias ? `${tableAlias}.` : ''
  const conditions = fields.map(field => `${prefix}${field} LIKE ?`)
  const sql = `(${conditions.join(' OR ')})`
  const params = fields.map(() => `%${searchTerm}%`)

  return { sql, params }
}
