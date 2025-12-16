import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { query, insert, execute } from '@/lib/db';
import { isAdmin, isSuperAdmin } from '@/lib/rbac';

// GET - Fetch all law firms with parent info and branches
export async function GET(req: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user || !session.user.companyId) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const companyId = parseInt(session.user.companyId);

    // Get all law firms with parent info and branches count
    const lawFirms = await query(`
      SELECT
        lf.id,
        lf.name,
        lf.shortName,
        lf.parentFirmId,
        lf.isActive,
        lf.createdAt,
        lf.updatedAt,
        parent.name AS parentFirmName,
        parent.shortName AS parentFirmShortName,
        COUNT(DISTINCT b.id) AS branchCount
      FROM law_firms lf
      LEFT JOIN law_firms parent ON lf.parentFirmId = parent.id
      LEFT JOIN branches b ON lf.id = b.lawFirmId AND b.isActive = TRUE
      WHERE lf.companyId = ?
      GROUP BY lf.id, lf.name, lf.shortName, lf.parentFirmId, lf.isActive,
               lf.createdAt, lf.updatedAt, parent.name, parent.shortName
      ORDER BY lf.parentFirmId IS NULL DESC, lf.name ASC
    `, [companyId]);

    // Get all branches for these law firms
    const branches = await query(`
      SELECT
        b.id,
        b.name,
        b.code,
        b.lawFirmId,
        b.isActive
      FROM branches b
      WHERE b.companyId = ? AND b.isActive = TRUE
      ORDER BY b.name ASC
    `, [companyId]);

    // Build hierarchical structure
    const result = lawFirms.map((firm: any) => ({
      id: firm.id,
      name: firm.name,
      shortName: firm.shortName,
      parentFirm: firm.parentFirmId ? {
        id: firm.parentFirmId,
        name: firm.parentFirmName,
        shortName: firm.parentFirmShortName
      } : null,
      branches: branches.filter((b: any) => b.lawFirmId === firm.id).map((b: any) => ({
        id: b.id,
        name: b.name,
        code: b.code
      })),
      branchCount: firm.branchCount,
      isActive: firm.isActive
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

// POST - Create new law firm
export async function POST(req: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user || !session.user.companyId) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    // Check if user is Admin or SuperAdmin
    if (!isAdmin(session) && !isSuperAdmin(session)) {
      return NextResponse.json(
        { success: false, error: 'Forbidden - Admin access required' },
        { status: 403 }
      );
    }

    const body = await req.json();
    const { name, shortName, parentFirmId } = body;
    const companyId = parseInt(session.user.companyId);

    // Validation
    if (!name || !shortName) {
      return NextResponse.json(
        { success: false, error: 'Name and short name are required' },
        { status: 400 }
      );
    }

    // Check if shortName already exists for this company
    const existing = await query(`
      SELECT id FROM law_firms
      WHERE companyId = ? AND shortName = ?
      LIMIT 1
    `, [companyId, shortName]);

    if (existing.length > 0) {
      return NextResponse.json(
        { success: false, error: 'Short name already exists' },
        { status: 400 }
      );
    }

    // If parentFirmId provided, validate it exists and belongs to same company
    if (parentFirmId) {
      const parentFirm = await query(`
        SELECT id FROM law_firms
        WHERE id = ? AND companyId = ?
        LIMIT 1
      `, [parentFirmId, companyId]);

      if (parentFirm.length === 0) {
        return NextResponse.json(
          { success: false, error: 'Parent firm not found' },
          { status: 400 }
        );
      }
    }

    // Create law firm
    const lawFirmId = await insert(`
      INSERT INTO law_firms (name, shortName, parentFirmId, companyId)
      VALUES (?, ?, ?, ?)
    `, [name, shortName, parentFirmId || null, companyId]);

    // Fetch created law firm
    const lawFirm = await query(`
      SELECT
        lf.id,
        lf.name,
        lf.shortName,
        lf.parentFirmId,
        lf.isActive,
        parent.name AS parentFirmName
      FROM law_firms lf
      LEFT JOIN law_firms parent ON lf.parentFirmId = parent.id
      WHERE lf.id = ?
    `, [lawFirmId]);

    return NextResponse.json({
      success: true,
      data: lawFirm[0],
      message: 'Law firm created successfully',
    });
  } catch (error) {
    console.error('Error creating law firm:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to create law firm' },
      { status: 500 }
    );
  }
}
