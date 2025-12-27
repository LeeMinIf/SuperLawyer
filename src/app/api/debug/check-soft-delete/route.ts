import { NextResponse } from "next/server"
import { query, execute } from "@/lib/db"
import fs from "fs"
import path from "path"

/**
 * DEBUG ENDPOINT: Check if soft delete migration has been run
 * GET /api/debug/check-soft-delete
 */
export async function GET() {
  try {
    // Check if clients table has deletedAt column
    const clientsColumns = await query(`
      SELECT COLUMN_NAME
      FROM INFORMATION_SCHEMA.COLUMNS
      WHERE TABLE_SCHEMA = DATABASE()
      AND TABLE_NAME = 'clients'
      AND COLUMN_NAME IN ('deletedAt', 'deletedBy')
    `)

    // Check if files table has deletedAt column
    const filesColumns = await query(`
      SELECT COLUMN_NAME
      FROM INFORMATION_SCHEMA.COLUMNS
      WHERE TABLE_SCHEMA = DATABASE()
      AND TABLE_NAME = 'files'
      AND COLUMN_NAME IN ('deletedAt', 'deletedBy')
    `)

    const clientsHasSoftDelete = clientsColumns.length === 2
    const filesHasSoftDelete = filesColumns.length === 2

    return NextResponse.json({
      success: true,
      migrationStatus: {
        clients: {
          hasSoftDelete: clientsHasSoftDelete,
          columns: clientsColumns.map((c: any) => c.COLUMN_NAME)
        },
        files: {
          hasSoftDelete: filesHasSoftDelete,
          columns: filesColumns.map((c: any) => c.COLUMN_NAME)
        }
      },
      message: (clientsHasSoftDelete && filesHasSoftDelete)
        ? "✅ Soft delete migration already applied"
        : "❌ Soft delete migration NOT applied. Use POST to apply it."
    })
  } catch (error: any) {
    console.error("Error checking soft delete:", error)
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    )
  }
}

/**
 * POST /api/debug/check-soft-delete
 * Run the soft delete migration
 */
export async function POST() {
  try {
    // Check if already applied
    const clientsColumns = await query(`
      SELECT COLUMN_NAME
      FROM INFORMATION_SCHEMA.COLUMNS
      WHERE TABLE_SCHEMA = DATABASE()
      AND TABLE_NAME = 'clients'
      AND COLUMN_NAME = 'deletedAt'
    `)

    if (clientsColumns.length > 0) {
      return NextResponse.json({
        success: false,
        message: "❌ Soft delete migration already applied"
      })
    }

    // Read migration file
    const migrationPath = path.join(process.cwd(), 'database', 'migrations', 'add-soft-delete.sql')
    const migrationSQL = fs.readFileSync(migrationPath, 'utf-8')

    // Split by semicolons and execute each statement
    const statements = migrationSQL
      .split(';')
      .map(s => s.trim())
      .filter(s => s.length > 0 && !s.startsWith('--') && !s.startsWith('SELECT'))

    for (const statement of statements) {
      await execute(statement)
    }

    return NextResponse.json({
      success: true,
      message: "✅ Soft delete migration applied successfully!"
    })
  } catch (error: any) {
    console.error("Error applying soft delete migration:", error)
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    )
  }
}
