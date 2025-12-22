import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { query, execute } from '@/lib/db';
import { isSuperAdmin } from '@/lib/rbac';

/**
 * PUT /api/superadmin/ref-config/[id]
 * Update reference number config (SuperAdmin only)
 */
export async function PUT(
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
    const configId = parseInt(id);
    const body = await req.json();
    const { prefix, currentYear, currentSequence } = body;

    // Check if config exists
    const existing = await query(`
      SELECT id, companyId FROM ref_number_config
      WHERE id = ?
      LIMIT 1
    `, [configId]);

    if (existing.length === 0) {
      return NextResponse.json(
        { success: false, error: 'Reference number config not found' },
        { status: 404 }
      );
    }

    // Validate prefix
    if (prefix && !prefix.trim()) {
      return NextResponse.json(
        { success: false, error: 'Prefix is required' },
        { status: 400 }
      );
    }

    // Validate year
    if (currentYear && (currentYear < 2000 || currentYear > 2100)) {
      return NextResponse.json(
        { success: false, error: 'Invalid year' },
        { status: 400 }
      );
    }

    // Validate sequence
    if (currentSequence && currentSequence < 1) {
      return NextResponse.json(
        { success: false, error: 'Sequence must be at least 1' },
        { status: 400 }
      );
    }

    // Build update query dynamically
    const updates: string[] = [];
    const updateParams: any[] = [];

    if (prefix !== undefined) {
      updates.push('prefix = ?');
      updateParams.push(prefix);
    }
    if (currentYear !== undefined) {
      updates.push('currentYear = ?');
      updateParams.push(currentYear);
    }
    if (currentSequence !== undefined) {
      updates.push('currentSequence = ?');
      updateParams.push(currentSequence);
    }

    if (updates.length === 0) {
      return NextResponse.json(
        { success: false, error: 'No fields to update' },
        { status: 400 }
      );
    }

    // Add WHERE parameter
    updateParams.push(configId);

    // Update config
    await execute(`
      UPDATE ref_number_config
      SET ${updates.join(', ')}
      WHERE id = ?
    `, updateParams);

    // Fetch updated config with company info
    const config = await query(`
      SELECT
        rc.*,
        c.name as companyName
      FROM ref_number_config rc
      LEFT JOIN companies c ON rc.companyId = c.id
      WHERE rc.id = ?
    `, [configId]);

    return NextResponse.json({
      success: true,
      data: config[0],
      message: 'Reference number config updated successfully',
    });
  } catch (error) {
    console.error('Error updating ref config:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to update reference number config' },
      { status: 500 }
    );
  }
}

/**
 * POST /api/superadmin/ref-config/[id]
 * Reset counter manually (SuperAdmin only)
 */
export async function POST(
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
    const configId = parseInt(id);

    // Check if config exists
    const existing = await query(`
      SELECT id FROM ref_number_config
      WHERE id = ?
      LIMIT 1
    `, [configId]);

    if (existing.length === 0) {
      return NextResponse.json(
        { success: false, error: 'Reference number config not found' },
        { status: 404 }
      );
    }

    // Reset sequence counter to 1
    await execute(`
      UPDATE ref_number_config
      SET currentSequence = 1
      WHERE id = ?
    `, [configId]);

    // Fetch updated config with company info
    const config = await query(`
      SELECT
        rc.*,
        c.name as companyName
      FROM ref_number_config rc
      LEFT JOIN companies c ON rc.companyId = c.id
      WHERE rc.id = ?
    `, [configId]);

    return NextResponse.json({
      success: true,
      data: config[0],
      message: 'Counter reset successfully',
    });
  } catch (error) {
    console.error('Error resetting counter:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to reset counter' },
      { status: 500 }
    );
  }
}
