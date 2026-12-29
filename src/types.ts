export type UserRole = 'student' | 'admin';

export type ComplaintCategory = 'IT' | 'Electricity' | 'Water' | 'Classroom' | 'Other';

export type ComplaintPriority = 'Low' | 'Medium' | 'High';

export type ComplaintStatus = 'Pending' | 'In Progress' | 'Resolved';

export const COMPLAINT_CATEGORIES: ComplaintCategory[] = [
  'IT',
  'Electricity',
  'Water',
  'Classroom',
  'Other',
];

export const COMPLAINT_PRIORITIES: ComplaintPriority[] = ['Low', 'Medium', 'High'];

export const COMPLAINT_STATUSES: ComplaintStatus[] = [
  'Pending',
  'In Progress',
  'Resolved',
];

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  rollNumber: string;
  campus: string;
  department: string;
  phone: string;
  isActive: boolean;
  createdAt: string;
}

export interface ComplaintTimelineEvent {
  id: string;
  status: ComplaintStatus;
  note: string;
  actorName: string;
  actorRole: UserRole;
  timestamp: string;
}

export interface ComplaintRecord {
  id: string;
  ticketCode: string;
  studentId: string;
  studentName: string;
  email: string;
  rollNumber: string;
  campus: string;
  title: string;
  category: ComplaintCategory;
  priority: ComplaintPriority;
  description: string;
  status: ComplaintStatus;
  adminNote: string;
  createdAt: string;
  updatedAt: string;
  resolvedAt: string | null;
  timeline: ComplaintTimelineEvent[];
}

export interface PortalStats {
  total: number;
  pending: number;
  inProgress: number;
  resolved: number;
}

export interface CategoryStat {
  category: ComplaintCategory;
  count: number;
  pending: number;
  inProgress: number;
  resolved: number;
}

export interface PriorityStat {
  priority: ComplaintPriority;
  count: number;
}

export interface TrendPoint {
  month: string;
  submitted: number;
  resolved: number;
}

export interface StudentDashboardData {
  stats: PortalStats;
  categoryBreakdown: CategoryStat[];
  monthlyTrend: TrendPoint[];
  recentComplaints: ComplaintRecord[];
}

export interface AdminDashboardData {
  stats: PortalStats;
  totalStudents: number;
  resolutionRate: number;
  avgResolutionHours: number;
  categoryBreakdown: CategoryStat[];
  priorityBreakdown: PriorityStat[];
  monthlyTrend: TrendPoint[];
  recentComplaints: ComplaintRecord[];
}

export interface StudentSummary extends UserProfile {
  totalComplaints: number;
  pendingComplaints: number;
  inProgressComplaints: number;
  resolvedComplaints: number;
  lastComplaintAt: string | null;
}

export interface CampusStat {
  campus: string;
  total: number;
  resolved: number;
  pending: number;
}

export interface AdminReportData {
  stats: PortalStats;
  totalStudents: number;
  resolutionRate: number;
  avgResolutionHours: number;
  highPriorityOpen: number;
  categoryBreakdown: CategoryStat[];
  priorityBreakdown: PriorityStat[];
  monthlyTrend: TrendPoint[];
  campusBreakdown: CampusStat[];
  complaints: ComplaintRecord[];
}

export interface AuthSetupStatus {
  hasAdmin: boolean;
  adminEmailRestricted: boolean;
}
