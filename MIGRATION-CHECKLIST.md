# Migration Checklist: Prisma → Native Node.js MySQL

## 📋 Pre-Migration Checklist

- [ ] **Backup current database**
  ```bash
  mysqldump -u root -p super_lawyer > backup_$(date +%Y%m%d).sql
  ```

- [ ] **Backup codebase**
  ```bash
  git add .
  git commit -m "Backup before Prisma to Native SQL migration"
  git branch backup-prisma
  ```

- [ ] **Verify mysql2 is installed**
  ```bash
  npm list mysql2
  # Should show: mysql2@3.15.3
  ```

- [ ] **Test current DATABASE_URL**
  - Open `.env` file
  - Verify: `DATABASE_URL="mysql://root:@localhost:3306/super_lawyer"`

---

## ✅ Phase 1: Core Infrastructure (COMPLETED)

### 1.1 Database Connection Module ✅
- [x] Created `src/lib/db.ts` with mysql2 pool
- [x] Connection testing and error handling
- [x] Transaction support via `beginTransaction()`
- [x] Query helpers: `query()`, `queryOne()`, `insert()`, `execute()`

### 1.2 Query Builder Utilities ✅
- [x] Created `src/lib/query-builder.ts`
- [x] `buildSelectQuery()` - SELECT with WHERE, ORDER BY, pagination
- [x] `buildInsertQuery()` - INSERT statements
- [x] `buildUpdateQuery()` - UPDATE statements
- [x] `buildDeleteQuery()` - DELETE statements
- [x] `buildCountQuery()` - COUNT queries
- [x] Operator support: `gt`, `gte`, `lt`, `lte`, `in`, `notIn`, `contains`

### 1.3 Database Schema ✅
- [x] Created `database/schema.sql` (MySQL 8.0+)
- [x] All 16 tables converted from Prisma schema
- [x] Foreign keys and indexes configured
- [x] ON DELETE CASCADE/SET NULL properly set

### 1.4 Helper Functions ✅
- [x] Created `src/lib/db-helpers.NEW.ts`
- [x] SQL-based helper functions
- [x] File transformation utilities
- [x] RBAC filter builders

### 1.5 Seed Data ✅
- [x] Created `database/seed.sql`
- [x] Sample data for all tables
- [x] Default users with login credentials

---

## 🔄 Phase 2: Database Setup (DO THIS FIRST)

### 2.1 Run Schema Creation
```bash
# Option 1: Fresh database (recommended for testing)
mysql -u root -p -e "DROP DATABASE IF EXISTS super_lawyer;"
mysql -u root -p -e "CREATE DATABASE super_lawyer CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
mysql -u root -p super_lawyer < database/schema.sql

# Option 2: Keep existing data (migration)
# Export existing data first
mysqldump -u root -p super_lawyer --no-create-info > data_backup.sql
# Drop and recreate
mysql -u root -p super_lawyer < database/schema.sql
# Import data back
mysql -u root -p super_lawyer < data_backup.sql
```

### 2.2 Run Seed Data
```bash
mysql -u root -p super_lawyer < database/seed.sql
```

### 2.3 Verify Database
```bash
mysql -u root -p super_lawyer -e "SHOW TABLES;"
mysql -u root -p super_lawyer -e "SELECT COUNT(*) FROM users;"
```

**Expected output:**
- 16 tables created
- 8 users seeded
- 8 clients seeded
- 6 files seeded

---

## 🔨 Phase 3: Code Migration (DO THIS NEXT)

### 3.1 Replace Core Files
- [ ] **Replace db connection**
  ```bash
  # Backup old file
  mv src/lib/prisma.ts src/lib/prisma.ts.backup

  # db.ts is already created, no action needed
  ```

- [ ] **Replace db-helpers**
  ```bash
  # Backup old file
  mv src/lib/db-helpers.ts src/lib/db-helpers.ts.backup

  # Rename new file
  mv src/lib/db-helpers.NEW.ts src/lib/db-helpers.ts
  ```

