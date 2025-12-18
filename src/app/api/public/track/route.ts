/**
 * Public Tracker API - No Authentication Required
 * Allows customers to track their file progress using reference number
 *
 * POST /api/public/track
 * Body: { refNumber: string }
 */

import { NextRequest, NextResponse } from 'next/server'
import { query, queryOne } from '@/lib/db'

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
    const fileData = await queryOne(`
      SELECT
        f.*,
        c.id AS client_id,
        c.name AS client_name,
        c.phone AS client_phone,
        c.email AS client_email,
        c.companyId AS client_companyId,
        p.id AS property_id,
        p.propertyAddress AS property_propertyAddress,
        p.propertyType AS property_propertyType,
        p.unitNo AS property_unitNo,
        p.purchasePrice AS property_purchasePrice,
        p.loanAmount AS property_loanAmount,
        p.projectName AS property_projectName,
        p.title AS property_title,
        fin.id AS financial_id,
        fin.totalQuotation AS financial_totalQuotation,
        fin.legalFees AS financial_legalFees,
        fin.paidToDate AS financial_paidToDate,
        fin.balanceUnpaid AS financial_balanceUnpaid,
        fin.statusPayment AS financial_statusPayment
      FROM files f
      LEFT JOIN clients c ON f.clientId = c.id
      LEFT JOIN properties p ON f.propertyId = p.id
      LEFT JOIN financials fin ON f.financialId = fin.id
      WHERE f.refNumber = ?
    `, [refNumber.trim()]);

    // File not found
    if (!fileData) {
      return NextResponse.json(
        {
          success: false,
          error: 'File not found. Please check your reference number.',
        },
        { status: 404 }
      )
    }

    // Get file stages with stage master info
    const fileStagesData = await query(`
      SELECT
        fs.*,
        sm.id AS stage_id,
        sm.stageCode AS stage_stageCode,
        sm.stageName AS stage_stageName,
        sm.stageDescription AS stage_stageDescription,
        sm.category AS stage_category,
        sm.sequenceOrder AS stage_sequenceOrder
      FROM file_stages fs
      INNER JOIN stage_masters sm ON fs.stageId = sm.id
      WHERE fs.fileId = ?
      ORDER BY fs.createdAt DESC
    `, [fileData.id]);

    // Transform to match Prisma structure
    const file = {
      ...fileData,
      client: fileData.client_id ? {
        id: fileData.client_id,
        name: fileData.client_name,
        phone: fileData.client_phone,
        email: fileData.client_email,
        companyId: fileData.client_companyId,
      } : null,
      property: fileData.property_id ? {
        id: fileData.property_id,
        propertyAddress: fileData.property_propertyAddress,
        propertyType: fileData.property_propertyType,
        unitNo: fileData.property_unitNo,
        purchasePrice: fileData.property_purchasePrice,
        loanAmount: fileData.property_loanAmount,
        projectName: fileData.property_projectName,
        title: fileData.property_title,
      } : null,
      financial: fileData.financial_id ? {
        id: fileData.financial_id,
        totalQuotation: fileData.financial_totalQuotation,
        legalFees: fileData.financial_legalFees,
        paidToDate: fileData.financial_paidToDate,
        balanceUnpaid: fileData.financial_balanceUnpaid,
        statusPayment: fileData.financial_statusPayment,
      } : null,
      fileStages: fileStagesData.map((fs: any) => ({
        ...fs,
        stage: {
          id: fs.stage_id,
          stageCode: fs.stage_stageCode,
          stageName: fs.stage_stageName,
          stageDescription: fs.stage_stageDescription,
          category: fs.stage_category,
          sequenceOrder: fs.stage_sequenceOrder,
        }
      }))
    }

    // Get stage IDs that this file has actually used
    const usedStageIds = file.fileStages.map((fs: any) => fs.stage.id)

    // If file has stages, get only the workflow this file is using
    // (based on the stages it's already gone through)
    let allStages = []

    // Determine category based on file type
    const category = file.fileType === 'POT' || file.fileType === 'POC' ? 'POT_POC' :
                     file.fileType === 'SPA' || file.fileType === 'LOAN' ? 'CONVEYANCING' :
                     file.fileType === 'Litigation' ? 'CIVIL_SYARIAH' :
                     file.fileType === 'Developer' ? 'SMALL_ESTATE' :
                     'CONVEYANCING' // default

    if (usedStageIds.length > 0) {
      // Get the first stage this file used
      const firstStage = file.fileStages
        .sort((a: any, b: any) => a.stage.sequenceOrder - b.stage.sequenceOrder)[0]

      // Get all stages in the same workflow (same stageCode prefix)
      // For example: POT-01, POT-02, etc. all have "POT" prefix
      const workflowPrefix = firstStage.stage.stageCode.match(/^[A-Z-]+/)?.[0] || ''

      allStages = await query(`
        SELECT DISTINCT
          id,
          stageCode,
          stageName,
          stageDescription,
          sequenceOrder
        FROM stage_masters
        WHERE companyId = ?
          AND category = ?
          AND stageCode LIKE ?
        ORDER BY sequenceOrder ASC
      `, [file.client.companyId || 1, category, `${workflowPrefix}%`])
    } else {
      // No stages yet - show all stages for the category
      allStages = await query(`
        SELECT DISTINCT
          id,
          stageCode,
          stageName,
          stageDescription,
          sequenceOrder
        FROM stage_masters
        WHERE companyId = ?
          AND category = ?
        ORDER BY sequenceOrder ASC
      `, [file.client.companyId || 1, category])
    }

    // Map file stages to complete timeline
    const stageMap = new Map(
      file.fileStages.map((fs: any) => [fs.stage.id, fs])
    )

    const timeline = allStages.map((stage: any) => {
      const fileStage: any = stageMap.get(stage.id)

      return {
        stageId: stage.id,
        stageCode: stage.stageCode,
        stageName: stage.stageName,
        stageDescription: stage.stageDescription,
        sequenceOrder: stage.sequenceOrder,
        status: fileStage?.status || 'Pending',
        startDate: fileStage?.startDate || null,
        submittedDate: fileStage?.submittedDate || null,
        completedDate: fileStage?.completedDate || null,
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
