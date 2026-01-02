import { insert } from "@/lib/db"
import { NextRequest } from "next/server"

/**
 * Log an activity to the activity_logs table
 *
 * @param userId - ID of the user performing the action
 * @param action - Description of the action (e.g., "Created client", "Updated file", "Completed stage")
 * @param entityType - Type of entity affected (e.g., "file", "client", "stage", "property", "financial")
 * @param entityId - ID of the affected entity (optional)
 * @param details - Additional details about the action (optional, can be JSON string)
 * @param req - NextRequest object to extract IP and user agent (optional)
 */
export async function logActivity(
  userId: number,
  action: string,
  entityType: string,
  entityId?: number | null,
  details?: string | null,
  req?: NextRequest
) {
  try {
    let ipAddress: string | null = null
    let userAgent: string | null = null

    if (req) {
      // Extract IP address
      ipAddress = req.headers.get('x-forwarded-for') ||
                  req.headers.get('x-real-ip') ||
                  null

      // Extract user agent
      userAgent = req.headers.get('user-agent') || null
    }

    await insert(
      `INSERT INTO activity_logs
       (userId, action, entityType, entityId, details, ipAddress, userAgent)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [userId, action, entityType, entityId || null, details || null, ipAddress, userAgent]
    )
  } catch (error) {
    // Log error but don't throw - activity logging should not break the main flow
    console.error("Failed to log activity:", error)
  }
}

/**
 * Helper function to create standardized activity descriptions
 */
export const ActivityActions = {
  // File actions
  FILE_CREATED: "Created file",
  FILE_UPDATED: "Updated file",
  FILE_DELETED: "Deleted file",
  FILE_STARTED: "Started file", // PIC starts working on file from Front Desk

  // Client actions
  CLIENT_CREATED: "Created client",
  CLIENT_UPDATED: "Updated client",
  CLIENT_DELETED: "Deleted client",
  CLIENT_RESTORED: "Restored client",

  // Property actions
  PROPERTY_CREATED: "Created property",
  PROPERTY_UPDATED: "Updated property",
  PROPERTY_DELETED: "Deleted property",

  // Financial actions
  FINANCIAL_CREATED: "Created financial record",
  FINANCIAL_UPDATED: "Updated financial record",
  FINANCIAL_DELETED: "Deleted financial record",

  // Stage actions
  STAGE_CREATED: "Created stage",
  STAGE_UPDATED: "Updated stage",
  STAGE_COMPLETED: "Completed stage",
  STAGE_SUBMITTED: "Submitted stage for approval",
  STAGE_UNDONE: "Undone stage",

  // Submission actions
  SUBMISSION_CREATED: "Submitted for approval",
  SUBMISSION_APPROVED: "Approved submission",
  SUBMISSION_REJECTED: "Rejected submission",
  SUBMISSION_CANCELLED: "Cancelled submission",

  // User actions
  USER_LOGIN: "Logged in",
  USER_LOGOUT: "Logged out",

  // Export actions
  EXPORT_DATA: "Exported data",
}

/**
 * Entity types for consistency
 */
export const EntityTypes = {
  FILE: "file",
  CLIENT: "client",
  PROPERTY: "property",
  FINANCIAL: "financial",
  STAGE: "stage",
  FILE_STAGE: "file_stage",
  SUBMISSION: "submission",
  USER: "user",
  EXPORT: "export",
}
