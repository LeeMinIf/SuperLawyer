import { NextRequest } from "next/server"
import { query } from "@/lib/db"
import {
  successResponse,
  errorResponse,
  requireAuth,
  handleApiError,
} from "@/lib/api-utils"

// GET /api/files/generate-ref-number - Preview ref number generation
export async function GET(req: NextRequest) {
  try {
    const session = await requireAuth()
    const companyId = parseInt(session.user.companyId as string)

    const { searchParams } = new URL(req.url)
    const branchId = searchParams.get('branchId')
    const fileType = searchParams.get('fileType')
    const managerInitials = searchParams.get('managerInitials') || ''

    if (!branchId || !fileType) {
      return errorResponse('Branch ID and File Type are required', 400)
    }

    // Get law firm shortName from branch
    const branch = await query(
      `SELECT lf.shortName
       FROM branches b
       JOIN law_firms lf ON b.lawFirmId = lf.id
       WHERE b.id = ? AND b.companyId = ?`,
      [parseInt(branchId), companyId]
    )

    let lawFirmShortName = 'LF'
    if (branch && branch.length > 0 && branch[0].shortName) {
      lawFirmShortName = branch[0].shortName
    }

    // Determine the base file type for config lookup
    // For bank-specific LOAN types (RHBANK, LPSSA, etc.), use 'LOAN' config
    const LOAN_BANK_TYPES = ['LPSSA', 'RHBANK', 'CIMB', 'MAYBANK', 'PUBLIC', 'AMBANK', 'HONG LEONG', 'OCBC', 'UOB', 'AFFIN', 'BSN', 'AGRO', 'MBSB']
    const isLoanBankType = LOAN_BANK_TYPES.includes(fileType.toUpperCase())
    const configFileType = isLoanBankType ? 'LOAN' : fileType
    // displayType keeps original for display (e.g., RHBANK instead of LOAN)

    // Get config for this file type
    const configs = await query(`
      SELECT format AS formatTemplate, nextNumber
      FROM ref_number_config
      WHERE companyId = ? AND fileType = ?
      LIMIT 1
    `, [companyId, configFileType])

    const now = new Date()
    let refNumber: string

    if (configs.length > 0) {
      const config = configs[0]
      const template = config.formatTemplate || '{PREFIX}/{TYPE}/{NUM}/{MONTH}-{YEAR:2}/'
      const nextNumber = config.nextNumber || 1

      // Build preview ref number
      refNumber = template
        .replace(/{PREFIX}/g, lawFirmShortName)
        .replace(/{TYPE}/g, fileType)
        .replace(/{NUM:(\d+)}/g, (_: string, padding: string) => {
          return nextNumber.toString().padStart(parseInt(padding), '0')
        })
        .replace(/{NUM}/g, nextNumber.toString())
        .replace(/{MONTH}/g, (now.getMonth() + 1).toString())
        .replace(/{YEAR:2}/g, now.getFullYear().toString().slice(-2))
        .replace(/{YEAR:4}/g, now.getFullYear().toString())
        .replace(/{YEAR}/g, now.getFullYear().toString())
        .replace(/{MANAGER}/g, managerInitials || '')
        .replace(/{AUTO}/g, 'AUTO')

      // If template ends with / and managerInitials provided, append them
      if (refNumber.endsWith('/') && managerInitials && !template.includes('{MANAGER}')) {
        refNumber = refNumber + managerInitials
      }
    } else {
      // Fallback: format matching real format AHS/SPA/1/1-26/
      const month = (now.getMonth() + 1).toString()
      const yearShort = now.getFullYear().toString().slice(-2)
      const countResult = await query(
        'SELECT COUNT(*) as count FROM files WHERE companyId = ? AND refNumber IS NOT NULL AND YEAR(createdAt) = ?',
        [companyId, now.getFullYear()]
      )
      const sequence = (countResult[0]?.count || 0) + 1
      refNumber = `${lawFirmShortName}/${fileType}/${sequence}/${month}-${yearShort}/${managerInitials || ''}`
    }

    return successResponse({
      refNumber,
      preview: true
    })

  } catch (error: any) {
    return handleApiError(error)
  }
}
