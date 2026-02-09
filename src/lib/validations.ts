/**
 * Validation Schemas using Zod
 * Reusable validation rules for forms and API endpoints
 */

import { z } from "zod"

// ============================================
// CLIENT VALIDATION
// ============================================

export const clientSchema = z.object({
  name: z.string().min(1, "Client name is required"),
  nric: z.string().optional(),
  phone: z.string().optional(),
  email: z.string().email("Invalid email format").optional().or(z.literal("")),
  address: z.string().optional(),
  companyId: z.number().positive("Company ID is required"),
})

export type ClientSchema = z.infer<typeof clientSchema>

// ============================================
// PROPERTY VALIDATION
// ============================================

export const propertySchema = z.object({
  propertyAddress: z.string().optional(),
  propertyType: z.string().optional(),
  developerName: z.string().optional(),
  unitNo: z.string().optional(),
  purchasePrice: z.number().positive().optional(),
  loanAmount: z.number().positive().optional(),
  projectName: z.string().optional(),
  title: z.string().optional(),
})

export type PropertySchema = z.infer<typeof propertySchema>

// ============================================
// FINANCIAL VALIDATION
// ============================================

export const financialSchema = z.object({
  totalQuotation: z.number().nonnegative().optional(),
  legalFees: z.number().nonnegative().optional(),
  subsidiaryFees: z.number().nonnegative().optional(),
  disbursement: z.number().nonnegative().optional(),
  sst: z.number().nonnegative().optional(),
  stampDuty: z.number().nonnegative().optional(),
  paidToDate: z.number().nonnegative().optional(),
  balanceUnpaid: z.number().nonnegative().optional(),
  statusPayment: z.enum(["Paid", "Partially Paid", "Unpaid", "Overdue", "Cancelled"]).optional(),
  remarks: z.string().optional(),
})

export type FinancialSchema = z.infer<typeof financialSchema>

// ============================================
// FILE VALIDATION
// ============================================

export const fileSchema = z.object({
  refNumber: z.string().min(1, "Reference number is required"),
  pic: z.string().optional(), // Legacy: PIC name as string
  picId: z.number().positive().optional(), // New: PIC user ID
  fileType: z.enum(["SPA", "LOAN", "POT", "POC", "Litigation", "Developer"]),
  dof: z.string().or(z.date()).optional(),
  handoverDate: z.string().or(z.date()).optional(),
  fileStatus: z.string().optional(),
  fileFrom: z.string().optional(),
  internalIntroducer: z.string().optional(),
  typeOfCase: z.string().optional(),
  pairingFile: z.string().optional(),
  year: z.number().int().min(2000).max(2100).optional(),
  department: z.enum(["Marketing", "Conveyancing", "Litigation", "Accounts", "HR"]).optional(),
  clientId: z.number().positive("Client is required"),
  propertyId: z.number().positive().optional(),
  financialId: z.number().positive().optional(),
})

export type FileSchema = z.infer<typeof fileSchema>

// ============================================
// FILE STAGE VALIDATION
// ============================================

export const fileStageSchema = z.object({
  fileId: z.number().positive("File ID is required"),
  stageId: z.number().positive("Stage ID is required"),
  date: z.string().or(z.date()).optional(),
  remarks: z.string().optional(),
  status: z.enum(["Pending", "Completed", "Overdue", "In Progress"]).optional(),
})

export type FileStageSchema = z.infer<typeof fileStageSchema>

// ============================================
// STAGE MASTER VALIDATION
// ============================================

export const stageMasterSchema = z.object({
  stageCode: z.string().min(1, "Stage code is required"),
  stageName: z.string().min(1, "Stage name is required"),
  stageDescription: z.string().optional(),
  category: z.enum(["CONVEYANCING", "POT_POC", "SMALL_ESTATE", "ORDER_FOR_SALE", "LETTER_OF_DEMAND", "LITIGATION"]),
  sequenceOrder: z.number().int().positive(),
})

export type StageMasterSchema = z.infer<typeof stageMasterSchema>

// ============================================
// USER VALIDATION
// ============================================

export const userSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  name: z.string().min(1, "Name is required"),
  role: z.enum(["SuperAdmin", "Admin", "Partner", "Manager", "PIC", "User"]),
  department: z.enum(["Marketing", "Conveyancing", "Litigation", "Accounts", "HR"]),
  companyId: z.number().positive("Company ID is required"),
})

export const userUpdateSchema = userSchema.partial().omit({ password: true })

export const passwordChangeSchema = z.object({
  currentPassword: z.string().min(1, "Current password is required"),
  newPassword: z.string().min(8, "New password must be at least 8 characters"),
  confirmPassword: z.string().min(1, "Please confirm your password"),
}).refine((data) => data.newPassword === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
})

export type UserSchema = z.infer<typeof userSchema>
export type UserUpdateSchema = z.infer<typeof userUpdateSchema>
export type PasswordChangeSchema = z.infer<typeof passwordChangeSchema>

// ============================================
// LOGIN VALIDATION
// ============================================

export const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(1, "Password is required"),
})

export type LoginSchema = z.infer<typeof loginSchema>

// ============================================
// SEARCH & FILTER VALIDATION
// ============================================

export const paginationSchema = z.object({
  page: z.number().int().positive().default(1),
  limit: z.number().int().positive().max(100).default(20),
})

export const fileFiltersSchema = z.object({
  fileType: z.enum(["SPA", "LOAN", "POT", "POC", "Litigation", "Developer"]).optional(),
  fileStatus: z.string().optional(),
  department: z.enum(["Marketing", "Conveyancing", "Litigation", "Accounts", "HR"]).optional(),
  search: z.string().optional(),
  dateFrom: z.string().or(z.date()).optional(),
  dateTo: z.string().or(z.date()).optional(),
})

export type PaginationSchema = z.infer<typeof paginationSchema>
export type FileFiltersSchema = z.infer<typeof fileFiltersSchema>
