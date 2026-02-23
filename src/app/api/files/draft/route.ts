import { NextRequest } from "next/server"
import { query } from "@/lib/db"
import {
  successResponse,
  requireAuth,
  handleApiError,
} from "@/lib/api-utils"

// GET /api/files/draft - List draft files (files without refNumber, status = Draft)
export async function GET(req: NextRequest) {
  try {
    const session = await requireAuth()
    const companyId = parseInt(session.user.companyId as string)

    const { searchParams } = new URL(req.url)
    const search = searchParams.get('search') || ''
    const fileType = searchParams.get('fileType') || ''

    // Build WHERE clause
    let whereClause = `WHERE f.companyId = ? AND f.fileStatus = 'Draft' AND (f.refNumber IS NULL OR f.refNumber = '') AND f.deletedAt IS NULL`
    const params: any[] = [companyId]

    // Search filter
    if (search) {
      whereClause += ` AND (c.name LIKE ? OR c.phone LIKE ? OR c.email LIKE ?)`
      const searchPattern = `%${search}%`
      params.push(searchPattern, searchPattern, searchPattern)
    }

    // File type filter
    if (fileType && fileType !== 'all') {
      whereClause += ' AND f.fileType = ?'
      params.push(fileType)
    }

    // Get draft files with client info, PIC info, and quotation data
    const draftFiles = await query(`
      SELECT
        f.id,
        f.clientId,
        f.fileType,
        f.createdAt,
        f.picId,
        c.name as clientName,
        c.phone as clientPhone,
        c.email as clientEmail,
        pic.name as picName,
        fin.totalQuotation,
        (SELECT COUNT(*) FROM quotation_items qi WHERE qi.fileId = f.id) as itemCount
      FROM files f
      LEFT JOIN clients c ON f.clientId = c.id
      LEFT JOIN users pic ON f.picId = pic.id
      LEFT JOIN financials fin ON fin.fileId = f.id AND fin.deletedAt IS NULL
      ${whereClause}
      ORDER BY f.createdAt DESC
    `, params)

    // Transform data
    const transformedFiles = draftFiles.map((f: any) => ({
      id: f.id,
      clientId: f.clientId,
      clientName: f.clientName || 'Unknown Client',
      clientPhone: f.clientPhone || '',
      clientEmail: f.clientEmail || '',
      fileType: f.fileType,
      createdAt: f.createdAt,
      picId: f.picId,
      picName: f.picName || 'Unknown',
      totalQuotation: parseFloat(f.totalQuotation) || 0,
      itemCount: f.itemCount || 0
    }))

    return successResponse(transformedFiles)

  } catch (error: any) {
    return handleApiError(error)
  }
}
