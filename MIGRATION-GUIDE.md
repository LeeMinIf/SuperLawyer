# Migration Guide: Prisma to Native Node.js MySQL

## Overview
This guide shows how to migrate from Prisma ORM to native Node.js with mysql2 driver.

## ✅ Migration Steps Completed

### 1. Database Connection Module
**File**: `src/lib/db.ts`

Replaces Prisma Client with mysql2 connection pool:
- ✅ Connection pooling
- ✅ Auto-reconnect
- ✅ Transaction support
- ✅ Query logging in development

**Usage:**
```typescript
import { query, queryOne, insert, execute, beginTransaction } from '@/lib/db'

// Select multiple rows
const users = await query<User>('SELECT * FROM users WHERE companyId = ?', [companyId])

// Select single row
const user = await queryOne<User>('SELECT * FROM users WHERE id = ?', [userId])

// Insert
const userId = await insert('INSERT INTO users (email, name) VALUES (?, ?)', [email, name])

// Update/Delete
const affectedRows = await execute('UPDATE users SET name = ? WHERE id = ?', [name, userId])
```

### 2. Query Builder Utilities
**File**: `src/lib/query-builder.ts`

Provides Prisma-like interface for building SQL queries:
- ✅ `buildWhereClause()` - Handles complex conditions
- ✅ `buildSelectQuery()` - Build SELECT statements
- ✅ `buildInsertQuery()` - Build INSERT statements
- ✅ `buildUpdateQuery()` - Build UPDATE statements
- ✅ `buildDeleteQuery()` - Build DELETE statements
- ✅ `buildCountQuery()` - Build COUNT statements
- ✅ Supports operators: `gt`, `gte`, `lt`, `lte`, `in`, `notIn`, `contains`, etc.

**Usage:**
```typescript
import { buildSelectQuery, buildInsertQuery, buildUpdateQuery } from '@/lib/query-builder'
import { query, queryOne, insert } from '@/lib/db'

// SELECT with WHERE, ORDER BY, and PAGINATION
const { sql, params } = buildSelectQuery('files', {
  where: {
    companyId: 1,
    fileStatus: { in: ['Active', 'Pending'] },
    year: { gte: 2024 }
  },
  orderBy: { createdAt: 'desc' },
  pagination: { skip: 0, take: 20 }
})
const files = await query(sql, params)

// INSERT
const { sql, params } = buildInsertQuery('clients', {
  name: 'John Doe',
  email: 'john@example.com',
  companyId: 1
})
const clientId = await insert(sql, params)

// UPDATE
const { sql, params } = buildUpdateQuery(
  'files',
  { fileStatus: 'Completed' },
  { id: fileId, companyId: 1 }
)
await execute(sql, params)
```

### 3. Database Schema SQL
**File**: `database/schema.sql`

Complete MySQL schema converted from Prisma:
- ✅ All 16 tables created
- ✅ Foreign keys configured
- ✅ Indexes added
- ✅ Proper ON DELETE CASCADE/SET NULL

**Run schema:**
```bash
mysql -u root -p super_lawyer < database/schema.sql
```

## 📝 Migration Examples

### Example 1: Simple File Query (GET /api/files)

#### ❌ Before (Prisma):
```typescript
import { prisma } from '@/lib/prisma'

const files = await prisma.file.findMany({
  where: {
    client: {
      companyId: 1
    },
    fileType: 'SPA',
    year: { gte: 2024 }
  },
  include: {
    client: true,
    property: true,
    financial: true
  },
  orderBy: {
    createdAt: 'desc'
  },
  skip: 0,
  take: 20
})

const total = await prisma.file.count({
  where: {
    client: { companyId: 1 },
    fileType: 'SPA',
    year: { gte: 2024 }
  }
})
```

#### ✅ After (Native SQL):
```typescript
import { query, queryOne } from '@/lib/db'
import { buildSelectQuery, buildCountQuery } from '@/lib/query-builder'

// Build SELECT query with JOINs
const { sql: selectSql, params: selectParams } = buildSelectQuery('files', {
  where: {
    fileType: 'SPA',
    year: { gte: 2024 }
  },
  orderBy: { createdAt: 'desc' },
  pagination: { skip: 0, take: 20 }
})

// Add JOINs manually for related data
const fullSql = `
  ${selectSql.replace('FROM files', `
    FROM files
    INNER JOIN clients ON files.clientId = clients.id
    LEFT JOIN properties ON files.propertyId = properties.id
    LEFT JOIN financials ON files.financialId = financials.id
    WHERE clients.companyId = ?
  `)}
