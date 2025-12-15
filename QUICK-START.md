# Quick Start - Prisma to MySQL Migration

## ⚡ 5-Minute Setup

### 1. Setup Database (2 minutes)
```bash
# Create database
mysql -u root -p -e "CREATE DATABASE super_lawyer CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"

# Run schema + seed in one command
mysql -u root -p super_lawyer < database/schema.sql && \
mysql -u root -p super_lawyer < database/seed.sql
```

### 2. Replace Files (1 minute)
```bash
# Replace db-helpers
mv src/lib/db-helpers.ts src/lib/db-helpers.ts.backup && \
mv src/lib/db-helpers.NEW.ts src/lib/db-helpers.ts

# Replace files API (example)
mv src/app/api/files/route.ts src/app/api/files/route.BACKUP.ts && \
mv src/app/api/files/route.NEW.ts src/app/api/files/route.ts
```

### 3. Test (2 minutes)
```bash
# Start server
npm run dev

# In another terminal, test API
curl http://localhost:3000/api/files
```

**✅ Done!** If you see JSON response, migration infrastructure is working.

---

## 📝 Import Cheat Sheet

### Replace These Imports:

```typescript
// ❌ OLD (Prisma)
import { prisma } from '@/lib/prisma'

// ✅ NEW (Native SQL)
import { query, queryOne, insert, execute } from '@/lib/db'
```

### Common Query Patterns:

```typescript
// SELECT all
const users = await query('SELECT * FROM users WHERE companyId = ?', [companyId])

// SELECT one
const user = await queryOne('SELECT * FROM users WHERE id = ?', [userId])

// INSERT
const id = await insert('INSERT INTO clients (name, email) VALUES (?, ?)', [name, email])

// UPDATE
await execute('UPDATE files SET fileStatus = ? WHERE id = ?', [status, fileId])

// DELETE
await execute('DELETE FROM clients WHERE id = ?', [clientId])

// COUNT
const result = await queryOne('SELECT COUNT(*) as count FROM files')
const total = result?.count || 0
```

---

## 🔍 Quick Reference

### Login Credentials (After Seed)
| Email | Password | Role |
|-------|----------|------|
| admin@rubix.com | password123 | SuperAdmin |
| john@rubix.com | password123 | Admin |
| michael@acelaw.com | password123 | Admin |

### File Structure
```
database/
  ├── schema.sql    # Run first
  └── seed.sql      # Run second

src/lib/
  ├── db.ts         # ✅ Use this
  ├── query-builder.ts # ✅ Use this
  └── db-helpers.ts    # ✅ Replace with .NEW.ts

src/app/api/files/
  ├── route.ts      # ❌ Replace this
  └── route.NEW.ts  # ✅ Use this as template
```

### Database Commands
```bash
# Connect to database
mysql -u root -p super_lawyer

# Show tables
SHOW TABLES;

# Count records
SELECT COUNT(*) FROM users;
SELECT COUNT(*) FROM files;

# View sample data
SELECT * FROM users LIMIT 5;
SELECT * FROM files LIMIT 5;
```

---

## 📚 Full Documentation

- **[PRISMA-TO-NODEJS-MIGRATION.md](PRISMA-TO-NODEJS-MIGRATION.md)** - Overview
- **[MIGRATION-GUIDE.md](MIGRATION-GUIDE.md)** - Detailed examples
- **[MIGRATION-CHECKLIST.md](MIGRATION-CHECKLIST.md)** - Complete checklist

---

## 🆘 Quick Troubleshooting

| Problem | Solution |
|---------|----------|
| Can't connect to MySQL | `sudo service mysql start` |
| Table doesn't exist | Run `database/schema.sql` |
| No data | Run `database/seed.sql` |
| Import error | Update `import` from `@prisma/client` to `@/lib/db` |
| Wrong password | Check `.env` file `DATABASE_URL` |

---

**Ready?** Start with [MIGRATION-CHECKLIST.md](MIGRATION-CHECKLIST.md) Phase 2! 🚀
