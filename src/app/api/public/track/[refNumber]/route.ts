/**
 * Public Tracker API - URL Parameter Version
 * GET /api/public/track/{refNumber}
 *
 * Allows tracking via URL parameter for easy sharing
 */

import { NextRequest, NextResponse } from 'next/server'
import { query, queryOne } from '@/lib/db'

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
    `, [decodedRefNumber.trim()]);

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

    // Determine category based on file type
    const category = file.fileType === 'POT' || file.fileType === 'POC' ? 'POT_POC' :
                     file.fileType === 'SPA' ? 'SPA' :
                     file.fileType === 'LOAN' ? 'LOAN' :
                     file.fileType === 'Litigation' ? 'LITIGATION' :
                     file.fileType === 'Developer' ? 'DEVELOPER' :
                     'SPA' // default

    // Get all stages for complete timeline
    const allStages = await query(`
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
