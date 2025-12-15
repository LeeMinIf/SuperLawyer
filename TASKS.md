# Development Tasks - Law Firm & Branch Management Feature

## Overview
This document outlines the remaining tasks after the database migration for the law firm and branch management feature.

**Status:** Database migration completed ✅
**Next:** API routes, admin pages, and form updates

---

## ✅ Completed

### Database Setup
- [x] Created `law_firms` table with parent-child relationship support
- [x] Created `branches` table for law firm branches
- [x] Created `ref_number_config` table for reference number configuration
- [x] Updated `files` table with `lawFirmId` and `branchId` columns
- [x] Created migration file: `database/migrations/001_law_firms_branches_refconfig.sql`
- [x] Created seed data: `database/seeds/001_law_firms_branches.sql`
- [x] Created setup instructions: `database/README.md`

### Sample Data Seeded
- Law Firms: Asiah & Hisam (main), SANCO (sub-company)
- Branches: 3 for Asiah & Hisam (KL, JB, PG), 2 for SANCO (PJ, SA)
- Ref configs: 7 file types with auto-generation enabled

---

## 📋 Pending Tasks

### Phase 1: API Routes (Backend)

#### Task 1.1: Law Firms API
**File:** `src/app/api/admin/law-firms/route.ts`

**Endpoints:**
- `GET /api/admin/law-firms` - List all law firms (with parent info)
- `POST /api/admin/law-firms` - Create new law firm
- `PUT /api/admin/law-firms/[id]` - Update law firm
- `DELETE /api/admin/law-firms/[id]` - Delete law firm (soft delete)

**Requirements:**
- Admin only (RBAC check)
- Multi-tenant isolation by companyId
- Return hierarchical structure (parent-child)
- Validate unique shortName per company

