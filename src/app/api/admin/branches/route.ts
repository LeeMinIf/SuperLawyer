import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { query, insert } from '@/lib/db';
import { isAdmin, isSuperAdmin } from '@/lib/rbac';

// GET - Fetch all branches (optionally filtered by lawFirmId)
export async function GET(req: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const userRole = session.user.role;
    const companyId = session.user.companyId ? parseInt(session.user.companyId) : null;
    const { searchParams } = new URL(req.url);
    const lawFirmId = searchParams.get('lawFirmId');

    // Build query based on filter
    let sql = `
      SELECT
        b.id,
        b.name,
        b.code,
        b.lawFirmId,
        b.isActive,
        b.createdAt,
        b.updatedAt,
        lf.name AS lawFirmName,
        lf.shortName AS lawFirmShortName
      FROM branches b
      LEFT JOIN law_firms lf ON b.lawFirmId = lf.id
    `;
    const params: any[] = [];

    // SuperAdmin can see all branches, others restricted to their company
    if (userRole === 'SuperAdmin') {
      sql += ` WHERE 1=1`;
    } else {
      if (!companyId) {
        return NextResponse.json(
          { success: false, error: 'Unauthorized - No company assigned' },
          { status: 401 }
        );
      }
      sql += ` WHERE b.companyId = ?`;
      params.push(companyId);
    }

    if (lawFirmId) {
      sql += ` AND b.lawFirmId = ?`;
      params.push(parseInt(lawFirmId));
    }

    sql += ` ORDER BY lf.name ASC, b.name ASC`;

    const branches = await query(sql, params);

    // Transform to include law firm info
    const result = branches.map((branch: any) => ({
      id: branch.id,
      name: branch.name,
      code: branch.code,
      lawFirm: {
        id: branch.lawFirmId,
        name: branch.lawFirmName,
        shortName: branch.lawFirmShortName
      },
      isActive: branch.isActive,
      createdAt: branch.createdAt,
      updatedAt: branch.updatedAt
    }));

    return NextResponse.json({
      success: true,
      data: result,
    });
  } catch (error) {
    console.error('Error fetching branches:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch branches' },
      { status: 500 }
    );
  }
}

// POST - Create new branch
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
    const { name, code, lawFirmId } = body;
    const companyId = parseInt(session.user.companyId);

    // Validation
    if (!name || !code || !lawFirmId) {
      return NextResponse.json(
        { success: false, error: 'Name, code, and law firm are required' },
        { status: 400 }
      );
    }

    // Check if law firm exists and belongs to this company
    const lawFirm = await query(`
      SELECT id FROM law_firms
      WHERE id = ? AND companyId = ?
      LIMIT 1
    `, [lawFirmId, companyId]);

    if (lawFirm.length === 0) {
      return NextResponse.json(
        { success: false, error: 'Law firm not found' },
        { status: 400 }
      );
    }

    // Check if branch code already exists for this law firm
    const existing = await query(`
      SELECT id FROM branches
      WHERE lawFirmId = ? AND code = ?
      LIMIT 1
    `, [lawFirmId, code]);

    if (existing.length > 0) {
      return NextResponse.json(
        { success: false, error: 'Branch code already exists for this law firm' },
        { status: 400 }
      );
    }

    // Create branch
    const branchId = await insert(`
      INSERT INTO branches (name, code, lawFirmId, companyId)
      VALUES (?, ?, ?, ?)
    `, [name, code, lawFirmId, companyId]);

    // Fetch created branch
    const branch = await query(`
      SELECT
        b.id,
        b.name,
        b.code,
        b.lawFirmId,
        b.isActive,
        lf.name AS lawFirmName,
        lf.shortName AS lawFirmShortName
      FROM branches b
      LEFT JOIN law_firms lf ON b.lawFirmId = lf.id
      WHERE b.id = ?
    `, [branchId]);

    return NextResponse.json({
      success: true,
      data: branch[0],
      message: 'Branch created successfully',
    });
  } catch (error) {
    console.error('Error creating branch:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to create branch' },
      { status: 500 }
    );
  }
}