### 3.2 Update API Routes (47 files total)

**Priority 1 - Core Routes (DO THESE FIRST):**

- [ ] `src/app/api/files/route.ts`
  ```bash
  # Backup
  mv src/app/api/files/route.ts src/app/api/files/route.BACKUP.ts
  # Use new version
  mv src/app/api/files/route.NEW.ts src/app/api/files/route.ts
  ```

- [ ] `src/app/api/clients/route.ts`
- [ ] `src/app/api/clients/[id]/route.ts`
- [ ] `src/app/api/stages/route.ts`
- [ ] `src/app/api/stages/[id]/route.ts`

**Priority 2 - Authentication:**
- [ ] `src/lib/auth.ts` - Update NextAuth adapter

**Priority 3 - Remaining Routes:**
- [ ] `src/app/api/files/[id]/route.ts`
- [ ] `src/app/api/files/[id]/tabs/route.ts`
- [ ] `src/app/api/files/[id]/tabs/[tabId]/route.ts`
- [ ] `src/app/api/files/intake/route.ts`
- [ ] `src/app/api/admin/users/route.ts`
- [ ] `src/app/api/admin/users/[id]/route.ts`
- [ ] `src/app/api/admin/departments/route.ts`
- [ ] `src/app/api/admin/departments/[id]/route.ts`
- [ ] `src/app/api/superadmin/companies/route.ts`
- [ ] `src/app/api/superadmin/companies/[id]/route.ts`
- [ ] `src/app/api/superadmin/users/route.ts`
- [ ] `src/app/api/superadmin/users/[id]/route.ts`
- [ ] `src/app/api/stats/sidebar/route.ts`
- [ ] `src/app/api/public/track/route.ts`
- [ ] `src/app/api/public/track/[refNumber]/route.ts`
- [ ] `src/app/api/public/track-file/route.ts`
- [ ] `src/app/api/public/projects/route.ts`
- [ ] `src/app/api/seed/route.ts`

**Migration Pattern for Each Route:**
```typescript
// BEFORE (Prisma)
import { prisma } from '@/lib/prisma'
const users = await prisma.user.findMany({ where: { companyId } })

// AFTER (Native SQL)
import { query } from '@/lib/db'
const users = await query('SELECT * FROM users WHERE companyId = ?', [companyId])
```

### 3.3 Update Frontend Pages (if using Prisma directly)

- [ ] `src/app/dashboard/page.tsx`
- [ ] `src/app/dashboard/my-files/page.tsx`
- [ ] `src/app/dashboard/superadmin/page.tsx`
- [ ] `src/app/dashboard/superadmin/users/page.tsx`
- [ ] `src/app/dashboard/superadmin/companies/page.tsx`

**Check for server components using Prisma:**
```bash
grep -r "import.*prisma" src/app/dashboard/
```

### 3.4 Update Utility Functions

- [ ] `src/lib/front-desk-helpers.ts` (if exists)
- [ ] Any custom scripts in `scripts/` folder

---

## 🧪 Phase 4: Testing

### 4.1 Test Database Connection
```bash
# Create test file
cat > test-db-connection.js << 'EOF'
require('dotenv').config()
const mysql = require('mysql2/promise')

async function testConnection() {
  try {
    const pool = mysql.createPool({
      host: 'localhost',
      user: 'root',
      password: '',
      database: 'super_lawyer',
    })

    const [rows] = await pool.execute('SELECT COUNT(*) as count FROM users')
    console.log('✅ Database connected!', rows[0])
    await pool.end()
  } catch (error) {
    console.error('❌ Connection failed:', error.message)
  }
}

testConnection()
EOF

node test-db-connection.js
```

### 4.2 Test API Routes
```bash
# Start dev server
npm run dev

# Test endpoints (use another terminal)
curl http://localhost:3000/api/files
curl http://localhost:3000/api/clients
curl http://localhost:3000/api/stages
```

