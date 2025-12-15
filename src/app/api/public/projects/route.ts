/**
 * Public Projects API - No Authentication Required
 * Returns list of available projects for dropdown selector
 *
 * GET /api/public/projects
 */

import { NextRequest, NextResponse } from 'next/server'
import { query } from '@/lib/db'

export async function GET(req: NextRequest) {
  try {
    // Get unique file types and their counts
    const fileTypes = await query(`
      SELECT
        fileType,
        year,
        COUNT(id) AS file_count
      FROM files
      GROUP BY fileType, year
      ORDER BY year DESC, fileType ASC
    `);

    // Format as projects
    const projects = fileTypes.map((item: any) => ({
      id: `${item.fileType}-${item.year}`,
      name: `${item.fileType} Files ${item.year}`,
      fileType: item.fileType,
      year: item.year,
      fileCount: item.file_count,
    }))

    // Also get project-specific groupings (e.g., Green Villa, Mutiara Hill)
    const propertyProjects = await query(`
      SELECT
        projectName,
        COUNT(id) AS property_count
      FROM properties
      WHERE projectName IS NOT NULL
      GROUP BY projectName
    `);

    const projectList = propertyProjects
      .filter((p: any) => p.projectName && p.projectName !== 'N/A')
      .map((item: any) => ({
        id: `project-${item.projectName?.toLowerCase().replace(/\s+/g, '-')}`,
        name: item.projectName || 'Unknown Project',
        fileType: 'Property',
        propertyCount: item.property_count,
      }))

    return NextResponse.json({
      success: true,
      projects: [
        ...projects,
        ...projectList,
      ],
      totalProjects: projects.length + projectList.length,
    })
  } catch (error) {
    console.error('Public projects error:', error)
    return NextResponse.json(
      {
        success: false,
        error: 'An error occurred while fetching projects.',
      },
      { status: 500 }
    )
  }
}
