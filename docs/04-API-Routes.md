# API Routes - Super Lawyer System

Complete API documentation with examples for all endpoints.

---

## 📁 API Structure

```
src/app/api/
├── auth/
│   └── [...nextauth]/
│       └── route.ts          # NextAuth endpoints
├── clients/
│   ├── route.ts              # GET, POST /api/clients
│   └── [id]/
│       └── route.ts          # GET, PUT, DELETE /api/clients/:id
├── files/
│   ├── route.ts              # GET, POST /api/files
│   └── [id]/
│       └── route.ts          # GET, PUT, DELETE /api/files/:id
├── properties/
│   ├── route.ts              # GET, POST /api/properties
│   └── [id]/
│       └── route.ts          # GET, PUT, DELETE /api/properties/:id
├── financial/
│   ├── route.ts              # GET, POST /api/financial
│   └── [id]/
│       └── route.ts          # GET, PUT, DELETE /api/financial/:id
├── stages/
│   ├── route.ts              # GET, POST /api/stages
│   ├── [id]/
│   │   └── route.ts          # GET, PUT, DELETE /api/stages/:id
│   └── master/
│       └── route.ts          # GET /api/stages/master
├── users/
│   ├── route.ts              # GET, POST /api/users
│   └── [id]/
│       └── route.ts          # GET, PUT, DELETE /api/users/:id
└── import/
    └── route.ts              # POST /api/import (Excel)
```

---

## 🔐 Authentication

All API routes except `/api/auth/*` require authentication.

### Get Session
```typescript
import { auth } from "@/lib/auth"

export async function GET() {
  const session = await auth()

  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  // Use session.user.department for filtering
  // Use session.user.role for permissions
}
```

---

## 📋 API Endpoints

### 1. Files API

#### GET /api/files
Get all files (filtered by department)

```typescript
// src/app/api/files/route.ts
import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { auth } from "@/lib/auth"

export async function GET(request: Request) {
  const session = await auth()
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const { searchParams } = new URL(request.url)
  const department = session.user.department
  const page = parseInt(searchParams.get('page') || '1')
  const limit = parseInt(searchParams.get('limit') || '50')
  const search = searchParams.get('search') || ''
  const fileType = searchParams.get('fileType')
  const status = searchParams.get('status')

  // Build where clause
  let whereClause: any = {}

  // Department filtering
  if (department === "POT/POC") {
    whereClause.fileType = { in: ["POT", "POC"] }
  } else if (department === "Litigation") {
    whereClause.fileType = "Litigation"
  }

  // Additional filters
  if (fileType) {
    whereClause.fileType = fileType
  }

  if (status) {
    whereClause.fileStatus = status
  }

  // Search
  if (search) {
    whereClause.OR = [
      { refNumber: { contains: search } },
      { pic: { contains: search } },
      { client: { name: { contains: search } } }
    ]
  }

  const [files, total] = await Promise.all([
    prisma.file.findMany({
      where: whereClause,
      include: {
        client: true,
        property: true,
        financial: true,
        fileStages: {
          include: { stage: true },
          orderBy: { date: 'desc' },
          take: 5
        }
      },
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * limit,
      take: limit
    }),
    prisma.file.count({ where: whereClause })
  ])

  return NextResponse.json({
    data: files,
    meta: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit)
    }
  })
}

export async function POST(request: Request) {
  const session = await auth()
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const body = await request.json()

  try {
    const file = await prisma.$transaction(async (tx) => {
      // Create client
      const client = await tx.client.create({
        data: {
          name: body.client.name,
          nric: body.client.nric,
          phone: body.client.phone,
          address: body.client.address,
        }
      })

      // Create property
      const property = await tx.property.create({
        data: {
          propertyAddress: body.property.propertyAddress,
          propertyType: body.property.propertyType,
          developerName: body.property.developerName,
          unitNo: body.property.unitNo,
          purchasePrice: body.property.purchasePrice,
          loanAmount: body.property.loanAmount,
          projectName: body.property.projectName,
          title: body.property.title,
        }
      })

      // Create financial
      const financial = await tx.financial.create({
        data: {
          totalQuotation: body.financial.totalQuotation,
          legalFees: body.financial.legalFees,
          subsidiaryFees: body.financial.subsidiaryFees,
          disbursement: body.financial.disbursement,
          sst: body.financial.sst,
          stampDuty: body.financial.stampDuty,
          paidToDate: body.financial.paidToDate,
          balanceUnpaid: body.financial.balanceUnpaid,
          statusPayment: body.financial.statusPayment,
          remarks: body.financial.remarks,
        }
      })

      // Create file
      const file = await tx.file.create({
        data: {
          refNumber: body.refNumber,
          pic: body.pic || session.user.name,
          fileType: body.fileType,
          dof: body.dof ? new Date(body.dof) : null,
          handoverDate: body.handoverDate ? new Date(body.handoverDate) : null,
          fileStatus: body.fileStatus || 'Active',
          fileFrom: body.fileFrom,
          internalIntroducer: body.internalIntroducer,
          typeOfCase: body.typeOfCase,
          pairingFile: body.pairingFile,
          year: body.year || new Date().getFullYear(),
          department: session.user.department,
          clientId: client.id,
          propertyId: property.id,
          financialId: financial.id,
        },
        include: {
          client: true,
          property: true,
          financial: true,
        }
      })

      return file
    })

    return NextResponse.json(file, { status: 201 })
  } catch (error: any) {
    console.error('Error creating file:', error)
    return NextResponse.json(
      { error: error.message || "Failed to create file" },
      { status: 500 }
    )
  }
}
```

