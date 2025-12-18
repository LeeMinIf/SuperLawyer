import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { query } from '@/lib/db';
import { isSuperAdmin } from '@/lib/rbac';

/**
 * GET /api/superadmin/law-firms
 * Fetch all law firms across all companies (SuperAdmin only)
 * Shows parent-subsidiary relationships and company info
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

    // Get all law firms with parent info, subsidiaries count, branches count, and company info
    const lawFirms = await query(`
      SELECT
        lf.id,
        lf.name,
        lf.shortName,
        lf.parentFirmId,
        lf.companyId,
        lf.isActive,
        lf.createdAt,
        lf.updatedAt,
        c.name AS companyName,
        parent.name AS parentFirmName,
        parent.shortName AS parentFirmShortName,
        COUNT(DISTINCT b.id) AS branchCount,
        COUNT(DISTINCT sub.id) AS subsidiaryCount
      FROM law_firms lf
      LEFT JOIN companies c ON lf.companyId = c.id
      LEFT JOIN law_firms parent ON lf.parentFirmId = parent.id
      LEFT JOIN branches b ON lf.id = b.lawFirmId AND b.isActive = TRUE
      LEFT JOIN law_firms sub ON lf.id = sub.parentFirmId
      GROUP BY lf.id, lf.name, lf.shortName, lf.parentFirmId, lf.companyId,
               lf.isActive, lf.createdAt, lf.updatedAt, c.name,
               parent.name, parent.shortName
      ORDER BY c.name ASC, lf.parentFirmId IS NULL DESC, lf.name ASC
    `);

    // Build result with hierarchical structure
    const result = lawFirms.map((firm: any) => ({
      id: firm.id,
      name: firm.name,
      shortName: firm.shortName,
      companyId: firm.companyId,
      companyName: firm.companyName,
      parentFirm: firm.parentFirmId ? {
        id: firm.parentFirmId,
        name: firm.parentFirmName,
        shortName: firm.parentFirmShortName
      } : null,
      branchCount: firm.branchCount,
      subsidiaryCount: firm.subsidiaryCount,
      hasSubsidiaries: firm.subsidiaryCount > 0,
      isActive: firm.isActive,
      createdAt: firm.createdAt,
      updatedAt: firm.updatedAt
    }));

    return NextResponse.json({
      success: true,
      data: result,
    });
  } catch (error) {
    console.error('Error fetching law firms:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch law firms' },
      { status: 500 }
    );
  }
}
