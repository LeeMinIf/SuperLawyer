import { NextRequest, NextResponse } from "next/server"
import { query } from "@/lib/db"

/**
 * POST /api/public/track-file
 * Public endpoint (no auth required) for clients to search their file
 * Body: { refNumber: string, clientName?: string, nric?: string }
 *
 * Search logic:
 * - If refNumber provided: Search by exact ref number
 * - Additional verification with clientName OR nric for security
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { refNumber, clientName, nric } = body

    // Validation
    if (!refNumber) {
      return NextResponse.json(
        { success: false, error: "File reference number is required" },
        { status: 400 }
      )
    }

    // Build SQL query with JOINs
    let sql = `
      SELECT
        files.*,
        clients.name as client_name,
        clients.nric as client_nric,
        clients.phone as client_phone,
        properties.propertyAddress as property_address,
        properties.propertyType as property_type,
        properties.unitNo as property_unit_no,
        financials.totalQuotation as financial_total_quotation,
        financials.statusPayment as financial_status_payment
      FROM files
      INNER JOIN clients ON files.clientId = clients.id
      LEFT JOIN properties ON files.propertyId = properties.id
      LEFT JOIN financials ON files.financialId = financials.id
      WHERE files.refNumber = ?
    `

    const params: any[] = [refNumber.trim()]

    // Add client verification for security
    if (clientName && nric) {
      sql += ' AND (clients.name LIKE ? OR clients.nric = ?)'
      params.push(`%${clientName.trim()}%`, nric.trim())
    } else if (clientName) {
      sql += ' AND clients.name LIKE ?'
      params.push(`%${clientName.trim()}%`)
    } else if (nric) {
      sql += ' AND clients.nric = ?'
      params.push(nric.trim())
    }

    sql += ' LIMIT 1'

    // Search for file
    const files = await query(sql, params)

    if (files.length === 0) {
      return NextResponse.json(
        {
          success: false,
          error: "File not found. Please check your reference number and client details.",
        },
        { status: 404 }
      )
    }

    const file = files[0]

    // Fetch file stages
    const fileStages = await query(`
      SELECT
        file_stages.*,
        stage_masters.stageCode,
        stage_masters.stageName,
        stage_masters.stageDescription,
        stage_masters.sequenceOrder
      FROM file_stages
      INNER JOIN stage_masters ON file_stages.stageId = stage_masters.id
      WHERE file_stages.fileId = ?
      ORDER BY file_stages.createdAt DESC
    `, [file.id])

    // Return file data with stages
    return NextResponse.json({
      success: true,
      data: {
        refNumber: file.refNumber,
        fileType: file.fileType,
        fileStatus: file.fileStatus,
        dof: file.dof,
        client: {
          name: file.client_name,
          // Only return partial NRIC for privacy (e.g., 900101-**-****)
          nric: file.client_nric ? maskNric(file.client_nric) : null,
        },
        property: file.property_address ? {
          address: file.property_address,
          type: file.property_type,
          unitNo: file.property_unit_no,
        } : null,
        financial: file.financial_total_quotation ? {
          totalQuotation: file.financial_total_quotation,
          statusPayment: file.financial_status_payment,
        } : null,
        stages: fileStages.map((fs: any) => ({
          stageCode: fs.stageCode,
          stageName: fs.stageName,
          stageDescription: fs.stageDescription,
          sequenceOrder: fs.sequenceOrder,
          date: fs.date,
          status: fs.status,
          remarks: fs.remarks,
          completedAt: fs.createdAt,
        })),
        // Calculate progress percentage
        progress: calculateProgress(fileStages, file.fileType),
      }
    })
  } catch (error: any) {
    console.error("Error tracking file:", error)
    return NextResponse.json(
      { success: false, error: "An error occurred while searching for the file" },
      { status: 500 }
    )
  }
}

/**
 * Mask NRIC for privacy
 * Example: 900101-10-1234 → 900101-**-****
 */
function maskNric(nric: string): string {
  if (!nric) return ""

  // Handle Malaysian NRIC format (YYMMDD-PB-####)
  const parts = nric.split("-")
  if (parts.length === 3) {
    return `${parts[0]}-**-****`
  }

  // Fallback: mask last 4 digits
  if (nric.length > 4) {
    return nric.substring(0, nric.length - 4) + "****"
  }

  return "****"
}

/**
 * Calculate file progress percentage based on completed stages
 */
function calculateProgress(fileStages: any[], fileType: string): number {
  if (!fileStages || fileStages.length === 0) return 0

  // Get total expected stages for this file type (typically 5)
  const expectedStages = 5

  // Count completed stages
  const completedStages = fileStages.filter(
    fs => fs.status === 'Completed'
  ).length

  return Math.round((completedStages / expectedStages) * 100)
}