### 4.3 Test User Login
- [ ] Open http://localhost:3000
- [ ] Login with: `admin@rubix.com` / `password123`
- [ ] Verify dashboard loads
- [ ] Check sidebar stats
- [ ] Test file listing

### 4.4 Test CRUD Operations
- [ ] **Create** - Add new file
- [ ] **Read** - View file list
- [ ] **Update** - Edit file details
- [ ] **Delete** - Remove file
- [ ] **Search** - Search files by refNumber
- [ ] **Filter** - Filter by fileType, status
- [ ] **Pagination** - Navigate pages

### 4.5 Test Multi-Tenant Isolation
- [ ] Login as `john@rubix.com` (Company 1)
  - Should see only Company 1 files
- [ ] Login as `michael@acelaw.com` (Company 2)
  - Should see only Company 2 files
- [ ] Login as `admin@rubix.com` (SuperAdmin)
  - Should see ALL files

### 4.6 Test RBAC (Role-Based Access)
- [ ] Litigation user sees only Litigation files
- [ ] POT/POC user sees only POT/POC files
- [ ] CO TAT user sees all files
- [ ] Admin has full access

---

## 🗑️ Phase 5: Cleanup (DO THIS LAST)

### 5.1 Remove Prisma Dependencies
```bash
# Uninstall Prisma packages
npm uninstall @prisma/client prisma @prisma/driver-adapter-utils @prisma/extension-accelerate

# Or manually edit package.json and remove:
# "@prisma/client": "^6.19.0"
# "prisma": "^6.19.0"
# "@prisma/driver-adapter-utils": "^7.0.1"
# "@prisma/extension-accelerate": "^3.0.0"

# Then run:
npm install
```

### 5.2 Delete Prisma Files
```bash
# Delete Prisma directory
rm -rf prisma/

# Delete Prisma config
rm -f prisma.config.ts.backup

# Delete backup files
rm -f src/lib/prisma.ts.backup
rm -f src/lib/db-helpers.ts.backup
```

### 5.3 Update package.json Scripts
Remove or update these scripts:
```json
{
  "scripts": {
    // REMOVE THESE:
    "db:generate": "...",
    "db:push": "...",
    "db:studio": "..."
  },
  "prisma": {
    // REMOVE THIS SECTION
  }
}
```

**Add new scripts:**
```json
{
  "scripts": {
    "db:setup": "mysql -u root -p super_lawyer < database/schema.sql",
    "db:seed": "mysql -u root -p super_lawyer < database/seed.sql",
    "db:reset": "mysql -u root -p super_lawyer -e 'DROP DATABASE IF EXISTS super_lawyer; CREATE DATABASE super_lawyer;' && npm run db:setup && npm run db:seed"
  }
}
```

### 5.4 Update Documentation
- [ ] Update `README.md` - Remove Prisma references
- [ ] Update `docs/02-Build-Flow.md` - Update database setup steps
- [ ] Update `docs/03-Database-Schema.md` - Reference SQL files instead of Prisma
- [ ] Update `docs/04-API-Routes.md` - Update code examples
- [ ] Update `CLAUDE.md` - Update tech stack section

---

## 📊 Migration Progress Tracker

| Category | Total | Completed | Status |
|----------|-------|-----------|--------|
| Core Infrastructure | 5 | 5 | ✅ DONE |
| Database Setup | 3 | 0 | ⏳ TODO |
| API Routes | 24 | 1 | 🔄 4% |
| Frontend Pages | 5 | 0 | ⏳ TODO |
| Testing | 6 | 0 | ⏳ TODO |
| Cleanup | 4 | 0 | ⏳ TODO |
| **TOTAL** | **47** | **6** | **13%** |

---

## 🆘 Troubleshooting Guide

### Problem: "Can't connect to MySQL server"
```bash
# Check if MySQL is running
sudo service mysql status

# Start MySQL
sudo service mysql start

# Verify connection manually
mysql -u root -p -e "SELECT 1"
```

