/**
 * Public Tracker API - No Authentication Required
 * Allows customers to track their file progress using reference number
 *
 * POST /api/public/track
 * Body: { refNumber: string }
 */

import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { refNumber } = body

    // Validate input
    if (!refNumber || typeof refNumber !== 'string') {
      return NextResponse.json(
        {
          success: false,
          error: 'Reference number is required',
        },
        { status: 400 }
      )
    }

    // Search for file by reference number
    const file = await prisma.file.findFirst({
      where: {
        refNumber: refNumber.trim(),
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

    // File not found
    if (!file) {
      return NextResponse.json(
        {
          success: false,
          error: 'File not found. Please check your reference number.',
        },
        { status: 404 }
      )
    }

    // Get stage IDs that this file has actually used
    const usedStageIds = file.fileStages.map((fs) => fs.stage.id)

    // If file has stages, get only the workflow this file is using
    // (based on the stages it's already gone through)
    let allStages = []

    if (usedStageIds.length > 0) {
      // Get the first stage this file used
      const firstStage = file.fileStages
        .sort((a, b) => a.stage.sequenceOrder - b.stage.sequenceOrder)[0]

      // Get all stages in the same workflow (same stageCode prefix)
      // For example: LOD01, LOD02, etc. all have "LOD" prefix
      const workflowPrefix = firstStage.stage.stageCode.match(/^[A-Z]+/)?.[0] || ''

      allStages = await prisma.stageMaster.findMany({
        where: {
          companyId: file.client.companyId || 1,
          fileType: file.fileType,
          stageCode: {
            startsWith: workflowPrefix, // Only get stages with same prefix (LOD, OFS, SE, etc.)
          },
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
    } else {
      // No stages yet - show stages for the current file type
      allStages = await prisma.stageMaster.findMany({
        where: {
          companyId: file.client.companyId || 1,
          fileType: file.fileType,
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
        take: 10, // Limit to first 10 stages if not started yet
      })
    }

    // Map file stages to complete timeline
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
        isCurrent: fileStage?.status === 'In Progress', // Only "In Progress" is current
      }
    })

    // Get current stage - find the first "In Progress" stage
    // If no "In Progress" stage, find the first "Pending" stage (not started yet)
    let currentStage = timeline.find((s) => s.status === 'In Progress')

    if (!currentStage) {
      // If no "In Progress" stage, find first pending stage
      currentStage = timeline.find((s) => s.status === 'Pending')
    }

    const completedCount = timeline.filter((s) => s.isCompleted).length
    const totalStages = timeline.length
    const progressPercentage =
      totalStages > 0 ? Math.round((completedCount / totalStages) * 100) : 0

    // Prepare response data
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
        actingFor: file.actingFor, // P/V/P&V
      },
      client: {
        name: file.client.name,
        phone: file.client.phone,
        email: file.client.email,
      },
      // For SPA files, we can have vendor and purchaser
      // If actingFor is 'P', client is purchaser (vendor would be different)
      // If actingFor is 'V', client is vendor (purchaser would be different)
      // If actingFor is 'P&V', we're acting for both
      vendor: {
        name: file.actingFor === 'P' ? 'N/A' : file.client.name,
      },
      purchaser: {
        name: file.actingFor === 'V' ? 'N/A' : file.client.name,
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
