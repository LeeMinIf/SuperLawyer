import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"

import { query, queryOne, insert } from "@/lib/db"

/**
 * GET /api/files/:id/tabs
 * Fetch all tabs for a specific file
 */
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth()
    if (!session?.user) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      )
    }

    const { id } = await params
    const fileId = parseInt(id)
    const companyId = Number(session.user.companyId)

    // Verify file belongs to user's company
    const file = await queryOne(`
      SELECT files.*
      FROM files
      INNER JOIN clients ON files.clientId = clients.id
      WHERE files.id = ? AND clients.companyId = ?
    `, [fileId, companyId])

    if (!file) {
      return NextResponse.json(
        { success: false, error: "File not found" },
        { status: 404 }
      )
    }

    // Fetch all tabs for this file, ordered by displayOrder
    const tabs = await query(
      'SELECT * FROM file_type WHERE fileId = ? ORDER BY displayOrder ASC',
      [fileId]
    )

    return NextResponse.json({
      success: true,
      data: tabs,
    })
  } catch (error: any) {
    console.error("Error fetching file tabs:", error)
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    )
  }
}

/**
 * POST /api/files/:id/tabs
 * Create a new tab for a file
 */
export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth()
    if (!session?.user) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      )
    }

    const { id } = await params
    const fileId = parseInt(id)
    const companyId = Number(session.user.companyId)

    // Verify file belongs to user's company
    const file = await queryOne(`
      SELECT files.*
      FROM files
      INNER JOIN clients ON files.clientId = clients.id
      WHERE files.id = ? AND clients.companyId = ?
    `, [fileId, companyId])

    if (!file) {
      return NextResponse.json(
        { success: false, error: "File not found" },
        { status: 404 }
      )
    }

    const body = await req.json()

    // Validate required fields
    if (!body.tabName || body.tabName.trim() === "") {
      return NextResponse.json(
        { success: false, error: "Tab name is required" },
        { status: 400 }
      )
    }

    // Get the highest displayOrder to append new tab at the end
    const lastTab = await queryOne(
      'SELECT * FROM file_type WHERE fileId = ? ORDER BY displayOrder DESC LIMIT 1',
      [fileId]
    )

    const displayOrder = lastTab ? lastTab.displayOrder + 1 : 0

    // Create the tab
    const tabId = await insert(`
      INSERT INTO file_type (
        fileId, tabName, tabType, description, fileName, fileUrl, fileSize,
        mimeType, status, isRequired, receivedDate, verifiedDate, verifiedBy,
        pageCount, notes, tags, displayOrder
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      fileId,
      body.tabName,
      body.tabType || null,
      body.description || null,
      body.fileName || null,
      body.fileUrl || null,
      body.fileSize || null,
      body.mimeType || null,
      body.status || "Pending",
      body.isRequired || false,
      body.receivedDate ? new Date(body.receivedDate) : null,
      body.verifiedDate ? new Date(body.verifiedDate) : null,
      body.verifiedBy || null,
      body.pageCount || null,
      body.notes || null,
      body.tags ? JSON.stringify(body.tags) : null,
      displayOrder
    ])

    const tab = await queryOne('SELECT * FROM file_type WHERE id = ?', [tabId])

    return NextResponse.json({
      success: true,
      data: tab,
      message: "Tab created successfully",
    })
  } catch (error: any) {
    console.error("Error creating file tab:", error)
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    )
  }
}
