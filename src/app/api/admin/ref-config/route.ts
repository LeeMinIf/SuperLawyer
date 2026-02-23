import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { query } from '@/lib/db';
import { isAdmin, isSuperAdmin } from '@/lib/rbac';

// GET - Fetch all reference number configs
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
    const { searchParams } = new URL(req.url);
    const fileType = searchParams.get('fileType');

    // Build query
    let sql = `
      SELECT
        id,
        fileType,
        prefix,
        format AS formatTemplate,
        autoGenerate,
        nextNumber,
        currentYear,
        currentSequence,
        companyId,
        createdAt,
        updatedAt
      FROM ref_number_config
      WHERE companyId = ?
    `;
    const params: any[] = [companyId];

    if (fileType) {
      sql += ` AND fileType = ?`;
      params.push(fileType);
    }

    sql += ` ORDER BY fileType ASC`;

    const configs = await query(sql, params);

    return NextResponse.json({
      success: true,
      data: configs,
    });
  } catch (error) {
    console.error('Error fetching ref configs:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch reference number configs' },
      { status: 500 }
    );
  }
}
