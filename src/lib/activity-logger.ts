import { insert } from "@/lib/db"
import { NextRequest } from "next/server"

/**
 * Log an activity to the activity_logs table
 *
 * @param userId - ID of the user performing the action
 * @param companyId - ID of the company (for multi-tenant isolation)
 * @param action - Short action name (e.g., "update", "delete", "submit")
 * @param module - Module name (e.g., "Files", "Clients", "Submissions")
 * @param description - Human-readable description (e.g., "Deleted client 'Bibiana Kumar' (with 1 file)")
 * @param entityType - Type of entity affected (e.g., "file", "client", "stage", "property", "financial")
 * @param entityId - ID of the affected entity (optional)
 * @param details - Additional technical details (optional, can be JSON string)
 * @param req - NextRequest object to extract IP and user agent (optional)
 */
export async function logActivity(
  userId: number,
  companyId: number,
  action: string,
  module: string,
  description: string,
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
       (userId, companyId, action, module, description, entityType, entityId, details, ipAddress, userAgent)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [userId, companyId, action, module, description, entityType, entityId || null, details || null, ipAddress, userAgent]
    )
  } catch (error) {
    // Log error but don't throw - activity logging should not break the main flow
    console.error("Failed to log activity:", error)
  }
}

/**
 * Helper constants for standardized activity logging
 */

// Action types (short names for categorization)
export const ActivityActions = {
  // CRUD actions
  CREATE: "create",
  UPDATE: "update",
  DELETE: "delete",
  RESTORE: "restore",
  VIEW: "view",

  // File-specific actions
  START: "start",
  SUBMIT: "submit",
  APPROVE: "approve",
  REJECT: "reject",
  COMPLETE: "complete",
  UNDO: "undo",

  // System actions
  LOGIN: "login",
  LOGOUT: "logout",
  EXPORT: "export",
  IMPORT: "import",
}

// Module names (for categorization and filtering)
export const ActivityModules = {
  FILES: "Files",
  CLIENTS: "Clients",
  PROPERTIES: "Properties",
  FINANCIALS: "Financials",
  STAGES: "Stages",
  SUBMISSIONS: "Submissions",
  USERS: "Users",
  FRONT_DESK: "Front Desk",
  SYSTEM: "System",
  HISTORY: "History Bin",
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
