import { NextRequest } from "next/server"
import { query, execute } from "@/lib/db"
import { generateRefNumber } from "@/lib/ref-number-generator"
import {
  successResponse,
  errorResponse,
  requireAuth,
  handleApiError,
} from "@/lib/api-utils"

// POST /api/files/draft/[id]/finalize - Finalize a draft file with ref number
export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await requireAuth()
    const companyId = parseInt(session.user.companyId as string)
    const resolvedParams = await params
    const fileId = parseInt(resolvedParams.id)

    const body = await req.json()
    const { branchId, lawFirmId, managerInitials } = body

    if (!branchId) {
      return errorResponse('Branch ID is required', 400)
    }

    if (!managerInitials || !managerInitials.trim()) {
      return errorResponse('Manager initials are required', 400)
    }

    // Verify file exists and is a draft
    const file = await query(
      `SELECT f.id, f.fileType, f.fileStatus, f.refNumber
       FROM files f
       WHERE f.id = ? AND f.companyId = ? AND f.deletedAt IS NULL`,
      [fileId, companyId]
    )

    if (!file || file.length === 0) {
      return errorResponse('File not found', 404)
    }

    const fileData = file[0]

    if (fileData.fileStatus !== 'Draft') {
      return errorResponse('File is not a draft', 400)
    }

    if (fileData.refNumber && fileData.refNumber !== '') {
      return errorResponse('File already has a reference number', 400)
    }

    // Get law firm shortName for ref number generation
    let lawFirmShortName = 'LF' // Default

    if (lawFirmId) {
      const lawFirm = await query(
        'SELECT shortName FROM law_firms WHERE id = ? AND companyId = ?',
        [lawFirmId, companyId]
      )
      if (lawFirm && lawFirm.length > 0 && lawFirm[0].shortName) {
        lawFirmShortName = lawFirm[0].shortName
      }
    } else {
      // Try to get from branch
      const branch = await query(
        `SELECT lf.shortName
         FROM branches b
         JOIN law_firms lf ON b.lawFirmId = lf.id
         WHERE b.id = ? AND b.companyId = ?`,
        [branchId, companyId]
      )
      if (branch && branch.length > 0 && branch[0].shortName) {
        lawFirmShortName = branch[0].shortName
      }
    }

    // Generate reference number with format: AHS/SPA/1/1-26/IAM
    let refNumber: string | null = null
    const now = new Date()
    const month = (now.getMonth() + 1).toString()
    const yearShort = now.getFullYear().toString().slice(-2)

    try {
      refNumber = await generateRefNumber(companyId, fileData.fileType, lawFirmShortName, managerInitials)
    } catch (error) {
      console.error('Error generating ref number:', error)
      // Fallback: generate ref number with correct format
      const countResult = await query(
        'SELECT COUNT(*) as count FROM files WHERE companyId = ? AND refNumber IS NOT NULL AND YEAR(createdAt) = ?',
        [companyId, now.getFullYear()]
      )
      const sequence = (countResult[0]?.count || 0) + 1
      refNumber = `${lawFirmShortName}/${fileData.fileType}/${sequence}/${month}-${yearShort}/${managerInitials || 'MGR'}`
    }

    if (!refNumber) {
      return errorResponse('Failed to generate reference number', 500)
    }

    // Update file with refNumber, status, and managerId
    await execute(
      `UPDATE files SET
        refNumber = ?,
        fileStatus = 'Active',
        branchId = ?,
        lawFirmId = ?,
        dof = NOW(),
        updatedAt = NOW()
       WHERE id = ?`,
      [refNumber, branchId, lawFirmId || null, fileId]
    )

    // Generate quotation number if not exists
    const existingQuotation = await query(
      'SELECT quotationNumber FROM files WHERE id = ?',
      [fileId]
    )

    let quotationNumber = existingQuotation[0]?.quotationNumber
    if (!quotationNumber) {
      const year = new Date().getFullYear()
      const countResult = await query(
        'SELECT COUNT(*) as count FROM files WHERE companyId = ? AND quotationNumber IS NOT NULL AND YEAR(createdAt) = ?',
        [companyId, year]
      )
      const sequence = (countResult[0]?.count || 0) + 1
      quotationNumber = `QUO-${year}-${String(sequence).padStart(4, '0')}`

      await execute(
        'UPDATE files SET quotationNumber = ? WHERE id = ?',
        [quotationNumber, fileId]
      )
    }

    return successResponse({
      fileId,
      refNumber,
      quotationNumber,
      status: 'Active'
    }, 'File finalized successfully')

  } catch (error: any) {
    return handleApiError(error)
  }
}
