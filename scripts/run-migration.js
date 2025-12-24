/**
 * Run database migration
 * Usage: node scripts/run-migration.js <migration-file>
 */

const mysql = require('mysql2/promise')
const fs = require('fs')
const path = require('path')

async function runMigration() {
  const migrationFile = process.argv[2]

  if (!migrationFile) {
    console.error('❌ Please provide migration file path')
    console.log('Usage: node scripts/run-migration.js database/migrations/<filename>.sql')
    process.exit(1)
  }

  const migrationPath = path.join(__dirname, '..', migrationFile)

  if (!fs.existsSync(migrationPath)) {
    console.error(`❌ Migration file not found: ${migrationPath}`)
    process.exit(1)
  }

  console.log(`📄 Reading migration: ${migrationFile}`)
  const sql = fs.readFileSync(migrationPath, 'utf8')

  // Remove comments and split into statements
  const cleanedSQL = sql
    .split('\n')
    .filter(line => !line.trim().startsWith('--')) // Remove comment lines
    .join('\n')

  // Split SQL file into individual statements
  const statements = cleanedSQL
    .split(';')
    .map(s => s.trim())
    .filter(s => s.length > 0 && !s.toUpperCase().startsWith('USE'))

  if (statements.length === 0) {
    console.error('❌ No SQL statements found in migration file')
    process.exit(1)
  }

  console.log(`📊 Found ${statements.length} SQL statement(s)`)

  let connection
  try {
    console.log('🔌 Connecting to database...')
    connection = await mysql.createConnection({
      host: 'localhost',
      user: 'root',
      password: '',
      database: 'super_lawyer',
      multipleStatements: true
    })

    console.log('✅ Connected to database')

    // Execute each statement
    for (let i = 0; i < statements.length; i++) {
      const statement = statements[i]
      console.log(`\n⚙️  Executing statement ${i + 1}/${statements.length}...`)
      console.log(`   ${statement.substring(0, 80)}${statement.length > 80 ? '...' : ''}`)

      try {
        await connection.execute(statement)
        console.log(`✅ Statement ${i + 1} executed successfully`)
      } catch (error) {
        // Check if error is about duplicate column/index (already exists)
        if (error.code === 'ER_DUP_FIELDNAME' || error.code === 'ER_DUP_KEYNAME') {
          console.log(`⚠️  Statement ${i + 1} skipped (already exists)`)
        } else {
          throw error
        }
      }
    }

    console.log('\n✅ Migration completed successfully!')
    console.log('🎉 Database schema updated')

  } catch (error) {
    console.error('\n❌ Migration failed!')
    console.error('Error:', error.message)
    if (error.sql) {
      console.error('Failed SQL:', error.sql)
    }
    process.exit(1)
  } finally {
    if (connection) {
      await connection.end()
      console.log('🔌 Database connection closed')
    }
  }
}

runMigration()
