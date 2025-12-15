/**
 * SQL Query Builder Utilities
 * Provides Prisma-like interface for building SQL queries
 */

export interface WhereCondition {
  [key: string]: any
}

export interface PaginationOptions {
  skip?: number
  take?: number
}

export interface OrderByOptions {
  [key: string]: 'asc' | 'desc'
}

/**
 * Build WHERE clause from condition object
 * @param conditions Object with field: value pairs
 * @param startIndex Starting index for parameters (default: 1)
 * @returns Object with SQL string and parameter values
 */
export function buildWhereClause(
  conditions: WhereCondition,
  startIndex: number = 1
): { sql: string; params: any[]; nextIndex: number } {
  const whereParts: string[] = []
  const params: any[] = []
  let paramIndex = startIndex

  for (const [key, value] of Object.entries(conditions)) {
    if (value === null || value === undefined) {
      whereParts.push(`${key} IS NULL`)
    } else if (typeof value === 'object' && !Array.isArray(value)) {
      // Handle operators like { gt: 100 }, { in: [1,2,3] }
      for (const [operator, opValue] of Object.entries(value)) {
        switch (operator) {
          case 'gt':
            whereParts.push(`${key} > ?`)
            params.push(opValue)
            paramIndex++
            break
          case 'gte':
            whereParts.push(`${key} >= ?`)
            params.push(opValue)
            paramIndex++
            break
          case 'lt':
            whereParts.push(`${key} < ?`)
            params.push(opValue)
            paramIndex++
            break
          case 'lte':
            whereParts.push(`${key} <= ?`)
            params.push(opValue)
            paramIndex++
            break
          case 'in':
            if (Array.isArray(opValue) && opValue.length > 0) {
              whereParts.push(`${key} IN (${opValue.map(() => '?').join(',')})`)
              params.push(...opValue)
              paramIndex += opValue.length
            }
            break
          case 'notIn':
            if (Array.isArray(opValue) && opValue.length > 0) {
              whereParts.push(`${key} NOT IN (${opValue.map(() => '?').join(',')})`)
              params.push(...opValue)
              paramIndex += opValue.length
            }
            break
          case 'contains':
            whereParts.push(`${key} LIKE ?`)
            params.push(`%${opValue}%`)
            paramIndex++
            break
          case 'startsWith':
            whereParts.push(`${key} LIKE ?`)
            params.push(`${opValue}%`)
            paramIndex++
            break
          case 'endsWith':
            whereParts.push(`${key} LIKE ?`)
            params.push(`%${opValue}`)
            paramIndex++
            break
          case 'not':
            whereParts.push(`${key} != ?`)
            params.push(opValue)
            paramIndex++
            break
        }
      }
    } else if (Array.isArray(value)) {
      // Handle IN clause
      if (value.length > 0) {
        whereParts.push(`${key} IN (${value.map(() => '?').join(',')})`)
        params.push(...value)
        paramIndex += value.length
      }
    } else {
      // Simple equality
      whereParts.push(`${key} = ?`)
      params.push(value)
      paramIndex++
    }
  }

  const sql = whereParts.length > 0 ? `WHERE ${whereParts.join(' AND ')}` : ''
  return { sql, params, nextIndex: paramIndex }
}

/**
 * Build ORDER BY clause
 * @param orderBy Object with field: 'asc' | 'desc'
 * @returns SQL ORDER BY clause
 */
export function buildOrderByClause(orderBy?: OrderByOptions): string {
  if (!orderBy || Object.keys(orderBy).length === 0) {
    return ''
  }

  const orderParts = Object.entries(orderBy).map(
    ([field, direction]) => `${field} ${direction.toUpperCase()}`
  )

  return `ORDER BY ${orderParts.join(', ')}`
}

/**
 * Build LIMIT and OFFSET clause for pagination
 * @param pagination Pagination options
 * @returns SQL LIMIT OFFSET clause
 */
