import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { query } from '@/lib/db';

// GET - Get branches for a specific law firm (all authenticated users)
export async function GET(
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

    const companyId = parseInt(session.user.companyId);
    const { id } = await params;
    const lawFirmId = parseInt(id);

    // Get only active branches for the selected law firm (lightweight response)
    const branches = await query(`
      SELECT
        id,
        name,
        code
      FROM branches
      WHERE companyId = ? AND lawFirmId = ? AND isActive = TRUE
      ORDER BY name ASC
    `, [companyId, lawFirmId]);

    return NextResponse.json({
      success: true,
      data: branches,
    });
  } catch (error) {
    console.error('Error fetching branches:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch branches' },
      { status: 500 }
    );
  }
}
