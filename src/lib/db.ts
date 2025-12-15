/**
 * MySQL Database Connection Module (Native mysql2)
 * Replaces Prisma Client with native MySQL connection pool
 */

import mysql from 'mysql2/promise'

// Ensure DATABASE_URL is set
if (!process.env.DATABASE_URL) {
  throw new Error('DATABASE_URL environment variable is not set. Please check your .env file.')
}

// Parse DATABASE_URL format: mysql://user:password@host:port/database
function parseDatabaseUrl(url: string) {
  const regex = /mysql:\/\/([^:]+):([^@]*)@([^:]+):(\d+)\/(.+)/
  const match = url.match(regex)

  if (!match) {
    throw new Error('Invalid DATABASE_URL format. Expected: mysql://user:password@host:port/database')
  }

  return {
    host: match[3],
    port: parseInt(match[4]),
    user: match[1],
    password: match[2],
    database: match[5],
  }
}

const dbConfig = parseDatabaseUrl(process.env.DATABASE_URL)

// Create connection pool
const pool = mysql.createPool({
  host: dbConfig.host,
  port: dbConfig.port,
  user: dbConfig.user,
  password: dbConfig.password,
  database: dbConfig.database,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  enableKeepAlive: true,
  keepAliveInitialDelay: 0,
  // Disable debug mode to prevent console spam
  debug: false,
})

// Test connection on startup
pool.getConnection()
  .then((connection) => {
    console.log('✅ MySQL database connected successfully')
    connection.release()
  })
  .catch((error) => {
    console.error('❌ MySQL connection failed:', error.message)
    process.exit(1)
  })

/**
 * Execute a query with automatic connection management
 * @param sql SQL query string
 * @param params Query parameters (prevents SQL injection)
 * @returns Query results
 */
export async function query<T = any>(sql: string, params?: any[]): Promise<T[]> {
  try {
    // Use pool.query() which handles both parameterized and non-parameterized queries
    // mysql2's pool.query() automatically uses prepared statements when params are provided
    const [rows] = params && params.length > 0
      ? await pool.query(sql, params)
      : await pool.query(sql)
    return rows as T[]
  } catch (error: any) {
    console.error('Database query error:', error.message)
    console.error('SQL:', sql)
    console.error('Params:', params)
    throw error
  }
}

/**
 * Execute a query and return a single row
 * @param sql SQL query string
 * @param params Query parameters
 * @returns Single row or null
 */
export async function queryOne<T = any>(sql: string, params?: any[]): Promise<T | null> {
  const results = await query<T>(sql, params)
  return results.length > 0 ? results[0] : null
}

/**
 * Execute an INSERT query and return the inserted ID
 * @param sql INSERT SQL query
 * @param params Query parameters
 * @returns Inserted row ID
 */
export async function insert(sql: string, params?: any[]): Promise<number> {
  try {
    const [result]: any = params && params.length > 0
      ? await pool.query(sql, params)
      : await pool.query(sql)
    return result.insertId
  } catch (error: any) {
    console.error('Database insert error:', error.message)
    console.error('SQL:', sql)
    console.error('Params:', params)
    throw error
  }
}

/**
 * Execute an UPDATE or DELETE query
 * @param sql UPDATE/DELETE SQL query
 * @param params Query parameters
 * @returns Number of affected rows
 */
export async function execute(sql: string, params?: any[]): Promise<number> {
  try {
    const [result]: any = params && params.length > 0
      ? await pool.query(sql, params)
      : await pool.query(sql)
    return result.affectedRows
  } catch (error: any) {
    console.error('Database execute error:', error.message)
    console.error('SQL:', sql)
    console.error('Params:', params)
    throw error
  }
}

/**
 * Begin a database transaction
 * @returns Transaction connection
 */
export async function beginTransaction() {
  const connection = await pool.getConnection()
  await connection.beginTransaction()

  return {
    query: async <T = any>(sql: string, params?: any[]): Promise<T[]> => {
      const [rows] = params && params.length > 0
        ? await connection.query(sql, params)
        : await connection.query(sql)
      return rows as T[]
    },
    queryOne: async <T = any>(sql: string, params?: any[]): Promise<T | null> => {
      const [rows]: any = params && params.length > 0
        ? await connection.query(sql, params)
        : await connection.query(sql)
      return rows.length > 0 ? rows[0] : null
    },
    insert: async (sql: string, params?: any[]): Promise<number> => {
      const [result]: any = params && params.length > 0
        ? await connection.query(sql, params)
        : await connection.query(sql)
      return result.insertId
    },
    execute: async (sql: string, params?: any[]): Promise<number> => {
      const [result]: any = params && params.length > 0
        ? await connection.query(sql, params)
        : await connection.query(sql)
      return result.affectedRows
    },
    commit: async () => {
      await connection.commit()
      connection.release()
    },
    rollback: async () => {
      await connection.rollback()
      connection.release()
    },
  }
}

/**
 * Get the connection pool (for advanced use cases)
 */
export function getPool() {
  return pool
}

/**
 * Close the connection pool (for graceful shutdown)
 */
export async function closePool() {
  await pool.end()
  console.log('Database connection pool closed')
}

// Export pool as default for backward compatibility
export default pool
