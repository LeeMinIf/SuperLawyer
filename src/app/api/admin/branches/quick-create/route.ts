import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { query, insert, queryOne } from '@/lib/db';

/**
 * Generate branch code from law firm short name and branch name
 * Examples:
 * - lawFirmShortName: "RC", branchName: "Johor Branch" → "RC-JB"
 * - lawFirmShortName: "AHS", branchName: "Headquarters" → "AHS-HQ"
 */
function generateBranchCode(lawFirmShortName: string, branchName: string): string {
  const branchWords = branchName
    .split(/[\s&-]+/)
    .filter((word) => word.length > 0)
    .filter((word) => !['and', 'the', 'of', 'for', 'branch', 'office'].includes(word.toLowerCase()));

  const branchCode = branchWords
    .map((word) => word[0])
    .join('')
    .toUpperCase()
    .substring(0, 3);

  const finalCode = branchCode || branchName.substring(0, 2).toUpperCase();

  return `${lawFirmShortName}-${finalCode}`;
}

/**
 * POST /api/admin/branches/quick-create
 * Quick-create a new branch with minimal data (for Front Desk file intake)
 */
export async function POST(req: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user || !session.user.companyId) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const companyId = parseInt(session.user.companyId);
    const body = await req.json();

    const { name, lawFirmId, code } = body;

    // Validate required fields
    if (!name || typeof name !== 'string' || name.trim().length === 0) {
      return NextResponse.json(
        { success: false, error: 'Branch name is required' },
        { status: 400 }
      );
    }

    if (!lawFirmId || isNaN(parseInt(lawFirmId))) {
      return NextResponse.json(
        { success: false, error: 'Law firm ID is required' },
        { status: 400 }
      );
    }

    const trimmedName = name.trim();
    const parsedLawFirmId = parseInt(lawFirmId);

    // Verify law firm exists and belongs to user's company
    const lawFirm = await queryOne(
      `SELECT id, name, shortName FROM law_firms
       WHERE id = ? AND companyId = ? AND isActive = TRUE`,
      [parsedLawFirmId, companyId]
    );

    if (!lawFirm) {
      return NextResponse.json(
        { success: false, error: 'Law firm not found or not accessible' },
        { status: 404 }
      );
    }

    // Check for duplicate branch name under the same law firm (case-insensitive)
    const existing = await query(
      `SELECT id, name FROM branches
       WHERE LOWER(name) = LOWER(?) AND lawFirmId = ? AND companyId = ? AND isActive = TRUE`,
      [trimmedName, parsedLawFirmId, companyId]
    );

    if (existing.length > 0) {
      return NextResponse.json(
        {
          success: false,
          error: `Branch "${existing[0].name}" already exists for this law firm`,
          existingId: existing[0].id,
        },
        { status: 409 }
      );
    }

    // Generate branch code if not provided
    const finalCode = code?.trim() || generateBranchCode(lawFirm.shortName, trimmedName);

    // Check for code conflicts and append number if needed
    let uniqueCode = finalCode;
    let counter = 2;

    while (true) {
      const codeExists = await query(
        `SELECT id FROM branches
         WHERE code = ? AND lawFirmId = ? AND companyId = ? AND isActive = TRUE`,
        [uniqueCode, parsedLawFirmId, companyId]
      );

      if (codeExists.length === 0) break;

      uniqueCode = `${finalCode}-${counter}`;
      counter++;

      // Safety limit
      if (counter > 100) {
        return NextResponse.json(
          { success: false, error: 'Could not generate unique branch code' },
          { status: 500 }
        );
      }
    }

    // Insert new branch
    const branchId = await insert(
      `INSERT INTO branches (name, code, lawFirmId, companyId, isActive, createdAt, updatedAt)
       VALUES (?, ?, ?, ?, TRUE, NOW(), NOW())`,
      [trimmedName, uniqueCode, parsedLawFirmId, companyId]
    );

    return NextResponse.json(
      {
        success: true,
        data: {
          id: branchId,
          name: trimmedName,
          code: uniqueCode,
          lawFirmId: parsedLawFirmId,
          lawFirm: {
            id: lawFirm.id,
            name: lawFirm.name,
            shortName: lawFirm.shortName,
          },
        },
        message: `Branch "${trimmedName}" created successfully`,
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error('Error creating branch:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to create branch' },
      { status: 500 }
    );
  }
}