#### GET /api/files/[id]
Get single file by ID

```typescript
// src/app/api/files/[id]/route.ts
import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { auth } from "@/lib/auth"

export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  const session = await auth()
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const fileId = parseInt(params.id)

  const file = await prisma.file.findUnique({
    where: { id: fileId },
    include: {
      client: true,
      property: true,
      financial: true,
      fileStages: {
        include: { stage: true },
        orderBy: { date: 'desc' }
      }
    }
  })

  if (!file) {
    return NextResponse.json({ error: "File not found" }, { status: 404 })
  }

  // Check department access
  const department = session.user.department
  if (department === "POT/POC" && !["POT", "POC"].includes(file.fileType)) {
    return NextResponse.json({ error: "Access denied" }, { status: 403 })
  }
  if (department === "Litigation" && file.fileType !== "Litigation") {
    return NextResponse.json({ error: "Access denied" }, { status: 403 })
  }

  return NextResponse.json(file)
}

export async function PUT(
  request: Request,
  { params }: { params: { id: string } }
) {
  const session = await auth()
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const fileId = parseInt(params.id)
  const body = await request.json()

  try {
    const file = await prisma.file.update({
      where: { id: fileId },
      data: {
        pic: body.pic,
        fileStatus: body.fileStatus,
        handoverDate: body.handoverDate ? new Date(body.handoverDate) : undefined,
        fileFrom: body.fileFrom,
        internalIntroducer: body.internalIntroducer,
        typeOfCase: body.typeOfCase,
        pairingFile: body.pairingFile,
      },
      include: {
        client: true,
        property: true,
        financial: true,
      }
    })

    return NextResponse.json(file)
  } catch (error) {
    console.error('Error updating file:', error)
    return NextResponse.json(
      { error: "Failed to update file" },
      { status: 500 }
    )
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: { id: string } }
) {
  const session = await auth()
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  // Only admins can delete
  if (session.user.role !== 'admin') {
    return NextResponse.json({ error: "Access denied" }, { status: 403 })
  }

  const fileId = parseInt(params.id)

  try {
    // Delete will cascade to fileStages automatically
    await prisma.file.delete({
      where: { id: fileId }
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error deleting file:', error)
    return NextResponse.json(
      { error: "Failed to delete file" },
      { status: 500 }
    )
  }
}
```

---

### 2. Clients API

#### GET /api/clients

```typescript
// src/app/api/clients/route.ts
import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { auth } from "@/lib/auth"

export async function GET(request: Request) {
  const session = await auth()
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const { searchParams } = new URL(request.url)
  const search = searchParams.get('search') || ''

  const whereClause = search ? {
    OR: [
      { name: { contains: search } },
      { nric: { contains: search } },
      { phone: { contains: search } }
    ]
  } : {}

  const clients = await prisma.client.findMany({
    where: whereClause,
    include: {
      files: {
        select: {
          id: true,
          refNumber: true,
          fileType: true,
          fileStatus: true
        }
      }
    },
    orderBy: { name: 'asc' }
  })

  return NextResponse.json(clients)
}

export async function POST(request: Request) {
  const session = await auth()
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const body = await request.json()

  try {
    const client = await prisma.client.create({
      data: {
        name: body.name,
        nric: body.nric,
        phone: body.phone,
        address: body.address
      }
    })

    return NextResponse.json(client, { status: 201 })
  } catch (error) {
    console.error('Error creating client:', error)
    return NextResponse.json(
      { error: "Failed to create client" },
      { status: 500 }
    )
  }
}
```

