import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export async function POST(req: NextRequest) {
  try {
    const session = await auth()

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
      denningNumber, // NEW: Denning Number
      quotationNumber, // NEW: Quotation Number
      fileStatus,

      // File Type & Source Info
      fileType,
      branchName, // NEW: Branch Name (for all file types)
      fileFrom,
      internalIntroducer,
      typeOfCase,
      pairingFile,
      actingFor,

      // Litigation-specific
      typeOfMatter, // NEW: For LITIGATION files (COSEC, PUSAKA, CIVIL, HIBAH, SYARIAH, or custom)

      // Client Information (MULTIPLE CLIENTS SUPPORT)
      clients, // Array of clients: [{ name, nric, phone, address }, ...]

      // Vendor Information (for SPA)
      vendorName,
      vendorNric,
      vendorPhone,

      // Property Information
      propertyType,
      propertyAddress,
      titleType, // NEW: Title Type (FREEHOLD, LEASEHOLD, STRATA)
      projectName, // NEW: Project Name (dynamic based on file type)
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
      where: { email: session.user?.email || "" },
      select: { companyId: true, department: true },
    })

    if (!user || !user.companyId) {
      return NextResponse.json({ error: "User not found or no company assigned" }, { status: 404 })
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

    // Validate clients array
    if (!clients || !Array.isArray(clients) || clients.length === 0) {
      return NextResponse.json(
        { error: "At least one client is required" },
        { status: 400 }
      )
    }

    // Create transaction to handle all related records
    const result = await prisma.$transaction(async (tx) => {
      // 1. Create or find PRIMARY client (first client in array)
      const primaryClientData = clients[0]
      let primaryClient = null

      if (primaryClientData.nric) {
        primaryClient = await tx.clients.findFirst({
          where: {
            nric: primaryClientData.nric,
            companyId: user.companyId,
          },
        })
      }

      if (!primaryClient) {
        primaryClient = await tx.clients.create({
          data: {
            name: primaryClientData.name,
            nric: primaryClientData.nric || null,
            phone: primaryClientData.phone || null,
            address: primaryClientData.address || null,
            companyId: user.companyId,
          },
        })
      }

      // 1b. Create ADDITIONAL clients if more than 1
      const additionalClients = []
      if (clients.length > 1) {
        for (let i = 1; i < clients.length; i++) {
          const clientData = clients[i]
          let existingClient = null

          if (clientData.nric) {
            existingClient = await tx.clients.findFirst({
              where: {
                nric: clientData.nric,
                companyId: user.companyId,
              },
            })
          }

          if (!existingClient) {
            const newClient = await tx.clients.create({
              data: {
                name: clientData.name,
                nric: clientData.nric || null,
                phone: clientData.phone || null,
                address: clientData.address || null,
                companyId: user.companyId,
              },
            })
            additionalClients.push(newClient)
          } else {
            additionalClients.push(existingClient)
          }
        }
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
      if (propertyAddress || propertyType || projectName) {
        property = await tx.properties.create({
          data: {
            propertyAddress: propertyAddress || null,
            propertyType: propertyType || null,
            titleType: titleType || null, // Title Type (FREEHOLD, LEASEHOLD, STRATA)
            projectName: projectName || null, // Project Name
            purchasePrice: purchasePrice ? parseFloat(purchasePrice) : null,
            loanAmount: loanAmount ? parseFloat(loanAmount) : null,
          },
        })
      }

      // 4. Create financial record
      // Build remarks with denning number and quotation number
      let financialRemarks = ""
      if (denningNumber) {
        financialRemarks += `Denning Number: ${denningNumber}\n`
      }
      if (quotationNumber) {
        financialRemarks += `Quotation Number: ${quotationNumber}\n`
      }
      if (remarks) {
        financialRemarks += remarks
      }

      const financial = await tx.financials.create({
        data: {
          remarks: financialRemarks || null,
        },
      })

      // 5. Create file record
      const file = await tx.files.create({
        data: {
          refNumber: refNumber.trim(),
          pic: pic || null, // Person In Charge
          fileType,
          branchName: branchName || null, // Branch Name (all file types)
          dof: dof ? new Date(dof) : new Date(), // Date of File from form
          handoverDate: handoverDate ? new Date(handoverDate) : null, // Handover Date
          fileStatus: fileStatus || "NEW", // File Status from form
          fileFrom: fileFrom || null,
          internalIntroducer: internalIntroducer || null,
          typeOfCase: typeOfCase || null,
          pairingFile: pairingFile || null,
          year: year,
          department: user.department,
          sourceSheet: "FRONT_DESK_FORM",

          // SPA specific
          actingFor: actingFor || null,

          // LITIGATION specific - Type of Matter
          typeOfMatter: fileType === "LITIGATION" ? (typeOfMatter || null) : null,

          // LOAN specific
          bank: fileType === "LOAN" ? agencyBank : null,
          bankBranch: fileType === "LOAN" ? bankBranch : null,
          agentBanker: agentBanker || null,
          agencyBank: agencyBank || null,

          // Relations - Use PRIMARY client as main client
          clientId: primaryClient.id,
          propertyId: property?.id || null,
          financialId: financial.id,
        },
      })

      // 5b. Store additional client info in remarks or create a note
      // (Since database doesn't have multi-client relation, we store in remarks)
      if (additionalClients.length > 0) {
        const additionalClientNames = additionalClients.map((c) => c.name).join(", ")
        const updatedRemarks = financialRemarks
          ? `${financialRemarks}\n\n[Additional Clients: ${additionalClientNames}]`
          : `[Additional Clients: ${additionalClientNames}]`

        await tx.financials.update({
          where: { id: financial.id },
          data: { remarks: updatedRemarks },
        })
      }

      return { file, primaryClient, additionalClients, property, financial }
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
