/**
 * Profile API Route
 * Handles user profile updates (name and profile picture)
 */

import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { query, execute } from "@/lib/db"
import { writeFile, mkdir } from "fs/promises"
import { existsSync } from "fs"
import path from "path"

export async function PUT(req: NextRequest) {
  try {
    const session = await auth()

    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      )
    }

    const userId = parseInt(session.user.id as string)
    const formData = await req.formData()
    const name = formData.get("name") as string
    const profilePicture = formData.get("profilePicture") as File | null
    const removeImage = formData.get("removeImage") as string

    // Validate name
    if (!name || name.trim().length === 0) {
      return NextResponse.json(
        { success: false, error: "Name is required" },
        { status: 400 }
      )
    }

    let profilePictureUrl: string | null = null
    let shouldUpdateImage = false

    // Check if user wants to remove the image
    if (removeImage === "true") {
      profilePictureUrl = null
      shouldUpdateImage = true
    }
    // Handle profile picture upload if provided
    else if (profilePicture && profilePicture.size > 0) {
      // Validate file type
      const validTypes = ["image/jpeg", "image/jpg", "image/png", "image/webp"]
      if (!validTypes.includes(profilePicture.type)) {
        return NextResponse.json(
          { success: false, error: "Invalid file type. Only JPEG, PNG, and WebP are allowed." },
          { status: 400 }
        )
      }

      // Validate file size (max 5MB)
      if (profilePicture.size > 5 * 1024 * 1024) {
        return NextResponse.json(
          { success: false, error: "File size too large. Maximum size is 5MB." },
          { status: 400 }
        )
      }

      // Create uploads directory if it doesn't exist
      const uploadsDir = path.join(process.cwd(), "public", "uploads", "profiles")
      if (!existsSync(uploadsDir)) {
        await mkdir(uploadsDir, { recursive: true })
      }

      // Generate unique filename
      const timestamp = Date.now()
      const extension = profilePicture.name.split(".").pop()
      const filename = `${userId}-${timestamp}.${extension}`
      const filepath = path.join(uploadsDir, filename)

      // Save file
      const bytes = await profilePicture.arrayBuffer()
      const buffer = Buffer.from(bytes)
      await writeFile(filepath, buffer)

      // Store relative URL
      profilePictureUrl = `/uploads/profiles/${filename}`
      shouldUpdateImage = true
    }

    // Update user in database
    const updateFields: string[] = []
    const updateValues: any[] = []

    updateFields.push("name = ?")
    updateValues.push(name.trim())

    if (shouldUpdateImage) {
      updateFields.push("profilePicture = ?")
      updateValues.push(profilePictureUrl)
    }

    updateValues.push(userId)

    const updateSQL = `
      UPDATE users
      SET ${updateFields.join(", ")}
      WHERE id = ?
    `

    await execute(updateSQL, updateValues)

    // Fetch updated user data
    const updatedUser = await query(
      "SELECT id, name, email, profilePicture FROM users WHERE id = ?",
      [userId]
    )

    return NextResponse.json({
      success: true,
      message: "Profile updated successfully",
      data: updatedUser[0],
    })
  } catch (error) {
    console.error("Error updating profile:", error)
    return NextResponse.json(
      { success: false, error: "Failed to update profile" },
      { status: 500 }
    )
  }
}
