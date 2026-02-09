import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { insert } from "@/lib/db"
import { writeFile, mkdir } from "fs/promises"
import { join } from "path"
import { existsSync } from "fs"

export async function POST(req: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
    }

    const companyId = parseInt(session.user.companyId as string)
    const userId = parseInt(session.user.id as string)

    // Parse multipart form data
    const formData = await req.formData()
    const file = formData.get("file") as File
    const documentType = formData.get("documentType") as string
    const documentName = formData.get("documentName") as string
    const description = formData.get("description") as string || null
    const employeeId = formData.get("employeeId") as string

    if (!file) {
      return NextResponse.json({ success: false, error: "No file provided" }, { status: 400 })
    }

    if (!documentType || !documentName) {
      return NextResponse.json(
        { success: false, error: "Document type and name are required" },
        { status: 400 }
      )
    }

    // Validate file size (max 10MB)
    const maxSize = 10 * 1024 * 1024 // 10MB
    if (file.size > maxSize) {
      return NextResponse.json(
        { success: false, error: "File size exceeds 10MB limit" },
        { status: 400 }
      )
    }

    // Create upload directory if it doesn't exist
    const uploadDir = join(process.cwd(), "public", "uploads", "hr-documents")
    if (!existsSync(uploadDir)) {
      await mkdir(uploadDir, { recursive: true })
    }

    // Generate unique filename
    const timestamp = Date.now()
    const originalName = file.name.replace(/[^a-zA-Z0-9.-]/g, "_")
    const filename = `${timestamp}_${originalName}`
    const filePath = join(uploadDir, filename)

    // Save file to disk
    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)
    await writeFile(filePath, buffer)

    // Store file path relative to public directory
    const relativeFilePath = `/uploads/hr-documents/${filename}`

    // Insert document record into database
    const documentId = await insert(
      `INSERT INTO hr_documents (
        employeeId,
        documentType,
        documentName,
        description,
        filePath,
        fileSize,
        mimeType,
        uploadedBy,
        companyId,
        createdAt
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())`,
      [
        employeeId ? parseInt(employeeId) : null,
        documentType,
        documentName,
        description,
        relativeFilePath,
        file.size,
        file.type,
        userId,
        companyId,
      ]
    )

    return NextResponse.json({
      success: true,
      message: "Document uploaded successfully",
      data: {
        id: documentId,
        documentName,
        filePath: relativeFilePath,
        fileSize: file.size,
      },
    })
  } catch (error: any) {
    console.error("Error uploading document:", error)
    return NextResponse.json(
      { success: false, error: error.message || "Failed to upload document" },
      { status: 500 }
    )
  }
}
