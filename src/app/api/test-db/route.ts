/**
 * Test Database Connection
 * Simple endpoint to test if MySQL queries work
 */

import { NextResponse } from "next/server"
import { query, queryOne } from "@/lib/db"

export async function GET() {
  try {
    console.log('[Test DB] Starting test...')

    // Test 1: Simple count query with no parameters
    const count1 = await queryOne(`SELECT COUNT(*) as count FROM files`)
    console.log('[Test DB] Test 1 - Count all files (no params):', count1)

    // Test 2: Count with WHERE clause and parameter
    const count2 = await queryOne(
      `SELECT COUNT(*) as count FROM files WHERE id = ?`,
      [1]
    )
    console.log('[Test DB] Test 2 - Count specific file (with param):', count2)

    // Test 3: Query with LIMIT and OFFSET
    const files = await query(
      `SELECT * FROM files LIMIT ? OFFSET ?`,
      [5, 0]
    )
    console.log('[Test DB] Test 3 - Select with LIMIT/OFFSET:', files.length, 'rows')

    // Test 4: JOIN query with WHERE, LIMIT, OFFSET
    const joined = await query(
      `SELECT files.*, clients.name
       FROM files
       INNER JOIN clients ON files.clientId = clients.id
       WHERE clients.companyId = ?
       LIMIT ? OFFSET ?`,
      [1, 5, 0]
    )
    console.log('[Test DB] Test 4 - JOIN with all params:', joined.length, 'rows')

    return NextResponse.json({
      success: true,
      message: 'All database tests passed!',
      results: {
        totalFiles: count1?.count,
        specificFile: count2?.count,
        limitOffsetCount: files.length,
        joinedCount: joined.length
      }
    })
  } catch (error: any) {
    console.error('[Test DB] Error:', error.message)
    console.error('[Test DB] Stack:', error.stack)

    return NextResponse.json({
      success: false,
      error: error.message,
      stack: error.stack
    }, { status: 500 })
  }
}
