import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { query, execute } from '@/lib/db';
import { isSuperAdmin } from '@/lib/rbac';

/**
 * PATCH /api/superadmin/law-firms/[id]
 * Update law firm status (SuperAdmin only)
 */
export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();

    // Only SuperAdmin can access
    if (!isSuperAdmin(session)) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized - SuperAdmin access required' },
        { status: 403 }
      );
    }

    const { id } = await params;
    const lawFirmId = parseInt(id);
    const body = await req.json();
    const { isActive } = body;

    // Check if law firm exists
    const existing = await query(`
      SELECT id, name FROM law_firms
      WHERE id = ?
      LIMIT 1
    `, [lawFirmId]);

    if (existing.length === 0) {
      return NextResponse.json(
        { success: false, error: 'Law firm not found' },
        { status: 404 }
      );
    }

    // Update only isActive status
    await execute(`
      UPDATE law_firms
      SET isActive = ?
      WHERE id = ?
    `, [isActive, lawFirmId]);

    return NextResponse.json({
      success: true,
      message: 'Law firm status updated successfully',
    });
  } catch (error) {
    console.error('Error updating law firm status:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to update law firm status' },
      { status: 500 }
    );
  }
}
