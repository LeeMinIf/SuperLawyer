import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { query, execute } from '@/lib/db';
import { isAdmin, isSuperAdmin } from '@/lib/rbac';

// PUT - Update law firm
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
    const lawFirmId = parseInt(id);
    const body = await req.json();
    const { name, shortName, parentFirmId, isActive } = body;
    const companyId = parseInt(session.user.companyId);

    // Validation
    if (!name || !shortName) {
      return NextResponse.json(
        { success: false, error: 'Name and short name are required' },
        { status: 400 }
      );
    }

    // Check if law firm exists and belongs to this company
    const existing = await query(`
      SELECT id FROM law_firms
      WHERE id = ? AND companyId = ?
      LIMIT 1
    `, [lawFirmId, companyId]);

    if (existing.length === 0) {
      return NextResponse.json(
        { success: false, error: 'Law firm not found' },
        { status: 404 }
      );
    }

    // Check if shortName already exists for another law firm
    const duplicate = await query(`
      SELECT id FROM law_firms
      WHERE companyId = ? AND shortName = ? AND id != ?
      LIMIT 1
    `, [companyId, shortName, lawFirmId]);

    if (duplicate.length > 0) {
      return NextResponse.json(
        { success: false, error: 'Short name already exists' },
        { status: 400 }
      );
    }

    // If parentFirmId provided, validate it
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

      // Prevent circular reference (can't be your own parent)
      if (parseInt(parentFirmId) === lawFirmId) {
        return NextResponse.json(
          { success: false, error: 'Law firm cannot be its own parent' },
          { status: 400 }
        );
      }
    }

    // Update law firm
    await execute(`
      UPDATE law_firms
      SET name = ?, shortName = ?, parentFirmId = ?, isActive = ?
      WHERE id = ? AND companyId = ?
    `, [name, shortName, parentFirmId || null, isActive !== false, lawFirmId, companyId]);

    // Fetch updated law firm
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
      message: 'Law firm updated successfully',
    });
  } catch (error) {
    console.error('Error updating law firm:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to update law firm' },
      { status: 500 }
    );
  }
}

// DELETE - Soft delete law firm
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
    const lawFirmId = parseInt(id);
    const companyId = parseInt(session.user.companyId);

    // Check if law firm exists and belongs to this company
    const existing = await query(`
      SELECT id FROM law_firms
      WHERE id = ? AND companyId = ?
      LIMIT 1
    `, [lawFirmId, companyId]);

    if (existing.length === 0) {
      return NextResponse.json(
        { success: false, error: 'Law firm not found' },
        { status: 404 }
      );
    }

    // Check if law firm has active files
    const activeFiles = await query(`
      SELECT COUNT(*) as count FROM files
      WHERE lawFirmId = ? AND companyId = ?
      LIMIT 1
    `, [lawFirmId, companyId]);

    if (activeFiles[0].count > 0) {
      return NextResponse.json(
        { success: false, error: `Cannot delete law firm with ${activeFiles[0].count} associated files` },
        { status: 400 }
      );
    }

    // Soft delete (set isActive = FALSE)
    await execute(`
      UPDATE law_firms
      SET isActive = FALSE
      WHERE id = ? AND companyId = ?
    `, [lawFirmId, companyId]);

    return NextResponse.json({
      success: true,
      message: 'Law firm deleted successfully',
    });
  } catch (error) {
    console.error('Error deleting law firm:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to delete law firm' },
      { status: 500 }
    );
  }
}
