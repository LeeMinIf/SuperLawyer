# Excel Import System - Super Lawyer System

Complete guide to importing Excel files with automatic field mapping and file type detection.

---

## 📋 Overview

The Excel import system allows users to:
- Upload `.xlsx` or `.xls` files
- Automatically detect file types (SPA, LOAN, POT, POC, Litigation)
- Map column names flexibly (handles variations)
- Create files with related client, property, and financial data
- Handle errors gracefully with detailed reporting

---

## 🔧 Tech Stack

```bash
npm install xlsx           # Excel file parsing
npm install date-fns       # Date formatting
```

---

## 📊 Field Mapping Rules

Based on the CLAUDE.md specification, the system uses flexible keyword detection.

### Client Fields

| Excel Column Names (Any of these) | Database Field |
|-----------------------------------|----------------|
| CLIENT NAME, PURCHASER NAME, VENDOR NAME, NAME, BUSINESS NAME | `clients.name` |
| NRIC, IC, CLIENT IC, NRIC CLIENT, IC NUMBER | `clients.nric` |
| CONTACT, PHONE, NO PHONE, TELEPHONE | `clients.phone` |
| ADDRESS, CLIENT ADDRESS | `clients.address` |

---

### File Metadata

| Excel Column Names | Database Field |
|-------------------|----------------|
| REF NUMBER, REF NUM, AH REF NUMBER, FILE NO | `files.refNumber` |
| PIC, PERSON IN CHARGE, HANDLER | `files.pic` |
| D.O.F, DATE OPEN FILE, FILE DATE, DOF | `files.dof` |
| HANDOVER DATE, COMPLETION DATE | `files.handoverDate` |
| FILE STATUS, STATUS FILE, STATUS | `files.fileStatus` |
| FILE FROM, SOURCE, INTRODUCER | `files.fileFrom` |
| INTERNAL INTRODUCER | `files.internalIntroducer` |
| TYPE OF CASE, CASE TYPE | `files.typeOfCase` |

---

### Property Fields

| Excel Column Names | Database Field |
|-------------------|----------------|
| PROPERTY ADDRESS, ADDRESS CLIENT, PROPERTY DETAIL, ADDRESS | `property.propertyAddress` |
| PROPERTY TYPE, TYPE | `property.propertyType` |
| UNIT NO, NO UNIT, UNIT NUMBER | `property.unitNo` |
| DEVELOPER NAME, DEVELOPER | `property.developerName` |
| PURCHASE PRICE, SELLING PRICE | `property.purchasePrice` |
| LOAN AMOUNT, AMOUNT LOAN | `property.loanAmount` |
| PROJECT NAME, DEVELOPMENT NAME | `property.projectName` |
| TITLE, TITLE NUMBER | `property.title` |

---

### Financial Fields

| Excel Column Names | Database Field |
|-------------------|----------------|
| TOTAL QUOTATION, TOTAL QUO, QUOTATION | `financial.totalQuotation` |
| LEGAL FEES, FEES | `financial.legalFees` |
| SUBSIDIARY FEES, SUB FEES | `financial.subsidiaryFees` |
| DISBURSEMENT, DISB | `financial.disbursement` |
| SST, TAX | `financial.sst` |
| STAMP DUTY, DUTY | `financial.stampDuty` |
| PAID TO DATE, PAID, AMOUNT PAID | `financial.paidToDate` |
| BALANCE UNPAID, BALANCE, OUTSTANDING | `financial.balanceUnpaid` |
| STATUS PAYMENT, PAYMENT STATUS | `financial.statusPayment` |
| REMARKS, NOTES | `financial.remarks` |

---

## 🔍 File Type Detection

The system automatically detects file type using these rules:

```typescript
function detectFileType(row: any, sheetName: string): string {
  // Check sheet name first
  const upperSheetName = sheetName.toUpperCase()

  if (upperSheetName.includes("POT")) return "POT"
  if (upperSheetName.includes("POC")) return "POC"
  if (upperSheetName.includes("LITIGATION") || upperSheetName.includes("LIT")) return "Litigation"
  if (upperSheetName.includes("DEVELOPER") || upperSheetName.includes("DEV")) return "Developer"
  if (upperSheetName.includes("TAT")) return "TAT"

  // Check row data
  if (row["AH REF NUMBER"]) return "Litigation"
  if (row["LOAN AMOUNT"] || row["Loan Amount"] || row["AMOUNT LOAN"]) return "LOAN"
  if (row["PURCHASE PRICE"] || row["SELLING PRICE"]) return "SPA"

  // Default
  return "SPA"
}
```

