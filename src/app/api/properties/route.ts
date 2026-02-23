import { NextRequest } from "next/server"
import { query } from "@/lib/db"
import {
  successResponse,
  errorResponse,
  requireAuth,
  handleApiError,
} from "@/lib/api-utils"

// GET /api/properties - List all properties with linked file info
export async function GET(req: NextRequest) {
  try {
    const session = await requireAuth()

    const companyId = parseInt(session.user.companyId as string)
    const { searchParams } = new URL(req.url)

    // Pagination
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '20')
    const offset = (page - 1) * limit

    // Search
    const search = searchParams.get('search') || ''

    // Filters
    const propertyType = searchParams.get('propertyType') || ''
    const developer = searchParams.get('developer') || ''

    // Build WHERE clause
    let whereClause = 'WHERE p.companyId = ?'
    const params: any[] = [companyId]

    if (search) {
      whereClause += ` AND (
        p.propertyAddress LIKE ? OR
        p.projectName LIKE ? OR
        p.developerName LIKE ? OR
        p.unitNo LIKE ? OR
        f.refNumber LIKE ? OR
        c.name LIKE ?
      )`
      const searchPattern = `%${search}%`
      params.push(searchPattern, searchPattern, searchPattern, searchPattern, searchPattern, searchPattern)
    }

    if (propertyType) {
      whereClause += ' AND p.propertyType = ?'
      params.push(propertyType)
    }

    if (developer) {
      whereClause += ' AND p.developerName LIKE ?'
      params.push(`%${developer}%`)
    }

    // Get total count
    const countResult = await query(`
      SELECT COUNT(DISTINCT p.id) as total
      FROM properties p
      LEFT JOIN files f ON f.propertyId = p.id AND f.deletedAt IS NULL
      LEFT JOIN clients c ON f.clientId = c.id
      ${whereClause}
    `, params)

    const total = countResult[0]?.total || 0

    // Get properties with file and client info
    const properties = await query(`
      SELECT
        p.*,
        f.id as fileId,
        f.refNumber,
        f.fileType,
        f.fileStatus,
        f.dof,
        c.name as clientName,
        c.phone as clientPhone,
        pic.name as picName
      FROM properties p
      LEFT JOIN files f ON f.propertyId = p.id AND f.deletedAt IS NULL
      LEFT JOIN clients c ON f.clientId = c.id
      LEFT JOIN users pic ON f.picId = pic.id
      ${whereClause}
      ORDER BY p.createdAt DESC
      LIMIT ? OFFSET ?
    `, [...params, limit, offset])

    // Get unique property types for filter dropdown
    const propertyTypes = await query(`
      SELECT DISTINCT propertyType
      FROM properties
      WHERE companyId = ? AND propertyType IS NOT NULL AND propertyType != ''
      ORDER BY propertyType
    `, [companyId])

    // Get unique developers for filter dropdown
    const developers = await query(`
      SELECT DISTINCT developerName
      FROM properties
      WHERE companyId = ? AND developerName IS NOT NULL AND developerName != ''
      ORDER BY developerName
    `, [companyId])

    return successResponse({
      properties,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      },
      filters: {
        propertyTypes: propertyTypes.map((pt: any) => pt.propertyType),
        developers: developers.map((d: any) => d.developerName)
      }
    })

  } catch (error: any) {
    return handleApiError(error)
  }
}
