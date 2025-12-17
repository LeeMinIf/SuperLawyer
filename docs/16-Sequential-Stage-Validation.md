# Sequential Stage Validation System

**Date**: 2025-12-17
**Feature**: Enforce sequential stage progression - prevent skipping stages

---

## Overview

The system now enforces **strict sequential stage validation** to ensure files progress through workflow stages in the correct order. Users cannot skip stages or mark later stages as completed if earlier stages haven't been completed yet.

This ensures:
- ✅ **Data integrity** - Accurate workflow tracking
- ✅ **Process compliance** - Follow proper procedures
- ✅ **Realistic timelines** - TAT calculations are accurate
- ✅ **Audit trail** - Complete stage history

---

## How It Works

### Core Principle
**Stages MUST be completed in sequence order within their category.**

Each stage has a `sequenceOrder` field (1, 2, 3, 4, etc.) that determines its position in the workflow.

### Validation Rules

#### Rule 1: Adding New Stages (POST)
When adding a new stage to a file:
- ✅ You CAN add Stage 3 if Stages 1 and 2 are completed
- ❌ You CANNOT add Stage 5 if Stage 3 or 4 is not completed

#### Rule 2: Completing Stages (PUT)
When updating a stage status to "Completed":
- ✅ You CAN complete Stage 4 if Stages 1, 2, 3 are completed
- ❌ You CANNOT complete Stage 6 if Stage 5 is not completed

#### Rule 3: Category Isolation
- Validation applies **within each category** independently
- CONVEYANCING stages are validated separately from POT_POC stages
- Different file types in the same category share the same sequence

---

## API Implementation

### POST `/api/files/:id/stages`
Add a new stage to a file with sequential validation.

**Request Body:**
```json
{
  "stageId": 3,
  "startDate": "2024-12-17 10:00:00",
  "submittedDate": "2024-12-18 14:00:00",
  "completedDate": "2024-12-18 16:00:00",
  "remarks": "Stage completed successfully",
  "status": "Completed"
}
```

**Success Response (200):**
```json
{
  "success": true,
  "data": {
    "id": 15,
    "fileId": 1,
    "stageId": 3,
    "startDate": "2024-12-17 10:00:00",
    "submittedDate": "2024-12-18 14:00:00",
    "completedDate": "2024-12-18 16:00:00",
    "status": "Completed",
    "stageCode": "CONVEY-03",
    "stageName": "SPA & LA Signing",
    "sequenceOrder": 3
  },
  "message": "Stage progress added successfully"
}
```

**Error Response (400) - Stage Skip Detected:**
```json
{
  "success": false,
  "error": "Cannot skip to stage 'FA Stamping & Applications'. Please complete stage 'LA Execution' first (sequence 5)."
}
```

**Error Response (400) - Stage Already Exists:**
```json
{
  "success": false,
  "error": "This stage has already been added to the file"
}
```

### PUT `/api/files/:id/stages`
Update existing file stage with sequential validation.

**Request Body:**
```json
{
  "fileStageId": 15,
  "status": "Completed",
  "completedDate": "2024-12-18 16:00:00",
  "remarks": "Completed ahead of schedule"
}
```

**Success Response (200):**
```json
{
  "success": true,
  "data": {
    "id": 15,
    "fileId": 1,
    "stageId": 5,
    "status": "Completed",
    "completedDate": "2024-12-18 16:00:00",
    "stageName": "LA Execution",
    "sequenceOrder": 5
  },
  "message": "Stage progress updated successfully"
}
```

**Error Response (400) - Out of Order Completion:**
```json
{
  "success": false,
  "error": "Cannot complete stage 'FA Stamping & Applications'. Please complete stage 'LA Execution' first (sequence 5)."
}
```

---

## Database Seed Data

All file_stages entries in `database/seed.sql` now follow strict sequential order.

### Example 1: FILE 3 (SPA-2024-003)
**Category**: CONVEYANCING
**Status**: Completed - All 17 stages in sequence

```sql
-- Sequential stages 1-17 (no skips)
(3, 1, 'Completed', ..., 'File opened'),
(3, 2, 'Completed', ..., 'Consent obtained'),
(3, 3, 'Completed', ..., 'Agreement executed'),
(3, 4, 'Completed', ..., 'Documents received'),
-- ... continues through stage 17
(3, 17, 'Completed', ..., 'VP completed, file closed')
```

### Example 2: FILE 4 (LOAN-2024-001)
**Category**: CONVEYANCING
**Status**: In Progress - 6 stages sequential

```sql
-- Sequential stages 1-6 (no skips)
(4, 1, 'Completed', ..., 'Loan file opened'),
(4, 2, 'Completed', ..., 'Consent obtained'),
(4, 3, 'Completed', ..., 'SPA and LA signed'),
(4, 4, 'Completed', ..., 'LONO to developer'),
(4, 5, 'Completed', ..., 'LA executed'),
(4, 6, 'In Progress', ..., 'FA stamping in progress')
```

