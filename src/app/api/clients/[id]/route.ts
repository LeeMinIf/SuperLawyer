/**
 * Single Client API Route
 * Handles operations on individual clients
 *
 * Endpoints:
 * - GET /api/clients/[id] - Get client by ID
 * - PUT /api/clients/[id] - Update client
 * - DELETE /api/clients/[id] - Delete client
 */

import { NextRequest, NextResponse } from "next/server"
import { query, queryOne, execute } from "@/lib/db"
import {
  successResponse,
  errorResponse,
  requireAuth,
  handleApiError,
} from "@/lib/api-utils"
import { logActivity } from "@/lib/activity-logger"
import { clientSchema } from "@/lib/validations"
import { notifyClientDeletion } from "@/lib/notifications"

/**
 * GET /api/clients/[id]
 * Fetch a single client by ID
 */
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // Require authentication
    const session = await requireAuth()
    const userRole = session.user.role
    const companyId = session.user.companyId ? parseInt(session.user.companyId as string) : null

    const { id } = await params;
    const clientId = parseInt(id)

    if (isNaN(clientId)) {
      return errorResponse("Invalid client ID", 400)
    }

    // Fetch client (SuperAdmin can see all, others restricted to their company)
    let clientData
    if (userRole === 'SuperAdmin') {
      clientData = await queryOne(`
        SELECT
          c.*,
          comp.name AS company_name
        FROM clients c
        LEFT JOIN companies comp ON c.companyId = comp.id
        WHERE c.id = ?
      `, [clientId])
    } else {
      clientData = await queryOne(`
        SELECT
          c.*,
          comp.name AS company_name
        FROM clients c
        LEFT JOIN companies comp ON c.companyId = comp.id
        WHERE c.id = ? AND c.companyId = ?
      `, [clientId, companyId])
    }

    if (!clientData) {
      return errorResponse("Client not found", 404)
    }

    // Fetch client's files with property and financial info
    const filesData = await query(`
      SELECT
        f.*,
        p.id AS property_id,
        p.propertyAddress AS property_propertyAddress,
        p.propertyType AS property_propertyType,
        fin.id AS financial_id,
        fin.totalQuotation AS financial_totalQuotation,
        fin.statusPayment AS financial_statusPayment
      FROM files f
      LEFT JOIN properties p ON f.propertyId = p.id
      LEFT JOIN financials fin ON f.financialId = fin.id
      WHERE f.clientId = ?
      ORDER BY f.createdAt DESC
    `, [clientId])

    // Transform files to include nested objects
    const files = filesData.map((f: any) => ({
      ...f,
      property: f.property_id ? {
        id: f.property_id,
        propertyAddress: f.property_propertyAddress,
        propertyType: f.property_propertyType
      } : null,
      financial: f.financial_id ? {
        id: f.financial_id,
        totalQuotation: f.financial_totalQuotation,
        statusPayment: f.financial_statusPayment
      } : null
    }))

    // Construct final client object
    const client = {
      ...clientData,
      company: clientData.company_name ? {
        name: clientData.company_name
      } : null,
      files
    }

    // Note: No activity logging for viewing clients
    // Only track update and delete actions

    return successResponse(client)
  } catch (error: any) {
    return handleApiError(error)
  }
}

/**
 * PUT /api/clients/[id]
 * Update an existing client
 */
export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // Require authentication
    const session = await requireAuth()
    const userRole = session.user.role
    const companyId = session.user.companyId ? parseInt(session.user.companyId as string) : null

    const { id } = await params;
    const clientId = parseInt(id)

    if (isNaN(clientId)) {
      return errorResponse("Invalid client ID", 400)
    }

    // Parse request body
    const body = await req.json()
    console.log('📝 Client Update Request:', { clientId, body })

    // Check if client exists (SuperAdmin can edit any, others restricted to their company)
    let existingClient
    if (userRole === 'SuperAdmin') {
      existingClient = await queryOne(`
        SELECT * FROM clients WHERE id = ?
      `, [clientId])
    } else {
      existingClient = await queryOne(`
        SELECT * FROM clients
        WHERE id = ? AND companyId = ?
      `, [clientId, companyId])
    }

    if (!existingClient) {
      return errorResponse("Client not found", 404)
    }

    // Ensure companyId cannot be changed (keep original company)
    body.companyId = existingClient.companyId

    // Validate input data (partial schema for updates)
    const validatedData = clientSchema.partial().parse(body)

    // Check for duplicate NRIC (if updating NRIC)
    if (validatedData.nric && validatedData.nric !== existingClient.nric) {
      const duplicate = await queryOne(`
        SELECT id FROM clients
        WHERE companyId = ? AND nric = ? AND id != ?
      `, [existingClient.companyId, validatedData.nric, clientId])

      if (duplicate) {
        return errorResponse("Client with this NRIC already exists", 409)
      }
    }

    // Build update query dynamically
    const updates: string[] = []
    const updateParams: any[] = []

    if (validatedData.name !== undefined) {
      updates.push('name = ?')
      updateParams.push(validatedData.name)
    }
    if (validatedData.nric !== undefined) {
      updates.push('nric = ?')
      updateParams.push(validatedData.nric || null)
    }
    if (validatedData.phone !== undefined) {
      updates.push('phone = ?')
      updateParams.push(validatedData.phone || null)
    }
    if (validatedData.email !== undefined) {
      updates.push('email = ?')
      updateParams.push(validatedData.email || null)
    }
    if (validatedData.address !== undefined) {
      updates.push('address = ?')
      updateParams.push(validatedData.address || null)
    }

    if (updates.length > 0) {
      updateParams.push(clientId)
      const updateSQL = `UPDATE clients SET ${updates.join(', ')} WHERE id = ?`
      console.log('🔄 Executing SQL:', updateSQL, updateParams)

      const result = await execute(updateSQL, updateParams)
      console.log('✅ Update result:', result)

      // Log activity for client update
      const userId = session.user.id ? parseInt(session.user.id as string) : null
      if (userId) {
        try {
          const { logActivity, ActivityActions, EntityTypes } = await import('@/lib/activity-logger')
          await logActivity(
            userId,
            ActivityActions.CLIENT_UPDATED,
            EntityTypes.CLIENT,
            clientId,
            `Updated client "${existingClient.name}"`,
            req
          )
        } catch (logError) {
          console.error("Error logging client update activity:", logError)
          // Don't fail the request if logging fails
        }
      }
    }

    // Fetch updated client with company info
    const updatedClientData = await queryOne(`
      SELECT
        c.*,
        comp.name AS company_name
      FROM clients c
      LEFT JOIN companies comp ON c.companyId = comp.id
      WHERE c.id = ?
    `, [clientId])

    const updatedClient = {
      ...updatedClientData,
      company: updatedClientData.company_name ? {
        name: updatedClientData.company_name
      } : null
    }

    // Log activity - Update client
    if (companyId && session.user.id) {
      logActivity({
        userId: parseInt(session.user.id as string),
        companyId,
        action: 'update',
        module: 'Clients',
        description: `Updated client: ${updatedClientData.name}`,
        ipAddress: req.headers.get('x-forwarded-for') || req.headers.get('x-real-ip') || null,
        userAgent: req.headers.get('user-agent') || null,
        metadata: {
          clientId: updatedClientData.id,
          clientName: updatedClientData.name,
          updatedFields: Object.keys(validatedData)
        },
      })
    }

    return successResponse(updatedClient, "Client updated successfully")
  } catch (error: any) {
    // Handle Zod validation errors
    if (error.name === "ZodError") {
      return errorResponse(
        error.errors.map((e: any) => e.message).join(", "),
        400
      )
    }

    return handleApiError(error)
  }
}

