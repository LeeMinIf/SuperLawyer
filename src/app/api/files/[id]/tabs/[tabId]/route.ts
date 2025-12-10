import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

/**
 * PATCH /api/files/:id/tabs/:tabId
 * Update a specific tab
 */
export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string; tabId: string } }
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
    const tabId = parseInt(params.tabId)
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

    // Verify tab belongs to this file
    const existingTab = await prisma.fileTab.findFirst({
      where: {
        id: tabId,
        fileId,
      },
    })

    if (!existingTab) {
      return NextResponse.json(
        { success: false, error: "Tab not found" },
        { status: 404 }
      )
    }

    const body = await req.json()

    // Build update data object (only include provided fields)
    const updateData: any = {}

    if (body.tabName !== undefined) updateData.tabName = body.tabName
    if (body.tabType !== undefined) updateData.tabType = body.tabType
    if (body.description !== undefined) updateData.description = body.description
    if (body.fileName !== undefined) updateData.fileName = body.fileName
    if (body.fileUrl !== undefined) updateData.fileUrl = body.fileUrl
    if (body.fileSize !== undefined) updateData.fileSize = body.fileSize
    if (body.mimeType !== undefined) updateData.mimeType = body.mimeType
    if (body.status !== undefined) updateData.status = body.status
    if (body.isRequired !== undefined) updateData.isRequired = body.isRequired
    if (body.receivedDate !== undefined)
      updateData.receivedDate = body.receivedDate ? new Date(body.receivedDate) : null
    if (body.verifiedDate !== undefined)
      updateData.verifiedDate = body.verifiedDate ? new Date(body.verifiedDate) : null
    if (body.verifiedBy !== undefined) updateData.verifiedBy = body.verifiedBy
    if (body.pageCount !== undefined) updateData.pageCount = body.pageCount
    if (body.notes !== undefined) updateData.notes = body.notes
    if (body.tags !== undefined)
      updateData.tags = body.tags ? JSON.stringify(body.tags) : null
    if (body.displayOrder !== undefined) updateData.displayOrder = body.displayOrder

    // Update the tab
    const updatedTab = await prisma.fileTab.update({
      where: { id: tabId },
      data: updateData,
    })

    return NextResponse.json({
      success: true,
      data: updatedTab,
      message: "Tab updated successfully",
    })
  } catch (error: any) {
    console.error("Error updating file tab:", error)
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    )
  }
}

/**
 * DELETE /api/files/:id/tabs/:tabId
 * Delete a specific tab
 */
export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string; tabId: string } }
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
    const tabId = parseInt(params.tabId)
    const companyId = Number(session.user.companyId)

    // Check permissions - only Admin and Manager can delete tabs
    const userRole = session.user.role
    if (userRole !== "Admin" && userRole !== "Manager") {
      return NextResponse.json(
        { success: false, error: "Only Admin and Manager can delete tabs" },
        { status: 403 }
      )
    }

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

    // Verify tab belongs to this file
    const existingTab = await prisma.fileTab.findFirst({
      where: {
        id: tabId,
        fileId,
      },
    })

    if (!existingTab) {
      return NextResponse.json(
        { success: false, error: "Tab not found" },
        { status: 404 }
      )
    }

    // Delete the tab
    await prisma.fileTab.delete({
      where: { id: tabId },
    })

    return NextResponse.json({
      success: true,
      message: "Tab deleted successfully",
    })
  } catch (error: any) {
    console.error("Error deleting file tab:", error)
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    )
  }
}
