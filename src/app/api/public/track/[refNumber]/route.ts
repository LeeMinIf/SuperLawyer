/**
 * Public Tracker API - URL Parameter Version
 * GET /api/public/track/{refNumber}
 *
 * Allows tracking via URL parameter for easy sharing
 */

import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ refNumber: string }> }
) {
  try {
    const { refNumber } = await params;

    if (!refNumber) {
      return NextResponse.json(
        {
          success: false,
          error: 'Reference number is required',
        },
        { status: 400 }
      )
    }

    // Decode URL-encoded reference number (handles special characters like /)
    const decodedRefNumber = decodeURIComponent(refNumber)

    // Search for file
    const file = await prisma.file.findFirst({
      where: {
        refNumber: decodedRefNumber.trim(),
      },
      include: {
        client: {
          select: {
            id: true,
            name: true,
            phone: true,
            email: true,
            companyId: true,
          },
        },
        property: {
          select: {
            id: true,
            propertyAddress: true,
            propertyType: true,
            unitNo: true,
            purchasePrice: true,
            loanAmount: true,
            projectName: true,
            title: true,
          },
        },
        financial: {
          select: {
            id: true,
            totalQuotation: true,
            legalFees: true,
            paidToDate: true,
            balanceUnpaid: true,
            statusPayment: true,
          },
        },
        fileStages: {
          include: {
            stage: {
              select: {
                id: true,
                stageCode: true,
                stageName: true,
                stageDescription: true,
                category: true,
                sequenceOrder: true,
              },
            },
          },
          orderBy: {
            createdAt: 'desc',
          },
        },
      },
    })

    if (!file) {
      return NextResponse.json(
        {
          success: false,
          error: 'File not found. Please check your reference number.',
        },
        { status: 404 }
      )
    }

    // Get all stages for complete timeline
    const allStages = await prisma.stageMaster.findMany({
      where: {
        companyId: file.client.companyId || 1,
        OR: [
          { category: file.fileType },
          { fileType: file.fileType },
        ],
      },
      orderBy: {
        sequenceOrder: 'asc',
      },
      select: {
        id: true,
        stageCode: true,
        stageName: true,
        stageDescription: true,
        sequenceOrder: true,
      },
    })

    const stageMap = new Map(
      file.fileStages.map((fs) => [fs.stage.id, fs])
    )

    const timeline = allStages.map((stage) => {
      const fileStage = stageMap.get(stage.id)

      return {
        stageId: stage.id,
        stageCode: stage.stageCode,
        stageName: stage.stageName,
        stageDescription: stage.stageDescription,
        sequenceOrder: stage.sequenceOrder,
        status: fileStage?.status || 'Pending',
        date: fileStage?.date || null,
        remarks: fileStage?.remarks || null,
        isCompleted: fileStage?.status === 'Completed',
        isCurrent:
          fileStage?.status === 'In Progress' ||
          fileStage?.status === 'Pending',
      }
    })

    const currentStage = timeline.find((s) => s.isCurrent) || null
    const completedCount = timeline.filter((s) => s.isCompleted).length
    const totalStages = timeline.length
    const progressPercentage =
      totalStages > 0 ? Math.round((completedCount / totalStages) * 100) : 0

    const trackingData = {
      success: true,
      file: {
        refNumber: file.refNumber,
        fileType: file.fileType,
        fileStatus: file.fileStatus,
        pic: file.pic,
        dof: file.dof,
        handoverDate: file.handoverDate,
        estimatedCompDate: file.estimatedCompDate,
        completionDate: file.completionDate,
      },
      client: {
        name: file.client.name,
        phone: file.client.phone,
        email: file.client.email,
      },
      property: file.property
        ? {
            address: file.property.propertyAddress,
            type: file.property.propertyType,
            unitNo: file.property.unitNo,
            purchasePrice: file.property.purchasePrice,
            loanAmount: file.property.loanAmount,
            projectName: file.property.projectName,
            title: file.property.title,
          }
        : null,
      financial: file.financial
        ? {
            totalQuotation: file.financial.totalQuotation,
            legalFees: file.financial.legalFees,
            paidToDate: file.financial.paidToDate,
            balanceUnpaid: file.financial.balanceUnpaid,
            statusPayment: file.financial.statusPayment,
          }
        : null,
      progress: {
        currentStage: currentStage?.stageName || 'Not Started',
        currentStageCode: currentStage?.stageCode || null,
        completedStages: completedCount,
        totalStages,
        progressPercentage,
      },
      timeline,
    }

    return NextResponse.json(trackingData)
  } catch (error) {
    console.error('Public tracker error:', error)
    return NextResponse.json(
      {
        success: false,
        error: 'An error occurred while tracking your file. Please try again.',
      },
      { status: 500 }
    )
  }
}
