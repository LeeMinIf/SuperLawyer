import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { query, execute } from '@/lib/db';
import { isAdmin, isSuperAdmin } from '@/lib/rbac';

// PUT - Update reference number config
export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string } }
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

    const configId = parseInt(params.id);
    const body = await req.json();
    const { formatTemplate, autoGenerate, resetPeriod, nextNumber } = body;
    const companyId = parseInt(session.user.companyId);

    // Check if config exists and belongs to this company
    const existing = await query(`
      SELECT id FROM ref_number_config
      WHERE id = ? AND companyId = ?
      LIMIT 1
    `, [configId, companyId]);

    if (existing.length === 0) {
      return NextResponse.json(
        { success: false, error: 'Reference number config not found' },
        { status: 404 }
      );
    }

    // Validate format template (basic validation)
    if (formatTemplate && !formatTemplate.includes('{NUM')) {
      return NextResponse.json(
        { success: false, error: 'Format template must include {NUM} placeholder' },
        { status: 400 }
      );
    }

    // Validate resetPeriod
    const validPeriods = ['YEARLY', 'MONTHLY', 'NEVER'];
    if (resetPeriod && !validPeriods.includes(resetPeriod)) {
      return NextResponse.json(
        { success: false, error: 'Invalid reset period. Must be YEARLY, MONTHLY, or NEVER' },
        { status: 400 }
      );
    }

    // Build update query dynamically
    const updates: string[] = [];
    const updateParams: any[] = [];

    if (formatTemplate !== undefined) {
      updates.push('format = ?');
      updateParams.push(formatTemplate);
    }
    if (autoGenerate !== undefined) {
      updates.push('autoGenerate = ?');
      updateParams.push(autoGenerate);
    }
    if (resetPeriod !== undefined) {
      updates.push('resetPeriod = ?');
      updateParams.push(resetPeriod);
    }
    if (nextNumber !== undefined) {
      updates.push('nextNumber = ?');
      updateParams.push(nextNumber);
    }

    if (updates.length === 0) {
      return NextResponse.json(
        { success: false, error: 'No fields to update' },
        { status: 400 }
      );
    }

    // Add WHERE parameters
    updateParams.push(configId, companyId);

    // Update config
    await execute(`
      UPDATE ref_number_config
      SET ${updates.join(', ')}
      WHERE id = ? AND companyId = ?
    `, updateParams);

    // Fetch updated config
    const config = await query(`
      SELECT *
      FROM ref_number_config
      WHERE id = ?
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

// POST - Reset counter manually
export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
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

    const configId = parseInt(params.id);
    const companyId = parseInt(session.user.companyId);

    // Check if config exists and belongs to this company
    const existing = await query(`
      SELECT id FROM ref_number_config
      WHERE id = ? AND companyId = ?
      LIMIT 1
    `, [configId, companyId]);

    if (existing.length === 0) {
      return NextResponse.json(
        { success: false, error: 'Reference number config not found' },
        { status: 404 }
      );
    }

    // Reset counter
    await execute(`
      UPDATE ref_number_config
      SET nextNumber = 1, lastResetDate = NOW()
      WHERE id = ? AND companyId = ?
    `, [configId, companyId]);

    // Fetch updated config
    const config = await query(`
      SELECT *
      FROM ref_number_config
      WHERE id = ?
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
