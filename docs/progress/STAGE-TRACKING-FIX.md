# Stage Tracking System - Fix Summary

## Issues Identified

### Problem 1: Current Stage Not Starting
**Symptom**: Files showed "Not Started" even when they should be at the first stage.

**Root Cause**:
- The file stage records were incomplete - only creating records for completed and current stages
- Missing stage records for all sequential stages from start to end
- The public tracker API logic incorrectly identified current stage

### Problem 2: Files Skipping Stages
**Symptom**: Files were not following sequential stage order.

**Root Cause**:
- Seed data used incorrect stage IDs for file types
- File stages were not created sequentially
- Missing intermediate stage records

---

## Fixes Applied

### ✅ Fix 1: Updated Seed Data Logic ([seed.ts](prisma/seed.ts))

**Created helper function `createFileStages()`** to automatically:
- Generate all stage records from start to current stage
- Mark completed stages with dates (in sequence)
- Mark current stage as "In Progress"
- Skip creating records for pending stages (they appear from `stage_masters` table)

```typescript
async function createFileStages(
  fileId: number,
  startStageId: number,
  endStageId: number,
  currentStageId: number,
  baseDate: Date
) {
  // Creates Completed stages (stageId < currentStageId)
  // Creates 1 In Progress stage (stageId === currentStageId)
  // Skips Pending stages (stageId > currentStageId)
}
```

**Benefits**:
- ✅ Ensures ALL stages from start to current are tracked
- ✅ Maintains sequential order (no skipping)
- ✅ Proper status assignment (Completed → In Progress → Pending)
- ✅ Realistic date progression (3 days between stages)

---

### ✅ Fix 2: Corrected Stage IDs ([seed.ts](prisma/seed.ts))

Fixed incorrect stage ID mappings for file types:

| File Type | Stage Range | Correct IDs | Issue |
|-----------|-------------|-------------|-------|
| **SPA** (Conveyancing) | CONV01 - CONV17 | 1 - 17 | ✅ Was correct |
| **POT** | POT01 - POT11 | 18 - 28 | ✅ Was correct |
| **Litigation** (LOD) | LOD01 - LOD07 | 58 - 64 | ❌ Fixed: was using 56-62 |
| **LOAN** | LOAN01 - LOAN05 | 65 - 69 | ❌ Fixed: was using 63-67 |

**Before Fix:**
```typescript
// File 3 (Litigation) - WRONG IDs
file3.currentStageId: 60 // Wrong!
createFileStages(file3.id, 56, 62, 60) // Wrong range!

// File 4 (LOAN) - WRONG IDs
file4.currentStageId: 64 // Wrong!
createFileStages(file4.id, 63, 67, 64) // Wrong range!
```

**After Fix:**
```typescript
// File 3 (Litigation) - CORRECT
file3.currentStageId: 62 // LOD05 (stage ID 62)
createFileStages(file3.id, 58, 64, 62) // LOD01-LOD07

// File 4 (LOAN) - CORRECT
file4.currentStageId: 66 // LOAN02 (stage ID 66)
createFileStages(file4.id, 65, 69, 66) // LOAN01-LOAN05
```

---

### ✅ Fix 3: Updated Public Tracker API ([src/app/api/public/track/route.ts](src/app/api/public/track/route.ts))

**Old Logic** (INCORRECT):
```typescript
isCurrent: fileStage?.status === 'In Progress' || fileStage?.status === 'Pending'
```
❌ **Problem**: ALL pending stages marked as "current" - caused confusion

**New Logic** (CORRECT):
```typescript
// Only "In Progress" is current
isCurrent: fileStage?.status === 'In Progress'

// Find current stage properly:
let currentStage = timeline.find((s) => s.status === 'In Progress')
if (!currentStage) {
  // If no "In Progress", get first pending (file not started)
  currentStage = timeline.find((s) => s.status === 'Pending')
}
```

✅ **Result**: Only ONE stage marked as current at a time

---

## Stage Flow Explanation

### How Stages Work Now:

1. **Completed Stages** (`status = 'Completed'`)
   - Have `file_stages` records
   - Have completion dates
   - Show green checkmark ✅ in tracker

2. **Current Stage** (`status = 'In Progress'`)
   - Has ONE `file_stages` record
   - Has start date
   - Shows blue clock 🔄 in tracker
   - This is where the file is NOW