`

const files = await query(fullSql, [1, ...selectParams])

// Count query
const { sql: countSql, params: countParams } = buildCountQuery('files')
const fullCountSql = `
  ${countSql.replace('FROM files', `
    FROM files
    INNER JOIN clients ON files.clientId = clients.id
    WHERE clients.companyId = ? AND files.fileType = ? AND files.year >= ?
  `)}
`
const result = await queryOne<{ count: number }>(fullCountSql, [1, 'SPA', 2024])
const total = result?.count || 0
```

### Example 2: Create File with Relations (POST /api/files)

#### ❌ Before (Prisma):
```typescript
import { prisma } from '@/lib/prisma'

const file = await prisma.file.create({
  data: {
    refNumber: 'SPA-2024-001',
    fileType: 'SPA',
    pic: 'John Doe',
    client: {
      connect: { id: clientId }
    },
    property: {
      connect: { id: propertyId }
    },
    financial: {
      connect: { id: financialId }
    }
  },
  include: {
    client: true,
    property: true,
    financial: true
  }
})
```

#### ✅ After (Native SQL):
```typescript
import { insert, queryOne } from '@/lib/db'
import { buildInsertQuery } from '@/lib/query-builder'

// Insert file
const { sql, params } = buildInsertQuery('files', {
  refNumber: 'SPA-2024-001',
  fileType: 'SPA',
  pic: 'John Doe',
  clientId: clientId,
  propertyId: propertyId,
  financialId: financialId,
  year: 2024,
  fileStatus: 'Active',
  createdAt: new Date(),
  updatedAt: new Date()
})

const fileId = await insert(sql, params)

// Fetch created file with relations
const file = await queryOne(`
  SELECT
    files.*,
    clients.name as clientName,
    properties.propertyAddress,
    financials.totalQuotation
  FROM files
  INNER JOIN clients ON files.clientId = clients.id
  LEFT JOIN properties ON files.propertyId = properties.id
  LEFT JOIN financials ON files.financialId = financials.id
  WHERE files.id = ?
`, [fileId])
```

### Example 3: Update File (PATCH /api/files/:id)

#### ❌ Before (Prisma):
```typescript
import { prisma } from '@/lib/prisma'

const file = await prisma.file.update({
  where: { id: fileId },
  data: {
    fileStatus: 'Completed',
    completionDate: new Date()
  }
})
```

#### ✅ After (Native SQL):
```typescript
import { execute } from '@/lib/db'
import { buildUpdateQuery } from '@/lib/query-builder'

const { sql, params } = buildUpdateQuery(
  'files',
  {
    fileStatus: 'Completed',
    completionDate: new Date(),
    updatedAt: new Date()
  },
  { id: fileId }
)

await execute(sql, params)
```

### Example 4: Transaction Example

#### ❌ Before (Prisma):
```typescript
import { prisma } from '@/lib/prisma'

const result = await prisma.$transaction(async (tx) => {
  const client = await tx.client.create({
    data: { name: 'John Doe', companyId: 1 }
  })

  const file = await tx.file.create({
    data: {
      refNumber: 'SPA-2024-001',
      fileType: 'SPA',
      clientId: client.id
    }
  })

  return { client, file }
})
```

#### ✅ After (Native SQL):
```typescript
import { beginTransaction } from '@/lib/db'

const tx = await beginTransaction()

try {
  // Insert client
  const clientId = await tx.insert(
    'INSERT INTO clients (name, companyId, createdAt, updatedAt) VALUES (?, ?, NOW(), NOW())',
    ['John Doe', 1]
  )

  // Insert file
  const fileId = await tx.insert(
    'INSERT INTO files (refNumber, fileType, clientId, createdAt, updatedAt) VALUES (?, ?, ?, NOW(), NOW())',
    ['SPA-2024-001', 'SPA', clientId]
  )

  // Commit transaction
  await tx.commit()

  console.log('Transaction successful!')
} catch (error) {
  // Rollback on error
  await tx.rollback()
  throw error
}
```

## 🔄 Next Steps

### Remaining Tasks:

