import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { query, queryOne, insert, beginTransaction } from "@/lib/db"
import { canCreateFile } from "@/lib/rbac"
import { generateRefNumber } from "@/lib/ref-number-generator"
import { logActivity } from "@/lib/activity-logger"

export async function POST(req: NextRequest) {
  try {
    const session = await auth()

    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // RBAC: Check if user has permission to create files
    // All authenticated users (SuperAdmin, Admin, Manager, User, Front Desk) can create files
    if (!canCreateFile(session)) {
      return NextResponse.json(
        { error: "Forbidden: You do not have permission to create files" },
        { status: 403 }
      )
    }

    const body = await req.json()
    const {
      // File Type & Basic Info
      fileType,
      fileFrom,
      internalIntroducer,
      typeOfCase,
      actingFor,
      refNumber: manualRefNumber, // Manual ref number if provided
      picId,
      dof,
      handoverDate,
      fileStatus,

      // Front Desk Fields
      quotationNumber,
      typeOfMatter,
      customTypeOfMatter,
      projectName,
      customProjectName,

      // Law Firm & Branch (NEW)
      lawFirmId,
      branchId,

      // Client Information (can be array for multiple clients)
      clientName,
      clientNric,
      clientPhone,
      clientEmail,
      clientAddress,
      clients, // Array of clients if provided

      // Vendor Information (for SPA)
      vendorName,
      vendorNric,
      vendorPhone,

      // SPA-Specific Fields
      loanSolicitor,
      purchaserSolicitor,
      vendorSolicitor,
      dateReceivedLI,
      dateClosedFile,
      spaDate,
      completionDate,

      // Property Information
      propertyType,
      propertyAddress,
      unitNo,
      developerName,
      purchasePrice,
      loanAmount,
      markupPrice,
      consent,
      title,
      titleType,

      // Agency/Bank Information
      bank,
      agencyBank,
      agentBanker,
      agentPhone,
      bankBranch,

      // Financial Information
      totalQuotation,
      legalFees,
      disbursement,
      sst,
      stampDuty,
      balanceUnpaid,
      paidToDate,
      statusPayment,

      // Additional
      remarks,

      // Manager initials for ref number (Front Desk enters this)
      managerInitials,

      // Ref number type (for LOAN: bank name like LPSSA, RHBANK; for others: same as fileType)
      refNumberType,

      // Loan type fields
      loanType,
      customLoanType,
    } = body

    // Get current user's company ID and department
    const user = await queryOne(`
      SELECT
        users.companyId,
        users.role,
        departments.name as departmentName
      FROM users
      LEFT JOIN departments ON users.departmentId = departments.id
      WHERE users.email = ?
    `, [session.user.email!])

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 })
    }

    // SuperAdmin must have a companyId to create files (cannot create files without a company context)
    // In production, SuperAdmin might select which company to create the file for
    if (!user.companyId && user.role !== "SuperAdmin") {
      return NextResponse.json({ error: "Company not found for user" }, { status: 400 })
    }

    // For SuperAdmin without companyId, reject (they need to specify which company)
    // Also ensure regular users have companyId
    if (!user.companyId) {
      return NextResponse.json(
        { error: "User must be associated with a company to create files" },
        { status: 400 }
      )
    }

    // Validate lawFirmId and branchId
    if (!lawFirmId || !branchId) {
      return NextResponse.json(
        { error: "Law firm and branch are required" },
        { status: 400 }
      )
    }

    // Get law firm details (including shortName for ref number generation)
    const lawFirm = await queryOne(`
      SELECT id, name, shortName
      FROM law_firms
      WHERE id = ? AND companyId = ?
    `, [lawFirmId, user.companyId])

    if (!lawFirm) {
      return NextResponse.json(
        { error: "Law firm not found" },
        { status: 404 }
      )
    }

    // Validate branch belongs to the selected law firm
    const branch = await queryOne(`
      SELECT id
      FROM branches
      WHERE id = ? AND lawFirmId = ? AND companyId = ?
    `, [branchId, lawFirmId, user.companyId])

    if (!branch) {
      return NextResponse.json(
        { error: "Branch not found or does not belong to selected law firm" },
        { status: 404 }
      )
    }

    // Generate or use manual reference number
    let refNumber: string
    if (manualRefNumber) {
      // Manual ref number provided
      refNumber = manualRefNumber
    } else {
      // Determine type code for ref number
      // For LOAN: use refNumberType (bank name like LPSSA, RHBANK)
      // For others: use fileType directly (SPA, POT&POC, etc.)
      const typeCodeForRef = refNumberType || fileType

      // Auto-generate ref number with manager initials
      const generatedRef = await generateRefNumber(
        user.companyId,
        typeCodeForRef,
        lawFirm.shortName,
        managerInitials
      )

      if (!generatedRef) {
        return NextResponse.json(
          { error: "Reference number auto-generation is disabled. Please enter manually." },
          { status: 400 }
        )
      }

      refNumber = generatedRef
    }

    // Check if refNumber already exists
    const existingFile = await queryOne(`
      SELECT id FROM files WHERE refNumber = ? AND companyId = ?
    `, [refNumber, user.companyId])

    if (existingFile) {
      return NextResponse.json(
        { error: "Reference number already exists" },
        { status: 400 }
      )
    }

    const year = new Date().getFullYear()

    // Create transaction to handle all related records
    const tx = await beginTransaction()
    let fileId: number

    try {
      // 1. Create or find client (purchaser for SPA, client for others)
      let client = null

      // Handle both array format (from FileIntakeForm) and single client format
      const firstClient = clients && clients.length > 0 ? clients[0] : null
      const finalClientName = firstClient ? firstClient.name : clientName
      const finalClientNric = firstClient ? firstClient.nric : clientNric
      const finalClientPhone = firstClient ? firstClient.phone : clientPhone
      const finalClientEmail = firstClient ? firstClient.email : clientEmail
      const finalClientAddress = firstClient ? firstClient.address : clientAddress

      // Validate that client name exists
      if (!finalClientName) {
        throw new Error('Client name is required')
      }

      if (finalClientNric) {
        client = await tx.queryOne(
          'SELECT * FROM clients WHERE nric = ? AND companyId = ?',
          [finalClientNric, user.companyId]
        )
      }

      if (!client) {
        const clientId = await tx.insert(
          'INSERT INTO clients (name, nric, phone, email, address, companyId) VALUES (?, ?, ?, ?, ?, ?)',
          [finalClientName, finalClientNric || null, finalClientPhone || null, finalClientEmail || null, finalClientAddress || null, user.companyId]
        )
        client = { id: clientId }
      }

      // 2. Create vendor client if SPA and vendor info provided
      let vendorClient = null
      if (fileType === "SPA" && vendorName) {
        if (vendorNric) {
          vendorClient = await tx.queryOne(
            'SELECT * FROM clients WHERE nric = ? AND companyId = ?',
            [vendorNric, user.companyId]
          )
        }

        if (!vendorClient) {
          const vendorClientId = await tx.insert(
            'INSERT INTO clients (name, nric, phone, companyId) VALUES (?, ?, ?, ?)',
            [vendorName, vendorNric || null, vendorPhone || null, user.companyId]
          )
          vendorClient = { id: vendorClientId }
        }
      }

      // 3. Create property record if property info provided
      let property = null
      if (propertyAddress || propertyType) {
        const propertyId = await tx.insert(
          `INSERT INTO properties (
            propertyAddress, propertyType, unitNo, developerName,
            purchasePrice, loanAmount, markupPrice, consent, title, titleType, projectName, companyId
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            propertyAddress || null,
            propertyType || null,
            unitNo || null,
            developerName || null,
            purchasePrice ? parseFloat(purchasePrice) : null,
            loanAmount ? parseFloat(loanAmount) : null,
            markupPrice ? parseFloat(markupPrice) : null,
            consent || null,
            title || null,
            titleType || null,
            customProjectName || projectName || null,
            user.companyId
          ]
        )
        property = { id: propertyId }
      }

      // 4. Create financial record with all fields
      const financialId = await tx.insert(
        `INSERT INTO financials (
          totalQuotation, legalFees, disbursement, sst, stampDuty,
          balanceUnpaid, paidToDate, statusPayment, remarks, companyId
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          totalQuotation ? parseFloat(totalQuotation) : null,
          legalFees ? parseFloat(legalFees) : null,
          disbursement ? parseFloat(disbursement) : null,
          sst ? parseFloat(sst) : null,
          stampDuty ? parseFloat(stampDuty) : null,
          balanceUnpaid ? parseFloat(balanceUnpaid) : null,
          paidToDate ? parseFloat(paidToDate) : null,
          statusPayment || null,
          remarks || null,
          user.companyId
        ]
      )
      const financial = { id: financialId }

      // 5. Create file record with ALL fields
      fileId = await tx.insert(`
        INSERT INTO files (
          refNumber, fileType, picId, dof, handoverDate, fileStatus, fileFrom,
          internalIntroducer, typeOfCase, year, department,
          sourceSheet, actingFor, bank, bankBranch, agentBanker, agencyBank,
          loanSolicitor, purchaserSolicitor, vendorSolicitor,
          dateReceivedLI, dateClosedFile, spaDate, completionDate,
          quotationNumber, typeOfMatter, projectName,
          clientId, propertyId, financialId, lawFirmId, branchId, companyId
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `, [
        refNumber,
        fileType,
        picId ? parseInt(picId) : null,
        dof ? new Date(dof) : new Date(),
        handoverDate ? new Date(handoverDate) : new Date(),
        fileStatus || "In Progress",
        fileFrom || null,
        internalIntroducer || null,
        typeOfCase || null,
        year,
        user.departmentName || null,
        "FRONT_DESK_FORM",
        actingFor || null,
        bank || null,
        bankBranch || null,
        agentBanker || null,
        agencyBank || null,
        loanSolicitor || null,
        purchaserSolicitor || null,
        vendorSolicitor || null,
        dateReceivedLI ? new Date(dateReceivedLI) : null,
        dateClosedFile ? new Date(dateClosedFile) : null,
        spaDate ? new Date(spaDate) : null,
        completionDate ? new Date(completionDate) : null,
        quotationNumber || null,
        customTypeOfMatter || typeOfMatter || null,
        customProjectName || projectName || null,
        client.id,
        property?.id || null,
        financial.id,
        lawFirmId,
        branchId,
        user.companyId
      ])

      await tx.commit()

      // Log activity after successful file creation
      try {
        const { ActivityActions, ActivityModules, EntityTypes } = await import('@/lib/activity-logger')
        await logActivity(
          parseInt(session.user.id as string),
          user.companyId,
          ActivityActions.CREATE,
          ActivityModules.FILES,
          `Created new file ${refNumber} (${fileType})`,
          EntityTypes.FILE,
          fileId,
          null,
          req
        )
      } catch (logError) {
        console.error('Failed to log activity:', logError)
        // Don't fail the request if logging fails
      }
    } catch (error) {
      await tx.rollback()
      throw error
    }

    return NextResponse.json({
      success: true,
      message: "File created successfully",
      data: {
        refNumber,
        fileId,
      },
    })
  } catch (error) {
    console.error("Error creating file:", error)
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Internal server error",
      },
      { status: 500 }
    )
  }
}
