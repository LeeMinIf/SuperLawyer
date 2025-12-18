import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { query } from '@/lib/db';

// GET - Fetch active law firms for dropdown (all authenticated users)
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

    // Get only active law firms (lightweight response for dropdowns)
    const lawFirms = await query(`
      SELECT
        id,
        name,
        shortName
      FROM law_firms
      WHERE companyId = ? AND isActive = TRUE
      ORDER BY name ASC
    `, [companyId]);

    return NextResponse.json({
      success: true,
      data: lawFirms,
    });
  } catch (error) {
    console.error('Error fetching law firms:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch law firms' },
      { status: 500 }
    );
  }
}
