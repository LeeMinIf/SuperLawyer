import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

/**
 * GET /api/files/:id/tabs
 * Fetch all tabs for a specific file
 */
export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      )
    }

    const fileId = parseInt(params.id)
    const companyId = Number(session.user.companyId)

    // Verify file belongs to user's company
    const file = await prisma.file.findFirst({
      where: {
        id: fileId,
        client: { companyId },
      },
    })

    if (!file) {
      return NextResponse.json(
        { success: false, error: "File not found" },
        { status: 404 }
      )
    }

    // Fetch all tabs for this file, ordered by displayOrder
    const tabs = await prisma.fileTab.findMany({
      where: { fileId },
      orderBy: { displayOrder: "asc" },
    })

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
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      )
    }

    const fileId = parseInt(params.id)
    const companyId = Number(session.user.companyId)

    // Verify file belongs to user's company
    const file = await prisma.file.findFirst({
      where: {
        id: fileId,
        client: { companyId },
      },
    })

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
    const lastTab = await prisma.fileTab.findFirst({
      where: { fileId },
      orderBy: { displayOrder: "desc" },
    })

    const displayOrder = lastTab ? lastTab.displayOrder + 1 : 0

    // Create the tab
    const tab = await prisma.fileTab.create({
      data: {
        fileId,
        tabName: body.tabName,
        tabType: body.tabType || null,
        description: body.description || null,
        fileName: body.fileName || null,
        fileUrl: body.fileUrl || null,
        fileSize: body.fileSize || null,
        mimeType: body.mimeType || null,
        status: body.status || "Pending",
        isRequired: body.isRequired || false,
        receivedDate: body.receivedDate ? new Date(body.receivedDate) : null,
        verifiedDate: body.verifiedDate ? new Date(body.verifiedDate) : null,
        verifiedBy: body.verifiedBy || null,
        pageCount: body.pageCount || null,
        notes: body.notes || null,
        tags: body.tags ? JSON.stringify(body.tags) : null,
        displayOrder,
      },
    })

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
