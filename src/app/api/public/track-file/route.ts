import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

/**
 * POST /api/public/track-file
 * Public endpoint (no auth required) for clients to search their file
 * Body: { refNumber: string, clientName?: string, nric?: string }
 *
 * Search logic:
 * - If refNumber provided: Search by exact ref number
 * - Additional verification with clientName OR nric for security
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { refNumber, clientName, nric } = body

    // Validation
    if (!refNumber) {
      return NextResponse.json(
        { success: false, error: "File reference number is required" },
        { status: 400 }
      )
    }

    // Build search query
    const where: any = {
      refNumber: {
        equals: refNumber.trim(),
        mode: 'insensitive' as const
      }
    }

    // Add client verification for security
    if (clientName || nric) {
      where.client = {
        OR: []
      }

      if (clientName) {
        where.client.OR.push({
          name: {
            contains: clientName.trim(),
            mode: 'insensitive' as const
          }
        })
      }

      if (nric) {
        where.client.OR.push({
          nric: {
            equals: nric.trim(),
            mode: 'insensitive' as const
          }
        })
      }
    }

    // Search for file with all related data
    const file = await prisma.file.findFirst({
      where,
      include: {
        client: {
          select: {
            name: true,
            nric: true,
            phone: true,
            // Don't expose full client details
          }
        },
        property: {
          select: {
            propertyAddress: true,
            propertyType: true,
            unitNo: true,
            // Don't expose financial property details
          }
        },
        financial: {
          select: {
            totalQuotation: true,
            statusPayment: true,
            // Don't expose detailed financial info
          }
        },
        fileStages: {
          include: {
            stage: {
              select: {
                stageCode: true,
                stageName: true,
                stageDescription: true,
                sequenceOrder: true,
              }
            }
          },
          orderBy: {
            createdAt: 'desc'
          }
        }
      }
    })

    if (!file) {
      return NextResponse.json(
        {
          success: false,
          error: "File not found. Please check your reference number and client details.",
        },
        { status: 404 }
      )
    }

    // Return file data with stages
    return NextResponse.json({
      success: true,
      data: {
        refNumber: file.refNumber,
        fileType: file.fileType,
        fileStatus: file.fileStatus,
        dof: file.dof,
        client: {
          name: file.client.name,
          // Only return partial NRIC for privacy (e.g., 900101-**-****)
          nric: file.client.nric ? maskNric(file.client.nric) : null,
        },
        property: file.property ? {
          address: file.property.propertyAddress,
          type: file.property.propertyType,
          unitNo: file.property.unitNo,
        } : null,
        financial: file.financial ? {
          totalQuotation: file.financial.totalQuotation,
          statusPayment: file.financial.statusPayment,
        } : null,
        stages: file.fileStages.map(fs => ({
          stageCode: fs.stage.stageCode,
          stageName: fs.stage.stageName,
          stageDescription: fs.stage.stageDescription,
          sequenceOrder: fs.stage.sequenceOrder,
          date: fs.date,
          status: fs.status,
          remarks: fs.remarks,
          completedAt: fs.createdAt,
        })),
        // Calculate progress percentage
        progress: calculateProgress(file.fileStages, file.fileType),
      }
    })
  } catch (error: any) {
    console.error("Error tracking file:", error)
    return NextResponse.json(
      { success: false, error: "An error occurred while searching for the file" },
      { status: 500 }
    )
  }
}

/**
 * Mask NRIC for privacy
 * Example: 900101-10-1234 → 900101-**-****
 */
function maskNric(nric: string): string {
  if (!nric) return ""

  // Handle Malaysian NRIC format (YYMMDD-PB-####)
  const parts = nric.split("-")
  if (parts.length === 3) {
    return `${parts[0]}-**-****`
  }

  // Fallback: mask last 4 digits
  if (nric.length > 4) {
    return nric.substring(0, nric.length - 4) + "****"
  }

  return "****"
}

/**
 * Calculate file progress percentage based on completed stages
 */
function calculateProgress(fileStages: any[], fileType: string): number {
  if (!fileStages || fileStages.length === 0) return 0

  // Get total expected stages for this file type (typically 5)
  const expectedStages = 5

  // Count completed stages
  const completedStages = fileStages.filter(
    fs => fs.status === 'Completed'
  ).length

  return Math.round((completedStages / expectedStages) * 100)
}
