import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { query, insert, beginTransaction } from "@/lib/db"

/**
 * POST /api/marketing/import
 * Import marketing data (agencies, agents, files) from Excel
 */
export async function POST(req: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const companyId = parseInt(session.user.companyId as string)
    const userId = parseInt(session.user.id as string)

    const body = await req.json()
    const { data } = body

    // DEBUG: Log what we received
    console.log("📊 Import API called")
    console.log("📊 Total rows received:", data?.length || 0)
    if (data && data.length > 0) {
      console.log("📊 First row sample:", JSON.stringify(data[0], null, 2))
      console.log("📊 First row keys:", Object.keys(data[0]))
      console.log("📊 Sample AGENCY value:", data[0]["AGENCY"])
      console.log("📊 Sample SPA FILES value:", data[0]["SPA FILES"])
      console.log("📊 Sample TOTAL FILES value:", data[0]["TOTAL FILES"])
    }

    if (!data || !Array.isArray(data) || data.length === 0) {
      return NextResponse.json(
        { success: false, error: "No data provided" },
        { status: 400 }
      )
    }

    // Helper function to clean and parse numbers
    const cleanNumber = (val: any): number => {
      if (val === null || val === undefined || val === "") return 0
      const str = String(val).trim().replace(/[^0-9.-]/g, "")
      if (str === "" || str === "-") return 0
      const num = parseFloat(str)
      return isNaN(num) ? 0 : Math.round(num)
    }

    // Begin transaction
    const tx = await beginTransaction()

    try {
      let successCount = 0
      let failedCount = 0
      const errors: string[] = []

      // Prepare data for batch insert
      const agenciesToInsert: any[] = []
      const agenciesToUpdate: any[] = []
      const activityLogs: any[] = []

      // First pass: collect and validate all data
      let rowIndex = 0
      for (const row of data) {
        try {
          rowIndex++

          // Extract data from row - Support Google Sheets format
          const agencyName = row["AGENCY"] || row["Agency Name"] || row["agencyName"] || row["agency"]
          const agencyCode = row["Agency Code"] || row["agencyCode"] || row["code"]

          // Files data - try multiple column variations
          const spaFiles = cleanNumber(row["SPA FILES"] || row["SPA Files"] || row["spa_files"] || row["spaFiles"])
          const loanFiles = cleanNumber(row["LOAN FILES"] || row["Loan Files"] || row["loan_files"] || row["loanFiles"])
          let totalFiles = cleanNumber(row["TOTAL FILES"] || row["Total Files"] || row["total_files"] || row["totalFiles"] || row["files"])

          // If totalFiles is 0, calculate from spa + loan
          if (totalFiles === 0 && (spaFiles > 0 || loanFiles > 0)) {
            totalFiles = spaFiles + loanFiles
          }

          // DEBUG first 3 rows
          if (rowIndex <= 3) {
            console.log(`📊 Row ${rowIndex}:`, {
              agencyName,
              spaFiles,
              loanFiles,
              totalFiles,
              availableKeys: Object.keys(row)
            })
          }

          // Financial data
          const spaAmount = parseFloat((row["SPA AMOUNT"] || row["SPA Amount"] || "0").toString().replace(/[RM,]/g, ""))
          const loanAmount = parseFloat((row["LOAN AMOUNT"] || row["Loan Amount"] || "0").toString().replace(/[RM,]/g, ""))
          const totalPPLA = parseFloat((row["TOTAL PP/LA"] || row["Total PP/LA"] || "0").toString().replace(/[RM,]/g, "")) || (spaAmount + loanAmount)
          const legalFees = parseFloat((row["LEGAL FEES"] || row["Legal Fees"] || "0").toString().replace(/[RM,]/g, ""))

          // Validate required fields
          if (!agencyName || agencyName.trim() === "") {
            throw new Error(`Agency Name is required`)
          }

          // Use totalFiles, or fallback to spa+loan, or default to 1
          let finalTotalFiles = totalFiles
          if (finalTotalFiles === 0 && (spaFiles > 0 || loanFiles > 0)) {
            finalTotalFiles = spaFiles + loanFiles
          }
          if (finalTotalFiles === 0) {
            // If still 0, use 1 as placeholder to allow import
            console.log(`⚠️ Row ${rowIndex} (${agencyName}): No files count, using default 1`)
            finalTotalFiles = 1
          }

          // Check if agency exists
          const existingAgency = await tx.query(
            "SELECT id FROM agencies WHERE name = ? AND companyId = ?",
            [agencyName, companyId]
          )

          let agencyId: number

          if (existingAgency.length === 0) {
            // Queue for insert
            agencyId = await tx.insert(
              `INSERT INTO agencies (name, code, companyId, totalCases, isActive, createdAt, updatedAt)
               VALUES (?, ?, ?, ?, true, NOW(), NOW())`,
              [agencyName, agencyCode || null, companyId, finalTotalFiles]
            )
          } else {
            agencyId = existingAgency[0].id
            // Queue for update
            await tx.execute(
              `UPDATE agencies SET totalCases = ?, updatedAt = NOW() WHERE id = ?`,
              [finalTotalFiles, agencyId]
            )
          }

          // Queue activity log
          activityLogs.push({
            agencyId,
            agencyName,
            spaFiles,
            loanFiles,
            totalFiles,
            spaAmount,
            loanAmount,
            totalPPLA,
            legalFees,
          })

          successCount++
        } catch (rowError: any) {
          failedCount++
          const errorMsg = `Row ${rowIndex}: ${rowError.message}`
          errors.push(errorMsg)
          console.error("❌", errorMsg)
        }
      }

      console.log("📊 Import summary:", { successCount, failedCount, totalRows: data.length })

      // Batch insert activity logs
      if (activityLogs.length > 0) {
        const values = activityLogs.map(log =>
          `(${userId}, 'marketing_import', 'Imported data for agency: ${log.agencyName.replace(/'/g, "''")}', '${JSON.stringify(log).replace(/'/g, "''")}', NOW())`
        ).join(',')

        await tx.execute(
          `INSERT INTO activity_logs (userId, action, description, metadata, createdAt) VALUES ${values}`
        )
      }

      // Log the import
      await tx.insert(
        `INSERT INTO import_logs (userId, totalRows, successRows, failedRows, errors, fileName)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [
          userId,
          data.length,
          successCount,
          failedCount,
          errors.length > 0 ? JSON.stringify(errors) : null,
          "marketing_import.xlsx"
        ]
      )

      // Commit transaction
      await tx.commit()

      return NextResponse.json({
        success: true,
        message: "Import completed successfully",
        data: {
          totalRows: data.length,
          successRows: successCount,
          failedRows: failedCount,
          errors: errors.length > 0 ? errors : undefined
        }
      })

    } catch (error: any) {
      // Rollback transaction
      await tx.rollback()
      throw error
    }

  } catch (error: any) {
    console.error("Marketing import API error:", error)
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    )
  }
}
