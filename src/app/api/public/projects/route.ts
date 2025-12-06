/**
 * Public Projects API - No Authentication Required
 * Returns list of available projects for dropdown selector
 *
 * GET /api/public/projects
 */

import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(req: NextRequest) {
  try {
    // Get unique file types and their counts
    const fileTypes = await prisma.file.groupBy({
      by: ['fileType', 'year'],
      _count: {
        id: true,
      },
      orderBy: [
        {
          year: 'desc',
        },
        {
          fileType: 'asc',
        },
      ],
    })

    // Format as projects
    const projects = fileTypes.map((item) => ({
      id: `${item.fileType}-${item.year}`,
      name: `${item.fileType} Files ${item.year}`,
      fileType: item.fileType,
      year: item.year,
      fileCount: item._count.id,
    }))

    // Also get project-specific groupings (e.g., Green Villa, Mutiara Hill)
    const propertyProjects = await prisma.property.groupBy({
      by: ['projectName'],
      _count: {
        id: true,
      },
      where: {
        projectName: {
          not: null,
        },
      },
    })

    const projectList = propertyProjects
      .filter((p) => p.projectName && p.projectName !== 'N/A')
      .map((item) => ({
        id: `project-${item.projectName?.toLowerCase().replace(/\s+/g, '-')}`,
        name: item.projectName || 'Unknown Project',
        fileType: 'Property',
        propertyCount: item._count.id,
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