**Example Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "name": "Asiah & Hisam",
      "shortName": "AHS",
      "parentFirm": null,
      "branches": [
        { "id": 1, "name": "Kuala Lumpur - Head Office", "code": "KL-HQ" }
      ],
      "isActive": true
    },
    {
      "id": 2,
      "name": "SANCO",
      "shortName": "SANCO",
      "parentFirm": { "id": 1, "name": "Asiah & Hisam" },
      "branches": [...],
      "isActive": true
    }
  ]
}
```

---

#### Task 1.2: Branches API
**File:** `src/app/api/admin/branches/route.ts`

**Endpoints:**
- `GET /api/admin/branches?lawFirmId={id}` - List branches (optionally filtered)
- `POST /api/admin/branches` - Create new branch
- `PUT /api/admin/branches/[id]` - Update branch
- `DELETE /api/admin/branches/[id]` - Delete branch

**Requirements:**
- Admin only (RBAC check)
- Multi-tenant isolation by companyId
- Validate unique branch code per law firm
- Include law firm info in response

---

#### Task 1.3: Reference Number Config API
**File:** `src/app/api/admin/ref-config/route.ts`

**Endpoints:**
- `GET /api/admin/ref-config` - List all configs
- `PUT /api/admin/ref-config/[id]` - Update config (toggle auto/manual, format)

**Requirements:**
- Admin only (RBAC check)
- Multi-tenant isolation by companyId
- Validate format template
- Can't delete (only update autoGenerate flag)

---

#### Task 1.4: Public API for Form (Non-Admin)
**File:** `src/app/api/law-firms/route.ts`

**Endpoints:**
- `GET /api/law-firms` - List active law firms for dropdown
- `GET /api/law-firms/[id]/branches` - Get branches for selected law firm

**Requirements:**
- Accessible by all authenticated users
- Multi-tenant isolation by companyId
- Only return active law firms and branches
- Lightweight response for dropdowns

**Example Response:**
```json
{
  "success": true,
  "data": [
    { "id": 1, "name": "Asiah & Hisam", "shortName": "AHS" },
    { "id": 2, "name": "SANCO", "shortName": "SANCO" }
  ]
}
```

---

#### Task 1.5: Update File Intake API
**File:** `src/app/api/files/intake/route.ts`

**Updates Required:**
1. Accept new fields from form:
   - `clients[]` - Array of clients (not just single client)
   - `lawFirmId` - Selected law firm
   - `branchId` - Selected branch
   - `refNumber` - Manual or auto-generated
   - All new fields from detailed form

2. Handle multiple clients:
   - Create/find multiple client records
   - Link all clients to the file (may need junction table: `file_clients`)

3. Generate reference number:
   - Check `ref_number_config` for the file type
   - If `autoGenerate = true`, generate using format template
   - If `autoGenerate = false`, accept manual input
   - Increment `nextNumber` in config

4. Save law firm and branch:
   - Save `lawFirmId` and `branchId` to files table

**Helper Function:**
```typescript
// src/lib/ref-number-generator.ts
export async function generateRefNumber(
  companyId: number,
  fileType: string
): Promise<string> {
  // 1. Get config for this file type
  // 2. If autoGenerate, build ref number from format template
  // 3. Increment nextNumber
  // 4. Return generated ref number
}
```

---

### Phase 2: Admin Pages (Frontend)

#### Task 2.1: Law Firms Management Page
**File:** `src/app/dashboard/admin/law-firms/page.tsx`

**Features:**
- Table view: Show all law firms with parent info
- Create button: Open modal/drawer to create new law firm
- Edit button: Open modal/drawer to edit law firm
- Delete button: Soft delete (set isActive = false)
- Show sub-companies indented or with visual indicator

**Components Needed:**
- `LawFirmTable.tsx` - Table component
- `LawFirmForm.tsx` - Form for create/edit (with parent selector)

---

#### Task 2.2: Branches Management Page
**File:** `src/app/dashboard/admin/branches/page.tsx`

**Features:**
- Law firm selector dropdown
- Table view: Show branches for selected law firm
- Create button: Create new branch
- Edit button: Edit branch
- Delete button: Delete branch

**Components Needed:**
- `BranchTable.tsx` - Table component
- `BranchForm.tsx` - Form for create/edit

---

#### Task 2.3: Reference Number Config Page
**File:** `src/app/dashboard/admin/ref-config/page.tsx`

**Features:**
- Table view: Show all file types with current config
- Toggle auto-generate on/off
- Edit format template (with validation)
- Change reset period (YEARLY, MONTHLY, NEVER)
- Manually reset counter

**Components Needed:**
- `RefConfigTable.tsx` - Table component
- `RefConfigForm.tsx` - Form for editing config

**Format Template Help:**
Display format help text:
```
{PREFIX} - Company prefix (AHS, SANCO)
{TYPE} - File type (SPA, LOAN, etc.)
{NUM:03} - Sequential number with padding (001, 002, etc.)
{MONTH} - Current month (01-12)
{YEAR:2} - Year (last 2 digits: 24, 25)
{AUTO} - Literal "AUTO"

