import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { query, queryOne, insert } from '@/lib/db';
import bcrypt from 'bcryptjs';

// GET - Fetch all users
export async function GET(req: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user || !session.user.companyId) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    // Only Admin and SuperAdmin can access
    if (!['Admin', 'SuperAdmin'].includes(session.user.role)) {
      return NextResponse.json(
        { success: false, error: 'Forbidden' },
        { status: 403 }
      );
    }

    const users = await query(`
      SELECT
        u.*,
        d.id AS department_id,
        d.name AS department_name
      FROM users u
      LEFT JOIN departments d ON u.departmentId = d.id
      WHERE u.companyId = ?
      ORDER BY u.createdAt DESC
    `, [parseInt(session.user.companyId)]);

    // Transform to match Prisma structure
    const transformedUsers = users.map((user: any) => ({
      ...user,
      department: user.department_id ? {
        id: user.department_id,
        name: user.department_name
      } : null
    }));

    return NextResponse.json({
      success: true,
      data: transformedUsers,
    });
  } catch (error) {
    console.error('Error fetching users:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch users' },
      { status: 500 }
    );
  }
}

// POST - Create new user
export async function POST(req: NextRequest) {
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
    const { name, email, password, role, departmentId } = body;

    // Validation
    if (!name || !email || !password || !role) {
      return NextResponse.json(
        { success: false, error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // IMPORTANT: User role can ONLY be assigned to Front Desk department
    if (role === 'User') {
      if (!departmentId) {
        return NextResponse.json(
          { success: false, error: 'User role requires a department (must be Front Desk)' },
          { status: 400 }
        );
      }

      // Verify the department is Front Desk
      const department = await queryOne(`
        SELECT name FROM departments WHERE id = ? AND companyId = ?
      `, [departmentId, parseInt(session.user.companyId)]);

      if (!department || department.name !== 'Front Desk') {
        return NextResponse.json(
          { success: false, error: 'User role can only be assigned to Front Desk department' },
          { status: 400 }
        );
      }
    }

    // Check if email already exists
    const existingUser = await queryOne(`
      SELECT id FROM users WHERE email = ?
    `, [email]);

    if (existingUser) {
      return NextResponse.json(
        { success: false, error: 'Email already exists' },
        { status: 400 }
      );
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user
    const userId = await insert(`
      INSERT INTO users (name, email, password, role, departmentId, companyId)
      VALUES (?, ?, ?, ?, ?, ?)
    `, [
      name,
      email,
      hashedPassword,
      role,
      departmentId || null,
      parseInt(session.user.companyId)
    ]);

    // Fetch created user with department
    const user = await queryOne(`
      SELECT
        u.*,
        d.id AS department_id,
        d.name AS department_name
      FROM users u
      LEFT JOIN departments d ON u.departmentId = d.id
      WHERE u.id = ?
    `, [userId]);

    // Transform to match Prisma structure
    const transformedUser = {
      ...user,
      department: user.department_id ? {
        id: user.department_id,
        name: user.department_name
      } : null
    };

    return NextResponse.json({
      success: true,
      data: transformedUser,
      message: 'User created successfully',
    });
  } catch (error) {
    console.error('Error creating user:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to create user' },
      { status: 500 }
    );
  }
}
