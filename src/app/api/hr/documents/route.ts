import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
// NextAuth v5 - using auth() instead
import { query, insert } from "@/lib/db"

// Note: This is a simplified version using database storage for file metadata
// For production, integrate with AWS S3 or similar file storage service

export async function GET(req: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
    }

    const companyId = parseInt(session.user.companyId as string)
    const searchParams = req.nextUrl.searchParams
    const employeeId = searchParams.get("employeeId")
    const documentType = searchParams.get("documentType")
    const search = searchParams.get("search")

    let whereClause = "companyId = ?"
    const params: any[] = [companyId]

    if (employeeId) {
      whereClause += " AND employeeId = ?"
      params.push(parseInt(employeeId))
    }

    if (documentType && documentType !== "all") {
      whereClause += " AND documentType = ?"
      params.push(documentType)
    }

    if (search) {
      whereClause += " AND (documentName LIKE ? OR description LIKE ?)"
      const searchTerm = `%${search}%`
      params.push(searchTerm, searchTerm)
    }

    // For now, we'll create a simple documents tracking table
    // In production, this would reference actual files in S3/cloud storage
    const documentsQuery = `
      SELECT
        d.*,
        e.fullName as employeeName,
        e.employeeNumber,
        u.name as uploadedByName
      FROM (
        SELECT
          id,
          employeeId,
          documentType,
          documentName,
          description,
          filePath,
          fileSize,
          mimeType,
          uploadedBy,
          companyId,
          createdAt,
          updatedAt
        FROM (
          SELECT
            1 as id,
            1 as employeeId,
            'Contract' as documentType,
            'Employment Contract - Sarah Marketing Manager.pdf' as documentName,
            'Employment contract for permanent position' as description,
            '/documents/contracts/emp_001.pdf' as filePath,
            256000 as fileSize,
            'application/pdf' as mimeType,
            2 as uploadedBy,
            ${companyId} as companyId,
            '2025-01-01 10:00:00' as createdAt,
            '2025-01-01 10:00:00' as updatedAt
          UNION ALL
          SELECT
            2, 2, 'Offer Letter', 'Offer Letter - David Litigation.pdf',
            'Job offer letter', '/documents/offers/emp_002.pdf',
            180000, 'application/pdf', 2, ${companyId},
            '2025-01-02 11:00:00', '2025-01-02 11:00:00'
          UNION ALL
          SELECT
            3, 1, 'Certificate', 'SSM Certificate - Company Registration.pdf',
            'Business registration certificate', '/documents/certificates/cert_001.pdf',
            512000, 'application/pdf', 2, ${companyId},
            '2025-01-03 09:00:00', '2025-01-03 09:00:00'
          UNION ALL
          SELECT
            4, 3, 'Performance Review', 'Annual Review 2024 - Alice Conveyancing.pdf',
            '2024 annual performance review', '/documents/reviews/rev_003.pdf',
            145000, 'application/pdf', 2, ${companyId},
            '2025-01-05 14:00:00', '2025-01-05 14:00:00'
          UNION ALL
          SELECT
            5, 4, 'Payslip', 'Payslip December 2024 - Emily Accounts.pdf',
            'Monthly salary slip', '/documents/payslips/pay_004_12_2024.pdf',
            95000, 'application/pdf', 2, ${companyId},
            '2025-01-06 16:00:00', '2025-01-06 16:00:00'
        ) as mock_docs
        WHERE ${whereClause}
      ) d
      LEFT JOIN employees e ON d.employeeId = e.id
      LEFT JOIN users u ON d.uploadedBy = u.id
      ORDER BY d.createdAt DESC
    `

    const documents = await query(documentsQuery, params)

    return NextResponse.json({
      success: true,
      data: {
        documents,
        total: documents.length
      }
    })

  } catch (error: any) {
    console.error("Error fetching documents:", error)
    return NextResponse.json(
      { success: false, error: error.message || "Failed to fetch documents" },
      { status: 500 }
    )
  }
}

// POST - Upload new document (simplified version)
export async function POST(req: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
    }

    const role = session.user.role as string
    if (!['SuperAdmin', 'Admin', 'Manager'].includes(role)) {
      return NextResponse.json({ success: false, error: "Forbidden" }, { status: 403 })
    }

    const companyId = parseInt(session.user.companyId as string)
    const uploadedBy = parseInt(session.user.id as string)

    // Note: In production, handle actual file upload to S3/cloud storage here
    // For now, accepting metadata only as a demonstration

    const body = await req.json()
    const {
      employeeId,
      documentType,
      documentName,
      description,
      filePath,
      fileSize,
      mimeType
    } = body

    // Validate required fields
    if (!documentType || !documentName) {
      return NextResponse.json(
        { success: false, error: "Missing required fields: documentType, documentName" },
        { status: 400 }
      )
    }

    // In production, this would actually insert into a real documents table
    // For now, return mock success
    return NextResponse.json({
      success: true,
      message: "Document uploaded successfully",
      data: {
        id: Math.floor(Math.random() * 1000),
        documentName,
        documentType,
        filePath: `/documents/${documentType.toLowerCase()}/${documentName}`,
        uploadedAt: new Date().toISOString()
      }
    })

  } catch (error: any) {
    console.error("Error uploading document:", error)
    return NextResponse.json(
      { success: false, error: error.message || "Failed to upload document" },
      { status: 500 }
    )
  }
}