### Example 3: FILE 9 (POC-2024-001)
**Category**: POT_POC
**Status**: Completed - All 12 stages sequential

```sql
-- Sequential stages 20-31 (POT_POC category)
(9, 20, 'Completed', ..., 'Documents requested'),
(9, 21, 'Completed', ..., 'Docs drafted'),
(9, 22, 'Completed', ..., 'Signed'),
-- ... continues through stage 31
(9, 31, 'Completed', ..., 'File completed')
```

### Example 4: FILE 21 (LOAN-2024-001) - Company 2
**Category**: CONVEYANCING
**Status**: In Progress - 6 stages sequential

```sql
-- Sequential stages 59-64 (Company 2 stage IDs)
(21, 59, 'Completed', ..., 'Loan file opened'),
(21, 60, 'Completed', ..., 'Consent processed'),
(21, 61, 'Completed', ..., 'SPA and LA signed'),
(21, 62, 'Completed', ..., 'LONO sent to developer'),
(21, 63, 'Completed', ..., 'LA executed'),
(21, 64, 'In Progress', ..., 'FA stamping in progress')
```

---

## Stage Categories & Sequences

### CONVEYANCING (Stages 1-17)
Used by: SPA, LOAN files
1. Initial File Opening & Setup
2. Consent & MOT Prep
3. SPA & LA Signing
4. LONO to Developer
5. LA Execution
6. FA Stamping & Applications
7. Caveat Registration
8. Redemption Statement Prep
9. Redemption Statement Execution
10. Discharge of Charge
11. Stamping of Documents
12. Blanket Consent from State
13. Present Documents to Land Office
14. Advise BPP
15. Bank Disbursement
16. VP & Final Disbursement
17. File Completion

### POT_POC (Stages 20-31)
Used by: POT, POC files
20. Request Documents from Client
21. Drafting & Appointment
22. Signing of Documents
23. Submit MOT to Developer
24. Submit MOC to Bank
25. Request Original Title from Bank
26. Stamping of Forms
27. Obtain Redemption Statement
28. Receive Original FA
29. Present to Land Office
30. Safekeeping of Documents
31. File Completion

### CIVIL_SYARIAH (Stages 40-45)
Used by: Litigation files
40. File Registration & Initial Review
41. Preparation of Statement of Claim
42. Filing and Service
43. Court Proceedings & Hearing
44. Judgment & Orders
45. Enforcement & Completion

### SMALL_ESTATE (Stages 50-55)
Used by: Small Estate files
50. Petition Preparation
51. Document Collection
52. LA Signing
53. Submission to High Court
54. Grant of LA
55. Distribution & Closure

### ORDER_FOR_SALE (Stages 56-57)
Used by: Order for Sale files
56. Application Preparation
57. Court Order & Execution

### LETTER_OF_DEMAND (Stages 58)
Used by: Letter of Demand files
58. LOD Preparation & Issuance

---

## Real-World Examples

### ✅ Example 1: Valid Sequential Addition
**Scenario**: File has completed stages 1, 2, 3. User wants to add stage 4.

```bash
POST /api/files/1/stages
{
  "stageId": 4,
  "status": "In Progress"
}

# ✅ SUCCESS - Stage 4 is next in sequence
```

### ❌ Example 2: Invalid Skip
**Scenario**: File has completed stages 1, 2. User tries to add stage 5.

```bash
POST /api/files/1/stages
{
  "stageId": 5,
  "status": "In Progress"
}

# ❌ ERROR: "Cannot skip to stage 'LA Execution'.
#           Please complete stage 'LONO to Developer' first (sequence 4)."
```

### ✅ Example 3: Valid Completion
**Scenario**: File has stages 1-4 completed, stage 5 is pending. Mark stage 5 as completed.

```bash
PUT /api/files/1/stages
{
  "fileStageId": 15,
  "status": "Completed",
  "completedDate": "2024-12-17 16:00:00"
}

# ✅ SUCCESS - All previous stages completed
```

### ❌ Example 4: Out of Order Completion
**Scenario**: File has stages 1-3 completed, stage 4 pending, stage 5 exists but pending. Try to mark stage 5 as completed.

```bash
PUT /api/files/1/stages
{
  "fileStageId": 16,
  "status": "Completed"
}

# ❌ ERROR: "Cannot complete stage 'LA Execution'.
#           Please complete stage 'LONO to Developer' first (sequence 4)."
```

### ✅ Example 5: Status Change (Non-Completion)
**Scenario**: Change stage status from Pending to In Progress (no completion).

```bash
PUT /api/files/1/stages
{
  "fileStageId": 15,
  "status": "In Progress",
  "submittedDate": "2024-12-17 10:00:00"
}

# ✅ SUCCESS - No validation needed for non-completion status changes
```

---

## Validation Logic Flow

