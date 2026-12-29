import {
  COMPLAINT_CATEGORIES,
  COMPLAINT_PRIORITIES,
  type AdminDashboardData,
  type AdminReportData,
  type AuthSetupStatus,
  type CampusStat,
  type CategoryStat,
  type ComplaintCategory,
  type ComplaintPriority,
  type ComplaintRecord,
  type ComplaintStatus,
  type PortalStats,
  type PriorityStat,
  type StudentDashboardData,
  type StudentSummary,
  type TrendPoint,
  type UserProfile,
  type UserRole,
} from '../types.ts';

interface StoredLocalUser extends UserProfile {
  passwordHash: string;
}

interface LocalStoreData {
  nextTicketSequence: number;
  users: StoredLocalUser[];
  complaints: ComplaintRecord[];
}

const STORAGE_KEY = 'saylani_complaint_portal_store_v1';
let memoryFallback: LocalStoreData | null = null;
let currentLocalUserId: string | null = null;

function randomHex(byteCount = 16): string {
  const bytes = new Uint8Array(byteCount);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

async function sha256Hex(value: string): Promise<string> {
  const data = new TextEncoder().encode(value);
  const digest = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('');
}

async function hashLocalPassword(password: string): Promise<string> {
  const salt = randomHex(16);
  const hash = await sha256Hex(`${salt}:${password}`);
  return `${salt}:${hash}`;
}

async function verifyLocalPassword(password: string, storedHash: string): Promise<boolean> {
  const [salt, original] = storedHash.split(':');
  if (!salt || !original) return false;
  const candidate = await sha256Hex(`${salt}:${password}`);
  if (candidate.length !== original.length) return false;
  let diff = 0;
  for (let i = 0; i < candidate.length; i += 1) {
    diff |= candidate.charCodeAt(i) ^ original.charCodeAt(i);
  }
  return diff === 0;
}

function unguessableHash(): string {
  return `${randomHex(16)}:${randomHex(32)}`;
}

function isoDaysAgo(days: number, hour = 10, minute = 0): string {
  const d = new Date();
  d.setDate(d.getDate() - days);
  d.setHours(hour, minute, 0, 0);
  return d.toISOString();
}

function buildSeedData(): LocalStoreData {
  const s1Id = 'stu-1001';
  const s2Id = 'stu-1002';
  const s3Id = 'stu-1003';
  const s4Id = 'stu-1004';
  const s5Id = 'stu-1005';

  const users: StoredLocalUser[] = [
    {
      id: s1Id,
      name: 'Ayesha Siddiqui',
      email: 'ayesha.siddiqui@saylani-student.edu.pk',
      role: 'student',
      rollNumber: 'SMIT-WMA-1042',
      campus: 'Bahadurabad Head Office',
      department: 'Web & Mobile App Dev',
      phone: '+92 300 2145689',
      isActive: true,
      createdAt: isoDaysAgo(110, 9, 15),
      passwordHash: unguessableHash(),
    },
    {
      id: s2Id,
      name: 'Bilal Ahmed Khan',
      email: 'bilal.ahmed@saylani-student.edu.pk',
      role: 'student',
      rollNumber: 'SMIT-AI-2087',
      campus: 'Gulshan Campus',
      department: 'AI & Data Science',
      phone: '+92 321 9845123',
      isActive: true,
      createdAt: isoDaysAgo(95, 11, 0),
      passwordHash: unguessableHash(),
    },
    {
      id: s3Id,
      name: 'Zainab Raza',
      email: 'zainab.raza@saylani-student.edu.pk',
      role: 'student',
      rollNumber: 'SMIT-GD-3104',
      campus: 'Bahadurabad Head Office',
      department: 'Graphic Design & UI',
      phone: '+92 333 4412098',
      isActive: true,
      createdAt: isoDaysAgo(78, 14, 20),
      passwordHash: unguessableHash(),
    },
    {
      id: s4Id,
      name: 'Hamza Farooq',
      email: 'hamza.farooq@saylani-student.edu.pk',
      role: 'student',
      rollNumber: 'SMIT-CCO-4012',
      campus: 'North Karachi Campus',
      department: 'Cloud & DevOps',
      phone: '+92 312 7756410',
      isActive: true,
      createdAt: isoDaysAgo(62, 10, 45),
      passwordHash: unguessableHash(),
    },
    {
      id: s5Id,
      name: 'Fatima Noor',
      email: 'fatima.noor@saylani-student.edu.pk',
      role: 'student',
      rollNumber: 'SMIT-PYT-5190',
      campus: 'Paposh Campus',
      department: 'Python Programming',
      phone: '+92 345 6623901',
      isActive: true,
      createdAt: isoDaysAgo(48, 16, 10),
      passwordHash: unguessableHash(),
    },
  ];

  const complaints: ComplaintRecord[] = [
    {
      id: 'cmp-1001',
      ticketCode: 'SYM-1001',
      studentId: s1Id,
      studentName: 'Ayesha Siddiqui',
      email: 'ayesha.siddiqui@saylani-student.edu.pk',
      rollNumber: 'SMIT-WMA-1042',
      campus: 'Bahadurabad Head Office',
      title: 'Lab 03 Wi-Fi disconnects during live coding sessions',
      category: 'IT',
      priority: 'High',
      description:
        'Workstations on the back row of Lab 03 lose internet connectivity every 15 minutes during afternoon Web & Mobile classes, interrupting package installs and assessments.',
      status: 'In Progress',
      adminNote:
        'Network team replaced the patch cable and is monitoring the secondary access point firmware upgrade.',
      createdAt: isoDaysAgo(3, 14, 15),
      updatedAt: isoDaysAgo(1, 10, 30),
      resolvedAt: null,
      timeline: [
        {
          id: 'tl-1001-1',
          status: 'Pending',
          note: 'Complaint submitted via student portal.',
          actorName: 'Ayesha Siddiqui',
          actorRole: 'student',
          timestamp: isoDaysAgo(3, 14, 15),
        },
        {
          id: 'tl-1001-2',
          status: 'In Progress',
          note: 'Network team replaced the patch cable and is monitoring the secondary access point firmware upgrade.',
          actorName: 'Campus Administration',
          actorRole: 'admin',
          timestamp: isoDaysAgo(1, 10, 30),
        },
      ],
    },
    {
      id: 'cmp-1002',
      ticketCode: 'SYM-1002',
      studentId: s2Id,
      studentName: 'Bilal Ahmed Khan',
      email: 'bilal.ahmed@saylani-student.edu.pk',
      rollNumber: 'SMIT-AI-2087',
      campus: 'Gulshan Campus',
      title: 'Projector display flickering in Auditorium B',
      category: 'IT',
      priority: 'Medium',
      description:
        'The ceiling projector in Auditorium B flickers with a green tint whenever HDMI laptop output is connected above 1080p resolution.',
      status: 'Pending',
      adminNote: '',
      createdAt: isoDaysAgo(1, 11, 20),
      updatedAt: isoDaysAgo(1, 11, 20),
      resolvedAt: null,
      timeline: [
        {
          id: 'tl-1002-1',
          status: 'Pending',
          note: 'Complaint submitted via student portal.',
          actorName: 'Bilal Ahmed Khan',
          actorRole: 'student',
          timestamp: isoDaysAgo(1, 11, 20),
        },
      ],
    },
    {
      id: 'cmp-1003',
      ticketCode: 'SYM-1003',
      studentId: s3Id,
      studentName: 'Zainab Raza',
      email: 'zainab.raza@saylani-student.edu.pk',
      rollNumber: 'SMIT-GD-3104',
      campus: 'Bahadurabad Head Office',
      title: 'Air conditioning unit not cooling in Room 204',
      category: 'Electricity',
      priority: 'High',
      description:
        'Split AC unit on the east wall of Room 204 runs its fan only and blows warm air. Room temperature rises significantly during the 2 PM – 5 PM batch.',
      status: 'Resolved',
      adminNote: 'Compressor capacitor replaced and gas pressure rebalanced by facilities engineering.',
      createdAt: isoDaysAgo(14, 15, 0),
      updatedAt: isoDaysAgo(12, 16, 45),
      resolvedAt: isoDaysAgo(12, 16, 45),
      timeline: [
        {
          id: 'tl-1003-1',
          status: 'Pending',
          note: 'Complaint submitted via student portal.',
          actorName: 'Zainab Raza',
          actorRole: 'student',
          timestamp: isoDaysAgo(14, 15, 0),
        },
        {
          id: 'tl-1003-2',
          status: 'In Progress',
          note: 'Technician assigned to inspect compressor and thermostat wiring.',
          actorName: 'Campus Administration',
          actorRole: 'admin',
          timestamp: isoDaysAgo(13, 10, 10),
        },
        {
          id: 'tl-1003-3',
          status: 'Resolved',
          note: 'Compressor capacitor replaced and gas pressure rebalanced by facilities engineering.',
          actorName: 'Campus Administration',
          actorRole: 'admin',
          timestamp: isoDaysAgo(12, 16, 45),
        },
      ],
    },
    {
      id: 'cmp-1004',
      ticketCode: 'SYM-1004',
      studentId: s4Id,
      studentName: 'Hamza Farooq',
      email: 'hamza.farooq@saylani-student.edu.pk',
      rollNumber: 'SMIT-CCO-4012',
      campus: 'North Karachi Campus',
      title: 'Water dispenser empty and filter light blinking on 2nd floor',
      category: 'Water',
      priority: 'Medium',
      description:
        'The drinking water dispenser beside Stairwell A has low pressure and its red filter replacement indicator has been on since Monday morning.',
      status: 'Resolved',
      adminNote: 'RO cartridge replaced and dispenser tank sanitized and refilled.',
      createdAt: isoDaysAgo(22, 9, 40),
      updatedAt: isoDaysAgo(20, 14, 15),
      resolvedAt: isoDaysAgo(20, 14, 15),
      timeline: [
        {
          id: 'tl-1004-1',
          status: 'Pending',
          note: 'Complaint submitted via student portal.',
          actorName: 'Hamza Farooq',
          actorRole: 'student',
          timestamp: isoDaysAgo(22, 9, 40),
        },
        {
          id: 'tl-1004-2',
          status: 'Resolved',
          note: 'RO cartridge replaced and dispenser tank sanitized and refilled.',
          actorName: 'Campus Administration',
          actorRole: 'admin',
          timestamp: isoDaysAgo(20, 14, 15),
        },
      ],
    },
    {
      id: 'cmp-1005',
      ticketCode: 'SYM-1005',
      studentId: s5Id,
      studentName: 'Fatima Noor',
      email: 'fatima.noor@saylani-student.edu.pk',
      rollNumber: 'SMIT-PYT-5190',
      campus: 'Paposh Campus',
      title: 'Broken desk chairs in row four of Classroom 108',
      category: 'Classroom',
      priority: 'Low',
      description:
        'Three student chairs in the fourth row have loose backrest bolts and uneven legs, making laptop work uncomfortable during long lectures.',
      status: 'Pending',
      adminNote: '',
      createdAt: isoDaysAgo(2, 16, 10),
      updatedAt: isoDaysAgo(2, 16, 10),
      resolvedAt: null,
      timeline: [
        {
          id: 'tl-1005-1',
          status: 'Pending',
          note: 'Complaint submitted via student portal.',
          actorName: 'Fatima Noor',
          actorRole: 'student',
          timestamp: isoDaysAgo(2, 16, 10),
        },
      ],
    },
    {
      id: 'cmp-1006',
      ticketCode: 'SYM-1006',
      studentId: s1Id,
      studentName: 'Ayesha Siddiqui',
      email: 'ayesha.siddiqui@saylani-student.edu.pk',
      rollNumber: 'SMIT-WMA-1042',
      campus: 'Bahadurabad Head Office',
      title: 'Power strip sockets loose on Lab 01 desk row C',
      category: 'Electricity',
      priority: 'High',
      description:
        'Four power sockets on the center table strip spark slightly when laptop chargers are inserted and need immediate replacement for safety.',
      status: 'Resolved',
      adminNote: 'Entire extension surge bar replaced with grounded industrial unit and tested.',
      createdAt: isoDaysAgo(35, 10, 5),
      updatedAt: isoDaysAgo(34, 15, 30),
      resolvedAt: isoDaysAgo(34, 15, 30),
      timeline: [
        {
          id: 'tl-1006-1',
          status: 'Pending',
          note: 'Complaint submitted via student portal.',
          actorName: 'Ayesha Siddiqui',
          actorRole: 'student',
          timestamp: isoDaysAgo(35, 10, 5),
        },
        {
          id: 'tl-1006-2',
          status: 'Resolved',
          note: 'Entire extension surge bar replaced with grounded industrial unit and tested.',
          actorName: 'Campus Administration',
          actorRole: 'admin',
          timestamp: isoDaysAgo(34, 15, 30),
        },
      ],
    },
    {
      id: 'cmp-1007',
      ticketCode: 'SYM-1007',
      studentId: s2Id,
      studentName: 'Bilal Ahmed Khan',
      email: 'bilal.ahmed@saylani-student.edu.pk',
      rollNumber: 'SMIT-AI-2087',
      campus: 'Gulshan Campus',
      title: 'Missing whiteboard markers and duster in Morning Batch room',
      category: 'Classroom',
      priority: 'Low',
      description:
        'Classroom 302 has not had fresh blue or black whiteboard markers stocked since Wednesday, slowing down algorithm walkthroughs.',
      status: 'Resolved',
      adminNote: 'Stationery kit restocked at front podium and weekly inventory checklist updated.',
      createdAt: isoDaysAgo(42, 9, 0),
      updatedAt: isoDaysAgo(41, 12, 20),
      resolvedAt: isoDaysAgo(41, 12, 20),
      timeline: [
        {
          id: 'tl-1007-1',
          status: 'Pending',
          note: 'Complaint submitted via student portal.',
          actorName: 'Bilal Ahmed Khan',
          actorRole: 'student',
          timestamp: isoDaysAgo(42, 9, 0),
        },
        {
          id: 'tl-1007-2',
          status: 'Resolved',
          note: 'Stationery kit restocked at front podium and weekly inventory checklist updated.',
          actorName: 'Campus Administration',
          actorRole: 'admin',
          timestamp: isoDaysAgo(41, 12, 20),
        },
      ],
    },
    {
      id: 'cmp-1008',
      ticketCode: 'SYM-1008',
      studentId: s3Id,
      studentName: 'Zainab Raza',
      email: 'zainab.raza@saylani-student.edu.pk',
      rollNumber: 'SMIT-GD-3104',
      campus: 'Bahadurabad Head Office',
      title: 'Request for extended evening lab access before portfolio jury',
      category: 'Other',
      priority: 'Medium',
      description:
        'Graduating Graphic Design batch students request an extra 90 minutes in Design Lab 02 on Thursday to render final exhibition boards.',
      status: 'In Progress',
      adminNote: 'Forwarded to academic coordinator and campus security supervisor for approval.',
      createdAt: isoDaysAgo(5, 13, 30),
      updatedAt: isoDaysAgo(4, 9, 45),
      resolvedAt: null,
      timeline: [
        {
          id: 'tl-1008-1',
          status: 'Pending',
          note: 'Complaint submitted via student portal.',
          actorName: 'Zainab Raza',
          actorRole: 'student',
          timestamp: isoDaysAgo(5, 13, 30),
        },
        {
          id: 'tl-1008-2',
          status: 'In Progress',
          note: 'Forwarded to academic coordinator and campus security supervisor for approval.',
          actorName: 'Campus Administration',
          actorRole: 'admin',
          timestamp: isoDaysAgo(4, 9, 45),
        },
      ],
    },
    {
      id: 'cmp-1009',
      ticketCode: 'SYM-1009',
      studentId: s4Id,
      studentName: 'Hamza Farooq',
      email: 'hamza.farooq@saylani-student.edu.pk',
      rollNumber: 'SMIT-CCO-4012',
      campus: 'North Karachi Campus',
      title: 'Minor water seepage near ground floor washroom entrance',
      category: 'Water',
      priority: 'High',
      description:
        'Pipe coupling under the outer washbasin is leaking slowly and causing a slippery patch near the hallway doorway.',
      status: 'In Progress',
      adminNote: 'Warning cone placed; plumber scheduled with replacement brass elbow fitting.',
      createdAt: isoDaysAgo(6, 12, 10),
      updatedAt: isoDaysAgo(5, 11, 0),
      resolvedAt: null,
      timeline: [
        {
          id: 'tl-1009-1',
          status: 'Pending',
          note: 'Complaint submitted via student portal.',
          actorName: 'Hamza Farooq',
          actorRole: 'student',
          timestamp: isoDaysAgo(6, 12, 10),
        },
        {
          id: 'tl-1009-2',
          status: 'In Progress',
          note: 'Warning cone placed; plumber scheduled with replacement brass elbow fitting.',
          actorName: 'Campus Administration',
          actorRole: 'admin',
          timestamp: isoDaysAgo(5, 11, 0),
        },
      ],
    },
    {
      id: 'cmp-1010',
      ticketCode: 'SYM-1010',
      studentId: s5Id,
      studentName: 'Fatima Noor',
      email: 'fatima.noor@saylani-student.edu.pk',
      rollNumber: 'SMIT-PYT-5190',
      campus: 'Paposh Campus',
      title: 'ID card scanner unresponsive at main reception gate',
      category: 'Other',
      priority: 'Medium',
      description:
        'The barcode reader on lane 2 fails to register student attendance cards promptly, causing long queues before the 9 AM session.',
      status: 'Resolved',
      adminNote: 'Scanner lens cleaned and USB port switched to dedicated hub controller.',
      createdAt: isoDaysAgo(68, 8, 50),
      updatedAt: isoDaysAgo(67, 11, 30),
      resolvedAt: isoDaysAgo(67, 11, 30),
      timeline: [
        {
          id: 'tl-1010-1',
          status: 'Pending',
          note: 'Complaint submitted via student portal.',
          actorName: 'Fatima Noor',
          actorRole: 'student',
          timestamp: isoDaysAgo(68, 8, 50),
        },
        {
          id: 'tl-1010-2',
          status: 'Resolved',
          note: 'Scanner lens cleaned and USB port switched to dedicated hub controller.',
          actorName: 'Campus Administration',
          actorRole: 'admin',
          timestamp: isoDaysAgo(67, 11, 30),
        },
      ],
    },
  ];

  return {
    nextTicketSequence: 1011,
    users,
    complaints,
  };
}

function readLocalStore(): LocalStoreData {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      return JSON.parse(raw) as LocalStoreData;
    }
  } catch {
    if (memoryFallback) return memoryFallback;
  }
  const seed = buildSeedData();
  writeLocalStore(seed);
  return seed;
}

