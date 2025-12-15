import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { query, queryOne, insert, beginTransaction } from "@/lib/db"
import { canCreateFile } from "@/lib/rbac"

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
      pairingFile,
      actingFor,

      // Client Information
      clientName,
      clientNric,
      clientPhone,
      clientAddress,

      // Vendor Information (for SPA)
      vendorName,
      vendorNric,
      vendorPhone,

      // Property Information
      propertyType,
      propertyAddress,
      purchasePrice,
      loanAmount,

      // Agency/Bank Information
      agencyBank,
      agentBanker,
      agentPhone,
      bankBranch,

      // Additional
      remarks,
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

    // Generate reference number
    const year = new Date().getFullYear()
    const month = String(new Date().getMonth() + 1).padStart(2, "0")

    // Count existing files this month
    const fileCountResult = await queryOne(
      'SELECT COUNT(*) as count FROM files WHERE refNumber LIKE ? AND year = ?',
      [`%/${fileType}/%`, year]
    )
    const fileCount = fileCountResult?.count || 0

    const nextNumber = String(fileCount + 1).padStart(2, "0")
    const refNumber = `AHS/${fileType}/${nextNumber}/${month}-${String(year).slice(2)}/AUTO`

    // Create transaction to handle all related records
    const tx = await beginTransaction()
    let fileId: number

    try {
      // 1. Create or find client (purchaser for SPA, client for others)
      let client = null
      if (clientNric) {
        client = await tx.queryOne(
          'SELECT * FROM clients WHERE nric = ? AND companyId = ?',
          [clientNric, user.companyId]
        )
      }

      if (!client) {
        const clientId = await tx.insert(
          'INSERT INTO clients (name, nric, phone, address, companyId) VALUES (?, ?, ?, ?, ?)',
          [clientName, clientNric || null, clientPhone || null, clientAddress || null, user.companyId]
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
          'INSERT INTO properties (propertyAddress, propertyType, purchasePrice, loanAmount) VALUES (?, ?, ?, ?)',
          [propertyAddress || null, propertyType || null, purchasePrice ? parseFloat(purchasePrice) : null, loanAmount ? parseFloat(loanAmount) : null]
        )
        property = { id: propertyId }
      }

      // 4. Create financial record
      const financialId = await tx.insert(
        'INSERT INTO financials (remarks) VALUES (?)',
        [remarks || null]
      )
      const financial = { id: financialId }

      // 5. Create file record
      fileId = await tx.insert(`
        INSERT INTO files (
          refNumber, fileType, dof, handoverDate, fileStatus, fileFrom,
          internalIntroducer, typeOfCase, pairingFile, year, department,
          sourceSheet, actingFor, bank, bankBranch, agentBanker, agencyBank,
          clientId, propertyId, financialId
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `, [
        refNumber,
        fileType,
        new Date(),
        new Date(),
        "NEW",
        fileFrom || null,
        internalIntroducer || null,
        typeOfCase || null,
        pairingFile || null,
        year,
        user.departmentName || null,
        "FRONT_DESK_FORM",
        actingFor || null,
        fileType === "LOAN" ? agencyBank : null,
        fileType === "LOAN" ? bankBranch : null,
        agentBanker || null,
        agencyBank || null,
        client.id,
        property?.id || null,
        financial.id
      ])

      await tx.commit()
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