1. **Update API Routes** (Most critical)
   - [ ] `/api/files/route.ts`
   - [ ] `/api/clients/route.ts`
   - [ ] `/api/stages/route.ts`
   - [ ] All other API routes (47 files total)

2. **Update NextAuth Configuration**
   - [ ] `src/lib/auth.ts` - Replace Prisma adapter with custom SQL queries

3. **Update Helper Functions**
   - [ ] `src/lib/db-helpers.ts` - Rewrite all Prisma queries

4. **Update Frontend Pages** (if they use Prisma directly)
   - [ ] Check dashboard pages for server-side Prisma usage

5. **Create Seed Scripts**
   - [ ] `database/seed.sql` - SQL seed data

6. **Remove Prisma Dependencies**
   - [ ] Remove from package.json
   - [ ] Delete `prisma/` folder
   - [ ] Delete `src/lib/prisma.ts`
   - [ ] Run `npm uninstall @prisma/client prisma`

## 🚀 Running the Migration

### Option 1: Fresh Database
```bash
# Create new database
mysql -u root -p -e "CREATE DATABASE super_lawyer CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"

# Run schema
mysql -u root -p super_lawyer < database/schema.sql

# Run seed data (after creating it)
mysql -u root -p super_lawyer < database/seed.sql
```

### Option 2: Export Existing Data (if you have Prisma data)
```bash
# Export data from Prisma database
mysqldump -u root -p super_lawyer > backup.sql

# Create new database
mysql -u root -p -e "CREATE DATABASE super_lawyer_new CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"

# Import structure only
mysql -u root -p super_lawyer_new < database/schema.sql

# Import data only (skip CREATE TABLE statements)
mysql -u root -p super_lawyer_new < backup.sql
```

## 📋 Testing Checklist

After migration, test:
- [ ] User login/logout
- [ ] File CRUD operations
- [ ] Client CRUD operations
- [ ] Search and filters
- [ ] Pagination
- [ ] Multi-tenant isolation (different companies can't see each other's data)
- [ ] Role-based access control
- [ ] Transaction rollback on errors

## 🆘 Troubleshooting

### Error: "Can't connect to MySQL server"
```bash
# Check MySQL service is running
sudo service mysql status

# Start MySQL
sudo service mysql start
```

### Error: "Access denied for user"
```bash
# Update DATABASE_URL in .env
DATABASE_URL="mysql://root:your_password@localhost:3306/super_lawyer"
```

### Error: "Table doesn't exist"
```bash
# Run schema creation
mysql -u root -p super_lawyer < database/schema.sql
```

## 📚 Resources

- [mysql2 Documentation](https://github.com/sidorares/node-mysql2)
- [MySQL 8.0 Reference](https://dev.mysql.com/doc/refman/8.0/en/)
- [SQL Best Practices](https://www.sqlstyle.guide/)

## ✅ Benefits of Native SQL

1. **Better Performance** - No ORM overhead
2. **Full SQL Control** - Use any MySQL feature
3. **Smaller Bundle** - No Prisma client (~10MB saved)
4. **Easier Debugging** - See actual SQL queries
5. **Standard SQL** - Portable to other databases
6. **No Schema Migrations** - Direct SQL control

## 🎯 Key Differences

| Feature | Prisma | Native SQL |
|---------|--------|------------|
| Type Safety | ✅ Generated types | ⚠️ Manual TypeScript types |
| Query Builder | ✅ Fluent API | 🔧 Custom builder |
| Migrations | ✅ `prisma migrate` | 🔧 Manual SQL files |
| Relations | ✅ Auto-loaded | 🔧 Manual JOINs |
| Performance | ⚠️ ORM overhead | ✅ Direct queries |
| Bundle Size | ⚠️ ~10MB | ✅ ~500KB |
| Learning Curve | Easy | Moderate (SQL knowledge required) |

## 🔐 Security Notes

- ✅ **Always use parameterized queries** (prevents SQL injection)
- ✅ Query builder handles escaping automatically
- ✅ Never concatenate user input into SQL strings
- ✅ Use transactions for multi-step operations

**Good:**
```typescript
const user = await queryOne('SELECT * FROM users WHERE email = ?', [email])
```

**Bad (SQL Injection vulnerable):**
```typescript
// NEVER DO THIS!
const user = await queryOne(`SELECT * FROM users WHERE email = '${email}'`)
```