export function buildPaginationClause(pagination?: PaginationOptions): string {
  if (!pagination) {
    return ''
  }

  const parts: string[] = []

  if (pagination.take !== undefined) {
    parts.push(`LIMIT ${pagination.take}`)
  }

  if (pagination.skip !== undefined && pagination.skip > 0) {
    parts.push(`OFFSET ${pagination.skip}`)
  }

  return parts.join(' ')
}

/**
 * Build a complete SELECT query
 * @param table Table name
 * @param options Query options
 * @returns Object with SQL string and parameters
 */
export function buildSelectQuery(
  table: string,
  options: {
    select?: string[]
    where?: WhereCondition
    orderBy?: OrderByOptions
    pagination?: PaginationOptions
  } = {}
): { sql: string; params: any[] } {
  const selectClause = options.select
    ? options.select.join(', ')
    : '*'

  const whereResult = options.where
    ? buildWhereClause(options.where)
    : { sql: '', params: [], nextIndex: 1 }

  const orderByClause = buildOrderByClause(options.orderBy)
  const paginationClause = buildPaginationClause(options.pagination)

  const sql = [
    `SELECT ${selectClause}`,
    `FROM ${table}`,
    whereResult.sql,
    orderByClause,
    paginationClause,
  ]
    .filter(Boolean)
    .join(' ')

  return { sql, params: whereResult.params }
}

/**
 * Build an INSERT query
 * @param table Table name
 * @param data Data to insert
 * @returns Object with SQL string and parameters
 */
export function buildInsertQuery(
  table: string,
  data: Record<string, any>
): { sql: string; params: any[] } {
  const fields = Object.keys(data)
  const placeholders = fields.map(() => '?').join(', ')
  const params = Object.values(data)

  const sql = `INSERT INTO ${table} (${fields.join(', ')}) VALUES (${placeholders})`

  return { sql, params }
}

/**
 * Build an UPDATE query
 * @param table Table name
 * @param data Data to update
 * @param where WHERE conditions
 * @returns Object with SQL string and parameters
 */
export function buildUpdateQuery(
  table: string,
  data: Record<string, any>,
  where: WhereCondition
): { sql: string; params: any[] } {
  const setClauses = Object.keys(data).map((key) => `${key} = ?`)
  const setParams = Object.values(data)

  const whereResult = buildWhereClause(where, setParams.length + 1)

  const sql = [
    `UPDATE ${table}`,
    `SET ${setClauses.join(', ')}`,
    whereResult.sql,
  ].join(' ')

  const params = [...setParams, ...whereResult.params]

  return { sql, params }
}

/**
 * Build a DELETE query
 * @param table Table name
 * @param where WHERE conditions
 * @returns Object with SQL string and parameters
 */
export function buildDeleteQuery(
  table: string,
  where: WhereCondition
): { sql: string; params: any[] } {
  const whereResult = buildWhereClause(where)

  const sql = `DELETE FROM ${table} ${whereResult.sql}`

  return { sql, params: whereResult.params }
}

/**
 * Build a COUNT query
 * @param table Table name
 * @param where WHERE conditions
 * @returns Object with SQL string and parameters
 */
export function buildCountQuery(
  table: string,
  where?: WhereCondition
): { sql: string; params: any[] } {
  const whereResult = where
    ? buildWhereClause(where)
    : { sql: '', params: [] }

  const sql = [
    `SELECT COUNT(*) as count`,
    `FROM ${table}`,
    whereResult.sql,
  ]
    .filter(Boolean)
    .join(' ')

  return { sql, params: whereResult.params }
}

/**
 * Escape table/column names to prevent SQL injection
 * @param identifier Table or column name
 * @returns Escaped identifier
 */
export function escapeIdentifier(identifier: string): string {
  return `\`${identifier.replace(/`/g, '``')}\``
}

/**
 * Build JOIN clause
 * @param joins Array of join configurations
 * @returns SQL JOIN clause
 */
export function buildJoinClause(
  joins: Array<{
    type: 'INNER' | 'LEFT' | 'RIGHT'
    table: string
    on: string
  }>
): string {
  return joins
    .map((join) => `${join.type} JOIN ${join.table} ON ${join.on}`)
    .join(' ')
}
