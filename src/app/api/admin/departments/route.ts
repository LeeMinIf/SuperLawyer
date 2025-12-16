import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { query } from '@/lib/db';

// GET - Fetch all departments (unique names only for management)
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

    // Get unique department names with aggregated data for current company
    const departments = await query(`
      SELECT
        d.name,
        d.description,
        d.headOfDepartment,
        d.color,
        COUNT(DISTINCT u.id) AS userCount,
        MIN(d.id) AS id,
        MAX(d.createdAt) AS createdAt,
        MAX(d.updatedAt) AS updatedAt
      FROM departments d
      LEFT JOIN users u ON d.id = u.departmentId AND u.isActive = TRUE
      WHERE d.companyId = ?
      GROUP BY d.name, d.description, d.headOfDepartment, d.color
      ORDER BY d.name ASC
    `, [companyId]);

    // Transform to match expected format with _count
    const transformedDepartments = (departments as any[]).map(dept => ({
      id: dept.id,
      name: dept.name,
      description: dept.description,
      headOfDepartment: dept.headOfDepartment,
      color: dept.color,
      createdAt: dept.createdAt,
      updatedAt: dept.updatedAt,
      _count: {
        users: dept.userCount || 0
      }
    }));

    return NextResponse.json({
      success: true,
      data: transformedDepartments,
    });
  } catch (error) {
    console.error('Error fetching departments:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch departments' },
      { status: 500 }
    );
  }
}

// POST - Create new department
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
    const { name, description, headOfDepartment, color } = body;

    // Validation
    if (!name) {
      return NextResponse.json(
        { success: false, error: 'Department name is required' },
        { status: 400 }
      );
    }

    // Check if department already exists
    const existingDepartment = await query(`
      SELECT id FROM departments
      WHERE companyId = ? AND name = ?
      LIMIT 1
    `, [parseInt(session.user.companyId), name]);

    if (existingDepartment.length > 0) {
      return NextResponse.json(
        { success: false, error: 'Department already exists' },
        { status: 400 }
      );
    }

    // Create department
    await query(`
      INSERT INTO departments (name, description, headOfDepartment, color, companyId)
      VALUES (?, ?, ?, ?, ?)
    `, [
      name,
      description || null,
      headOfDepartment || null,
      color || 'gray',
      parseInt(session.user.companyId)
    ]);

    // Fetch created department with user count
    const department = await query(`
      SELECT
        d.*,
        COUNT(u.id) AS userCount
      FROM departments d
      LEFT JOIN users u ON d.id = u.departmentId AND u.isActive = TRUE
      WHERE d.companyId = ? AND d.name = ?
      GROUP BY d.id
    `, [parseInt(session.user.companyId), name]);

    return NextResponse.json({
      success: true,
      data: department[0],
      message: 'Department created successfully',
    });
  } catch (error) {
    console.error('Error creating department:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to create department' },
      { status: 500 }
    );
  }
}
