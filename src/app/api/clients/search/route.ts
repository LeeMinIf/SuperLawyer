/**
 * Client Search API Route
 * Search for existing clients by NRIC (autocomplete)
 * Used for showing suggestions in forms
 */

import { NextRequest, NextResponse } from "next/server"
import { query } from "@/lib/db"
import { requireAuth, handleApiError } from "@/lib/api-utils"

/**
 * GET /api/clients/search?nric=0121
 * Search for clients by partial NRIC match
 * Returns list of matching clients for autocomplete
 */
export async function GET(req: NextRequest) {
  try {
    // Require authentication
    const session = await requireAuth()
    const userRole = session.user.role
    const companyId = session.user.companyId ? parseInt(session.user.companyId as string) : null

    // Get NRIC from query params
    const { searchParams } = new URL(req.url)
    const nric = searchParams.get("nric")

    if (!nric || nric.length < 3) {
      return NextResponse.json({
        success: false,
        error: "NRIC must be at least 3 characters"
      }, { status: 400 })
    }

    // Build query with company isolation
    const conditions: string[] = ['c.nric LIKE ?']
    const params: any[] = [`%${nric}%`]

    // Company filter (SuperAdmin can see all, others restricted to their company)
    if (userRole !== 'SuperAdmin' && companyId !== null) {
      conditions.push('c.companyId = ?')
      params.push(companyId)
    }

    const whereClause = `WHERE ${conditions.join(' AND ')}`

    // Search for clients (limit to 10 results)
    const clients = await query(`
      SELECT
        c.id,
        c.name,
        c.nric,
        c.phone,
        c.email,
        c.address,
        c.companyId,
        comp.name AS company_name
      FROM clients c
      LEFT JOIN companies comp ON c.companyId = comp.id
      ${whereClause}
      ORDER BY c.name ASC
      LIMIT 10
    `, params)

    const results = clients.map((client: any) => ({
      id: client.id,
      name: client.name,
      nric: client.nric,
      phone: client.phone,
      email: client.email,
      address: client.address,
      companyId: client.companyId,
      company: client.company_name ? {
        name: client.company_name
      } : null
    }))

    return NextResponse.json({
      success: true,
      data: results,
      count: results.length
    })
  } catch (error: any) {
    return handleApiError(error)
  }
}