Example: AHS/SPA/001/12-24/AUTO
```

---

### Phase 3: Form Updates (Frontend)

#### Task 3.1: Update FileIntakeForm
**File:** `src/components/forms/FileIntakeForm.tsx`

**Updates Required:**

1. **Remove "SANCO" from file type dropdown**
   - Keep only: SPA, LOAN, POT&POC, Developer, Litigation, DOC/DRR, AUCTION

2. **Add Company Dropdown (after File Type)**
   ```typescript
   <FormField name="lawFirmId">
     <FormLabel>Company / Law Firm *</FormLabel>
     <Select onValueChange={handleLawFirmChange}>
       <SelectTrigger>
         <SelectValue placeholder="Select company" />
       </SelectTrigger>
       <SelectContent>
         {lawFirms.map(firm => (
           <SelectItem key={firm.id} value={firm.id}>
             {firm.name}
           </SelectItem>
         ))}
       </SelectContent>
     </Select>
   </FormField>
   ```

3. **Add Branch Dropdown (after Company)**
   - Only show if law firm selected
   - Filter branches by selected `lawFirmId`
   ```typescript
   {selectedLawFirm && (
     <FormField name="branchId">
       <FormLabel>Branch *</FormLabel>
       <Select>
         <SelectTrigger>
           <SelectValue placeholder="Select branch" />
         </SelectTrigger>
         <SelectContent>
           {branches
             .filter(b => b.lawFirmId === selectedLawFirm)
             .map(branch => (
               <SelectItem key={branch.id} value={branch.id}>
                 {branch.name} ({branch.code})
               </SelectItem>
             ))}
         </SelectContent>
       </Select>
     </FormField>
   )}
   ```

4. **Update Reference Number Field**
   - Check if auto-generate is enabled for this file type
   - If auto: Show read-only field with "Auto-generated" placeholder
   - If manual: Show editable input field
   ```typescript
   {refConfig?.autoGenerate ? (
     <Input value="Auto-generated" disabled />
   ) : (
     <Input
       value={formData.refNumber}
       onChange={e => setFormData({ ...formData, refNumber: e.target.value })}
       placeholder="Enter reference number manually"
     />
   )}
   ```

5. **Fetch Data on Mount**
   ```typescript
   useEffect(() => {
     // Fetch law firms
     fetch('/api/law-firms')
       .then(res => res.json())
       .then(data => setLawFirms(data.data))

     // Fetch branches
     fetch('/api/law-firms/branches')
       .then(res => res.json())
       .then(data => setBranches(data.data))

     // Fetch ref config for selected file type
     if (fileType) {
       fetch(`/api/ref-config?fileType=${fileType}`)
         .then(res => res.json())
         .then(data => setRefConfig(data.data))
     }
   }, [fileType])
   ```

---

### Phase 4: Database Schema Documentation

#### Task 4.1: Update docs/03-Database-Schema.md
Add documentation for:
- `law_firms` table
- `branches` table
- `ref_number_config` table
- Updated `files` table columns

---

### Phase 5: Testing

#### Task 5.1: Manual Testing Checklist
- [ ] Run migration successfully
- [ ] Verify seed data inserted correctly
- [ ] Test law firms CRUD (create, read, update, delete)
- [ ] Test branches CRUD
- [ ] Test ref number auto-generation
- [ ] Test ref number manual input
- [ ] Test file intake form with law firm and branch selection
- [ ] Verify files are linked to correct law firm and branch
- [ ] Test multi-tenant isolation (different companies can't see each other's data)

---

## 🔧 Development Tips

### Database Connection
```typescript
import { query, queryOne, insert, execute } from "@/lib/db"

// Example: Get law firms
const lawFirms = await query(
  'SELECT * FROM law_firms WHERE companyId = ? AND isActive = TRUE',
  [companyId]
)
```

### RBAC Helper
```typescript
import { isAdmin } from "@/lib/rbac"

// Check if user is admin
if (!isAdmin(session)) {
  return NextResponse.json({ error: "Forbidden" }, { status: 403 })
}
```

### Multi-Tenant Isolation
Always filter by `companyId`:
```sql
WHERE companyId = ?
```

---

## 📚 References

- Main documentation: `CLAUDE.md`
- Database README: `database/README.md`
- Migration file: `database/migrations/001_law_firms_branches_refconfig.sql`
- Seed data: `database/seeds/001_law_firms_branches.sql`
- API patterns: `src/app/api/files/route.ts` (example)
- Form patterns: `src/components/forms/FileIntakeForm.tsx`

---

## ⚠️ Important Notes

1. **Always use companyId for multi-tenant isolation**
2. **Admin-only endpoints must check RBAC**
3. **Validate unique constraints** (shortName, branch codes)
4. **Handle parent-child law firm relationships** carefully
5. **Test ref number generation** thoroughly (format parsing, number increment)
6. **Support both auto and manual ref numbers** in the form

---

## 🚀 Getting Started

1. Run the database migration:
   ```bash
   mysql -u root -p super_lawyer < database/migrations/001_law_firms_branches_refconfig.sql
   mysql -u root -p super_lawyer < database/seeds/001_law_firms_branches.sql
   ```

2. Pick a task from Phase 1 (API Routes) and start building!

3. Test your API endpoint with Postman or curl before moving to frontend

4. Follow the existing code patterns in `src/app/api/files/route.ts`

---

**Questions?** Check `CLAUDE.md` or ask the team!
