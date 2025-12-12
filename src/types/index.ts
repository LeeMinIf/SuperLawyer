// Database entity types for Super Lawyer System

export interface Client {
  id: number;
  name: string;
  nric?: string;
  phone?: string;
  address?: string;
  created_at?: Date;
  updated_at?: Date;
}

export interface Property {
  id: number;
  property_address?: string;
  property_type?: string;
  developer_name?: string;
  unit_no?: string;
  purchase_price?: number;
  loan_amount?: number;
  project_name?: string;
  title?: string;
  created_at?: Date;
  updated_at?: Date;
}

export interface Financial {
  id: number;
  total_quotation?: number;
  legal_fees?: number;
  subsidiary_fees?: number;
  disbursement?: number;
  sst?: number;
  stamp_duty?: number;
  paid_to_date?: number;
  balance_unpaid?: number;
  status_payment?: string;
  remarks?: string;
  created_at?: Date;
  updated_at?: Date;
}

export type FileType = 'SPA' | 'LOAN' | 'POT' | 'POC' | 'Litigation' | 'Developer';
export type Department = 'Marketing' | 'CO TAT' | 'POT/POC' | 'Civil' | 'Syariah' | 'Litigation' | 'Accounts' | 'HR' | 'Front Desk';

export interface File {
  id: number;
  ref_number: string;
  pic?: string;
  file_type: FileType;
  dof?: Date; // Date of file opening
  handover_date?: Date;
  file_status?: string;
  file_from?: string;
  internal_introducer?: string;
  type_of_case?: string;
  pairing_file?: string;
  client_id?: number;
  property_id?: number;
  financial_id?: number;
  year?: number;
  source_sheet?: string;
  department?: Department;
  created_at?: Date;
  updated_at?: Date;

  // Relations
  client?: Client;
  property?: Property;
  financial?: Financial;
  stages?: FileStage[];
}

export type StageCategory = 'SE' | 'OFS' | 'LOD' | 'POT' | 'TAT';

export interface StageMaster {
  id: number;
  stage_code: string;
  stage_name: string;
  stage_description?: string;
  category: StageCategory;
  sequence_order?: number;
  created_at?: Date;
  updated_at?: Date;
}

export interface FileStage {
  id: number;
  file_id: number;
  stage_id: number;
  date?: Date;
  remarks?: string;
  status?: string;
  created_at?: Date;
  updated_at?: Date;

  // Relations
  file?: File;
  stage?: StageMaster;
}

export type UserRole = 'Admin' | 'Marketing' | 'CO TAT' | 'POT/POC' | 'Litigation' | 'Accounts' | 'HR' | 'Front Desk' | 'User' | 'Manager';

export interface User {
  id: number;
  username: string;
  email: string;
  password_hash?: string;
  full_name: string;
  role: UserRole;
  department: Department;
  is_active: boolean;
  created_at?: Date;
  updated_at?: Date;
  last_login?: Date;
}

// API Response types
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

// Filter and search types
export interface FileFilters {
  file_type?: FileType;
  department?: Department;
  file_status?: string;
  pic?: string;
  year?: number;
  date_from?: Date;
  date_to?: Date;
  search?: string;
}

export interface DashboardStats {
  total_files: number;
  active_files: number;
  completed_files: number;
  total_clients: number;
  total_revenue: number;
  outstanding_payments: number;
  tat_compliance_rate: number;
}

// Permission types
export interface Permission {
  view_clients: boolean;
  edit_clients: boolean;
  view_financial: boolean;
  edit_financial: boolean;
  update_stages: boolean;
  assign_files: boolean;
  view_all_files: boolean;
  manage_users: boolean;
}
