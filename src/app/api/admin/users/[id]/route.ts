import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { queryOne, execute } from '@/lib/db';
import bcrypt from 'bcryptjs';

// GET - Fetch single user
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

    const userData = await queryOne(`
      SELECT
        u.*,
        d.id AS department_id,
        d.name AS department_name,
        d.description AS department_description,
        d.headOfDepartment AS department_headOfDepartment,
        d.color AS department_color,
        d.companyId AS department_companyId,
        d.createdAt AS department_createdAt,
        d.updatedAt AS department_updatedAt
      FROM users u
      LEFT JOIN departments d ON u.departmentId = d.id
      WHERE u.id = ? AND u.companyId = ?
    `, [parseInt(id), parseInt(session.user.companyId)]);

    if (!userData) {
      return NextResponse.json(
        { success: false, error: 'User not found' },
        { status: 404 }
      );
    }

    // Transform to match Prisma structure
    const user = {
      ...userData,
      department: userData.department_id ? {
        id: userData.department_id,
        name: userData.department_name,
        description: userData.department_description,
        headOfDepartment: userData.department_headOfDepartment,
        color: userData.department_color,
        companyId: userData.department_companyId,
        createdAt: userData.department_createdAt,
        updatedAt: userData.department_updatedAt
      } : null
    };

    return NextResponse.json({
      success: true,
      data: user,
    });
  } catch (error) {
    console.error('Error fetching user:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch user' },
      { status: 500 }
    );
  }
}

// PATCH - Update user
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

    const { id } = await params;
    const body = await req.json();
    const { name, email, password, role, departmentId, isActive } = body;

    // Verify user exists and belongs to company
    const existing = await queryOne(`
      SELECT id FROM users
      WHERE id = ? AND companyId = ?
    `, [parseInt(id), parseInt(session.user.companyId)]);

    if (!existing) {
      return NextResponse.json(
        { success: false, error: 'User not found' },
        { status: 404 }
      );
    }

    // IMPORTANT: User role can ONLY be assigned to Front Desk department
    if (role === 'User' || (role && departmentId !== undefined)) {
      const finalRole = role || existing.role;
      const finalDeptId = departmentId !== undefined ? departmentId : existing.departmentId;

      if (finalRole === 'User') {
        if (!finalDeptId) {
          return NextResponse.json(
            { success: false, error: 'User role requires a department (must be Front Desk)' },
            { status: 400 }
          );
        }

        // Verify the department is Front Desk
        const department = await queryOne(`
          SELECT name FROM departments WHERE id = ? AND companyId = ?
        `, [finalDeptId, parseInt(session.user.companyId)]);

        if (!department || department.name !== 'Front Desk') {
          return NextResponse.json(
            { success: false, error: 'User role can only be assigned to Front Desk department' },
            { status: 400 }
          );
        }
      }
    }

    // Build update query dynamically
    const updates: string[] = [];
    const queryParams: any[] = [];

    if (name) {
      updates.push('name = ?');
      queryParams.push(name);
    }
    if (email) {
      updates.push('email = ?');
      queryParams.push(email);
    }
    if (role) {
      updates.push('role = ?');
      queryParams.push(role);
    }
    if (departmentId !== undefined) {
      updates.push('departmentId = ?');
      queryParams.push(departmentId || null);
    }
    if (isActive !== undefined) {
      updates.push('isActive = ?');
      queryParams.push(isActive);
    }

    if (password) {
      const hashedPassword = await bcrypt.hash(password, 10);
      updates.push('password = ?');
      queryParams.push(hashedPassword);
    }

    if (updates.length === 0) {
      return NextResponse.json(
        { success: false, error: 'No fields to update' },
        { status: 400 }
      );
    }

    queryParams.push(parseInt(id));

    await execute(`
      UPDATE users
      SET ${updates.join(', ')}
      WHERE id = ?
    `, queryParams);

    // Fetch updated user with department
    const userData = await queryOne(`
      SELECT
        u.*,
        d.id AS department_id,
        d.name AS department_name
      FROM users u
      LEFT JOIN departments d ON u.departmentId = d.id
      WHERE u.id = ?
    `, [parseInt(id)]);

    // Transform to match Prisma structure
    const user = {
      ...userData,
      department: userData.department_id ? {
        id: userData.department_id,
        name: userData.department_name
      } : null
    };

    return NextResponse.json({
      success: true,
      data: user,
      message: 'User updated successfully',
    });
  } catch (error) {
    console.error('Error updating user:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to update user' },
      { status: 500 }
    );
  }
}

// DELETE - Delete user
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

    // Prevent deleting yourself
    if (parseInt(session.user.id as string) === parseInt(id)) {
      return NextResponse.json(
        { success: false, error: 'Cannot delete your own account' },
        { status: 400 }
      );
    }

    // Verify user exists and belongs to company
    const existing = await queryOne(`
      SELECT id FROM users
      WHERE id = ? AND companyId = ?
    `, [parseInt(id), parseInt(session.user.companyId)]);

    if (!existing) {
      return NextResponse.json(
        { success: false, error: 'User not found' },
        { status: 404 }
      );
    }

    // Delete user
    await execute(`
      DELETE FROM users
      WHERE id = ?
    `, [parseInt(id)]);

    return NextResponse.json({
      success: true,
      message: 'User deleted successfully',
    });
  } catch (error) {
    console.error('Error deleting user:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to delete user' },
      { status: 500 }
    );
  }
}