function writeLocalStore(data: LocalStoreData): void {
  memoryFallback = data;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota or private mode restrictions; keep in-memory copy
  }
}

function toPublicUser(user: StoredLocalUser): UserProfile {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    rollNumber: user.rollNumber,
    campus: user.campus,
    department: user.department,
    phone: user.phone,
    isActive: user.isActive,
    createdAt: user.createdAt,
  };
}

function requireCurrentUser(store: LocalStoreData): StoredLocalUser {
  const user = store.users.find((u) => u.id === currentLocalUserId && u.isActive);
  if (!user) {
    throw new Error('Authentication required. Please sign in.');
  }
  return user;
}

function requireAdminUser(store: LocalStoreData): StoredLocalUser {
  const user = requireCurrentUser(store);
  if (user.role !== 'admin') {
    throw new Error('Administrator access is required for this action.');
  }
  return user;
}

function computeStats(rows: ComplaintRecord[]): PortalStats {
  return {
    total: rows.length,
    pending: rows.filter((c) => c.status === 'Pending').length,
    inProgress: rows.filter((c) => c.status === 'In Progress').length,
    resolved: rows.filter((c) => c.status === 'Resolved').length,
  };
}

function computeCategoryBreakdown(rows: ComplaintRecord[]): CategoryStat[] {
  return COMPLAINT_CATEGORIES.map((category) => {
    const matching = rows.filter((c) => c.category === category);
    return {
      category,
      count: matching.length,
      pending: matching.filter((c) => c.status === 'Pending').length,
      inProgress: matching.filter((c) => c.status === 'In Progress').length,
      resolved: matching.filter((c) => c.status === 'Resolved').length,
    };
  });
}

