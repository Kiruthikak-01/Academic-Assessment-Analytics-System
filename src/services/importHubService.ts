/**
 * importHubService.ts — API client for Assessment Import Hub
 * Member 2: Excel Ingestion Module
 * All requests go through the Vite proxy → Flask on port 5000
 */
import type {
  ClassSession,
  ClassStudent,
  CreateSessionPayload,
  ColumnMapping,
  UploadPreviewResponse,
  ValidationReport,
  ImportResult,
  AssessmentStatusMap,
  ValidatedDataResponse,
  AssessmentType,
  StoredRecord,
  StoredRecordsResponse,
} from '../types/importHub';

const BASE = '/api';

async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(url, options);
  let data: any = null;
  try {
    const text = await res.text();
    data = text ? JSON.parse(text) : null;
  } catch {
    data = null;
  }
  if (!res.ok) {
    const errorMsg =
      data?.error ||
      data?.message ||
      (res.status === 502 || res.status === 504
        ? 'Could not connect to Flask backend server on port 5000.'
        : `Request failed: ${res.status}`);
    throw new Error(errorMsg);
  }
  return data as T;
}

// ─── Class Sessions ───────────────────────────────────────────────────────────

export const importHubService = {
  // Get all class sessions
  async getSessions(): Promise<ClassSession[]> {
    return request<ClassSession[]>(`${BASE}/class/sessions`);
  },

  // Create a class session (or get existing)
  async createSession(payload: CreateSessionPayload): Promise<ClassSession> {
    return request<ClassSession>(`${BASE}/class/sessions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
  },

  // Get students for a session
  async getStudents(sessionId: number): Promise<ClassStudent[]> {
    return request<ClassStudent[]>(`${BASE}/class/sessions/${sessionId}/students`);
  },

  // ─── File Upload ───────────────────────────────────────────────────────────

  // Step 1: Upload Excel file and get preview + columns
  async uploadFile(
    file: File,
    sessionId: number,
    assessmentType: AssessmentType
  ): Promise<UploadPreviewResponse> {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('session_id', String(sessionId));
    formData.append('assessment_type', assessmentType);
    return request<UploadPreviewResponse>(`${BASE}/import/upload`, {
      method: 'POST',
      body: formData,
    });
  },

  // Step 2: Validate with column mapping
  async validateData(
    uploadId: number,
    columnMapping: ColumnMapping
  ): Promise<ValidationReport> {
    return request<ValidationReport>(`${BASE}/import/validate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ upload_id: uploadId, column_mapping: columnMapping }),
    });
  },

  // Step 3: Confirm import (save to DB)
  async confirmImport(
    uploadId: number,
    columnMapping: ColumnMapping,
    forceReplace = false
  ): Promise<ImportResult> {
    return request<ImportResult>(`${BASE}/import/confirm`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        upload_id: uploadId,
        column_mapping: columnMapping,
        force_replace: forceReplace,
      }),
    });
  },

  // Get upload status for all assessment types
  async getStatus(sessionId: number): Promise<AssessmentStatusMap> {
    return request<AssessmentStatusMap>(
      `${BASE}/import/status?session_id=${sessionId}`
    );
  },

  // ─── Member 3 API ──────────────────────────────────────────────────────────

  async getValidatedData(
    sessionId: number,
    assessmentType?: AssessmentType
  ): Promise<ValidatedDataResponse> {
    const url = assessmentType
      ? `${BASE}/import/validated-data?session_id=${sessionId}&assessment_type=${assessmentType}`
      : `${BASE}/import/validated-data?session_id=${sessionId}`;
    return request<ValidatedDataResponse>(url);
  },

  // Upload history for a session
  async getUploadHistory(sessionId: number) {
    return request<unknown[]>(`${BASE}/import/upload-history?session_id=${sessionId}`);
  },

  // View stored records
  async getStoredRecords(sessionId: number, assessmentType: AssessmentType) {
    return request<StoredRecordsResponse>(
      `${BASE}/import/records?session_id=${sessionId}&assessment_type=${assessmentType}`
    );
  },

  // Edit & update stored records
  async updateStoredRecords(sessionId: number, assessmentType: AssessmentType, records: StoredRecord[]) {
    return request<{ success: boolean; message: string; updated_count: number }>(
      `${BASE}/import/records`,
      {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ session_id: sessionId, assessment_type: assessmentType, records }),
      }
    );
  },
};
