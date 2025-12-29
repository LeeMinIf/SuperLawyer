import { NextResponse } from "next/server"
import { execute, query } from "@/lib/db"
import fs from "fs"
import path from "path"

/**
 * POST /api/admin/migrate-notifications
 * Run the notifications table migration
 */
export async function POST() {
  try {
    // Check if table already exists
    const tables = await query(`
      SELECT TABLE_NAME
      FROM INFORMATION_SCHEMA.TABLES
      WHERE TABLE_SCHEMA = DATABASE()
      AND TABLE_NAME = 'notifications'
    `)

    if (tables.length > 0) {
      return NextResponse.json({
        success: false,
        message: "❌ Notifications table already exists"
      })
    }

    // Read migration file
    const migrationPath = path.join(process.cwd(), 'database', 'migrations', 'add-notifications.sql')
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
      message: "✅ Notifications table created successfully!"
    })
  } catch (error: any) {
    console.error("Error applying notifications migration:", error)
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    )
  }
}