/**
 * DELETE /api/clients/[id]
 * Soft delete a client (moves to trash/history bin)
 */
export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // Require authentication
    const session = await requireAuth()
    const userRole = session.user.role
    const userId = session.user.id ? parseInt(session.user.id as string) : null
    const companyId = session.user.companyId ? parseInt(session.user.companyId as string) : null

    const { id } = await params;
    const clientId = parseInt(id)

    if (isNaN(clientId)) {
      return errorResponse("Invalid client ID", 400)
    }

    // Check if client exists (SuperAdmin can delete any, others restricted to their company)
    let existingClient
    if (userRole === 'SuperAdmin') {
      existingClient = await queryOne(`
        SELECT * FROM clients WHERE id = ?
      `, [clientId])
    } else {
      existingClient = await queryOne(`
        SELECT * FROM clients
        WHERE id = ? AND companyId = ?
      `, [clientId, companyId])
    }

    if (!existingClient) {
      return errorResponse("Client not found", 404)
    }

    // Check if already deleted
    if (existingClient.deletedAt) {
      return errorResponse("Client already deleted", 409)
    }

    // Only SuperAdmin, Admins, Managers, and PICs can delete clients
    if (!["SuperAdmin", "Admin", "Manager", "PIC"].includes(userRole)) {
      return errorResponse("Insufficient permissions to delete clients", 403)
    }

    // Count files before deletion for notification
    const filesCountResult = await queryOne(`
      SELECT COUNT(*) as count
      FROM files
      WHERE clientId = ? AND deletedAt IS NULL
    `, [clientId])
    const filesCount = filesCountResult?.count || 0

    // Soft delete client (set deletedAt and deletedBy)
    await execute(`
      UPDATE clients
      SET deletedAt = NOW(), deletedBy = ?
      WHERE id = ?
    `, [userId, clientId])

    // Also soft delete all files associated with this client
    await execute(`
      UPDATE files
      SET deletedAt = NOW(), deletedBy = ?
      WHERE clientId = ? AND deletedAt IS NULL
    `, [userId, clientId])

    // Log activity for client deletion
    if (userId) {
      try {
        const { logActivity, ActivityActions, EntityTypes } = await import('@/lib/activity-logger')
        await logActivity(
          userId,
          ActivityActions.CLIENT_DELETED,
          EntityTypes.CLIENT,
          clientId,
          `Deleted client "${existingClient.name}"${filesCount > 0 ? ` (with ${filesCount} file${filesCount > 1 ? 's' : ''})` : ''}`,
          req
        )
      } catch (logError) {
        console.error("Error logging client deletion activity:", logError)
        // Don't fail the request if logging fails
      }
    }

    // Send notification to the user who deleted (confirmation notification)
    if (userId) {
      try {
        await notifyClientDeletion(
          userId,
          clientId,
          existingClient.name,
          filesCount,
          existingClient.companyId
        )
      } catch (notifError) {
        console.error("Error sending deletion notification:", notifError)
        // Don't fail the request if notification fails
      }
    }

    // Log activity - Delete client
    if (companyId && userId) {
      logActivity({
        userId,
        companyId,
        action: 'delete',
        module: 'Clients',
        description: `Deleted client: ${existingClient.name} (${filesCount} files moved to history)`,
        ipAddress: req.headers.get('x-forwarded-for') || req.headers.get('x-real-ip') || null,
        userAgent: req.headers.get('user-agent') || null,
        metadata: {
          clientId: existingClient.id,
          clientName: existingClient.name,
          filesCount
        },
      })
    }

    return successResponse(null, "Client and associated files moved to history bin")
  } catch (error: any) {
    return handleApiError(error)
  }
}