---

## 💻 Implementation

### API Route
**File**: `src/app/api/import/route.ts`

```typescript
import { NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import * as XLSX from "xlsx"

// Field mapping configuration
const fieldMappings = {
  client: {
    name: ["CLIENT NAME", "PURCHASER NAME", "VENDOR NAME", "NAME", "BUSINESS NAME"],
    nric: ["NRIC", "IC", "CLIENT IC", "NRIC CLIENT", "IC NUMBER"],
    phone: ["CONTACT", "PHONE", "NO PHONE", "TELEPHONE"],
    address: ["ADDRESS", "CLIENT ADDRESS", "PROPERTY ADDRESS"]
  },
  file: {
    refNumber: ["REF NUMBER", "REF NUM", "AH REF NUMBER", "FILE NO"],
    pic: ["PIC", "PERSON IN CHARGE", "HANDLER"],
    dof: ["D.O.F", "DATE OPEN FILE", "FILE DATE", "DOF"],
    handoverDate: ["HANDOVER DATE", "COMPLETION DATE"],
    fileStatus: ["FILE STATUS", "STATUS FILE", "STATUS"],
    fileFrom: ["FILE FROM", "SOURCE", "INTRODUCER"],
    internalIntroducer: ["INTERNAL INTRODUCER"],
    typeOfCase: ["TYPE OF CASE", "CASE TYPE"]
  },
  property: {
    propertyAddress: ["PROPERTY ADDRESS", "ADDRESS CLIENT", "PROPERTY DETAIL"],
    propertyType: ["PROPERTY TYPE", "TYPE"],
    unitNo: ["UNIT NO", "NO UNIT", "UNIT NUMBER"],
    developerName: ["DEVELOPER NAME", "DEVELOPER"],
    purchasePrice: ["PURCHASE PRICE", "SELLING PRICE"],
    loanAmount: ["LOAN AMOUNT", "AMOUNT LOAN"],
    projectName: ["PROJECT NAME", "DEVELOPMENT NAME"],
    title: ["TITLE", "TITLE NUMBER"]
  },
  financial: {
    totalQuotation: ["TOTAL QUOTATION", "TOTAL QUO", "QUOTATION"],
    legalFees: ["LEGAL FEES", "FEES"],
    subsidiaryFees: ["SUBSIDIARY FEES", "SUB FEES"],
    disbursement: ["DISBURSEMENT", "DISB"],
    sst: ["SST", "TAX"],
    stampDuty: ["STAMP DUTY", "DUTY"],
    paidToDate: ["PAID TO DATE", "PAID", "AMOUNT PAID"],
    balanceUnpaid: ["BALANCE UNPAID", "BALANCE", "OUTSTANDING"],
    statusPayment: ["STATUS PAYMENT", "PAYMENT STATUS"],
    remarks: ["REMARKS", "NOTES"]
  }
}

// Helper function to find value from row using multiple possible column names
function findValue(row: any, possibleNames: string[]): any {
  for (const name of possibleNames) {
    if (row[name] !== undefined && row[name] !== null && row[name] !== "") {
      return row[name]
    }
  }
  return null
}

// Normalize column names in row
function normalizeRow(row: any): any {
  const normalized: any = {}
  for (const key in row) {
    normalized[key.toUpperCase().trim()] = row[key]
  }
  return normalized
}

// Detect file type
function detectFileType(row: any, sheetName: string): string {
  const upperSheetName = sheetName.toUpperCase()

  if (upperSheetName.includes("POT")) return "POT"
  if (upperSheetName.includes("POC")) return "POC"
  if (upperSheetName.includes("LITIGATION") || upperSheetName.includes("LIT")) return "Litigation"
  if (upperSheetName.includes("DEVELOPER") || upperSheetName.includes("DEV")) return "Developer"
  if (upperSheetName.includes("TAT")) return "TAT"

  if (row["AH REF NUMBER"]) return "Litigation"
  if (findValue(row, fieldMappings.property.loanAmount)) return "LOAN"
  if (findValue(row, fieldMappings.property.purchasePrice)) return "SPA"

  return "SPA"
}

// Parse date from various formats
function parseDate(value: any): Date | null {
  if (!value) return null

  // Excel date serial number
  if (typeof value === 'number') {
    const date = XLSX.SSF.parse_date_code(value)
    return new Date(date.y, date.m - 1, date.d)
  }

  // String date
  if (typeof value === 'string') {
    const parsed = new Date(value)
    if (!isNaN(parsed.getTime())) {
      return parsed
    }
  }

  return null
}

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
    const workbook = XLSX.read(arrayBuffer, { type: 'array' })

    const results = []
    const errors = []

    // Process each sheet
    for (const sheetName of workbook.SheetNames) {
      const worksheet = workbook.Sheets[sheetName]
      const data = XLSX.utils.sheet_to_json(worksheet)

      console.log(`Processing sheet: ${sheetName} (${data.length} rows)`)

      for (let i = 0; i < data.length; i++) {
        const rawRow: any = data[i]
        const row = normalizeRow(rawRow)

        try {
          // Detect file type
          const fileType = detectFileType(row, sheetName)

          // Extract data using field mappings
          const clientName = findValue(row, fieldMappings.client.name)
          const refNumber = findValue(row, fieldMappings.file.refNumber)

          // Validate required fields
          if (!clientName || !refNumber) {
            errors.push({
              sheet: sheetName,
              row: i + 2, // Excel row (1-indexed + header)
              error: "Missing required fields (Client Name or Ref Number)"
            })
            continue
          }

          // Create file with related records in transaction
          const fileRecord = await prisma.$transaction(async (tx) => {
            // Create client
            const client = await tx.client.create({
              data: {
                name: clientName,
                nric: findValue(row, fieldMappings.client.nric),
                phone: findValue(row, fieldMappings.client.phone),
                address: findValue(row, fieldMappings.client.address),
              }
            })

            // Create property
            const property = await tx.property.create({
              data: {
                propertyAddress: findValue(row, fieldMappings.property.propertyAddress),
                propertyType: findValue(row, fieldMappings.property.propertyType),
                developerName: findValue(row, fieldMappings.property.developerName),
                unitNo: findValue(row, fieldMappings.property.unitNo),
                purchasePrice: findValue(row, fieldMappings.property.purchasePrice),
                loanAmount: findValue(row, fieldMappings.property.loanAmount),
                projectName: findValue(row, fieldMappings.property.projectName),
                title: findValue(row, fieldMappings.property.title),
              }
            })

            // Create financial
            const financial = await tx.financial.create({
              data: {
                totalQuotation: findValue(row, fieldMappings.financial.totalQuotation),
                legalFees: findValue(row, fieldMappings.financial.legalFees),
                subsidiaryFees: findValue(row, fieldMappings.financial.subsidiaryFees),
                disbursement: findValue(row, fieldMappings.financial.disbursement),
                sst: findValue(row, fieldMappings.financial.sst),
                stampDuty: findValue(row, fieldMappings.financial.stampDuty),
                paidToDate: findValue(row, fieldMappings.financial.paidToDate),
                balanceUnpaid: findValue(row, fieldMappings.financial.balanceUnpaid),
                statusPayment: findValue(row, fieldMappings.financial.statusPayment),
                remarks: findValue(row, fieldMappings.financial.remarks),
              }
            })

            // Create file
            const newFile = await tx.file.create({
              data: {
                refNumber: refNumber,
                pic: findValue(row, fieldMappings.file.pic),
                fileType: fileType,
                dof: parseDate(findValue(row, fieldMappings.file.dof)),
                handoverDate: parseDate(findValue(row, fieldMappings.file.handoverDate)),
                fileStatus: findValue(row, fieldMappings.file.fileStatus) || "Active",
                fileFrom: findValue(row, fieldMappings.file.fileFrom),
                internalIntroducer: findValue(row, fieldMappings.file.internalIntroducer),
                typeOfCase: findValue(row, fieldMappings.file.typeOfCase),
                year: new Date().getFullYear(),
                sourceSheet: sheetName,
                department: session.user.department,
                clientId: client.id,
                propertyId: property.id,
                financialId: financial.id,
              }
            })

            return newFile
          })

          results.push({
            refNumber: fileRecord.refNumber,
            fileType: fileRecord.fileType,
            sheet: sheetName
          })

        } catch (error: any) {
          console.error(`Error processing row ${i + 2}:`, error)
          errors.push({
            sheet: sheetName,
            row: i + 2,
            error: error.message || "Unknown error"
          })
        }
      }
    }

    return NextResponse.json({
      success: true,
      imported: results.length,
      failed: errors.length,
      results: results,
      errors: errors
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

### Frontend Import Page
**File**: `src/app/(dashboard)/import/page.tsx`

```typescript
"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Upload, FileSpreadsheet, CheckCircle, XCircle, Loader2 } from "lucide-react"

