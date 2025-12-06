/**
 * Development Log Viewer API
 * Only available in development mode
 * Provides access to application logs for debugging
 */

import { NextRequest, NextResponse } from 'next/server'
import { getRecentLogs, clearAllLogs } from '@/lib/logger'

export async function GET(req: NextRequest) {
  // Only allow in development
  if (process.env.NODE_ENV !== 'development') {
    return NextResponse.json(
      { error: 'Log viewer is only available in development mode' },
      { status: 403 }
    )
  }

  const { searchParams } = new URL(req.url)
  const limit = parseInt(searchParams.get('limit') || '50')
  const level = searchParams.get('level') || null
  const category = searchParams.get('category') || null

  try {
    let logs = getRecentLogs(limit)

    // Filter by level
    if (level) {
      logs = logs.filter(log => log.level === level.toUpperCase())
    }

    // Filter by category
    if (category) {
      logs = logs.filter(log => log.category === category.toUpperCase())
    }

    return NextResponse.json({
      success: true,
      logs,
      count: logs.length,
      filters: {
        limit,
        level,
        category
      }
    })
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to read logs',
        message: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    )
  }
}

export async function DELETE(req: NextRequest) {
  // Only allow in development
  if (process.env.NODE_ENV !== 'development') {
    return NextResponse.json(
      { error: 'Log deletion is only available in development mode' },
      { status: 403 }
    )
  }

  try {
    clearAllLogs()

    return NextResponse.json({
      success: true,
      message: 'All logs cleared successfully'
    })
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to clear logs',
        message: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    )
  }
}
