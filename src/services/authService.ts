/**
 * authService.ts — Client service for Staff Authentication and Directory
 * Communicates with backend /api/auth endpoints backed by SQLite staff_users table.
 */
import type { StaffUser } from '../components/auth/StaffLoginScreen';

const BASE_URL = '/api/auth';

export interface LoginResult {
  success: boolean;
  user?: StaffUser;
  error?: string;
  isRegistered?: boolean;
  requiresSignUp?: boolean;
}

export interface RegisterPayload {
  name: string;
  username: string;
  staffId: string;
  email: string;
  password: string;
  department: string;
  qualification: string;
  experience: string;
  position: string;
  collegeIdNumber?: string;
  avatarUrl?: string;
}

export interface RegisterResult {
  success: boolean;
  user?: StaffUser;
  error?: string;
  message?: string;
}

async function parseJsonResponse(res: Response): Promise<any> {
  try {
    const text = await res.text();
    return text ? JSON.parse(text) : null;
  } catch {
    return null;
  }
}

export const authService = {
  /**
   * Log in a registered staff member.
   * If account is not registered, returns requiresSignUp: true and descriptive notification.
   */
  async login(identifier: string, password: string): Promise<LoginResult> {
    try {
      const res = await fetch(`${BASE_URL}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier, password }),
      });

      const data = await parseJsonResponse(res);

      if (!res.ok) {
        if (!data) {
          const isProxyError = res.status === 502 || res.status === 503 || res.status === 504;
          return {
            success: false,
            error: isProxyError
              ? 'Could not connect to Flask backend server on port 5000. Please ensure the backend is running.'
              : `Authentication server returned status ${res.status}.`,
          };
        }
        return {
          success: false,
          error: data.message || data.error || 'Sign in failed.',
          isRegistered: data.is_registered ?? false,
          requiresSignUp: Boolean(data.requires_signup || res.status === 404),
        };
      }

      return {
        success: true,
        user: data.user,
      };
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Network error connecting to backend.';
      return {
        success: false,
        error: `Could not connect to authentication server: ${msg}`,
      };
    }
  },

  /**
   * Register a new teacher and persist into SQLite database.
   */
  async register(payload: RegisterPayload): Promise<RegisterResult> {
    try {
      const res = await fetch(`${BASE_URL}/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await parseJsonResponse(res);

      if (!res.ok) {
        return {
          success: false,
          error: data?.error || (res.status === 502 ? 'Backend server unreachable. Ensure Flask backend is running on port 5000.' : 'Registration failed.'),
        };
      }

      return {
        success: true,
        user: data?.user,
        message: data?.message,
      };
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Network error connecting to backend.';
      return {
        success: false,
        error: `Could not connect to registration server: ${msg}`,
      };
    }
  },

  /**
   * Fetch all registered staff members from SQLite database.
   */
  async getAllStaff(): Promise<StaffUser[]> {
    try {
      const res = await fetch(`${BASE_URL}/staff`);
      if (!res.ok) return [];
      const data = await parseJsonResponse(res);
      return Array.isArray(data) ? data : [];
    } catch {
      return [];
    }
  },

  /**
   * Update staff profile details in SQLite database.
   */
  async updateStaffProfile(userId: number, payload: Partial<StaffUser>): Promise<{ success: boolean; user?: StaffUser; error?: string }> {
    try {
      const res = await fetch(`${BASE_URL}/staff/${userId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await parseJsonResponse(res);
      if (!res.ok) {
        return { success: false, error: data?.error || 'Failed to update profile.' };
      }
      return { success: true, user: data?.user };
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Network error';
      return { success: false, error: msg };
    }
  },

  /**
   * Change password for a staff member.
   */
  async changePassword(emailOrStaffId: string, currentPassword: string, newPassword: string): Promise<{ success: boolean; error?: string }> {
    try {
      const res = await fetch(`${BASE_URL}/change-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier: emailOrStaffId, currentPassword, newPassword }),
      });
      const data = await parseJsonResponse(res);
      if (!res.ok) {
        return { success: false, error: data?.error || 'Failed to update password.' };
      }
      return { success: true };
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Network error';
      return { success: false, error: msg };
    }
  },

  /**
   * Request password reset (verifies staff exists in registry).
   */
  async requestResetPassword(identifier: string): Promise<{ success: boolean; message?: string; error?: string; requiresSignUp?: boolean }> {
    try {
      const res = await fetch(`${BASE_URL}/reset-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier }),
      });
      const data = await parseJsonResponse(res);
      if (!res.ok) {
        return {
          success: false,
          error: data?.message || data?.error || 'Failed to request reset.',
          requiresSignUp: Boolean(data?.requires_signup || res.status === 404),
        };
      }
      return { success: true, message: data?.message };
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Network error';
      return { success: false, error: msg };
    }
  },
};
