/**
 * Quotation PDF Download API
 * Generates professional PDF for a quotation matching the company format
 *
 * GET /api/quotations/[id]/pdf - Download quotation as PDF
 */

import { NextRequest, NextResponse } from "next/server"
import { query, queryOne } from "@/lib/db"
import { requireAuth } from "@/lib/api-utils"
import type { TDocumentDefinitions } from "pdfmake/interfaces"
import fs from "fs"
import path from "path"

// Read font files and convert to base64 for pdfmake vfs
function loadFonts() {
  const fontsPath = path.join(process.cwd(), "node_modules/pdfmake/build/fonts/Roboto")

  return {
    "Roboto-Regular.ttf": fs.readFileSync(path.join(fontsPath, "Roboto-Regular.ttf")),
    "Roboto-Medium.ttf": fs.readFileSync(path.join(fontsPath, "Roboto-Medium.ttf")),
    "Roboto-Italic.ttf": fs.readFileSync(path.join(fontsPath, "Roboto-Italic.ttf")),
    "Roboto-MediumItalic.ttf": fs.readFileSync(path.join(fontsPath, "Roboto-MediumItalic.ttf")),
  }
}

// Helper to format currency
function formatCurrency(amount: number | null | undefined): string {
  if (amount === null || amount === undefined) return "0.00"
  return new Intl.NumberFormat("en-MY", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount)
}

