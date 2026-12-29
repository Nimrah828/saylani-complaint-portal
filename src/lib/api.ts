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

let authToken: string | null = null;

export function setAuthToken(token: string | null): void {
  authToken = token;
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

async function request<T>(url: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers);
  if (authToken) {
    headers.set('Authorization', `Bearer ${authToken}`);
  }
  if (options.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const response = await fetch(url, { ...options, headers });
  const text = await response.text();
  let payload: Record<string, unknown> = {};
  if (text) {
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
    return request<AuthSetupStatus>('/api/auth/setup-status');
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
    return request('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(input),
    });
  },

  bootstrapAdmin(input: {
    name: string;
    email: string;
    password: string;
    campus: string;
    phone: string;
  }): Promise<{ user: UserProfile; token: string }> {
    return request('/api/auth/bootstrap-admin', {
      method: 'POST',
      body: JSON.stringify(input),
    });
  },

  login(input: {
    email: string;
    password: string;
    role: UserRole;
  }): Promise<{ user: UserProfile; token: string }> {
    return request('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify(input),
    });
  },

  getMe(): Promise<{ user: UserProfile }> {
    return request('/api/auth/me');
  },

  updateProfile(input: {
    name: string;
    rollNumber: string;
    campus: string;
    department: string;
    phone: string;
  }): Promise<{ user: UserProfile }> {
    return request('/api/profile', {
      method: 'PATCH',
      body: JSON.stringify(input),
    });
  },

  getStudentDashboard(): Promise<StudentDashboardData> {
    return request('/api/dashboard/student');
  },

  getAdminDashboard(): Promise<AdminDashboardData> {
    return request('/api/dashboard/admin');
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
    return request(`/api/complaints${qs ? `?${qs}` : ''}`);
  },

  getComplaint(id: string): Promise<{ complaint: ComplaintRecord }> {
    return request(`/api/complaints/${encodeURIComponent(id)}`);
  },

  createComplaint(input: {
    title: string;
    studentName: string;
    email: string;
    category: ComplaintCategory;
    priority: ComplaintPriority;
    description: string;
  }): Promise<{ complaint: ComplaintRecord }> {
    return request('/api/complaints', {
      method: 'POST',
      body: JSON.stringify(input),
    });
  },

  updateComplaintStatus(
    id: string,
    input: { status: ComplaintStatus; adminNote: string },
  ): Promise<{ complaint: ComplaintRecord }> {
    return request(`/api/complaints/${encodeURIComponent(id)}/status`, {
      method: 'PATCH',
      body: JSON.stringify(input),
    });
  },

  deleteComplaint(id: string): Promise<{ deleted: boolean; id: string }> {
    return request(`/api/complaints/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
  },

  getStudents(search?: string): Promise<{ students: StudentSummary[] }> {
    const qs = search && search.trim() ? `?search=${encodeURIComponent(search.trim())}` : '';
    return request(`/api/admin/students${qs}`);
  },

  setStudentActiveStatus(id: string, isActive: boolean): Promise<{ student: UserProfile }> {
    return request(`/api/admin/students/${encodeURIComponent(id)}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ isActive }),
    });
  },

  deleteStudent(id: string): Promise<{ deleted: boolean; id: string }> {
    return request(`/api/admin/students/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
  },

  getAdminReports(): Promise<AdminReportData> {
    return request('/api/admin/reports');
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