---

### 3. Stages API

#### GET /api/stages/master
Get all stage definitions

```typescript
// src/app/api/stages/master/route.ts
import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { auth } from "@/lib/auth"

export async function GET(request: Request) {
  const session = await auth()
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const { searchParams } = new URL(request.url)
  const category = searchParams.get('category')

  const whereClause = category ? { category } : {}

  const stages = await prisma.stageMaster.findMany({
    where: whereClause,
    orderBy: [
      { category: 'asc' },
      { sequenceOrder: 'asc' }
    ]
  })

  return NextResponse.json(stages)
}
```

#### POST /api/stages
Add stage to file

```typescript
// src/app/api/stages/route.ts
import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { auth } from "@/lib/auth"

export async function POST(request: Request) {
  const session = await auth()
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const body = await request.json()

  try {
    const fileStage = await prisma.fileStage.create({
      data: {
        fileId: body.fileId,
        stageId: body.stageId,
        date: body.date ? new Date(body.date) : new Date(),
        remarks: body.remarks,
        status: body.status || 'In Progress'
      },
      include: {
        stage: true,
        file: {
          select: {
            refNumber: true,
            fileType: true
          }
        }
      }
    })

    return NextResponse.json(fileStage, { status: 201 })
  } catch (error) {
    console.error('Error creating file stage:', error)
    return NextResponse.json(
      { error: "Failed to create stage" },
      { status: 500 }
    )
  }
}

export async function PUT(request: Request) {
  const session = await auth()
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const body = await request.json()

  try {
    const fileStage = await prisma.fileStage.update({
      where: { id: body.id },
      data: {
        date: body.date ? new Date(body.date) : undefined,
        remarks: body.remarks,
        status: body.status
      },
      include: {
        stage: true
      }
    })

    return NextResponse.json(fileStage)
  } catch (error) {
    console.error('Error updating stage:', error)
    return NextResponse.json(
      { error: "Failed to update stage" },
      { status: 500 }
    )
  }
}
```

---

### 4. Import API

#### POST /api/import
Import Excel file

