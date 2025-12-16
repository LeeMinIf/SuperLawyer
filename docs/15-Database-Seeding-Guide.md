# Database Seeding Guide

## Overview

This guide explains how to use the database seeding system for the Super Lawyer application.

---

## Quick Start (NPM Scripts)

### First Time Setup
```bash
# 1. Copy .env.example to .env
cp .env.example .env

# 2. Run full reset (creates database, schema, and seed)
npm run seed:reset
```

### Re-seed Database
```bash
# Just run seed data (database must exist)
npm run seed
```

---

## Available Scripts

### NPM Scripts (Recommended)

| Command | Description |
|---------|-------------|
| `npm run seed` | Run seed data only (database must exist) |
| `npm run seed:reset` | Drop database, create, run schema, then seed |

**Benefits:**
- ✅ Cross-platform (works on Windows, Mac, Linux)
- ✅ No password prompts (uses .env)
- ✅ Automatic error handling
- ✅ Clear progress messages
- ✅ Shows test credentials after seeding

### Manual MySQL Scripts

| Command | Description |
|---------|-------------|
| `npm run db:setup` | Run schema.sql only (requires password prompt) |
| `npm run db:seed` | Run seed.sql only (requires password prompt) |
| `npm run db:reset` | Full reset with password prompts |

---

## Configuration

### Environment Variables (.env)

```bash
# Database Configuration
DB_HOST=localhost          # MySQL host
DB_PORT=3306              # MySQL port
DB_USER=root              # MySQL username
DB_PASSWORD=              # MySQL password (empty for Laragon)
DB_NAME=super_lawyer      # Database name
```

### For Laragon Users
```bash
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=              # Leave empty or set to "root"
DB_NAME=super_lawyer
```

### For XAMPP Users
```bash
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=              # Leave empty
DB_NAME=super_lawyer
```

### For Production/Remote MySQL
```bash
DB_HOST=your-mysql-host.com
DB_PORT=3306
DB_USER=your_username
DB_PASSWORD=your_password
DB_NAME=super_lawyer
```

---

## Usage Examples

### Scenario 1: First Time Setup
```bash
# Team member clones the repo
git clone <repo-url>
cd super-lawyer

# Install dependencies
npm install

# Setup environment
cp .env.example .env
# Edit .env if needed

# Run full database setup
npm run seed:reset

# Output shows:
# ✅ Database reset and seeding completed successfully!
# 📚 Test Credentials:
#    SuperAdmin: superadmin@rubix.com
#    Password: SuperLawyer@2025!
```

### Scenario 2: Update Seed Data
```bash
# Developer updates database/seed.sql
# Re-run seed on existing database

npm run seed

# Output shows:
# ✅ Database seeding completed successfully!
```

### Scenario 3: Fresh Start (Reset Everything)
```bash
# Reset database to clean state
npm run seed:reset

# This will:
# 1. Drop database if exists
# 2. Create new database
# 3. Run schema.sql (create all tables)
# 4. Run seed.sql (insert test data)
```

---

## Seed Data Summary

After running seed scripts, you'll have:

### Users: 27 Total
- 1 SuperAdmin (access all companies)
- 2 Admins (1 per company)
- 10 Managers (across departments)
- 12 PICs (assigned to files)
- 2 Front Desk users

### Companies: 2
- Rubix
- Asiah & Hisam

### Departments: 12 (6 per company)
- HR
- Marketing
- Conveyancing
- Litigation
- Accounts
- Front Desk

### Files: 25 Total
- 18 Rubix files (SPA, LOAN, POT, POC, Developer, Litigation)
- 7 Asiah & Hisam files (all types)

### Other Data
- 25 Clients
- 20 Properties
- 25 Financial records
- 116 Stage masters
- Sample file stages for progress tracking

---

## Test Credentials

**All users have password: `SuperLawyer@2025!`**

### SuperAdmin
- Email: `superadmin@rubix.com`

### Managers (Rubix)
- `manager.hr@rubix.com`
- `manager.marketing@rubix.com`
- `manager.convey@rubix.com`
- `manager.litigation@rubix.com`
- `manager.accounts@rubix.com`

### Managers (Asiah & Hisam)
- `manager.hr@ahs.com`
- `manager.marketing@ahs.com`
- `manager.convey@ahs.com`
- `manager.litigation@ahs.com`
- `manager.accounts@ahs.com`

**See `database/README.md` for complete list of PICs and other accounts.**

---

## Troubleshooting

### Error: "mysql: command not found"

**Solution**: Add MySQL to your PATH

**Windows (Laragon):**
```bash
# Add to PATH: C:\laragon\bin\mysql\mysql-8.x.x-winx64\bin
```

**Mac:**
```bash
# Install MySQL via Homebrew
brew install mysql
```

### Error: "Access denied for user 'root'@'localhost'"

**Solution**: Update `.env` with correct password

```bash
# Check your MySQL root password
# For Laragon: usually empty or "root"
# For XAMPP: usually empty
# Update .env accordingly
DB_PASSWORD=your_password_here
```

### Error: "Database 'super_lawyer' doesn't exist"

**Solution**: Use `seed:reset` instead of `seed`

```bash
# seed:reset will create the database
npm run seed:reset
```

### Error: "Cannot find module 'mysql2'"

**Solution**: Install dependencies

```bash
npm install
```

---

## Script Internals

### How `npm run seed:reset` Works

1. **Drops database** (if exists)
   ```sql
   DROP DATABASE IF EXISTS super_lawyer;
   ```

2. **Creates database** with UTF-8 support
   ```sql
   CREATE DATABASE super_lawyer CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
   ```

3. **Runs schema.sql** to create all 16 tables
   - companies, subscriptions, departments, users
   - clients, properties, financials, files
   - stage_masters, file_stages, etc.

4. **Runs seed.sql** to insert test data
   - 27 users across 2 companies
   - 25 files with various types
   - Financial records, properties, stages

5. **Shows test credentials** for easy login

### Script Location
- `scripts/seed.js` - Main seeding script
- `database/schema.sql` - Database schema
- `database/seed.sql` - Seed data (master file)

---

## Best Practices

### For Team Members
1. ✅ Always use `npm run seed:reset` for first-time setup
2. ✅ Use `npm run seed` when updating existing data
3. ✅ Never modify `database/seed.sql` directly without team discussion
4. ✅ Keep `.env` file local (never commit to git)

### For Developers
1. ✅ Test your changes with `npm run seed:reset` before committing
2. ✅ Ensure seed.sql always creates complete, valid data
3. ✅ Update `database/README.md` when changing seed structure
4. ✅ Keep passwords consistent (`SuperLawyer@2025!`)

---

**Last Updated**: December 16, 2025