export default function ImportPage() {
  const [file, setFile] = useState<File | null>(null)
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<any>(null)

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0]
    if (selectedFile) {
      setFile(selectedFile)
      setResult(null)
    }
  }

  const handleImport = async () => {
    if (!file) return

    setLoading(true)
    setResult(null)

    try {
      const formData = new FormData()
      formData.append("file", file)

      const response = await fetch("/api/import", {
        method: "POST",
        body: formData
      })

      const data = await response.json()

      if (response.ok) {
        setResult(data)
      } else {
        setResult({
          success: false,
          error: data.error || "Import failed"
        })
      }
    } catch (error: any) {
      setResult({
        success: false,
        error: error.message || "Network error"
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Import Excel Files</h1>
        <p className="text-gray-600 mt-1">
          Upload Excel files to bulk import files into the system
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Upload File</CardTitle>
          <CardDescription>
            Accepted formats: .xlsx, .xls
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-4">
            <Input
              type="file"
              accept=".xlsx,.xls"
              onChange={handleFileChange}
              disabled={loading}
            />
            <Button
              onClick={handleImport}
              disabled={!file || loading}
              className="min-w-32"
            >
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Importing...
                </>
              ) : (
                <>
                  <Upload className="mr-2 h-4 w-4" />
                  Import
                </>
              )}
            </Button>
          </div>

          {file && !loading && !result && (
            <Alert>
              <FileSpreadsheet className="h-4 w-4" />
              <AlertDescription>
                Ready to import: <strong>{file.name}</strong> ({(file.size / 1024).toFixed(2)} KB)
              </AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>

      {result && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              {result.success ? (
                <>
                  <CheckCircle className="h-5 w-5 text-green-600" />
                  Import Complete
                </>
              ) : (
                <>
                  <XCircle className="h-5 w-5 text-red-600" />
                  Import Failed
                </>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {result.success ? (
              <>
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 bg-green-50 rounded-lg">
                    <p className="text-sm text-gray-600">Successfully Imported</p>
                    <p className="text-2xl font-bold text-green-600">{result.imported}</p>
                  </div>
                  <div className="p-4 bg-red-50 rounded-lg">
                    <p className="text-sm text-gray-600">Failed</p>
                    <p className="text-2xl font-bold text-red-600">{result.failed}</p>
                  </div>
                </div>

                {result.errors && result.errors.length > 0 && (
                  <div>
                    <h3 className="font-semibold mb-2">Errors:</h3>
                    <div className="max-h-64 overflow-y-auto space-y-2">
                      {result.errors.map((error: any, index: number) => (
                        <Alert key={index} variant="destructive">
                          <AlertDescription>
                            Sheet: <strong>{error.sheet}</strong>, Row: <strong>{error.row}</strong>
                            <br />
                            {error.error}
                          </AlertDescription>
                        </Alert>
                      ))}
                    </div>
                  </div>
                )}
              </>
            ) : (
              <Alert variant="destructive">
                <AlertDescription>{result.error}</AlertDescription>
              </Alert>
            )}
          </CardContent>
        </Card>
      )}

      {/* Instructions */}
      <Card>
        <CardHeader>
          <CardTitle>Import Guidelines</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm">
          <p className="font-semibold">Column Headers (case-insensitive):</p>
          <ul className="list-disc list-inside space-y-1 text-gray-600">
            <li><strong>Required:</strong> Client Name, Ref Number</li>
            <li><strong>Client:</strong> NRIC/IC, Contact/Phone, Address</li>
            <li><strong>Property:</strong> Property Address, Property Type, Unit No, Developer Name, Purchase Price, Loan Amount</li>
            <li><strong>Financial:</strong> Total Quotation, Legal Fees, Disbursement, SST, Balance Unpaid</li>
            <li><strong>File:</strong> PIC, D.O.F, File Status, File From, Type of Case</li>
          </ul>
          <p className="font-semibold mt-4">File Type Detection:</p>
          <ul className="list-disc list-inside space-y-1 text-gray-600">
            <li>Sheet name contains "POT" → POT file type</li>
            <li>Sheet name contains "POC" → POC file type</li>
            <li>Sheet name contains "Litigation" → Litigation file type</li>
            <li>Row has "Loan Amount" → LOAN file type</li>
            <li>Row has "Purchase Price" → SPA file type (default)</li>
          </ul>
        </CardContent>
      </Card>
    </div>
  )
}
```

---

## 🧪 Testing Import

### Sample Excel Structure

**Sheet 1: SPA Files**
| REF NUMBER | CLIENT NAME | NRIC | PROPERTY ADDRESS | PURCHASE PRICE | TOTAL QUOTATION |
|------------|-------------|------|------------------|----------------|-----------------|
| AH001/2024 | John Doe | 901234-12-1234 | 123 Main St | 500000 | 5000 |

**Sheet 2: POT Files**
| REF NUM | PURCHASER NAME | IC NUMBER | ADDRESS | PROPERTY TYPE | LEGAL FEES |
|---------|----------------|-----------|---------|---------------|------------|
| POT001 | Jane Smith | 891234-10-5678 | 456 Oak Ave | Apartment | 3000 |

**Sheet 3: Litigation Files**
| AH REF NUMBER | NAME | CONTACT | TYPE OF CASE | D.O.F |
|---------------|------|---------|--------------|-------|
| LIT001/2024 | Bob Lee | 012-3456789 | Civil | 2024-01-15 |

---

## 📝 Error Handling

### Common Errors

1. **Missing Required Fields**
```json
{
  "sheet": "Sheet1",
  "row": 5,
  "error": "Missing required fields (Client Name or Ref Number)"
}
```

2. **Duplicate Ref Number**
```json
{
  "sheet": "Sheet1",
  "row": 10,
  "error": "Unique constraint failed on field: refNumber"
}
```

3. **Invalid Date Format**
```json
{
  "sheet": "Sheet1",
  "row": 8,
  "error": "Invalid date format for D.O.F"
}
```

---

## 🔄 Import Workflow

```
User uploads Excel file
        ↓
Parse all sheets
        ↓
For each row:
  - Normalize column names
  - Detect file type
  - Map fields to database
  - Validate required fields
  - Create transaction:
    → Create Client
    → Create Property
    → Create Financial
    → Create File
        ↓
Return results:
  - Successfully imported count
  - Error details
```

---

## ⚡ Performance Optimization

### Batch Processing
```typescript
// Process in chunks of 100 rows
const CHUNK_SIZE = 100

for (let i = 0; i < data.length; i += CHUNK_SIZE) {
  const chunk = data.slice(i, i + CHUNK_SIZE)
  await Promise.all(chunk.map(row => processRow(row)))
}
```

### Connection Pooling
```typescript
// Prisma handles this automatically
// Configure in prisma/schema.prisma:
datasource db {
  provider = "mysql"
  url      = env("DATABASE_URL")
  relationMode = "prisma"
}
```

---

**Next Steps:**
- Setup seed data: [08-Seed-Data.md](08-Seed-Data.md)
- Deploy to production: [09-Deployment.md](09-Deployment.md)
- Configure environment: [10-Environment-Setup.md](10-Environment-Setup.md)
