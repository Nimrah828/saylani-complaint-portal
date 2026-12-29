import type {
  AdminDashboardData,
  AdminReportData,
  AuthSetupStatus,
  ComplaintCategory,
  ComplaintPriority,
  ComplaintRecord,
  ComplaintStatus,
  StudentDashboardData,
  StudentSummary,
  UserProfile,
  UserRole,
} from '../types.ts';
import { localStore } from './localStore.ts';

let authToken: string | null = null;
let usingLocalFallback = false;

export function setAuthToken(token: string | null): void {
  authToken = token;
  if (!token) {
    localStore.clearSession();
  }
}

export function getAuthToken(): string | null {
  return authToken;
}

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

async function request<T>(
  url: string,
  options: RequestInit = {},
  fallback?: () => T | Promise<T>,
): Promise<T> {
  if (usingLocalFallback && fallback) {
    return fallback();
  }

  const headers = new Headers(options.headers);
  if (authToken) {
    headers.set('Authorization', `Bearer ${authToken}`);
  }
  if (options.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  let response: Response;
  try {
    response = await fetch(url, { ...options, headers });
  } catch (err) {
    if (fallback) {
      usingLocalFallback = true;
      return fallback();
    }
    throw err;
  }

  const contentType = response.headers.get('content-type') ?? '';
  const isJson = contentType.includes('application/json');

  // Static hosts like Netlify return HTML 404 (or HTML 200 SPA fallback) for /api/*
  if (!isJson && (response.status === 404 || response.status === 405 || response.ok)) {
    if (fallback) {
      usingLocalFallback = true;
      return fallback();
    }
  }

  const text = await response.text();
  let payload: Record<string, unknown> = {};
  if (text && isJson) {
    try {
      payload = JSON.parse(text) as Record<string, unknown>;
    } catch {
      payload = {};
    }
  }

  if (!response.ok) {
    const message =
      typeof payload.error === 'string'
        ? payload.error
        : `Request failed with status ${response.status}`;
    throw new ApiError(message, response.status);
  }

  return payload as T;
}

export const api = {
  getSetupStatus(): Promise<AuthSetupStatus> {
    return request<AuthSetupStatus>('/api/auth/setup-status', {}, () =>
      localStore.getSetupStatus(),
    );
  },

  registerStudent(input: {
    name: string;
    email: string;
    password: string;
    rollNumber: string;
    campus: string;
    department: string;
    phone: string;
  }): Promise<{ user: UserProfile; token: string }> {
    return request(
      '/api/auth/register',
      {
        method: 'POST',
        body: JSON.stringify(input),
      },
      () => localStore.registerStudent(input),
    );
  },

  bootstrapAdmin(input: {
    name: string;
    email: string;
    password: string;
    campus: string;
    phone: string;
  }): Promise<{ user: UserProfile; token: string }> {
    return request(
      '/api/auth/bootstrap-admin',
      {
        method: 'POST',
        body: JSON.stringify(input),
      },
      () => localStore.bootstrapAdmin(input),
    );
  },

  login(input: {
    email: string;
    password: string;
    role: UserRole;
  }): Promise<{ user: UserProfile; token: string }> {
    return request(
      '/api/auth/login',
      {
        method: 'POST',
        body: JSON.stringify(input),
      },
      () => localStore.login(input),
    );
  },

  getMe(): Promise<{ user: UserProfile }> {
    return request('/api/auth/me', {}, () => localStore.getMe());
  },

  updateProfile(input: {
    name: string;
    rollNumber: string;
    campus: string;
    department: string;
    phone: string;
  }): Promise<{ user: UserProfile }> {
    return request(
      '/api/profile',
      {
        method: 'PATCH',
        body: JSON.stringify(input),
      },
      () => localStore.updateProfile(input),
    );
  },

  getStudentDashboard(): Promise<StudentDashboardData> {
    return request('/api/dashboard/student', {}, () => localStore.getStudentDashboard());
  },

  getAdminDashboard(): Promise<AdminDashboardData> {
    return request('/api/dashboard/admin', {}, () => localStore.getAdminDashboard());
  },

  getComplaints(params?: {
    search?: string;
    category?: string;
    status?: string;
    priority?: string;
  }): Promise<{ complaints: ComplaintRecord[] }> {
    const query = new URLSearchParams();
    if (params?.search) query.set('search', params.search);
    if (params?.category && params.category !== 'All') query.set('category', params.category);
    if (params?.status && params.status !== 'All') query.set('status', params.status);
    if (params?.priority && params.priority !== 'All') query.set('priority', params.priority);
    const qs = query.toString();
    return request(`/api/complaints${qs ? `?${qs}` : ''}`, {}, () =>
      localStore.getComplaints(params),
    );
  },

  getComplaint(id: string): Promise<{ complaint: ComplaintRecord }> {
    return request(`/api/complaints/${encodeURIComponent(id)}`, {}, () =>
      localStore.getComplaint(id),
    );
  },

  createComplaint(input: {
    title: string;
    studentName: string;
    email: string;
    category: ComplaintCategory;
    priority: ComplaintPriority;
    description: string;
  }): Promise<{ complaint: ComplaintRecord }> {
    return request(
      '/api/complaints',
      {
        method: 'POST',
        body: JSON.stringify(input),
      },
      () => localStore.createComplaint(input),
    );
  },

  updateComplaintStatus(
    id: string,
    input: { status: ComplaintStatus; adminNote: string },
  ): Promise<{ complaint: ComplaintRecord }> {
    return request(
      `/api/complaints/${encodeURIComponent(id)}/status`,
      {
        method: 'PATCH',
        body: JSON.stringify(input),
      },
      () => localStore.updateComplaintStatus(id, input),
    );
  },

  deleteComplaint(id: string): Promise<{ deleted: boolean; id: string }> {
    return request(
      `/api/complaints/${encodeURIComponent(id)}`,
      {
        method: 'DELETE',
      },
      () => localStore.deleteComplaint(id),
    );
  },

  getStudents(search?: string): Promise<{ students: StudentSummary[] }> {
    const qs = search && search.trim() ? `?search=${encodeURIComponent(search.trim())}` : '';
    return request(`/api/admin/students${qs}`, {}, () => localStore.getStudents(search));
  },

  setStudentActiveStatus(id: string, isActive: boolean): Promise<{ student: UserProfile }> {
    return request(
      `/api/admin/students/${encodeURIComponent(id)}/status`,
      {
        method: 'PATCH',
        body: JSON.stringify({ isActive }),
      },
      () => localStore.setStudentActiveStatus(id, isActive),
    );
  },

  deleteStudent(id: string): Promise<{ deleted: boolean; id: string }> {
    return request(
      `/api/admin/students/${encodeURIComponent(id)}`,
      {
        method: 'DELETE',
      },
      () => localStore.deleteStudent(id),
    );
  },

  getAdminReports(): Promise<AdminReportData> {
    return request('/api/admin/reports', {}, () => localStore.getAdminReports());
  },
};

export function formatShortDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString('en-US', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function formatDateTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleString('en-US', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatDurationHours(hours: number): string {
  if (hours <= 0) return '—';
  if (hours < 24) return `${hours} hrs`;
  const days = Math.round((hours / 24) * 10) / 10;
  return `${days} days`;
}
