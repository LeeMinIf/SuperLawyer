import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { query, insert } from '@/lib/db';

/**
 * Generate short name from law firm name
 * Extracts first letter of each word, max 4 letters
 * Examples: "Rubix Consulting" → "RC", "Ahmad Husni & Sons" → "AHS"
 */
function generateShortName(name: string): string {
  const words = name
    .split(/[\s&-]+/) // Split by space, &, or hyphen
    .filter((word) => word.length > 0)
    .filter((word) => !['and', 'the', 'of', 'for'].includes(word.toLowerCase())); // Exclude common words

  const shortName = words
    .map((word) => word[0])
    .join('')
    .toUpperCase()
    .substring(0, 4);

  return shortName || name.substring(0, 3).toUpperCase();
}

/**
 * POST /api/law-firms/quick-create
 * Quick-create a new law firm with minimal data (for Front Desk file intake)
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

    const { name, shortName } = body;

    // Validate name
    if (!name || typeof name !== 'string' || name.trim().length === 0) {
      return NextResponse.json(
        { success: false, error: 'Law firm name is required' },
        { status: 400 }
      );
    }

    const trimmedName = name.trim();

    // Check for duplicate law firm name (case-insensitive)
    const existing = await query(
      `SELECT id, name FROM law_firms
       WHERE LOWER(name) = LOWER(?) AND companyId = ? AND isActive = TRUE`,
      [trimmedName, companyId]
    );

    if (existing.length > 0) {
      return NextResponse.json(
        {
          success: false,
          error: `Law firm "${existing[0].name}" already exists`,
          existingId: existing[0].id,
        },
        { status: 409 }
      );
    }

    // Generate short name if not provided
    const finalShortName = shortName?.trim() || generateShortName(trimmedName);

    // Check for shortName conflicts and append number if needed
    let uniqueShortName = finalShortName;
    let counter = 2;

    while (true) {
      const shortNameExists = await query(
        `SELECT id FROM law_firms
         WHERE shortName = ? AND companyId = ? AND isActive = TRUE`,
        [uniqueShortName, companyId]
      );

      if (shortNameExists.length === 0) break;

      uniqueShortName = `${finalShortName}-${counter}`;
      counter++;

      // Safety limit to prevent infinite loop
      if (counter > 100) {
        return NextResponse.json(
          { success: false, error: 'Could not generate unique short name' },
          { status: 500 }
        );
      }
    }

    // Insert new law firm
    const lawFirmId = await insert(
      `INSERT INTO law_firms (name, shortName, companyId, isActive, createdAt, updatedAt)
       VALUES (?, ?, ?, TRUE, NOW(), NOW())`,
      [trimmedName, uniqueShortName, companyId]
    );

    return NextResponse.json(
      {
        success: true,
        data: {
          id: lawFirmId,
          name: trimmedName,
          shortName: uniqueShortName,
        },
        message: `Law firm "${trimmedName}" created successfully`,
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error('Error creating law firm:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to create law firm' },
      { status: 500 }
    );
  }
}
