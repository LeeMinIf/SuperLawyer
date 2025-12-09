import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const body = await req.json()
    const {
      // NEW FIELDS - File Basic Info
      refNumber, // Manual input by Front Desk
      pic, // Person In Charge
      dof, // Date of File
      handoverDate,
      denningNumber,
      quotationNumber,
      fileStatus,

      // File Type & Source Info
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
      titleType, // NEW: Title Type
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

    // Get current user's company ID
    const user = await prisma.users.findUnique({
      where: { email: session.user.email! },
      select: { companyId: true, department: true },
    })

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 })
    }

    // Validate refNumber is provided (no longer auto-generated)
    if (!refNumber || refNumber.trim() === "") {
      return NextResponse.json(
        { error: "Reference number is required" },
        { status: 400 }
      )
    }

    // Check if refNumber already exists
    const existingFile = await prisma.files.findUnique({
      where: { refNumber: refNumber.trim() },
    })

    if (existingFile) {
      return NextResponse.json(
        { error: "Reference number already exists" },
        { status: 400 }
      )
    }

    // Extract year from refNumber or use current year
    const year = new Date().getFullYear()

    // Create transaction to handle all related records
    const result = await prisma.$transaction(async (tx) => {
      // 1. Create or find client (purchaser for SPA, client for others)
      let client = null
      if (clientNric) {
        client = await tx.clients.findFirst({
          where: {
            nric: clientNric,
            companyId: user.companyId,
          },
        })
      }

      if (!client) {
        client = await tx.clients.create({
          data: {
            name: clientName,
            nric: clientNric || null,
            phone: clientPhone || null,
            address: clientAddress || null,
            companyId: user.companyId,
          },
        })
      }

      // 2. Create vendor client if SPA and vendor info provided
      let vendorClient = null
      if (fileType === "SPA" && vendorName) {
        if (vendorNric) {
          vendorClient = await tx.clients.findFirst({
            where: {
              nric: vendorNric,
              companyId: user.companyId,
            },
          })
        }

        if (!vendorClient) {
          vendorClient = await tx.clients.create({
            data: {
              name: vendorName,
              nric: vendorNric || null,
              phone: vendorPhone || null,
              companyId: user.companyId,
            },
          })
        }
      }

      // 3. Create property record if property info provided
      let property = null
      if (propertyAddress || propertyType) {
        property = await tx.properties.create({
          data: {
            propertyAddress: propertyAddress || null,
            propertyType: propertyType || null,
            title: titleType || null, // NEW: Title Type
            purchasePrice: purchasePrice ? parseFloat(purchasePrice) : null,
            loanAmount: loanAmount ? parseFloat(loanAmount) : null,
          },
        })
      }

      // 4. Create financial record
      const financial = await tx.financials.create({
        data: {
          remarks: remarks || null,
        },
      })

      // 5. Create file record
      const file = await tx.files.create({
        data: {
          refNumber: refNumber.trim(),
          pic: pic || null, // NEW: Person In Charge
          fileType,
          dof: dof ? new Date(dof) : new Date(), // NEW: Date of File from form
          handoverDate: handoverDate ? new Date(handoverDate) : null, // NEW: Handover Date
          fileStatus: fileStatus || "NEW", // NEW: File Status from form
          fileFrom: fileFrom || null,
          internalIntroducer: internalIntroducer || null,
          typeOfCase: typeOfCase || null,
          pairingFile: pairingFile || null,
          year: year,
          department: user.department,
          sourceSheet: "FRONT_DESK_FORM",

          // SPA specific
          actingFor: actingFor || null,

          // LOAN specific
          bank: fileType === "LOAN" ? agencyBank : null,
          bankBranch: fileType === "LOAN" ? bankBranch : null,
          agentBanker: agentBanker || null,
          agencyBank: agencyBank || null,

          // Relations
          clientId: client.id,
          propertyId: property?.id || null,
          financialId: financial.id,
        },
      })

      return { file, client, property, financial }
    })

    return NextResponse.json({
      success: true,
      message: "File created successfully",
      data: {
        refNumber,
        fileId: result.file.id,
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
