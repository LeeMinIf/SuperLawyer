import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { query, queryOne, execute } from '@/lib/db';

// GET - Fetch single department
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

    const { id } = await params;

    // Get department with user count and user list
    const departmentData = await queryOne(`
      SELECT
        d.*,
        COUNT(u.id) AS userCount
      FROM departments d
      LEFT JOIN users u ON d.id = u.departmentId AND u.isActive = TRUE
      WHERE d.id = ? AND d.companyId = ?
      GROUP BY d.id
    `, [parseInt(id), parseInt(session.user.companyId)]);

    if (!departmentData) {
      return NextResponse.json(
        { success: false, error: 'Department not found' },
        { status: 404 }
      );
    }

    // Get users for this department
    const users = await query(`
      SELECT id, name, email, role
      FROM users
      WHERE departmentId = ? AND isActive = TRUE
    `, [parseInt(id)]);

    const department = {
      ...departmentData,
      _count: { users: departmentData.userCount },
      users: users
    };

    return NextResponse.json({
      success: true,
      data: department,
    });
  } catch (error) {
    console.error('Error fetching department:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch department' },
      { status: 500 }
    );
  }
}

// PATCH - Update department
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

    if (!['Admin', 'SuperAdmin'].includes(session.user.role)) {
      return NextResponse.json(
        { success: false, error: 'Forbidden' },
        { status: 403 }
      );
    }

    const body = await req.json();
    const { name, description, headOfDepartment, color } = body;

    const { id } = await params;

    // Verify department exists and belongs to company
    const existing = await queryOne(`
      SELECT id FROM departments
      WHERE id = ? AND companyId = ?
    `, [parseInt(id), parseInt(session.user.companyId)]);

    if (!existing) {
      return NextResponse.json(
        { success: false, error: 'Department not found' },
        { status: 404 }
      );
    }

    // Build update query dynamically
    const updates: string[] = [];
    const queryParams: any[] = [];

    if (name) {
      updates.push('name = ?');
      queryParams.push(name);
    }
    if (description !== undefined) {
      updates.push('description = ?');
      queryParams.push(description || null);
    }
    if (headOfDepartment !== undefined) {
      updates.push('headOfDepartment = ?');
      queryParams.push(headOfDepartment || null);
    }
    if (color) {
      updates.push('color = ?');
      queryParams.push(color);
    }

    if (updates.length === 0) {
      return NextResponse.json(
        { success: false, error: 'No fields to update' },
        { status: 400 }
      );
    }

    queryParams.push(parseInt(id));

    await execute(`
      UPDATE departments
      SET ${updates.join(', ')}
      WHERE id = ?
    `, queryParams);

    // Fetch updated department with user count
    const department = await queryOne(`
      SELECT
        d.*,
        COUNT(u.id) AS userCount
      FROM departments d
      LEFT JOIN users u ON d.id = u.departmentId AND u.isActive = TRUE
      WHERE d.id = ?
      GROUP BY d.id
    `, [parseInt(id)]);

    return NextResponse.json({
      success: true,
      data: department,
      message: 'Department updated successfully',
    });
  } catch (error) {
    console.error('Error updating department:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to update department' },
      { status: 500 }
    );
  }
}

// DELETE - Delete department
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

    if (!['Admin', 'SuperAdmin'].includes(session.user.role)) {
      return NextResponse.json(
        { success: false, error: 'Forbidden' },
        { status: 403 }
      );
    }

    const { id } = await params;

    // Check if department exists and belongs to company
    const department = await queryOne(`
      SELECT
        d.*,
        COUNT(u.id) AS userCount
      FROM departments d
      LEFT JOIN users u ON d.id = u.departmentId AND u.isActive = TRUE
      WHERE d.id = ? AND d.companyId = ?
      GROUP BY d.id
    `, [parseInt(id), parseInt(session.user.companyId)]);

    if (!department) {
      return NextResponse.json(
        { success: false, error: 'Department not found' },
        { status: 404 }
      );
    }

    if (department.userCount > 0) {
      return NextResponse.json(
        {
          success: false,
          error: 'Cannot delete department with assigned users',
        },
        { status: 400 }
      );
    }

    // Delete department
    await execute(`
      DELETE FROM departments
      WHERE id = ?
    `, [parseInt(id)]);

    return NextResponse.json({
      success: true,
      message: 'Department deleted successfully',
    });
  } catch (error) {
    console.error('Error deleting department:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to delete department' },
      { status: 500 }
    );
  }
}