function computePriorityBreakdown(rows: ComplaintRecord[]): PriorityStat[] {
  return COMPLAINT_PRIORITIES.map((priority) => ({
    priority,
    count: rows.filter((c) => c.priority === priority).length,
  }));
}

function computeMonthlyTrend(rows: ComplaintRecord[]): TrendPoint[] {
  const now = new Date();
  const months: { key: string; label: string }[] = [];
  for (let i = 5; i >= 0; i -= 1) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    const label = d.toLocaleDateString('en-US', { month: 'short' });
    months.push({ key, label });
  }
  return months.map(({ key, label }) => ({
    month: label,
    submitted: rows.filter((c) => c.createdAt.slice(0, 7) === key).length,
    resolved: rows.filter((c) => c.resolvedAt && c.resolvedAt.slice(0, 7) === key).length,
  }));
}

function computeAvgResolutionHours(rows: ComplaintRecord[]): number {
  const resolved = rows.filter((c) => c.resolvedAt);
  if (resolved.length === 0) return 0;
  const totalHours = resolved.reduce((acc, c) => {
    const diff = Date.parse(c.resolvedAt!) - Date.parse(c.createdAt);
    return acc + Math.max(diff / (1000 * 60 * 60), 0.5);
  }, 0);
  return Math.round((totalHours / resolved.length) * 10) / 10;
}

