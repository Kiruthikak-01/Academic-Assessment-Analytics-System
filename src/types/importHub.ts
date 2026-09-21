// Types for Assessment Import Hub — Member 2 Module

export type AssessmentType = 'M1' | 'M2' | 'Assignment' | 'EndSem' | 'Feedback';

export type UploadStatus =
  | 'not_uploaded'
  | 'uploading'
  | 'uploaded'
  | 'validating'
  | 'validated'
  | 'validation_failed'
  | 'confirming'
  | 'replaced'
  | 'error';

export interface SheetInfo {
  name: string;
  rowCount: number;
}

export interface ClassSession {
  id: number;
  subject_code: string;
  subject_name: string;
  academic_year: string;
  student_year: number;
  section: string;
  department: string;
  faculty_name: string;
  created_at: string;
}

export interface ClassStudent {
  register_no: string;
  student_name: string;
}

export interface CreateSessionPayload {
  subject_code: string;
  subject_name: string;
  academic_year: string;
  student_year: number;
  section: string;
  department?: string;
  faculty_name?: string;
  students: ClassStudent[];
}

// Column mapping: excel column name → system field name
// System fields: register_no, co1_obtained, co1_allocated, co1_response, ...
export type ColumnMapping = Record<string, string>;

export interface UploadPreviewResponse {
  upload_id: number;
  filename: string;
  total_rows: number;
  columns: string[];
  suggested_mapping: ColumnMapping;
  preview: Record<string, string>[];
  assessment_type: AssessmentType;
  session_id: number;
}

export interface ValidationIssue {
  issue_type: 'ERROR' | 'WARNING' | 'INFO';
  code: string;
  message: string;
  register_no?: string;
  co?: string;
  row_index?: number;
  field?: string;
}

export interface ValidationReport {
  is_valid: boolean;
  total_rows: number;
  valid_rows: number;
  error_count: number;
  warning_count: number;
  issues: ValidationIssue[];
  valid_register_nos: string[];
}

export interface ImportResult {
  success: boolean;
  message: string;
  record_count: number;
  upload_id: number;
  status: UploadStatus;
  needs_confirmation?: boolean;
  existing_upload_id?: number;
  validation_report?: ValidationReport;
}

export interface AssessmentStatusEntry {
  assessment_type: AssessmentType;
  status: UploadStatus;
  current_upload_id?: number;
  last_updated?: string;
  original_filename?: string;
  total_rows?: number;
  valid_rows?: number;
  error_count?: number;
  warning_count?: number;
  uploaded_at?: string;
}

export type AssessmentStatusMap = Record<AssessmentType, AssessmentStatusEntry>;

export type StoredRecord = Record<string, any>;

export interface StoredRecordsResponse {
  session: ClassSession;
  assessment_type: AssessmentType;
  records: StoredRecord[];
  total_students: number;
}

export interface EditValidationIssue {
  register_no?: string;
  field?: string;
  problem: string;
}

// Member 3 API response
export interface ValidatedRecord {
  register_no: string;
  co: string;
  marks_obtained: number;
  marks_allocated: number;
}

export interface FeedbackRecord {
  register_no: string;
  co: string;
  response: 1 | 2 | 3;
}

export interface ValidatedDataResponse {
  subject_code: string;
  subject_name: string;
  academic_year: string;
  student_year: number;
  section: string;
  session_id: number;
  assessment_records: Record<string, ValidatedRecord[]>;
  feedback_records: FeedbackRecord[];
  data_ready_for_member3: boolean;
}

// UI state for the upload panel
export interface UploadPanelState {
  assessmentType: AssessmentType;
  file: File | null;
  uploadId: number | null;
  columns: string[];
  columnMapping: ColumnMapping;
  preview: Record<string, string>[];
  validationReport: ValidationReport | null;
  status: UploadStatus;
  errorMessage: string | null;
  totalRows: number;
  filename: string | null;
}
