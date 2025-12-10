import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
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
    const user = await prisma.user.findUnique({
      where: { email: session.user.email! },
      select: {
        companyId: true,
        department: { select: { name: true } },
        role: true
      },
    })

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
    const fileCount = await prisma.file.count({
      where: {
        refNumber: {
          contains: `/${fileType}/`,
        },
        year: year,
      },
    })

    const nextNumber = String(fileCount + 1).padStart(2, "0")
    const refNumber = `AHS/${fileType}/${nextNumber}/${month}-${String(year).slice(2)}/AUTO`

    // Create transaction to handle all related records
    const result = await prisma.$transaction(async (tx) => {
      // 1. Create or find client (purchaser for SPA, client for others)
      let client = null
      if (clientNric) {
        client = await tx.client.findFirst({
          where: {
            nric: clientNric,
            companyId: user.companyId,
          },
        })
      }

      if (!client) {
        client = await tx.client.create({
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
          vendorClient = await tx.client.findFirst({
            where: {
              nric: vendorNric,
              companyId: user.companyId,
            },
          })
        }

        if (!vendorClient) {
          vendorClient = await tx.client.create({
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
        property = await tx.property.create({
          data: {
            propertyAddress: propertyAddress || null,
            propertyType: propertyType || null,
            purchasePrice: purchasePrice ? parseFloat(purchasePrice) : null,
            loanAmount: loanAmount ? parseFloat(loanAmount) : null,
          },
        })
      }

      // 4. Create financial record
      const financial = await tx.financial.create({
        data: {
          remarks: remarks || null,
        },
      })

      // 5. Create file record
      const file = await tx.file.create({
        data: {
          refNumber,
          fileType,
          dof: new Date(),
          handoverDate: new Date(),
          fileStatus: "NEW",
          fileFrom: fileFrom || null,
          internalIntroducer: internalIntroducer || null,
          typeOfCase: typeOfCase || null,
          pairingFile: pairingFile || null,
          year: year,
          department: user.department?.name || null,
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