```typescript
// src/app/api/import/route.ts
import { NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import * as XLSX from "xlsx"

export async function POST(request: Request) {
  const session = await auth()
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  // Only admins and managers can import
  if (!['admin', 'manager'].includes(session.user.role)) {
    return NextResponse.json({ error: "Access denied" }, { status: 403 })
  }

  try {
    const formData = await request.formData()
    const file = formData.get("file") as File

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 })
    }

    // Read Excel file
    const arrayBuffer = await file.arrayBuffer()
    const workbook = XLSX.read(arrayBuffer)

    const results = []
    const errors = []

    // Process each sheet
    for (const sheetName of workbook.SheetNames) {
      const worksheet = workbook.Sheets[sheetName]
      const data = XLSX.utils.sheet_to_json(worksheet)

      for (let i = 0; i < data.length; i++) {
        const row: any = data[i]

        try {
          // Auto-detect file type
          let fileType = "SPA"
          if (row["LOAN AMOUNT"] || row["Loan Amount"]) fileType = "LOAN"
          if (row["AH REF NUMBER"]) fileType = "Litigation"
          if (sheetName.toUpperCase().includes("POT")) fileType = "POT"
          if (sheetName.toUpperCase().includes("POC")) fileType = "POC"

          // Map fields (flexible column name matching)
          const clientName = row["CLIENT NAME"] || row["PURCHASER NAME"] || row["NAME"]
          const nric = row["NRIC"] || row["IC"] || row["CLIENT IC"]
          const phone = row["CONTACT"] || row["PHONE"] || row["NO PHONE"]
          const refNumber = row["REF NUMBER"] || row["REF NUM"] || row["AH REF NUMBER"]

          if (!clientName || !refNumber) {
            errors.push({ row: i + 2, sheet: sheetName, error: "Missing required fields" })
            continue
          }

          // Create file with related records
          const file = await prisma.$transaction(async (tx) => {
            const client = await tx.client.create({
              data: {
                name: clientName,
                nric: nric,
                phone: phone,
                address: row["ADDRESS"] || row["PROPERTY ADDRESS"]
              }
            })

            const property = await tx.property.create({
              data: {
                propertyAddress: row["PROPERTY ADDRESS"] || row["ADDRESS"],
                propertyType: row["PROPERTY TYPE"],
                developerName: row["DEVELOPER NAME"] || row["DEVELOPER"],
                unitNo: row["UNIT NO"] || row["NO UNIT"],
                purchasePrice: row["PURCHASE PRICE"],
                loanAmount: row["LOAN AMOUNT"],
                projectName: row["PROJECT NAME"],
                title: row["TITLE"]
              }
            })

            const financial = await tx.financial.create({
              data: {
                totalQuotation: row["TOTAL QUOTATION"] || row["TOTAL QUO"],
                legalFees: row["LEGAL FEES"],
                disbursement: row["DISBURSEMENT"] || row["DISB"],
                sst: row["SST"],
                balanceUnpaid: row["BALANCE UNPAID"] || row["BALANCE"]
              }
            })

            const newFile = await tx.file.create({
              data: {
                refNumber: refNumber,
                pic: row["PIC"],
                fileType: fileType,
                dof: row["D.O.F"] || row["DATE OPEN FILE"] ? new Date(row["D.O.F"] || row["DATE OPEN FILE"]) : null,
                handoverDate: row["HANDOVER DATE"] ? new Date(row["HANDOVER DATE"]) : null,
                fileStatus: row["FILE STATUS"] || row["STATUS FILE"] || "Active",
                fileFrom: row["FILE FROM"],
                internalIntroducer: row["INTERNAL INTRODUCER"],
                typeOfCase: row["TYPE OF CASE"],
                year: new Date().getFullYear(),
                sourceSheet: sheetName,
                department: session.user.department,
                clientId: client.id,
                propertyId: property.id,
                financialId: financial.id
              }
            })

            return newFile
          })

          results.push(file)
        } catch (error: any) {
          errors.push({
            row: i + 2,
            sheet: sheetName,
            error: error.message
          })
        }
      }
    }

    return NextResponse.json({
      success: true,
      imported: results.length,
      errors: errors.length,
      details: errors
    })
  } catch (error: any) {
    console.error('Import error:', error)
    return NextResponse.json(
      { error: error.message || "Import failed" },
      { status: 500 }
    )
  }
}
```

---

## 🔍 Query Parameters

### Pagination
```
GET /api/files?page=1&limit=50
```

### Filtering
```
GET /api/files?fileType=SPA&status=Active
```

### Search
```
GET /api/files?search=AH001
GET /api/clients?search=John
```

### Sorting
```
GET /api/files?sortBy=createdAt&order=desc
```

---

## 📊 Response Formats

### Success Response
```json
{
  "data": [...],
  "meta": {
    "page": 1,
    "limit": 50,
    "total": 150,
    "totalPages": 3
  }
}
```

### Error Response
```json
{
  "error": "Error message here",
  "code": "ERROR_CODE"
}
```

---

## 🛡️ Error Handling

```typescript
try {
  // API logic
} catch (error: any) {
  console.error('API Error:', error)

  if (error.code === 'P2002') {
    return NextResponse.json(
      { error: "Duplicate entry" },
      { status: 409 }
    )
  }

  return NextResponse.json(
    { error: error.message || "Internal server error" },
    { status: 500 }
  )
}
```

---

## 🧪 Testing APIs

### Using curl
```bash
# Login (get token)
curl -X POST http://localhost:3000/api/auth/callback/credentials \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@example.com","password":"password"}'

# Get files
curl http://localhost:3000/api/files \
  -H "Cookie: next-auth.session-token=YOUR_TOKEN"
```

### Using Postman
1. Import collection
2. Set base URL: `http://localhost:3000/api`
3. Add authorization header
4. Test endpoints

---

**Next Steps:**
- Build frontend pages: [05-Frontend-Structure.md](05-Frontend-Structure.md)
- Implement Excel import: [07-Excel-Import.md](07-Excel-Import.md)