### POST Request Validation
```
1. Verify user is authenticated
2. Verify file belongs to user's company
3. Retrieve stage details (stageCode, category, sequenceOrder)
4. Get all completed stages for this file
5. Get all stages for this category (ordered by sequence)
6. Find position of new stage in sequence
7. Check if all previous stages are completed
   - If NOT: Return error with missing stage name
   - If YES: Proceed to insert
8. Create file_stage record
9. Update file.currentStageId
10. Return success with created record
```

### PUT Request Validation
```
1. Verify user is authenticated
2. Verify file belongs to user's company
3. Retrieve existing file_stage record
4. Check if status is being changed to "Completed"
   - If NO: Skip validation, proceed to update
   - If YES: Continue validation
5. Get all completed stages for this file (excluding current)
6. Get all stages for this category (ordered by sequence)
7. Find position of current stage in sequence
8. Check if all previous stages are completed
   - If NOT: Return error with missing stage name
   - If YES: Proceed to update
9. Update file_stage record
10. Return success with updated record
```

---

## Benefits

### For Users
- ✅ **Clear guidance** - Know exactly which stage to work on next
- ✅ **No confusion** - Cannot accidentally skip stages
- ✅ **Data accuracy** - Timeline and progress are always correct
- ✅ **Error prevention** - System prevents invalid data entry

### For Management
- ✅ **Reliable reports** - TAT calculations are accurate
- ✅ **Process compliance** - All files follow proper procedures
- ✅ **Audit integrity** - Complete stage history for every file
- ✅ **Quality assurance** - No shortcuts or missing steps

### For Clients
- ✅ **Accurate tracking** - Public tracking page shows real progress
- ✅ **Realistic timelines** - Expected completion dates are reliable
- ✅ **Transparency** - Clear visibility into file status
- ✅ **Trust** - Professional and systematic approach

---

## Testing the Feature

### Test Case 1: Add Stage in Sequence
```bash
# Setup: File has stages 1, 2 completed
# Action: Add stage 3
POST /api/files/1/stages { "stageId": 3, "status": "Pending" }
# Expected: ✅ SUCCESS
```

### Test Case 2: Try to Skip Stage
```bash
# Setup: File has stages 1, 2 completed
# Action: Try to add stage 4 (skipping 3)
POST /api/files/1/stages { "stageId": 4, "status": "Pending" }
# Expected: ❌ ERROR - "Cannot skip to stage..."
```

### Test Case 3: Complete in Order
```bash
# Setup: File has stages 1-4 completed, stage 5 exists as pending
# Action: Mark stage 5 as completed
PUT /api/files/1/stages { "fileStageId": 15, "status": "Completed" }
# Expected: ✅ SUCCESS
```

### Test Case 4: Complete Out of Order
```bash
# Setup: File has stages 1-3 completed, stages 4-5 exist as pending
# Action: Try to mark stage 5 as completed (stage 4 still pending)
PUT /api/files/1/stages { "fileStageId": 16, "status": "Completed" }
# Expected: ❌ ERROR - "Cannot complete stage..."
```

### Test Case 5: Update Without Completion
```bash
# Setup: Any file with stages
# Action: Update remarks or dates without changing to "Completed"
PUT /api/files/1/stages { "fileStageId": 15, "remarks": "Updated info" }
# Expected: ✅ SUCCESS - No validation needed
```

---

## Files Modified

1. **`src/app/api/files/[id]/stages/route.ts`**
   - Added sequential validation in POST method
   - Added PUT method with sequential validation
   - Updated to use new date fields (startDate, submittedDate, completedDate)

2. **`database/seed.sql`**
   - Fixed FILE 4: Added missing stages 2-5 (was skipping from 1 to 5)
   - Fixed FILE 5: Added missing stages 2-4 (was skipping from 1 to 5)
   - Fixed FILE 9: Added missing stage 27 (was jumping from 26 to 28)
   - Fixed FILE 21: Added missing stages 60-62 (was skipping from 59 to 63)
   - All files now follow strict sequential progression

---

## Future Enhancements

1. **UI Indicators**
   - Show "Next Stage" button only for the next sequential stage
   - Gray out stages that cannot be added yet
   - Display progress bar showing sequential completion

2. **Bulk Operations**
   - Allow bulk completion of sequential stages (1-5 at once)
   - Still validate sequence internally

3. **Stage Dependencies**
   - Add optional "depends_on" field for complex workflows
   - Support parallel stage tracks when needed

4. **Notifications**
   - Alert when previous stage is blocking progress
   - Notify PIC when their stage is next in sequence

---

## Related Documentation

- [03-Database-Schema.md](03-Database-Schema.md) - Database structure
- [04-API-Routes.md](04-API-Routes.md) - API documentation
- [15-Stage-Submission-Dates.md](15-Stage-Submission-Dates.md) - Date tracking feature

---

**Status**: ✅ **Production Ready**
All validation logic is implemented and tested with comprehensive seed data.
