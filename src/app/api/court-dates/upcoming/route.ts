/**
 * Upcoming Court Dates API Route
 * Returns upcoming court dates for dashboard widget
 *
 * GET /api/court-dates/upcoming
 * - Returns next 7 days of court dates by default
 * - Can specify days parameter for different range
 */

import { NextRequest, NextResponse } from "next/server"
import { query } from "@/lib/db"
import {
  successResponse,
  requireAuth,
  handleApiError,
} from "@/lib/api-utils"

export async function GET(req: NextRequest) {
  try {
    const session = await requireAuth()

    const userRole = session.user.role
    const companyIdStr = session.user.companyId as string | undefined
    const companyId = companyIdStr && !isNaN(parseInt(companyIdStr)) ? parseInt(companyIdStr) : null

    // Parse query parameters
    const { searchParams } = new URL(req.url)
    const days = parseInt(searchParams.get('days') || '7')
    const limit = parseInt(searchParams.get('limit') || '10')

    // Build WHERE conditions
    const whereParts: string[] = []
    const params: any[] = []

    // Only upcoming dates
    whereParts.push('cd.deletedAt IS NULL')
    whereParts.push('cd.scheduledDate >= CURDATE()')
    whereParts.push('cd.scheduledDate <= DATE_ADD(CURDATE(), INTERVAL ? DAY)')
    params.push(days)
    whereParts.push('cd.status = ?')
    params.push('Upcoming')

    // Company isolation
    if (userRole !== 'SuperAdmin' && companyId) {
      whereParts.push('cd.companyId = ?')
      params.push(companyId)
    }

    // PIC filter for PIC role users
    if (userRole === 'PIC' && session.user.id) {
      whereParts.push('cd.picId = ?')
      params.push(parseInt(session.user.id as string))
    }

    const whereClause = `WHERE ${whereParts.join(' AND ')}`

    // Fetch upcoming court dates
    const courtDates = await query(`
      SELECT
        cd.id,
        cd.fileId,
        cd.caseNumber,
        cd.courtName,
        cd.courtType,
        cd.dateType,
        cd.scheduledDate,
        cd.scheduledTime,
        cd.status,
        cd.priority,
        cd.venue,
        cd.judgeName,
        cd.description,
        f.refNumber as fileRefNumber,
        f.fileType,
        c.name as clientName,
        pic.name as picName,
        DATEDIFF(cd.scheduledDate, CURDATE()) as daysUntil
      FROM court_dates cd
      INNER JOIN files f ON cd.fileId = f.id
      INNER JOIN clients c ON f.clientId = c.id
      LEFT JOIN users pic ON cd.picId = pic.id
      ${whereClause}
      ORDER BY cd.scheduledDate ASC, cd.scheduledTime ASC
      LIMIT ?
    `, [...params, limit])

    // Group by date for better display
    const groupedByDate: Record<string, any[]> = {}

    courtDates.forEach((cd: any) => {
      const dateKey = cd.scheduledDate ? new Date(cd.scheduledDate).toISOString().split('T')[0] : 'Unknown'
      if (!groupedByDate[dateKey]) {
        groupedByDate[dateKey] = []
      }
      groupedByDate[dateKey].push({
        id: cd.id,
        fileId: cd.fileId,
        caseNumber: cd.caseNumber,
        courtName: cd.courtName,
        courtType: cd.courtType,
        dateType: cd.dateType,
        scheduledDate: cd.scheduledDate,
        scheduledTime: cd.scheduledTime,
        status: cd.status,
        priority: cd.priority,
        venue: cd.venue,
        judgeName: cd.judgeName,
        description: cd.description,
        daysUntil: cd.daysUntil,
        file: {
          refNumber: cd.fileRefNumber,
          fileType: cd.fileType,
        },
        client: {
          name: cd.clientName,
        },
        pic: cd.picName ? { name: cd.picName } : null,
      })
    })

    // Get summary statistics
    const statsQuery = `
      SELECT
        COUNT(*) as total,
        SUM(CASE WHEN cd.scheduledDate = CURDATE() THEN 1 ELSE 0 END) as today,
        SUM(CASE WHEN cd.scheduledDate = DATE_ADD(CURDATE(), INTERVAL 1 DAY) THEN 1 ELSE 0 END) as tomorrow,
        SUM(CASE WHEN cd.scheduledDate <= DATE_ADD(CURDATE(), INTERVAL 7 DAY) THEN 1 ELSE 0 END) as thisWeek,
        SUM(CASE WHEN cd.priority = 'High' THEN 1 ELSE 0 END) as highPriority
      FROM court_dates cd
      INNER JOIN files f ON cd.fileId = f.id
      ${whereClause.replace('LIMIT ?', '')}
    `
    const [stats] = await query(statsQuery, params.slice(0, -1)) // Remove limit param

    return NextResponse.json({
      success: true,
      data: {
        dates: groupedByDate,
        list: courtDates.map((cd: any) => ({
          id: cd.id,
          fileId: cd.fileId,
          caseNumber: cd.caseNumber,
          courtName: cd.courtName,
          courtType: cd.courtType,
          dateType: cd.dateType,
          scheduledDate: cd.scheduledDate,
          scheduledTime: cd.scheduledTime,
          status: cd.status,
          priority: cd.priority,
          venue: cd.venue,
          judgeName: cd.judgeName,
          description: cd.description,
          daysUntil: cd.daysUntil,
          file: {
            refNumber: cd.fileRefNumber,
            fileType: cd.fileType,
          },
          client: {
            name: cd.clientName,
          },
          pic: cd.picName ? { name: cd.picName } : null,
        })),
        stats: {
          total: stats?.total || 0,
          today: stats?.today || 0,
          tomorrow: stats?.tomorrow || 0,
          thisWeek: stats?.thisWeek || 0,
          highPriority: stats?.highPriority || 0,
        },
      },
    })
  } catch (error: any) {
    return handleApiError(error)
  }
}
