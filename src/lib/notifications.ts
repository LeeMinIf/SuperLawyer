/**
 * Notification Helper Functions
 * Utilities for creating and managing notifications
 */

import { insert } from "@/lib/db"

export interface CreateNotificationParams {
  userId: number
  type: string
  title: string
  message: string
  relatedEntityType?: string
  relatedEntityId?: number
  createdBy?: number
  companyId: number
}

/**
 * Create a notification for a user
 */
export async function createNotification(params: CreateNotificationParams): Promise<number> {
  const {
    userId,
    type,
    title,
    message,
    relatedEntityType,
    relatedEntityId,
    createdBy,
    companyId
  } = params

  try {
    const notificationId = await insert(`
      INSERT INTO notifications
      (userId, type, title, message, relatedEntityType, relatedEntityId, createdBy, companyId)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      userId,
      type,
      title,
      message,
      relatedEntityType || null,
      relatedEntityId || null,
      createdBy || null,
      companyId
    ])

    return notificationId
  } catch (error) {
    console.error("[Notification] Error creating notification:", error)
    throw error
  }
}

/**
 * Notify PIC about new file assignment
 */
export async function notifyFileAssignment(
  picId: number,
  fileId: number,
  fileRefNumber: string,
  clientName: string,
  companyId: number,
  assignedBy: number
): Promise<void> {
  await createNotification({
    userId: picId,
    type: 'new_assignment',
    title: 'New File Assigned',
    message: `You have been assigned a new file: ${fileRefNumber} for client ${clientName}`,
    relatedEntityType: 'file',
    relatedEntityId: fileId,
    createdBy: assignedBy,
    companyId
  })
}

/**
 * Notify user about client deletion (self-notification for confirmation)
 */
export async function notifyClientDeletion(
  userId: number,
  clientId: number,
  clientName: string,
  filesCount: number,
  companyId: number
): Promise<void> {
  await createNotification({
    userId: userId,
    type: 'client_deleted',
    title: 'Client Deleted',
    message: `You deleted client "${clientName}"${filesCount > 0 ? ` with ${filesCount} file${filesCount > 1 ? 's' : ''}` : ''}. You can restore it from the History Bin.`,
    relatedEntityType: 'client',
    relatedEntityId: clientId,
    createdBy: userId,
    companyId
  })
}

/**
 * Notify user about file deletion (self-notification for confirmation)
 */
export async function notifyFileDeletion(
  userId: number,
  fileId: number,
  fileRefNumber: string,
  companyId: number
): Promise<void> {
  await createNotification({
    userId: userId,
    type: 'file_deleted',
    title: 'File Deleted',
    message: `You deleted file "${fileRefNumber}". You can restore it from the History Bin.`,
    relatedEntityType: 'file',
    relatedEntityId: fileId,
    createdBy: userId,
    companyId
  })
}

/**
 * Notify user about client restoration (self-notification for confirmation)
 */
export async function notifyClientRestoration(
  userId: number,
  clientId: number,
  clientName: string,
  filesCount: number,
  companyId: number
): Promise<void> {
  await createNotification({
    userId: userId,
    type: 'client_restored',
    title: 'Client Restored',
    message: `You restored client "${clientName}"${filesCount > 0 ? ` with ${filesCount} file${filesCount > 1 ? 's' : ''}` : ''}.`,
    relatedEntityType: 'client',
    relatedEntityId: clientId,
    createdBy: userId,
    companyId
  })
}

/**
 * Notify Manager Convey about new stage submission from PIC
 */
export async function notifyStageSubmission(
  managerId: number,
  fileId: number,
  fileRefNumber: string,
  stageName: string,
  submittedByName: string,
  companyId: number,
  submittedById: number
): Promise<void> {
  await createNotification({
    userId: managerId,
    type: 'stage_submitted',
    title: 'Stage Submitted for Approval',
    message: `${submittedByName} submitted "${stageName}" for file ${fileRefNumber}`,
    relatedEntityType: 'file',
    relatedEntityId: fileId,
    createdBy: submittedById,
    companyId
  })
}

/**
 * Notify PIC about stage approval
 */
export async function notifyStageApproval(
  picId: number,
  fileId: number,
  fileRefNumber: string,
  stageName: string,
  approvedByName: string,
  companyId: number,
  approvedById: number
): Promise<void> {
  await createNotification({
    userId: picId,
    type: 'stage_approved',
    title: 'Stage Approved',
    message: `${approvedByName} approved "${stageName}" for file ${fileRefNumber}. You can now complete the stage.`,
    relatedEntityType: 'file',
    relatedEntityId: fileId,
    createdBy: approvedById,
    companyId
  })
}

/**
 * Notify PIC about stage rejection
 */
export async function notifyStageRejection(
  picId: number,
  fileId: number,
  fileRefNumber: string,
  stageName: string,
  rejectedByName: string,
  rejectionReason: string,
  companyId: number,
  rejectedById: number
): Promise<void> {
  await createNotification({
    userId: picId,
    type: 'stage_rejected',
    title: 'Stage Submission Rejected',
    message: `${rejectedByName} rejected "${stageName}" for file ${fileRefNumber}. Reason: ${rejectionReason}`,
    relatedEntityType: 'file',
    relatedEntityId: fileId,
    createdBy: rejectedById,
    companyId
  })
}
