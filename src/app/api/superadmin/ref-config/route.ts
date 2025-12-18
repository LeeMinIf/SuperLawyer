import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { query } from '@/lib/db';
import { isSuperAdmin } from '@/lib/rbac';

/**
 * GET /api/superadmin/ref-config
 * Fetch all reference number configs across all companies (SuperAdmin only)
 * Supports filtering by companyId via query param
 */
export async function GET(req: NextRequest) {
  try {
    const session = await auth();

    // Only SuperAdmin can access
    if (!isSuperAdmin(session)) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized - SuperAdmin access required' },
        { status: 403 }
      );
    }

    const { searchParams } = new URL(req.url);
    const companyIdParam = searchParams.get('companyId');

    // Build query
    let sql = `
      SELECT
        rc.id,
        rc.fileType,
        rc.prefix,
        rc.currentYear,
        rc.currentSequence,
        rc.companyId,
        rc.createdAt,
        rc.updatedAt,
        c.name as companyName
      FROM ref_number_config rc
      LEFT JOIN companies c ON rc.companyId = c.id
    `;
    const params: any[] = [];

    // Filter by company if provided
    if (companyIdParam && companyIdParam !== 'all') {
      sql += ` WHERE rc.companyId = ?`;
      params.push(parseInt(companyIdParam));
    }

    sql += ` ORDER BY c.name ASC, rc.fileType ASC`;

    const configs = await query(sql, params);

    return NextResponse.json({
      success: true,
      data: configs,
    });
  } catch (error) {
    console.error('Error fetching ref configs:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch reference number configs' },
      { status: 500 }
    );
  }
}