### Problem: "Access denied for user 'root'@'localhost'"
```bash
# Update .env file
DATABASE_URL="mysql://root:YOUR_PASSWORD@localhost:3306/super_lawyer"

# Or reset root password
sudo mysql
ALTER USER 'root'@'localhost' IDENTIFIED BY 'new_password';
FLUSH PRIVILEGES;
```

### Problem: "Table doesn't exist"
```bash
# Re-run schema creation
mysql -u root -p super_lawyer < database/schema.sql
```

### Problem: "Duplicate entry for key"
```bash
# Clear existing data and re-seed
mysql -u root -p super_lawyer -e "SET FOREIGN_KEY_CHECKS=0; TRUNCATE TABLE users; SET FOREIGN_KEY_CHECKS=1;"
mysql -u root -p super_lawyer < database/seed.sql
```

### Problem: API returns "Database query error"
- Check `src/lib/db.ts` logs in terminal
- Verify SQL syntax
- Check parameter count matches `?` placeholders
- Enable debug mode in db.ts

### Problem: "Module not found: @prisma/client"
```bash
# You forgot to update imports!
# Search and replace:
grep -r "@prisma/client" src/
# Replace with: @/lib/db
```

---

## 📝 Quick Reference

### Login Credentials (After Seeding)
| Email | Password | Role | Company |
|-------|----------|------|---------|
| admin@rubix.com | password123 | SuperAdmin | RUBIX |
| john@rubix.com | password123 | Admin | RUBIX Corporation |
| michael@acelaw.com | password123 | Admin | Ace Law Firm |
| emma@legalsolutions.com | password123 | Admin | Legal Solutions |

### Common SQL Queries
```sql
-- Show all users
SELECT id, email, name, role FROM users;

-- Show all files with client names
SELECT f.refNumber, f.fileType, c.name as client
FROM files f
INNER JOIN clients c ON f.clientId = c.id;

-- Count files by company
SELECT co.name, COUNT(f.id) as fileCount
FROM companies co
LEFT JOIN clients cl ON cl.companyId = co.id
LEFT JOIN files f ON f.clientId = cl.id
GROUP BY co.id;
```

---

## ✅ Final Verification

Before considering migration complete:

- [ ] All 24 API routes tested and working
- [ ] User authentication works
- [ ] Multi-tenant isolation verified
- [ ] RBAC filtering works correctly
- [ ] File CRUD operations successful
- [ ] No console errors in browser
- [ ] No server errors in terminal
- [ ] Database queries optimized (no N+1 queries)
- [ ] All Prisma imports removed
- [ ] Package.json cleaned up
- [ ] Documentation updated
- [ ] Git commit with clear message

**Final Git Commit:**
```bash
git add .
git commit -m "Complete migration from Prisma to native MySQL with mysql2

- Replaced Prisma Client with mysql2 connection pool
- Created SQL query builder utilities
- Converted all API routes to native SQL
- Updated database schema to raw SQL
- Created seed data scripts
- Removed Prisma dependencies
- All tests passing
"
git push
```

---

## 🎯 Success Criteria

Migration is successful when:

1. ✅ Server starts without errors
2. ✅ Users can login successfully
3. ✅ All CRUD operations work
4. ✅ Multi-tenant isolation enforced
5. ✅ No Prisma dependencies remain
6. ✅ Performance same or better than Prisma
7. ✅ All tests passing

---

## 📚 Resources

- [mysql2 Documentation](https://github.com/sidorares/node-mysql2)
- [MySQL 8.0 Reference](https://dev.mysql.com/doc/refman/8.0/en/)
- [SQL Injection Prevention](https://cheatsheetseries.owasp.org/cheatsheets/SQL_Injection_Prevention_Cheat_Sheet.html)
- [Migration Guide](./MIGRATION-GUIDE.md) - Detailed examples
- [Query Builder Docs](./src/lib/query-builder.ts) - See code comments

---

**Need Help?** Check `MIGRATION-GUIDE.md` for detailed code examples.