export const localStore = {
  clearSession(): void {
    currentLocalUserId = null;
  },

  getSetupStatus(): AuthSetupStatus {
    const store = readLocalStore();
    return {
      hasAdmin: store.users.some((u) => u.role === 'admin'),
      adminEmailRestricted: false,
    };
  },

  async registerStudent(input: {
    name: string;
    email: string;
    password: string;
    rollNumber: string;
    campus: string;
    department: string;
    phone: string;
  }): Promise<{ user: UserProfile; token: string }> {
    const store = readLocalStore();
    const normalized = input.email.trim().toLowerCase();
    if (store.users.some((u) => u.email.toLowerCase() === normalized)) {
      throw new Error('An account with this email already exists. Please sign in.');
    }
    const user: StoredLocalUser = {
      id: `stu-${randomHex(4)}`,
      name: input.name.trim(),
      email: normalized,
      role: 'student',
      rollNumber: input.rollNumber.trim() || 'SMIT-PENDING',
      campus: input.campus.trim() || 'Bahadurabad Head Office',
      department: input.department.trim() || 'Web & Mobile App Dev',
      phone: input.phone.trim(),
      isActive: true,
      createdAt: new Date().toISOString(),
      passwordHash: await hashLocalPassword(input.password),
    };
    store.users.push(user);
    writeLocalStore(store);
    currentLocalUserId = user.id;
    return { user: toPublicUser(user), token: `local-${randomHex(16)}` };
  },

  async bootstrapAdmin(input: {
    name: string;
    email: string;
    password: string;
    campus: string;
    phone: string;
  }): Promise<{ user: UserProfile; token: string }> {
    const store = readLocalStore();
    if (store.users.some((u) => u.role === 'admin')) {
      throw new Error('An administrator account already exists. Please sign in instead.');
    }
    const normalized = input.email.trim().toLowerCase();
    if (store.users.some((u) => u.email.toLowerCase() === normalized)) {
      throw new Error('An account with this email already exists.');
    }
    const user: StoredLocalUser = {
      id: `adm-${randomHex(4)}`,
      name: input.name.trim(),
      email: normalized,
      role: 'admin',
      rollNumber: 'ADMIN-HQ',
      campus: input.campus.trim() || 'Bahadurabad Head Office',
      department: 'Campus Administration',
      phone: input.phone.trim(),
      isActive: true,
      createdAt: new Date().toISOString(),
      passwordHash: await hashLocalPassword(input.password),
    };
    store.users.push(user);
    writeLocalStore(store);
    currentLocalUserId = user.id;
    return { user: toPublicUser(user), token: `local-${randomHex(16)}` };
  },

  async login(input: {
    email: string;
    password: string;
    role: UserRole;
  }): Promise<{ user: UserProfile; token: string }> {
    const store = readLocalStore();
    const normalized = input.email.trim().toLowerCase();
    const user = store.users.find((u) => u.email.toLowerCase() === normalized);
    if (!user || !(await verifyLocalPassword(input.password, user.passwordHash))) {
      throw new Error('Invalid email or password.');
    }
    if (user.role !== input.role) {
      throw new Error(
        user.role === 'admin'
          ? 'This account is an administrator account. Switch to the Admin tab to sign in.'
          : 'This account is registered as a student. Switch to the Student tab to sign in.',
      );
    }
    if (!user.isActive) {
      throw new Error(
        'Your student account has been deactivated. Please contact campus administration.',
      );
    }
    currentLocalUserId = user.id;
    return { user: toPublicUser(user), token: `local-${randomHex(16)}` };
  },

  getMe(): { user: UserProfile } {
    const store = readLocalStore();
    return { user: toPublicUser(requireCurrentUser(store)) };
  },

  updateProfile(input: {
    name: string;
    rollNumber: string;
    campus: string;
    department: string;
    phone: string;
  }): { user: UserProfile } {
    const store = readLocalStore();
    const current = requireCurrentUser(store);
    const idx = store.users.findIndex((u) => u.id === current.id);
    const updated: StoredLocalUser = {
      ...current,
      name: input.name.trim(),
      rollNumber: input.rollNumber.trim(),
      campus: input.campus.trim(),
      department: input.department.trim(),
      phone: input.phone.trim(),
    };
    store.users[idx] = updated;
    writeLocalStore(store);
    return { user: toPublicUser(updated) };
  },

  getComplaints(params?: {
    search?: string;
    category?: string;
    status?: string;
    priority?: string;
  }): { complaints: ComplaintRecord[] } {
    const store = readLocalStore();
    const current = requireCurrentUser(store);
    let rows = [...store.complaints];
    if (current.role !== 'admin') {
      rows = rows.filter((c) => c.studentId === current.id);
    }
    if (params?.category && params.category !== 'All') {
      rows = rows.filter((c) => c.category === params.category);
    }
    if (params?.status && params.status !== 'All') {
      rows = rows.filter((c) => c.status === params.status);
    }
    if (params?.priority && params.priority !== 'All') {
      rows = rows.filter((c) => c.priority === params.priority);
    }
    if (params?.search?.trim()) {
      const q = params.search.trim().toLowerCase();
      rows = rows.filter(
        (c) =>
          c.ticketCode.toLowerCase().includes(q) ||
          c.title.toLowerCase().includes(q) ||
          c.studentName.toLowerCase().includes(q) ||
          c.email.toLowerCase().includes(q) ||
          c.campus.toLowerCase().includes(q) ||
          c.category.toLowerCase().includes(q),
      );
    }
    rows.sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
    return { complaints: rows };
  },

  getComplaint(id: string): { complaint: ComplaintRecord } {
    const store = readLocalStore();
    const current = requireCurrentUser(store);
    const complaint = store.complaints.find((c) => c.id === id);
    if (!complaint) throw new Error('Complaint not found.');
    if (current.role !== 'admin' && complaint.studentId !== current.id) {
      throw new Error('You do not have permission to view this complaint.');
    }
    return { complaint };
  },

  createComplaint(input: {
    title: string;
    studentName: string;
    email: string;
    category: ComplaintCategory;
    priority: ComplaintPriority;
    description: string;
  }): { complaint: ComplaintRecord } {
    const store = readLocalStore();
    const current = requireCurrentUser(store);
    const seq = store.nextTicketSequence;
    store.nextTicketSequence += 1;
    const now = new Date().toISOString();

    const complaint: ComplaintRecord = {
      id: `cmp-${seq}`,
      ticketCode: `SYM-${seq}`,
      studentId: current.id,
      studentName: input.studentName.trim(),
      email: input.email.trim().toLowerCase(),
      rollNumber: current.rollNumber,
      campus: current.campus,
      title: input.title.trim(),
      category: input.category,
      priority: input.priority,
      description: input.description.trim(),
      status: 'Pending',
      adminNote: '',
      createdAt: now,
      updatedAt: now,
      resolvedAt: null,
      timeline: [
        {
          id: `tl-${seq}-1`,
          status: 'Pending',
          note: 'Complaint submitted via student portal.',
          actorName: input.studentName.trim(),
          actorRole: current.role,
          timestamp: now,
        },
      ],
    };

    store.complaints.unshift(complaint);
    writeLocalStore(store);
    return { complaint };
  },

  updateComplaintStatus(
    id: string,
    input: { status: ComplaintStatus; adminNote: string },
  ): { complaint: ComplaintRecord } {
    const store = readLocalStore();
    const admin = requireAdminUser(store);
    const idx = store.complaints.findIndex((c) => c.id === id);
    if (idx === -1) throw new Error('Complaint not found.');

    const current = store.complaints[idx];
    const now = new Date().toISOString();
    const trimmedNote = input.adminNote.trim();
    const timelineNote =
      trimmedNote ||
      (input.status === 'Resolved'
        ? 'Marked as resolved by administration.'
        : input.status === 'In Progress'
          ? 'Complaint moved to active review.'
          : 'Complaint returned to pending queue.');

    const updated: ComplaintRecord = {
      ...current,
      status: input.status,
      adminNote: trimmedNote || current.adminNote,
      updatedAt: now,
      resolvedAt: input.status === 'Resolved' ? current.resolvedAt ?? now : null,
      timeline: [
        ...current.timeline,
        {
          id: `tl-${current.ticketCode}-${randomHex(3)}`,
          status: input.status,
          note: timelineNote,
          actorName: admin.name,
          actorRole: 'admin',
          timestamp: now,
        },
      ],
    };

    store.complaints[idx] = updated;
    writeLocalStore(store);
    return { complaint: updated };
  },

  deleteComplaint(id: string): { deleted: boolean; id: string } {
    const store = readLocalStore();
    requireAdminUser(store);
    const prevLen = store.complaints.length;
    store.complaints = store.complaints.filter((c) => c.id !== id);
    if (store.complaints.length === prevLen) throw new Error('Complaint not found.');
    writeLocalStore(store);
    return { deleted: true, id };
  },

  getStudentDashboard(): StudentDashboardData {
    const { complaints } = this.getComplaints();
    return {
      stats: computeStats(complaints),
      categoryBreakdown: computeCategoryBreakdown(complaints),
      monthlyTrend: computeMonthlyTrend(complaints),
      recentComplaints: complaints.slice(0, 5),
    };
  },

  getAdminDashboard(): AdminDashboardData {
    const store = readLocalStore();
    requireAdminUser(store);
    const rows = [...store.complaints].sort(
      (a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt),
    );
    const stats = computeStats(rows);
    const totalStudents = store.users.filter((u) => u.role === 'student').length;
    const resolutionRate = stats.total > 0 ? Math.round((stats.resolved / stats.total) * 100) : 0;
    return {
      stats,
      totalStudents,
      resolutionRate,
      avgResolutionHours: computeAvgResolutionHours(rows),
      categoryBreakdown: computeCategoryBreakdown(rows),
      priorityBreakdown: computePriorityBreakdown(rows),
      monthlyTrend: computeMonthlyTrend(rows),
      recentComplaints: rows.slice(0, 6),
    };
  },

  getStudents(search?: string): { students: StudentSummary[] } {
    const store = readLocalStore();
    requireAdminUser(store);
    let students = store.users.filter((u) => u.role === 'student');
    if (search?.trim()) {
      const q = search.trim().toLowerCase();
      students = students.filter(
        (s) =>
          s.name.toLowerCase().includes(q) ||
          s.email.toLowerCase().includes(q) ||
          s.rollNumber.toLowerCase().includes(q) ||
          s.campus.toLowerCase().includes(q) ||
          s.department.toLowerCase().includes(q),
      );
    }
    const summaries = students
      .map((s) => {
        const own = store.complaints.filter((c) => c.studentId === s.id);
        const sortedDates = own
          .map((c) => c.createdAt)
          .sort((a, b) => Date.parse(b) - Date.parse(a));
        return {
          ...toPublicUser(s),
          totalComplaints: own.length,
          pendingComplaints: own.filter((c) => c.status === 'Pending').length,
          inProgressComplaints: own.filter((c) => c.status === 'In Progress').length,
          resolvedComplaints: own.filter((c) => c.status === 'Resolved').length,
          lastComplaintAt: sortedDates[0] ?? null,
        };
      })
      .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
    return { students: summaries };
  },

  setStudentActiveStatus(id: string, isActive: boolean): { student: UserProfile } {
    const store = readLocalStore();
    requireAdminUser(store);
    const idx = store.users.findIndex((u) => u.id === id && u.role === 'student');
    if (idx === -1) throw new Error('Student account not found.');
    store.users[idx] = { ...store.users[idx], isActive };
    writeLocalStore(store);
    return { student: toPublicUser(store.users[idx]) };
  },

  deleteStudent(id: string): { deleted: boolean; id: string } {
    const store = readLocalStore();
    requireAdminUser(store);
    const target = store.users.find((u) => u.id === id && u.role === 'student');
    if (!target) throw new Error('Student account not found.');
    store.users = store.users.filter((u) => u.id !== id);
    store.complaints = store.complaints.filter((c) => c.studentId !== id);
    writeLocalStore(store);
    return { deleted: true, id };
  },

  getAdminReports(): AdminReportData {
    const store = readLocalStore();
    requireAdminUser(store);
    const rows = [...store.complaints].sort(
      (a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt),
    );
    const stats = computeStats(rows);
    const totalStudents = store.users.filter((u) => u.role === 'student').length;
    const resolutionRate = stats.total > 0 ? Math.round((stats.resolved / stats.total) * 100) : 0;

    const campusMap = new Map<string, CampusStat>();
    for (const c of rows) {
      const existing = campusMap.get(c.campus) ?? {
        campus: c.campus,
        total: 0,
        resolved: 0,
        pending: 0,
      };
      existing.total += 1;
      if (c.status === 'Resolved') existing.resolved += 1;
      if (c.status !== 'Resolved') existing.pending += 1;
      campusMap.set(c.campus, existing);
    }

    return {
      stats,
      totalStudents,
      resolutionRate,
      avgResolutionHours: computeAvgResolutionHours(rows),
      highPriorityOpen: rows.filter((c) => c.priority === 'High' && c.status !== 'Resolved').length,
      categoryBreakdown: computeCategoryBreakdown(rows),
      priorityBreakdown: computePriorityBreakdown(rows),
      monthlyTrend: computeMonthlyTrend(rows),
      campusBreakdown: Array.from(campusMap.values()).sort((a, b) => b.total - a.total),
      complaints: rows,
    };
  },
};
