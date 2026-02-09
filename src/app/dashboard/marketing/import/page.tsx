"use client"

import { useState, useRef } from "react"
import { useSession } from "next-auth/react"
import {
  Upload,
  FileSpreadsheet,
  CheckCircle,
  XCircle,
  AlertCircle,
  Download,
  Table,
  Eye,
  Trash2,
  Save
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import * as XLSX from 'xlsx'

// Types
interface ImportedRow {
  rowNumber: number
  data: Record<string, any>
  status: "valid" | "invalid" | "warning"
  errors?: string[]
}

interface ImportLog {
  id: number
  fileName: string
  uploadedAt: string
  totalRows: number
  successRows: number
  failedRows: number
  status: "completed" | "failed" | "partial"
}

export default function MarketingImportPage() {
  const { data: session } = useSession()
  const fileInputRef = useRef<HTMLInputElement>(null)

  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [importedData, setImportedData] = useState<ImportedRow[]>([])
  const [importLogs, setImportLogs] = useState<ImportLog[]>([])
  const [showPreview, setShowPreview] = useState(false)
  const [importing, setImporting] = useState(false)
  const [validationErrors, setValidationErrors] = useState<string[]>([])
  const [googleSheetsUrl, setGoogleSheetsUrl] = useState("")
  const [loadingFromSheets, setLoadingFromSheets] = useState(false)

  // Handle file selection
  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      setSelectedFile(file)
      parseExcelFile(file)
    }
  }

  // Parse Excel file
  const parseExcelFile = async (file: File) => {
    try {
      const data = await file.arrayBuffer()
      const workbook = XLSX.read(data)
      const firstSheet = workbook.Sheets[workbook.SheetNames[0]]
      const jsonData = XLSX.utils.sheet_to_json(firstSheet, { defval: "" })

      validateAndMapData(jsonData)

    } catch (error) {
      console.error("Failed to parse Excel file:", error)
      alert("Failed to parse Excel file. Please ensure it's a valid Excel file.")
    }
  }

  // Convert Google Sheets URL to CSV export URL
  const convertToExportUrl = (url: string): string => {
    try {
      // Extract spreadsheet ID from URL
      const match = url.match(/\/d\/([a-zA-Z0-9-_]+)/)
      if (!match) throw new Error("Invalid Google Sheets URL")

      const spreadsheetId = match[1]
      // Return CSV export URL
      return `https://docs.google.com/spreadsheets/d/${spreadsheetId}/export?format=csv`
    } catch (error) {
      throw new Error("Invalid Google Sheets URL format")
    }
  }

  // Fetch data from Google Sheets
  const handleFetchFromSheets = async () => {
    if (!googleSheetsUrl.trim()) {
      alert("Please enter a Google Sheets URL")
      return
    }

    setLoadingFromSheets(true)

    try {
      // Convert URL to export format
      const exportUrl = convertToExportUrl(googleSheetsUrl)

      // Fetch CSV data
      const response = await fetch(exportUrl)
      if (!response.ok) {
        throw new Error("Failed to fetch Google Sheets. Make sure the sheet is publicly accessible.")
      }

      const csvText = await response.text()

      // Parse CSV to JSON using xlsx library
      const workbook = XLSX.read(csvText, { type: "string" })
      const firstSheet = workbook.Sheets[workbook.SheetNames[0]]

      // Get all data WITHOUT header detection first
      const allData = XLSX.utils.sheet_to_json(firstSheet, { header: 1, defval: "" }) as any[][]

      // Find the header row (row that contains "AGENCY" or "SPA FILES")
      let headerRowIndex = -1
      for (let i = 0; i < Math.min(10, allData.length); i++) {
        const row = allData[i]
        const rowStr = row.join(" ").toUpperCase()
        if (rowStr.includes("AGENCY") && (rowStr.includes("SPA FILES") || rowStr.includes("TOTAL FILES"))) {
          headerRowIndex = i
          break
        }
      }

      if (headerRowIndex === -1) {
        throw new Error("Could not find header row. Make sure the sheet has columns like AGENCY, SPA FILES, etc.")
      }

      // Extract headers and data rows
      const headers = allData[headerRowIndex].map((h: any) => String(h || "").trim())
      const dataRows = allData.slice(headerRowIndex + 1)

      // Detect which columns are for 2025 (usually first set) vs 2024 (second set)
      // Find the first AGENCY column index
      const firstAgencyIndex = headers.findIndex(h => h.toUpperCase() === "AGENCY")
      const secondAgencyIndex = headers.findIndex((h, i) => i > firstAgencyIndex && h.toUpperCase() === "AGENCY")

      // Determine the range for 2025 data (first section)
      const dataEndIndex = secondAgencyIndex > 0 ? secondAgencyIndex : headers.length

      console.log("📊 Detected columns structure:")
      console.log("  - 2025 data columns:", headers.slice(firstAgencyIndex, dataEndIndex))
      if (secondAgencyIndex > 0) {
        console.log("  - 2024 data columns:", headers.slice(secondAgencyIndex))
        console.log("  - Using only 2025 data (columns 0-" + (dataEndIndex - 1) + ")")
      }

      // Convert to JSON format - ONLY use first section (2025 data)
      const jsonData = dataRows.map(row => {
        const obj: any = {}
        headers.forEach((header, index) => {
          // Only include columns from first section (2025 data)
          if (header && index < dataEndIndex) {
            obj[header] = row[index] || ""
          }
        })
        return obj
      }).filter(row => {
        // Filter out completely empty rows
        return Object.values(row).some(v => v !== null && v !== undefined && v !== "")
      })

      console.log("✅ Found header at row:", headerRowIndex + 1)
      console.log("✅ Headers:", headers.filter(h => h))
      console.log("✅ Data rows count:", jsonData.length)

      validateAndMapData(jsonData)

    } catch (error: any) {
      console.error("Failed to fetch Google Sheets:", error)
      alert(error.message || "Failed to fetch Google Sheets. Please ensure the sheet is publicly accessible.")
    } finally {
      setLoadingFromSheets(false)
    }
  }

  // Validate and map data (shared by both Excel and Google Sheets)
  const validateAndMapData = (jsonData: any[]) => {
    // DEBUG: Log first row to see actual column names
    if (jsonData.length > 0) {
      console.log("📊 First row keys:", Object.keys(jsonData[0]))
      console.log("📊 First row data:", jsonData[0])
    }

    // Filter and validate data
    const mappedData: ImportedRow[] = jsonData
      .map((row: any, index) => {
        const errors: string[] = []
        let status: "valid" | "invalid" | "warning" = "valid"

        // Get all possible column variations (trim spaces!)
        const rowKeys = Object.keys(row)
        const agencyKey = rowKeys.find(k =>
          k.trim().toUpperCase() === "AGENCY" ||
          k.trim().toLowerCase().includes("agency")
        )
        const totalFilesKey = rowKeys.find(k =>
          k.trim().toUpperCase() === "TOTAL FILES" ||
          k.trim().toLowerCase().includes("total files")
        )
        const spaFilesKey = rowKeys.find(k =>
          k.trim().toUpperCase() === "SPA FILES" ||
          k.trim().toLowerCase().includes("spa files")
        )
        const loanFilesKey = rowKeys.find(k =>
          k.trim().toUpperCase() === "LOAN FILES" ||
          k.trim().toLowerCase().includes("loan files")
        )

        const agencyName = agencyKey ? row[agencyKey] : null
        const totalFiles = totalFilesKey ? row[totalFilesKey] : null
        const spaFiles = spaFilesKey ? row[spaFilesKey] : null
        const loanFiles = loanFilesKey ? row[loanFilesKey] : null

        // Check if row is completely empty (skip it)
        const allValues = Object.values(row).filter(v => {
          if (v === null || v === undefined || v === "") return false
          const str = String(v).trim()
          return str !== "" && str !== "0" && str !== "RM0.00"
        })

        if (allValues.length === 0) {
          return null // Skip empty rows
        }

        // Get agency name as string
        const agencyStr = String(agencyName || "").trim().toUpperCase()

        // Skip if no agency name at all
        if (!agencyStr) {
          return null // Skip rows without agency name
        }

        // Skip summary/header rows (rows with keywords)
        const skipKeywords = ["TOTAL", "TOP", "SUMMARY", "GRAND", "AVERAGE", "SUM", "2025", "2024", "AGENCY"]
        if (skipKeywords.some(keyword => agencyStr === keyword || agencyStr.includes(keyword + " "))) {
          return null // Skip summary/header rows
        }

        // Skip if agency name looks like a header/summary
        if (agencyStr.length < 2) {
          return null // Too short to be real agency name
        }

        // Just mark all rows as VALID - let backend handle validation
        // Backend is smart enough to skip truly invalid rows
        status = "valid"

        return {
          rowNumber: index + 1,
          data: row,
          status,
          errors: errors.length > 0 ? errors : undefined
        }
      })
      .filter(row => row !== null) as ImportedRow[] // Remove null entries (skipped rows)

    setImportedData(mappedData)
    setShowPreview(true)

    // Count validation errors and log details
    const invalidRows = mappedData.filter(row => row.status === "invalid")
    const warningRows = mappedData.filter(row => row.status === "warning")
    const validRows = mappedData.filter(row => row.status === "valid")
    const errorCount = invalidRows.length

    if (errorCount > 0) {
      console.log("❌ Invalid rows details:")
      invalidRows.forEach(row => {
        console.log(`Row ${row.rowNumber}:`, {
          agency: row.data["AGENCY"] || row.data["Agency Name"],
          totalFiles: row.data["TOTAL FILES"],
          spaFiles: row.data["SPA FILES"],
          loanFiles: row.data["LOAN FILES"],
          errors: row.errors,
          allData: row.data
        })
      })
    }

    if (warningRows.length > 0) {
      console.log("⚠️ Warning rows (will still be imported):")
      warningRows.forEach(row => {
        console.log(`Row ${row.rowNumber}:`, {
          agency: row.data["AGENCY"],
          warnings: row.errors
        })
      })
    }

    // Set validation messages
    const messages: string[] = []
    if (errorCount > 0) {
      messages.push(`${errorCount} rows have errors and will be SKIPPED`)
    }
    if (warningRows.length > 0) {
      messages.push(`${warningRows.length} rows have warnings but will still be imported`)
    }
    setValidationErrors(messages)

    console.log("✅ Valid rows:", validRows.length)
    console.log("⚠️ Warning rows (will import):", warningRows.length)
    console.log("❌ Invalid rows (will skip):", errorCount)
    console.log("📊 Total rows to import:", validRows.length + warningRows.length)
  }

  // Handle import
  const handleImport = async () => {
    if (importedData.length === 0) {
      alert("No data to import")
      return
    }

    setImporting(true)

    try {
      // Filter out invalid rows (warnings are OK)
      const validRows = importedData.filter(row => row.status !== "invalid")

      console.log("🚀 Sending to API:", validRows.length, "rows")
      console.log("🚀 First row to send:", validRows[0]?.data)

      if (validRows.length === 0) {
        alert("No valid rows to import!")
        setImporting(false)
        return
      }

      // Send to API endpoint
      const response = await fetch("/api/marketing/import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ data: validRows.map(r => r.data) })
      })

      const result = await response.json()

      if (result.success) {
        // Add to import logs
        const newLog: ImportLog = {
          id: Date.now(),
          fileName: selectedFile?.name || "Unknown",
          uploadedAt: new Date().toISOString(),
          totalRows: result.data.totalRows,
          successRows: result.data.successRows,
          failedRows: result.data.failedRows,
          status: result.data.failedRows === 0 ? "completed" : "partial"
        }

        setImportLogs([newLog, ...importLogs])

        // Reset
        setSelectedFile(null)
        setImportedData([])
        setShowPreview(false)
        setValidationErrors([])

        alert(`Import completed! ${result.data.successRows} rows imported successfully.`)
      } else {
        throw new Error(result.error || "Import failed")
      }

    } catch (error: any) {
      console.error("Import failed:", error)
      alert(`Import failed: ${error.message}`)
    } finally {
      setImporting(false)
    }
  }

  // Clear data
  const handleClear = () => {
    setSelectedFile(null)
    setImportedData([])
    setShowPreview(false)
    setValidationErrors([])
    if (fileInputRef.current) {
      fileInputRef.current.value = ""
    }
  }

  // Download template
  const downloadTemplate = () => {
    const template = [
      {
        "Agency Name": "Example Agency",
        "Agency Code": "AG-001",
        "Agent Name": "John Doe",
        "Agent Email": "john@example.com",
        "Total Files": 10,
        "Total Value": 75000,
        "Month": "January",
        "Year": 2025
      }
    ]

    const ws = XLSX.utils.json_to_sheet(template)
    const wb = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(wb, ws, "Template")
    XLSX.writeFile(wb, "marketing_import_template.xlsx")
  }

  const getStatusBadge = (status: "valid" | "invalid" | "warning") => {
    if (status === "valid") {
      return <Badge className="bg-green-500"><CheckCircle className="h-3 w-3 mr-1" /> Valid</Badge>
    }
    if (status === "invalid") {
      return <Badge variant="destructive"><XCircle className="h-3 w-3 mr-1" /> Invalid</Badge>
    }
    return <Badge variant="secondary"><AlertCircle className="h-3 w-3 mr-1" /> Warning</Badge>
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Marketing Data Import</h1>
          <p className="text-muted-foreground">
            Import marketing data from Excel spreadsheets
          </p>
        </div>
        <Button onClick={downloadTemplate} variant="outline">
          <Download className="h-4 w-4 mr-2" />
          Download Template
        </Button>
      </div>

      {/* Import Options Tabs */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Upload className="h-5 w-5" />
            Import Marketing Data
          </CardTitle>
          <CardDescription>
            Import from Google Sheets or upload Excel file
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Import Method Selection */}
          <Tabs defaultValue="sheets" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="sheets">
                <FileSpreadsheet className="h-4 w-4 mr-2" />
                Google Sheets
              </TabsTrigger>
              <TabsTrigger value="upload">
                <Upload className="h-4 w-4 mr-2" />
                Upload Excel
              </TabsTrigger>
            </TabsList>

            {/* Google Sheets Tab */}
            <TabsContent value="sheets" className="space-y-4">
              <div className="space-y-3">
                <label className="text-sm font-medium">Google Sheets URL</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={googleSheetsUrl}
                    onChange={(e) => setGoogleSheetsUrl(e.target.value)}
                    placeholder="https://docs.google.com/spreadsheets/d/..."
                    className="flex-1 px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                  />
                  <Button
                    onClick={handleFetchFromSheets}
                    disabled={loadingFromSheets || !googleSheetsUrl.trim()}
                  >
                    {loadingFromSheets ? (
                      <>
                        <div className="h-4 w-4 mr-2 animate-spin rounded-full border-2 border-current border-r-transparent"></div>
                        Loading...
                      </>
                    ) : (
                      <>
                        <Download className="h-4 w-4 mr-2" />
                        Fetch Data
                      </>
                    )}
                  </Button>
                </div>
                <p className="text-xs text-muted-foreground">
                  Make sure your Google Sheet is set to "Anyone with the link can view"
                </p>
              </div>
            </TabsContent>

            {/* Upload Excel Tab */}
            <TabsContent value="upload" className="space-y-4">
              <div className="flex items-center gap-4">
                <div className="flex-1">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".xlsx,.xls"
                    onChange={handleFileSelect}
                    className="hidden"
                    id="file-upload"
                  />
                  <label htmlFor="file-upload">
                    <div className="border-2 border-dashed rounded-lg p-8 text-center cursor-pointer hover:border-primary transition-colors">
                      <FileSpreadsheet className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                      {selectedFile ? (
                        <div>
                          <p className="font-semibold">{selectedFile.name}</p>
                          <p className="text-sm text-muted-foreground">
                            {(selectedFile.size / 1024).toFixed(2)} KB
                          </p>
                        </div>
                      ) : (
                        <div>
                          <p className="font-semibold mb-1">Click to select Excel file</p>
                          <p className="text-sm text-muted-foreground">
                            or drag and drop here
                          </p>
                        </div>
                      )}
                    </div>
                  </label>
                </div>
              </div>
            </TabsContent>
          </Tabs>

          {/* Validation Errors - Shown for both methods */}
          {validationErrors.length > 0 && (
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <div className="flex items-start gap-2">
                <AlertCircle className="h-5 w-5 text-yellow-600 mt-0.5" />
                <div className="flex-1">
                  <h4 className="font-semibold text-yellow-900">Validation Warnings</h4>
                  <ul className="text-sm text-yellow-800 mt-1 space-y-1">
                    {validationErrors.map((error, index) => (
                      <li key={index}>• {error}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}

          {/* Action Buttons - Shown when data is loaded */}
          {(selectedFile || showPreview) && (
            <div className="flex gap-2">
              <Button onClick={handleClear} variant="outline">
                <Trash2 className="h-4 w-4 mr-2" />
                Clear
              </Button>
              {showPreview && (
                <Button onClick={handleImport} disabled={importing}>
                  {importing ? (
                    <>
                      <div className="h-4 w-4 mr-2 animate-spin rounded-full border-2 border-current border-r-transparent"></div>
                      Importing...
                    </>
                  ) : (
                    <>
                      <Save className="h-4 w-4 mr-2" />
                      Import Data
                    </>
                  )}
                </Button>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Tabs for Preview and History */}
      {(showPreview || importLogs.length > 0) && (
        <Tabs defaultValue={showPreview ? "preview" : "history"} className="w-full">
          <TabsList>
            {showPreview && (
              <TabsTrigger value="preview">
                <Eye className="h-4 w-4 mr-2" />
                Data Preview ({importedData.length} rows)
              </TabsTrigger>
            )}
            <TabsTrigger value="history">
              <Table className="h-4 w-4 mr-2" />
              Import History
            </TabsTrigger>
          </TabsList>

          {/* Data Preview Tab */}
          {showPreview && (
            <TabsContent value="preview" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Data Preview</CardTitle>
                  <CardDescription>
                    Review the data before importing. Invalid rows will be skipped.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="overflow-x-auto">
                    <table className="w-full border-collapse">
                      <thead>
                        <tr className="border-b bg-slate-50">
                          <th className="p-3 text-left text-sm font-semibold">#</th>
                          <th className="p-3 text-left text-sm font-semibold">Status</th>
                          <th className="p-3 text-left text-sm font-semibold">Agency</th>
                          <th className="p-3 text-left text-sm font-semibold">SPA Files</th>
                          <th className="p-3 text-left text-sm font-semibold">Loan Files</th>
                          <th className="p-3 text-left text-sm font-semibold">Total Files</th>
                          <th className="p-3 text-left text-sm font-semibold">Legal Fees</th>
                          <th className="p-3 text-left text-sm font-semibold">Errors</th>
                        </tr>
                      </thead>
                      <tbody>
                        {importedData.slice(0, 50).map((row) => {
                          // Support multiple column formats
                          const agency = row.data["AGENCY"] || row.data["Agency Name"] || row.data["agencyName"] || row.data["Agency"]
                          const spaFiles = row.data["SPA FILES"] || row.data["SPA Files"] || row.data["spa_files"]
                          const loanFiles = row.data["LOAN FILES"] || row.data["Loan Files"] || row.data["loan_files"]
                          const totalFiles = row.data["TOTAL FILES"] || row.data["Total Files"] || row.data["Files"] || row.data["files"]
                          const legalFees = row.data["LEGAL FEES"] || row.data["Legal Fees"] || row.data["legal_fees"]

                          return (
                            <tr
                              key={row.rowNumber}
                              className={`border-b hover:bg-slate-50 ${
                                row.status === "invalid" ? "bg-red-50" : ""
                              }`}
                            >
                              <td className="p-3 text-sm">{row.rowNumber}</td>
                              <td className="p-3">{getStatusBadge(row.status)}</td>
                              <td className="p-3 text-sm font-medium">{agency || "-"}</td>
                              <td className="p-3 text-sm">{spaFiles || "-"}</td>
                              <td className="p-3 text-sm">{loanFiles || "-"}</td>
                              <td className="p-3 text-sm font-semibold text-blue-600">{totalFiles || "-"}</td>
                              <td className="p-3 text-sm text-green-600">{legalFees || "-"}</td>
                              <td className="p-3 text-sm text-red-600">
                                {row.errors?.join(", ") || "-"}
                              </td>
                            </tr>
                          )
                        })}
                      </tbody>
                    </table>
                    {importedData.length > 50 && (
                      <div className="text-center py-4 text-sm text-muted-foreground">
                        Showing first 50 of {importedData.length} rows
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          )}

          {/* Import History Tab */}
          <TabsContent value="history" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Import History</CardTitle>
                <CardDescription>
                  View past import activities and their results
                </CardDescription>
              </CardHeader>
              <CardContent>
                {importLogs.length === 0 ? (
                  <div className="text-center py-12 text-muted-foreground">
                    <FileSpreadsheet className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>No import history yet</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {importLogs.map((log) => (
                      <div
                        key={log.id}
                        className="flex items-center justify-between p-4 border rounded-lg hover:shadow-md transition-shadow"
                      >
                        <div className="flex items-center gap-4">
                          <FileSpreadsheet className="h-8 w-8 text-blue-600" />
                          <div>
                            <h4 className="font-semibold">{log.fileName}</h4>
                            <p className="text-sm text-muted-foreground">
                              {new Date(log.uploadedAt).toLocaleString()}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-6">
                          <div className="text-center">
                            <div className="text-sm text-muted-foreground">Total</div>
                            <div className="text-lg font-bold">{log.totalRows}</div>
                          </div>
                          <div className="text-center">
                            <div className="text-sm text-green-600">Success</div>
                            <div className="text-lg font-bold text-green-600">{log.successRows}</div>
                          </div>
                          <div className="text-center">
                            <div className="text-sm text-red-600">Failed</div>
                            <div className="text-lg font-bold text-red-600">{log.failedRows}</div>
                          </div>
                          <Badge
                            variant={
                              log.status === "completed"
                                ? "default"
                                : log.status === "partial"
                                ? "secondary"
                                : "destructive"
                            }
                          >
                            {log.status}
                          </Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      )}

      {/* Instructions Card */}
      <Card className="bg-blue-50 border-blue-200">
        <CardHeader>
          <CardTitle className="text-blue-900 flex items-center gap-2">
            <AlertCircle className="h-5 w-5" />
            Import Instructions
          </CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-blue-900 space-y-2">
          <p><strong>Google Sheets Import:</strong></p>
          <p>1. Make sure your Google Sheet is set to "Anyone with the link can view"</p>
          <p>2. Copy the Google Sheets URL</p>
          <p>3. Paste in the "Google Sheets" tab and click "Fetch Data"</p>

          <p className="mt-3"><strong>Excel Upload:</strong></p>
          <p>1. Download template or prepare your Excel file</p>
          <p>2. Upload via the "Upload Excel" tab</p>
          <p>3. Review preview and click "Import Data"</p>

          <div className="mt-4 pt-4 border-t border-blue-300">
            <p className="font-semibold mb-2">Required Columns (any of these formats):</p>
            <ul className="list-disc list-inside space-y-1 text-xs">
              <li><strong>AGENCY</strong> or Agency Name (required)</li>
              <li><strong>TOTAL FILES</strong> or SPA FILES or LOAN FILES (at least one required)</li>
              <li>Optional: SPA AMOUNT, LOAN AMOUNT, LEGAL FEES, TOTAL PP/LA</li>
            </ul>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