// Helper to format date
function formatDate(date: string | Date | null | undefined): string {
  if (!date) return "-"
  const d = new Date(date)
  return d.toLocaleDateString("en-MY", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  })
}

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await requireAuth()
    const userRole = session.user.role
    const isSuperAdmin = userRole === "SuperAdmin"
    const companyId = isSuperAdmin ? null : parseInt(session.user.companyId as string)

    const { id } = await params
    const quotationId = parseInt(id)

    if (isNaN(quotationId)) {
      return NextResponse.json(
        { success: false, error: "Invalid quotation ID" },
        { status: 400 }
      )
    }

    // Fetch quotation with file, client, property, and company info
    const quotation = await queryOne(
      `
      SELECT
        q.id,
        q.quotationNumber,
        q.purpose,
        q.legalFees,
        q.disbursement,
        q.reimbursement,
        q.sst,
        q.totalQuotation,
        q.status,
        q.validUntil,
        q.remarks,
        q.createdAt,
        f.id as fileId,
        f.refNumber,
        f.fileType,
        f.typeOfMatter,
        c.id as clientId,
        c.name as clientName,
        c.nric as clientNric,
        c.phone as clientPhone,
        c.email as clientEmail,
        c.address as clientAddress,
        p.propertyAddress,
        p.loanAmount,
        p.purchasePrice,
        p.titleType,
        comp.id as companyId,
        comp.name as companyName,
        lf.name as lawFirmName,
        lf.shortName as lawFirmShortName,
        lf.registrationNumber as lawFirmRegNumber,
        lf.address as lawFirmAddress,
        lf.city as lawFirmCity,
        lf.state as lawFirmState,
        lf.postalCode as lawFirmPostalCode,
        lf.phone as lawFirmPhone,
        lf.email as lawFirmEmail,
        b.name as branchName,
        b.address as branchAddress,
        b.phone as branchPhone,
        u.name as createdByName
      FROM quotations q
      INNER JOIN files f ON q.fileId = f.id
      LEFT JOIN clients c ON f.clientId = c.id
      LEFT JOIN properties p ON f.propertyId = p.id
      LEFT JOIN companies comp ON q.companyId = comp.id
      LEFT JOIN law_firms lf ON f.lawFirmId = lf.id
      LEFT JOIN branches b ON f.branchId = b.id
      LEFT JOIN users u ON q.createdBy = u.id
      WHERE q.id = ? AND q.deletedAt IS NULL
      ${!isSuperAdmin ? "AND q.companyId = ?" : ""}
    `,
      isSuperAdmin ? [quotationId] : [quotationId, companyId]
    )

    if (!quotation) {
      return NextResponse.json(
        { success: false, error: "Quotation not found" },
        { status: 404 }
      )
    }

    // Fetch quotation items
    const items = await query(
      `
      SELECT
        qi.id,
        qi.itemCode,
        qi.name,
        qi.description,
        qi.billItemType,
        qi.quantity,
        qi.unitPrice,
        qi.amount,
        qi.taxRate,
        qi.taxAmount,
        qi.totalAmount,
        qi.measurement,
        qi.sortOrder
      FROM quotation_items qi
      WHERE qi.quotationId = ?
      ORDER BY qi.billItemType, qi.sortOrder ASC
    `,
      [quotationId]
    )

    // Group items by billItemType
    const groupedItems: Record<string, typeof items> = {}
    for (const item of items) {
      const type = item.billItemType || "Other"
      if (!groupedItems[type]) {
        groupedItems[type] = []
      }
      groupedItems[type].push(item)
    }

    // Calculate subtotals for each group
    const subtotals: Array<{
      type: string
      items: typeof items
      subtotalCharges: number
      subtotalTax: number
      subtotalAmount: number
    }> = []

    // Define order for bill item types
    const typeOrder = ["Professional Fee", "Reimbursement", "Disbursement", "Non-bill item + Disb", "Other"]

    for (const type of typeOrder) {
      if (groupedItems[type]) {
        const groupItems = groupedItems[type]
        subtotals.push({
          type,
          items: groupItems,
          subtotalCharges: groupItems.reduce((sum: number, i: any) => sum + (parseFloat(i.amount) || 0), 0),
          subtotalTax: groupItems.reduce((sum: number, i: any) => sum + (parseFloat(i.taxAmount) || 0), 0),
          subtotalAmount: groupItems.reduce((sum: number, i: any) => sum + (parseFloat(i.totalAmount) || 0), 0),
        })
      }
    }

    // Get company/law firm info for header
    const firmName = quotation.lawFirmName || quotation.companyName || "Law Firm"
    const firmShortName = quotation.lawFirmShortName || ""
    const firmAddress = [
      quotation.branchAddress || quotation.lawFirmAddress,
      quotation.lawFirmCity,
      quotation.lawFirmState,
      quotation.lawFirmPostalCode,
    ]
      .filter(Boolean)
      .join(", ")
    const firmPhone = quotation.branchPhone || quotation.lawFirmPhone || ""
    const firmEmail = quotation.lawFirmEmail || ""
    const firmRegNumber = quotation.lawFirmRegNumber || ""

    // Load fonts from file system
    const fontBuffers = loadFonts()

    // Define fonts for pdfmake using Buffer data
    const fonts = {
      Roboto: {
        normal: fontBuffers["Roboto-Regular.ttf"],
        bold: fontBuffers["Roboto-Medium.ttf"],
        italics: fontBuffers["Roboto-Italic.ttf"],
        bolditalics: fontBuffers["Roboto-MediumItalic.ttf"],
      },
    }

    // Dynamic import for pdfmake printer (Node.js version)
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const PdfPrinterModule = require("pdfmake/src/printer")
    // Handle both ESM default export and CommonJS export
    const PdfPrinter = PdfPrinterModule.default || PdfPrinterModule

    // Create printer instance
    const printer = new PdfPrinter(fonts)

    // Build table body for items
    const tableBody: any[][] = []

    // Table header
    tableBody.push([
      { text: "Description (Classification Code)", style: "tableHeader", alignment: "left" },
      { text: "Tax (%)", style: "tableHeader", alignment: "center" },
      { text: "Charges", style: "tableHeader", alignment: "right" },
      { text: "Tax", style: "tableHeader", alignment: "right" },
      { text: "Amount", style: "tableHeader", alignment: "right" },
    ])

    // Add items grouped by type
    for (const group of subtotals) {
      // Group header
      const groupLabel =
        group.type === "Professional Fee"
          ? "Professional fees:"
          : group.type === "Reimbursement"
          ? "Reimbursements:"
          : group.type === "Disbursement"
          ? "Disbursements:"
          : `${group.type}:`

      tableBody.push([
        { text: groupLabel, style: "groupHeader", colSpan: 5, alignment: "left" },
        {},
        {},
        {},
        {},
      ])

      // Items in group
      group.items.forEach((item: any, idx: number) => {
        tableBody.push([
          {
            text: `${idx + 1}. ${item.name}${item.itemCode ? ` (${item.itemCode})` : ""}`,
            style: "itemText",
          },
          { text: item.taxRate > 0 ? `${item.taxRate}%` : "0%", alignment: "center", style: "itemText" },
          { text: formatCurrency(item.amount), alignment: "right", style: "itemText" },
          { text: formatCurrency(item.taxAmount), alignment: "right", style: "itemText" },
          { text: formatCurrency(item.totalAmount), alignment: "right", style: "itemText" },
        ])
      })

      // Subtotal row
      tableBody.push([
        { text: "Subtotal:", colSpan: 2, alignment: "right", style: "subtotalText" },
        {},
        { text: formatCurrency(group.subtotalCharges), alignment: "right", style: "subtotalText" },
        { text: formatCurrency(group.subtotalTax), alignment: "right", style: "subtotalText" },
        { text: formatCurrency(group.subtotalAmount), alignment: "right", style: "subtotalText", bold: true },
      ])
    }

    // Grand total row
    const grandTotalCharges = subtotals.reduce((sum, g) => sum + g.subtotalCharges, 0)
    const grandTotalTax = subtotals.reduce((sum, g) => sum + g.subtotalTax, 0)
    const grandTotal = parseFloat(quotation.totalQuotation) || 0

    tableBody.push([
      { text: "Total:", colSpan: 2, alignment: "right", style: "totalText", bold: true },
      {},
      { text: formatCurrency(grandTotalCharges), alignment: "right", style: "totalText", bold: true },
      { text: formatCurrency(grandTotalTax), alignment: "right", style: "totalText", bold: true },
      { text: formatCurrency(grandTotal), alignment: "right", style: "totalText", bold: true, fontSize: 11 },
    ])

    // Build PDF document definition
    const docDefinition: TDocumentDefinitions = {
      pageSize: "A4",
      pageMargins: [40, 40, 40, 60],

      content: [
        // Company Header
        {
          columns: [
            {
              width: "*",
              stack: [
                { text: firmName.toUpperCase(), style: "companyName" },
                ...(firmShortName ? [{ text: `(${firmShortName})`, style: "companySubtitle" }] : []),
                ...(firmAddress ? [{ text: firmAddress, style: "companyAddress", margin: [0, 5, 0, 0] as [number, number, number, number] }] : []),
                {
                  text: `Tel: ${firmPhone || "N/A"}${firmEmail ? ` | Email: ${firmEmail}` : ""}`,
                  style: "companyAddress",
                },
              ],
            },
          ],
        },

        // Divider line
        {
          canvas: [
            { type: "line", x1: 0, y1: 10, x2: 515, y2: 10, lineWidth: 1, lineColor: "#000" },
          ],
        },

        // QUOTATION Title
        {
          text: "QUOTATION",
          style: "title",
          alignment: "center",
          margin: [0, 15, 0, 15] as [number, number, number, number],
        },

        // Bill To and Quotation Info
        {
          columns: [
            {
              width: "60%",
              stack: [
                { text: "Bill To:", style: "label", margin: [0, 0, 0, 5] as [number, number, number, number] },
                { text: quotation.clientName || "N/A", style: "clientName" },
                { text: quotation.clientAddress || "", style: "clientInfo" },
                { text: `Tel: ${quotation.clientPhone || "N/A"}`, style: "clientInfo" },
              ],
            },
            {
              width: "40%",
              stack: [
                {
                  columns: [
                    { text: "Quotation No:", style: "infoLabel", width: 80 },
                    { text: quotation.quotationNumber || "N/A", style: "infoValue" },
                  ],
                },
                {
                  columns: [
                    { text: "Quotation Date:", style: "infoLabel", width: 80 },
                    { text: formatDate(quotation.createdAt), style: "infoValue" },
                  ],
                },
                {
                  columns: [
                    { text: "Tax Reg. No:", style: "infoLabel", width: 80 },
                    { text: firmRegNumber || "N/A", style: "infoValue" },
                  ],
                },
              ],
            },
          ],
          margin: [0, 0, 0, 10] as [number, number, number, number],
        },

        // Client and Matter Info
        {
          columns: [
            {
              width: "50%",
              stack: [
                {
                  columns: [
                    { text: "ID No./TIN:", style: "infoLabel", width: 70 },
                    { text: quotation.clientNric || "N/A", style: "infoValue" },
                  ],
                },
                {
                  columns: [
                    { text: "Matter:", style: "infoLabel", width: 70 },
                    { text: quotation.fileType || quotation.typeOfMatter || "N/A", style: "infoValue" },
                  ],
                },
              ],
            },
            {
              width: "50%",
              stack: [
                {
                  columns: [
                    { text: "Loan Amount:", style: "infoLabel", width: 80 },
                    {
                      text: quotation.loanAmount ? `RM ${formatCurrency(quotation.loanAmount)}` : "N/A",
                      style: "infoValue",
                    },
                  ],
                },
              ],
            },
          ],
          margin: [0, 0, 0, 5] as [number, number, number, number],
        },

        // Property Info
        {
          columns: [
            { text: "Property:", style: "infoLabel", width: 70 },
            { text: quotation.propertyAddress || "N/A", style: "infoValue" },
          ],
          margin: [0, 0, 0, 15] as [number, number, number, number],
        },

        // Items Table
        {
          table: {
            headerRows: 1,
            widths: ["*", 50, 70, 60, 80],
            body: tableBody,
          },
          layout: {
            hLineWidth: (i: number, node: any) => {
              if (i === 0 || i === 1) return 1
              if (i === node.table.body.length) return 1
              return 0.5
            },
            vLineWidth: () => 0,
            hLineColor: (i: number) => (i <= 1 ? "#000" : "#ddd"),
            paddingLeft: () => 5,
            paddingRight: () => 5,
            paddingTop: () => 4,
            paddingBottom: () => 4,
          },
        },

        // Tax Type Legend
        {
          text: [
            { text: "Tax Type: ", bold: true },
            { text: "SST = Service Tax, E = Exempt, S = Standard Rate (8%), Z = Zero Rate" },
          ],
          style: "footnote",
          margin: [0, 15, 0, 0] as [number, number, number, number],
        },

        // Remarks if any
        ...(quotation.remarks
          ? [
              {
                text: [{ text: "Remarks: ", bold: true }, { text: quotation.remarks }],
                style: "footnote",
                margin: [0, 10, 0, 0] as [number, number, number, number],
              },
            ]
          : []),

        // Valid Until
        ...(quotation.validUntil
          ? [
              {
                text: `This quotation is valid until ${formatDate(quotation.validUntil)}`,
                style: "footnote",
                italics: true,
                margin: [0, 10, 0, 0] as [number, number, number, number],
              },
            ]
          : []),
      ],

      footer: (currentPage: number, pageCount: number) => ({
        columns: [
          {
            text: `Printed By: ${session.user.name || "System"} on ${new Date().toLocaleDateString("en-MY")} ${new Date().toLocaleTimeString("en-MY")}`,
            style: "footer",
            alignment: "left" as const,
            margin: [40, 0, 0, 0] as [number, number, number, number],
          },
          {
            text: `Page ${currentPage} of ${pageCount}`,
            style: "footer",
            alignment: "right" as const,
            margin: [0, 0, 40, 0] as [number, number, number, number],
          },
        ],
      }),

      styles: {
        companyName: {
          fontSize: 16,
          bold: true,
          color: "#000",
        },
        companySubtitle: {
          fontSize: 10,
          color: "#333",
        },
        companyAddress: {
          fontSize: 9,
          color: "#555",
        },
        title: {
          fontSize: 18,
          bold: true,
        },
        label: {
          fontSize: 10,
          bold: true,
        },
        clientName: {
          fontSize: 11,
          bold: true,
        },
        clientInfo: {
          fontSize: 10,
          color: "#333",
        },
        infoLabel: {
          fontSize: 9,
          color: "#666",
        },
        infoValue: {
          fontSize: 9,
        },
        tableHeader: {
          fontSize: 9,
          bold: true,
          fillColor: "#f5f5f5",
        },
        groupHeader: {
          fontSize: 9,
          bold: true,
          fillColor: "#e8e8e8",
        },
        itemText: {
          fontSize: 9,
        },
        subtotalText: {
          fontSize: 9,
          italics: true,
        },
        totalText: {
          fontSize: 10,
          fillColor: "#e0f0e0",
        },
        footnote: {
          fontSize: 8,
          color: "#666",
        },
        footer: {
          fontSize: 8,
          color: "#888",
        },
      },
    }

    // Generate PDF using streams
    const pdfDoc = printer.createPdfKitDocument(docDefinition)

    // Collect PDF buffer using streams
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const chunks: any[] = []

    const pdfBuffer = await new Promise<ArrayBuffer>((resolve, reject) => {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      pdfDoc.on("data", (chunk: any) => chunks.push(chunk))
      pdfDoc.on("end", () => {
        const buffer = Buffer.concat(chunks)
        // Convert Buffer to ArrayBuffer for NextResponse compatibility
        resolve(buffer.buffer.slice(buffer.byteOffset, buffer.byteOffset + buffer.byteLength))
      })
      pdfDoc.on("error", reject)
      pdfDoc.end()
    })

    // Return PDF as response
    const fileName = `Quotation-${quotation.quotationNumber || quotationId}.pdf`

    return new NextResponse(pdfBuffer, {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${fileName}"`,
        "Content-Length": pdfBuffer.byteLength.toString(),
      },
    })
  } catch (error: any) {
    console.error("PDF generation error:", error)
    return NextResponse.json(
      { success: false, error: error.message || "Failed to generate PDF" },
      { status: 500 }
    )
  }
}
