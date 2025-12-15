/**
 * Front Desk RBAC Rules
 * Security boundaries for Front Desk role
 */

import { Session } from "next-auth"

export function isFrontDesk(session: Session | null): boolean {
  return session?.user?.role === "User" &&
         session?.user?.department === "Front Desk"
}

export function canEditFileMetadata(session: Session | null): boolean {
  return isFrontDesk(session)
}

export function canImportCSV(session: Session | null): boolean {
  return isFrontDesk(session)
}

export function canExportCSV(session: Session | null): boolean {
  return isFrontDesk(session)
}

export function canDeleteFile(session: Session | null): boolean {
  // Front Desk CANNOT delete files
  return false
}

export function canEditFinancialData(session: Session | null): boolean {
  // Front Desk CANNOT edit financial data
  return false
}

export function canReassignPIC(session: Session | null): boolean {
  // Front Desk CANNOT reassign files
  return false
}

export const FRONT_DESK_PERMISSIONS = {
  canView: true,
  canCreate: true,
  canEditMetadata: true,
  canDelete: false,
  canEditFinancial: false,
  canReassignPIC: false,
  canImport: true,
  canExport: true,
  canViewDashboard: true,
}
