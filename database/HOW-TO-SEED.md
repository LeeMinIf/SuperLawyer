# 🚀 HOW TO SEED EMPTY TABLES

## Quick 3-Step Process

### **Step 1: Check Which Tables Are Empty**

In HeidiSQL:
1. Open the file: `database/01-check-empty-tables.sql`
2. Execute it (F9 or click ▶️)
3. Look at the results - it will show which tables are empty

---

### **Step 2: Run Seed Files Based on Results**

Based on what's empty, run these files **in HeidiSQL**:

#### **If stage_masters is EMPTY:**
```
File: database/seed-stages.sql
```
**How to run:**
- File → Run SQL file → `database/seed-stages.sql`

---

#### **If law_firms, branches, or ref_number_config are EMPTY:**
```
File: database/seeds/001_law_firms_branches_safe.sql
```
**How to run:**
- File → Run SQL file → `database/seeds/001_law_firms_branches_safe.sql`

---

#### **If companies, users, or departments are EMPTY:**
```
File: database/seed.sql
```
**How to run:**
- File → Run SQL file → `database/seed.sql`

---

### **Step 3: Verify**

Run `database/01-check-empty-tables.sql` again to verify all tables now have data.

---

## 📋 Summary of Seed Files

| Seed File | What It Does |
|-----------|--------------|
| `database/seed.sql` | Seeds companies, users, departments, subscriptions, clients, properties, files |
| `database/seed-stages.sql` | Seeds stage_masters (57 workflow stages) |
| `database/seeds/001_law_firms_branches_safe.sql` | Seeds law_firms, branches, ref_number_config |

---

## ✅ That's It!

Just run the check script, then run the appropriate seed files for empty tables.
