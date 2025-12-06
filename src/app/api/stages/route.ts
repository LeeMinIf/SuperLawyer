import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

/**
 * GET /api/stages
 * Get all stages for the current company
 * Query params:
 *   - fileType: Filter by file type (SPA, LOAN, POT, POC, Litigation, Developer)
 *   - category: Filter by category
 */
export async function GET(req: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user?.companyId) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
    }

    const { searchParams } = new URL(req.url)
    const fileType = searchParams.get("fileType")
    const category = searchParams.get("category")
    const companyId = Number(session.user.companyId)

    // Build where clause
    const where: any = {
      companyId: companyId,
    }

    if (fileType) {
      where.fileType = fileType
    }

    if (category) {
      where.category = category
    }

    // Fetch stages
    const stages = await prisma.stageMaster.findMany({
      where,
      orderBy: [
        { fileType: "asc" },
        { sequenceOrder: "asc" },
      ],
    })

    return NextResponse.json({
      success: true,
      data: stages,
    })
  } catch (error: any) {
    console.error("Error fetching stages:", error)
    return NextResponse.json(
      { success: false, error: error.message || "Failed to fetch stages" },
      { status: 500 }
    )
  }
}

/**
 * POST /api/stages
 * Create a new stage
 * Body: { stageCode, stageName, stageDescription?, category, fileType?, sequenceOrder }
 */
export async function POST(req: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user?.companyId) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
    }

    // Only admins and managers can create stages
    if (!["Admin", "Manager"].includes(session.user.role)) {
      return NextResponse.json(
        { success: false, error: "Only admins and managers can create stages" },
        { status: 403 }
      )
    }

    const body = await req.json()
    const { stageCode, stageName, stageDescription, category, fileType, sequenceOrder } = body
    const companyId = Number(session.user.companyId)

    // Validation
    if (!stageCode || !stageName || !category || sequenceOrder === undefined) {
      return NextResponse.json(
        { success: false, error: "Missing required fields: stageCode, stageName, category, sequenceOrder" },
        { status: 400 }
      )
    }

    // Check if stage code already exists for this company
    const existingStage = await prisma.stageMaster.findUnique({
      where: {
        companyId_stageCode: {
          companyId: companyId,
          stageCode,
        },
      },
    })

    if (existingStage) {
      return NextResponse.json(
        { success: false, error: `Stage code "${stageCode}" already exists` },
        { status: 400 }
      )
    }

    // Create stage
    const stage = await prisma.stageMaster.create({
      data: {
        companyId: companyId,
        stageCode,
        stageName,
        stageDescription,
        category,
        fileType,
        sequenceOrder,
      },
    })

    return NextResponse.json({
      success: true,
      data: stage,
      message: "Stage created successfully",
    })
  } catch (error: any) {
    console.error("Error creating stage:", error)
    return NextResponse.json(
      { success: false, error: error.message || "Failed to create stage" },
      { status: 500 }
    )
  }
}
