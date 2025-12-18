import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { query, execute } from '@/lib/db';
import { isAdmin, isSuperAdmin } from '@/lib/rbac';

// PUT - Update branch
export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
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

    const { id } = await params;
    const branchId = parseInt(id);
    const body = await req.json();
    const { name, code, lawFirmId, isActive } = body;
    const companyId = parseInt(session.user.companyId);

    // Validation
    if (!name || !code || !lawFirmId) {
      return NextResponse.json(
        { success: false, error: 'Name, code, and law firm are required' },
        { status: 400 }
      );
    }

    // Check if branch exists and belongs to this company
    const existing = await query(`
      SELECT id FROM branches
      WHERE id = ? AND companyId = ?
      LIMIT 1
    `, [branchId, companyId]);

    if (existing.length === 0) {
      return NextResponse.json(
        { success: false, error: 'Branch not found' },
        { status: 404 }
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

    // Check if branch code already exists for another branch in same law firm
    const duplicate = await query(`
      SELECT id FROM branches
      WHERE lawFirmId = ? AND code = ? AND id != ?
      LIMIT 1
    `, [lawFirmId, code, branchId]);

    if (duplicate.length > 0) {
      return NextResponse.json(
        { success: false, error: 'Branch code already exists for this law firm' },
        { status: 400 }
      );
    }

    // Update branch
    await execute(`
      UPDATE branches
      SET name = ?, code = ?, lawFirmId = ?, isActive = ?
      WHERE id = ? AND companyId = ?
    `, [name, code, lawFirmId, isActive !== false, branchId, companyId]);

    // Fetch updated branch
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
      message: 'Branch updated successfully',
    });
  } catch (error) {
    console.error('Error updating branch:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to update branch' },
      { status: 500 }
    );
  }
}

// PATCH - Partial update (for status toggle)
export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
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

    const { id } = await params;
    const branchId = parseInt(id);
    const body = await req.json();
    const { isActive } = body;
    const companyId = parseInt(session.user.companyId);

    // Check if branch exists and belongs to this company
    const existing = await query(`
      SELECT id FROM branches
      WHERE id = ? AND companyId = ?
      LIMIT 1
    `, [branchId, companyId]);

    if (existing.length === 0) {
      return NextResponse.json(
        { success: false, error: 'Branch not found' },
        { status: 404 }
      );
    }

    // Update only isActive status
    await execute(`
      UPDATE branches
      SET isActive = ?
      WHERE id = ? AND companyId = ?
    `, [isActive, branchId, companyId]);

    return NextResponse.json({
      success: true,
      message: 'Branch status updated successfully',
    });
  } catch (error) {
    console.error('Error updating branch status:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to update branch status' },
      { status: 500 }
    );
  }
}

// DELETE - Delete branch
export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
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

    const { id } = await params;
    const branchId = parseInt(id);
    const companyId = parseInt(session.user.companyId);

    // Check if branch exists and belongs to this company
    const existing = await query(`
      SELECT id FROM branches
      WHERE id = ? AND companyId = ?
      LIMIT 1
    `, [branchId, companyId]);

    if (existing.length === 0) {
      return NextResponse.json(
        { success: false, error: 'Branch not found' },
        { status: 404 }
      );
    }

    // Check if branch has active files
    const activeFiles = await query(`
      SELECT COUNT(*) as count FROM files
      WHERE branchId = ? AND companyId = ?
      LIMIT 1
    `, [branchId, companyId]);

    if (activeFiles[0].count > 0) {
      return NextResponse.json(
        { success: false, error: `Cannot delete branch with ${activeFiles[0].count} associated files` },
        { status: 400 }
      );
    }

    // Hard delete (actual deletion)
    await execute(`
      DELETE FROM branches
      WHERE id = ? AND companyId = ?
    `, [branchId, companyId]);

    return NextResponse.json({
      success: true,
      message: 'Branch deleted successfully',
    });
  } catch (error) {
    console.error('Error deleting branch:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to delete branch' },
      { status: 500 }
    );
  }
}
