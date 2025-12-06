# Code Reusability Guide

**Last Updated**: December 4, 2025

This guide shows how our reusable utilities work together to keep the codebase DRY (Don't Repeat Yourself) and easy for your team to understand.

---

## 📁 Reusable Utilities Created

### 1. **API Utilities** ([src/lib/api-utils.ts](src/lib/api-utils.ts))

Standard functions used in **EVERY** API route:

```typescript
import {
  successResponse,   // ✅ Standard success format
  errorResponse,     // ❌ Standard error format
  requireAuth,       // 🔐 Authentication check
  parsePagination,   // 📄 Parse page & limit from URL
  parseFilters,      // 🔍 Parse filters from URL
  handleApiError,    // 🚨 Centralized error handling
} from "@/lib/api-utils"
```

### 2. **Database Helpers** ([src/lib/db-helpers.ts](src/lib/db-helpers.ts))

Reusable Prisma query patterns:

```typescript
import {
  withCompanyFilter,      // 🏢 Multi-tenant isolation
  withPagination,         // 📄 Add pagination to queries
  getPaginationMeta,      // 📊 Calculate pagination metadata
  combineFileFilters,     // 🔍 Combine all file filters
  buildClientSearchFilter, // 🔍 Client search filter
  fileIncludes,           // 📦 Standard file includes
  clientIncludes,         // 📦 Standard client includes
} from "@/lib/db-helpers"
```

### 3. **Validation Schemas** ([src/lib/validations.ts](src/lib/validations.ts))

Zod schemas for input validation:

```typescript
import {
  clientSchema,      // Validate client data
  fileSchema,        // Validate file data
  propertySchema,    // Validate property data
  financialSchema,   // Validate financial data
} from "@/lib/validations"
```

### 4. **TypeScript Types** ([src/types/index.ts](src/types/index.ts))

Shared type definitions:

```typescript
import type {
  FileType,
  FileStatus,
  Department,
  UserRole,
  ApiResponse,
  PaginatedResponse,
} from "@/types"
```

---

## 🎯 How It All Works Together

### Example: Files API Route

See how **FILES** the reusable utilities:

```typescript
// src/app/api/files/route.ts

import { NextRequest } from "next/server"
import { prisma } from "@/lib/prisma"

// 1️⃣ Import reusable API utilities
import {
  successResponse,
  requireAuth,
  parsePagination,
  handleApiError,
} from "@/lib/api-utils"

// 2️⃣ Import reusable database helpers
import {
  combineFileFilters,
  withPagination,
  getPaginationMeta,
  fileIncludes,
} from "@/lib/db-helpers"

// 3️⃣ Import validation schema
import { fileSchema } from "@/lib/validations"

export async function GET(req: NextRequest) {
  try {
    // 🔐 Reuse: Authentication check
    const session = await requireAuth()
    const { companyId, department } = session.user

    // 📄 Reuse: Parse pagination
    const { searchParams } = new URL(req.url)
    const { page, limit } = parsePagination(searchParams)

    // 🔍 Reuse: Combine filters with RBAC
    const where = combineFileFilters(companyId, department, {})

    // 📊 Fetch data with reusable helpers
    const [files, total] = await Promise.all([
      prisma.file.findMany({
        where,
        ...withPagination(page, limit),  // Reuse pagination
        include: fileIncludes,            // Reuse includes
      }),
      prisma.file.count({ where }),
    ])

    // 📄 Reuse: Calculate pagination metadata
    const pagination = getPaginationMeta(total, page, limit)

    // ✅ Reuse: Standard success response
    return successResponse({ files, pagination })
  } catch (error) {
    // 🚨 Reuse: Centralized error handling
    return handleApiError(error)
  }
}
```

---

## ✅ Benefits of This Approach

### 1. **Consistency**
All API routes return the same response format:
```json
{
  "success": true,
  "data": { ... },
  "message": "Operation successful"
}
```

### 2. **Easy to Understand**
Your team can quickly understand any API route because they all follow the same pattern.

### 3. **Less Code**
Instead of writing 50 lines of authentication, pagination, and error handling in each route, we write **5 import statements**.

### 4. **Easy to Update**
Need to change how pagination works? Update **ONE file** ([db-helpers.ts](src/lib/db-helpers.ts)) instead of 20+ routes.

### 5. **Type Safety**
TypeScript ensures you're using utilities correctly across the entire codebase.

---

## 📊 Code Comparison

### ❌ Without Reusability (BAD)

```typescript
// EVERY route would need this duplicate code:

export async function GET(req: NextRequest) {
  // Duplicate authentication code
  const session = await getServerSession(authOptions)
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  // Duplicate pagination parsing
  const searchParams = new URL(req.url).searchParams
  let page = parseInt(searchParams.get("page") || "1")
  let limit = parseInt(searchParams.get("limit") || "20")
  if (page < 1) page = 1
  if (limit < 1 || limit > 100) limit = 20

  // Duplicate company filter
  const where = { client: { companyId: session.user.companyId } }

  // Duplicate pagination calculation
  const skip = (page - 1) * limit
  const take = limit

  // Duplicate response format
  return NextResponse.json({
    success: true,
    data: files,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
      hasNextPage: page < Math.ceil(total / limit),
      hasPrevPage: page > 1,
    },
  })
}
```

**Problem**: If we have 20 routes, we'd duplicate this code 20 times!

### ✅ With Reusability (GOOD)

```typescript
export async function GET(req: NextRequest) {
  try {
    const session = await requireAuth()  // 1 line
    const { page, limit } = parsePagination(searchParams)  // 1 line
    const where = withCompanyFilter(session.user.companyId)  // 1 line

    const [files, total] = await Promise.all([
      prisma.file.findMany({
        where,
        ...withPagination(page, limit),  // 1 line
      }),
      prisma.file.count({ where }),
    ])

    const pagination = getPaginationMeta(total, page, limit)  // 1 line
    return successResponse({ files, pagination })  // 1 line
  } catch (error) {
    return handleApiError(error)  // 1 line
  }
}
```

**Result**: Clean, readable, and **70% less code**!

---

## 🎓 For Your Team

When your team reads any API route, they'll see:

1. ✅ **Imports at the top** - Shows what reusable utilities are being used
2. ✅ **Clean logic** - No duplicate boilerplate
3. ✅ **Familiar pattern** - Every route follows the same structure
4. ✅ **Comments** - Explains complex business logic only

### Template for New API Routes

```typescript
/**
 * [Entity] API Route
 * Brief description of what this does
 */

import { NextRequest } from "next/server"
import { prisma } from "@/lib/prisma"
import {
  successResponse,
  errorResponse,
  requireAuth,
  handleApiError,
} from "@/lib/api-utils"
import { withCompanyFilter } from "@/lib/db-helpers"
import { entitySchema } from "@/lib/validations"

export async function GET(req: NextRequest) {
  try {
    const session = await requireAuth()
    // Your business logic here
    return successResponse(data)
  } catch (error) {
    return handleApiError(error)
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await requireAuth()
    const body = await req.json()
    const validatedData = entitySchema.parse(body)
    // Your business logic here
    return successResponse(data, "Created successfully")
  } catch (error) {
    return handleApiError(error)
  }
}
```

---

## 📋 API Routes Created

Using our reusable utilities, we've created:

### Files API
- ✅ `GET /api/files` - List files with pagination, filters, RBAC
- ✅ `POST /api/files` - Create file
- ✅ `GET /api/files/[id]` - Get single file
- ✅ `PUT /api/files/[id]` - Update file
- ✅ `DELETE /api/files/[id]` - Delete/cancel file

### Clients API
- ✅ `GET /api/clients` - List clients with pagination, search
- ✅ `POST /api/clients` - Create client
- ✅ `GET /api/clients/[id]` - Get single client
- ✅ `PUT /api/clients/[id]` - Update client
- ✅ `DELETE /api/clients/[id]` - Delete client

**All routes follow the same reusable pattern!**

---

## 🔄 Next Steps

When creating new API routes (Properties, Financials, Stages, etc.):

1. ✅ Copy the template above
2. ✅ Import the reusable utilities
3. ✅ Add your specific business logic
4. ✅ Keep it DRY - no duplicated code!

---

**Key Takeaway**: Write once, reuse everywhere. Your team will thank you!