3. **Pending Stages** (no `file_stages` record)
   - Do NOT have `file_stages` records yet
   - Show up from `stage_masters` table
   - Show grey circle ⭕ in tracker
   - Marked as `status = 'Pending'` in timeline

### Example: File "AHS/SPA/KB/01/12-24/AHM"
```
✅ CONV01 - Initial File Opening (Completed - Dec 15, 2024)
✅ CONV02 - Consent & MOT Prep (Completed - Dec 18, 2024)
🔄 CONV03 - Agreement Execution (In Progress - Jan 5, 2025) ← CURRENT
⭕ CONV04 - Developer Correspondence (Pending)
⭕ CONV05 - Loan Agreement (Pending)
... (12 more pending stages)
```

---

## Verification Results

All 4 sample files now track correctly:

### ✅ File 1: SPA (Conveyancing)
- **Type**: SPA
- **Current**: CONV03 - Agreement Execution (3/17)
- **Completed**: 2 stages ✅
- **In Progress**: 1 stage 🔄
- **Pending**: 14 stages ⭕

### ✅ File 2: POT
- **Type**: POT
- **Current**: POT11 - Safekeeping (11/11)
- **Completed**: 10 stages ✅
- **In Progress**: 1 stage 🔄 (almost complete)
- **Pending**: 0 stages

### ✅ File 3: Litigation (LOD)
- **Type**: Litigation
- **Current**: LOD05 - Service to Demanded Party (5/7)
- **Completed**: 4 stages ✅
- **In Progress**: 1 stage 🔄
- **Pending**: 2 stages ⭕

### ✅ File 4: LOAN
- **Type**: LOAN
- **Current**: LOAN02 - Documents Submitted (2/5)
- **Completed**: 1 stage ✅
- **In Progress**: 1 stage 🔄
- **Pending**: 3 stages ⭕

---

## Testing Instructions

### 1. Verify Database
```bash
npm run db:seed
node scripts/verify-stages.js
```

### 2. Test Public Tracker
1. Start server: `npm run dev`
2. Open: http://localhost:3000/track
3. Test with:
   - `AHS/SPA/KB/01/12-24/AHM` (SPA - In Progress)
   - `AHS/POT/KB/02/01-25/SIT` (POT - Almost Complete)
   - `AHS/LIT/KB/03/01-25/LEE` (Litigation)
   - `AHS/LOAN/KB/04/02-25/RAJ` (LOAN)

### 3. Expected Results
✅ Current stage displays correctly
✅ All stages show in sequential order
✅ No stages are skipped
✅ Progress percentage accurate
✅ Timeline shows completed → current → pending

---

## Files Modified

1. [prisma/seed.ts](prisma/seed.ts) - Fixed stage creation logic
2. [src/app/api/public/track/route.ts](src/app/api/public/track/route.ts) - Fixed current stage detection

## New Helper Scripts

1. [scripts/verify-stages.js](scripts/verify-stages.js) - Verify stage tracking
2. [scripts/list-stages.js](scripts/list-stages.js) - List all stages by file type

---

## Key Learnings

### ✅ Stage Tracking Rules:
1. **Sequential Order**: Stages MUST follow `sequenceOrder` from start to current
2. **One Current Stage**: Only ONE stage should be "In Progress" at a time
3. **Complete Before Advance**: Must complete current stage before moving to next
4. **Don't Skip**: All intermediate stages must be tracked

### ✅ Database Structure:
- `stage_masters` = **Definition** of all possible stages (per file type)
- `file_stages` = **Actual progress** of specific file
- `files.currentStageId` = **Pointer** to current stage in `stage_masters`

### ✅ Timeline Building:
```sql
-- Timeline = All possible stages + actual progress
SELECT
  sm.* AS stage_definition,
  fs.* AS file_progress
FROM stage_masters sm
LEFT JOIN file_stages fs ON fs.stageId = sm.id AND fs.fileId = :fileId
WHERE sm.fileType = :fileType
ORDER BY sm.sequenceOrder ASC
```

---

## Future Enhancements

1. **Stage Update API**: Create API to advance files to next stage
2. **Stage History**: Track date/time/user for each stage change
3. **Stage Notifications**: Email/SMS when stage changes
4. **Bulk Stage Update**: Update multiple files at once
5. **Stage Dependencies**: Define prerequisites between stages
6. **Custom Stages**: Allow companies to define custom stages

---

**Fixed by**: Claude (AI Assistant)
**Date**: December 6, 2024
**Status**: ✅ Complete and Verified
