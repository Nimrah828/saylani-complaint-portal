import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import {
  COMPLAINT_CATEGORIES,
  COMPLAINT_PRIORITIES,
  type AdminDashboardData,
  type AdminReportData,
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
} from '../src/types.ts';

interface StoredUser extends UserProfile {
  passwordHash: string;
}

interface PortalStoreData {
  nextTicketSequence: number;
  users: StoredUser[];
  complaints: ComplaintRecord[];
}

const DEFAULT_DATA_PATH = path.resolve(process.cwd(), 'data', 'portal-store.json');

function getStorePath(): string {
  const override = process.env.DATA_FILE_PATH?.trim();
  return override ? path.resolve(override) : DEFAULT_DATA_PATH;
}

function unguessableSeedHash(): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const randomSecret = crypto.randomBytes(32).toString('hex');
  const derived = crypto.scryptSync(randomSecret, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function isoDaysAgo(days: number, hour = 10, minute = 0): string {
  const d = new Date();
  d.setDate(d.getDate() - days);
  d.setHours(hour, minute, 0, 0);
  return d.toISOString();
}

function buildSeedData(): PortalStoreData {
  const s1Id = 'stu-1001';
  const s2Id = 'stu-1002';
  const s3Id = 'stu-1003';
  const s4Id = 'stu-1004';
  const s5Id = 'stu-1005';

  const users: StoredUser[] = [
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
      passwordHash: unguessableSeedHash(),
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
      passwordHash: unguessableSeedHash(),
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
      passwordHash: unguessableSeedHash(),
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
      passwordHash: unguessableSeedHash(),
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
      passwordHash: unguessableSeedHash(),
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
      adminNote: 'Network team replaced the patch cable and is monitoring the secondary access point firmware upgrade.',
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

function readStore(): PortalStoreData {
  const filePath = getStorePath();
  const dir = path.dirname(filePath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  if (!fs.existsSync(filePath)) {
    const seed = buildSeedData();
    writeStore(seed);
    return seed;
  }
  const raw = fs.readFileSync(filePath, 'utf8');
  return JSON.parse(raw) as PortalStoreData;
}

function writeStore(data: PortalStoreData): void {
  const filePath = getStorePath();
  const dir = path.dirname(filePath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  const tmpPath = `${filePath}.${process.pid}.${Date.now()}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2), 'utf8');
  fs.renameSync(tmpPath, filePath);
}

function toPublicUser(user: StoredUser): UserProfile {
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

export function hasAdminAccount(): boolean {
  const store = readStore();
  return store.users.some((u) => u.role === 'admin');
}

export function findUserById(id: string): UserProfile | null {
  const store = readStore();
  const found = store.users.find((u) => u.id === id);
  return found ? toPublicUser(found) : null;
}

export function findAuthUserByEmail(email: string): StoredUser | null {
  const store = readStore();
  const normalized = email.trim().toLowerCase();
  return store.users.find((u) => u.email.toLowerCase() === normalized) ?? null;
}

export function createUser(input: {
  name: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  rollNumber: string;
  campus: string;
  department: string;
  phone: string;
}): UserProfile {
  const store = readStore();
  const normalized = input.email.trim().toLowerCase();
  if (store.users.some((u) => u.email.toLowerCase() === normalized)) {
    throw new Error('EMAIL_EXISTS');
  }

  const user: StoredUser = {
    id: `${input.role === 'admin' ? 'adm' : 'stu'}-${crypto.randomUUID().slice(0, 8)}`,
    name: input.name.trim(),
    email: normalized,
    role: input.role,
    rollNumber: input.rollNumber.trim() || (input.role === 'admin' ? 'ADMIN-HQ' : 'SMIT-PENDING'),
    campus: input.campus.trim() || 'Bahadurabad Head Office',
    department: input.department.trim() || (input.role === 'admin' ? 'Administration' : 'General Program'),
    phone: input.phone.trim(),
    isActive: true,
    createdAt: new Date().toISOString(),
    passwordHash: input.passwordHash,
  };

  store.users.push(user);
  writeStore(store);
  return toPublicUser(user);
}

export function updateUserProfile(
  id: string,
  patch: {
    name?: string;
    rollNumber?: string;
    campus?: string;
    department?: string;
    phone?: string;
  },
): UserProfile | null {
  const store = readStore();
  const idx = store.users.findIndex((u) => u.id === id);
  if (idx === -1) return null;

  const current = store.users[idx];
  const updated: StoredUser = {
    ...current,
    name: patch.name !== undefined ? patch.name.trim() : current.name,
    rollNumber: patch.rollNumber !== undefined ? patch.rollNumber.trim() : current.rollNumber,
    campus: patch.campus !== undefined ? patch.campus.trim() : current.campus,
    department: patch.department !== undefined ? patch.department.trim() : current.department,
    phone: patch.phone !== undefined ? patch.phone.trim() : current.phone,
  };

  store.users[idx] = updated;
  writeStore(store);
  return toPublicUser(updated);
}

export function listComplaints(options: {
  studentId?: string;
  search?: string;
  category?: string;
  status?: string;
  priority?: string;
}): ComplaintRecord[] {
  const store = readStore();
  let rows = [...store.complaints];

  if (options.studentId) {
    rows = rows.filter((c) => c.studentId === options.studentId);
  }
  if (options.category && options.category !== 'All') {
    rows = rows.filter((c) => c.category === options.category);
  }
  if (options.status && options.status !== 'All') {
    rows = rows.filter((c) => c.status === options.status);
  }
  if (options.priority && options.priority !== 'All') {
    rows = rows.filter((c) => c.priority === options.priority);
  }
  if (options.search && options.search.trim()) {
    const q = options.search.trim().toLowerCase();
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

  return rows.sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
}

export function getComplaintById(id: string): ComplaintRecord | null {
  const store = readStore();
  return store.complaints.find((c) => c.id === id) ?? null;
}

export function createComplaint(input: {
  user: UserProfile;
  title: string;
  studentName: string;
  email: string;
  category: ComplaintCategory;
  priority: ComplaintPriority;
  description: string;
}): ComplaintRecord {
  const store = readStore();
  const seq = store.nextTicketSequence;
  store.nextTicketSequence += 1;
  const now = new Date().toISOString();

  const record: ComplaintRecord = {
    id: `cmp-${seq}`,
    ticketCode: `SYM-${seq}`,
    studentId: input.user.id,
    studentName: input.studentName.trim(),
    email: input.email.trim().toLowerCase(),
    rollNumber: input.user.rollNumber,
    campus: input.user.campus,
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
        actorRole: input.user.role,
        timestamp: now,
      },
    ],
  };

  store.complaints.unshift(record);
  writeStore(store);
  return record;
}

export function updateComplaintStatus(input: {
  id: string;
  status: ComplaintStatus;
  adminNote: string;
  adminName: string;
}): ComplaintRecord | null {
  const store = readStore();
  const idx = store.complaints.findIndex((c) => c.id === input.id);
  if (idx === -1) return null;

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
        id: `tl-${current.ticketCode}-${crypto.randomUUID().slice(0, 6)}`,
        status: input.status,
        note: timelineNote,
        actorName: input.adminName,
        actorRole: 'admin',
        timestamp: now,
      },
    ],
  };

  store.complaints[idx] = updated;
  writeStore(store);
  return updated;
}

export function deleteComplaintById(id: string): boolean {
  const store = readStore();
  const prevLen = store.complaints.length;
  store.complaints = store.complaints.filter((c) => c.id !== id);
  if (store.complaints.length === prevLen) return false;
  writeStore(store);
  return true;
}

export function listStudents(search?: string): StudentSummary[] {
  const store = readStore();
  let students = store.users.filter((u) => u.role === 'student');

  if (search && search.trim()) {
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

  return students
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
}

export function setStudentActiveStatus(id: string, isActive: boolean): UserProfile | null {
  const store = readStore();
  const idx = store.users.findIndex((u) => u.id === id && u.role === 'student');
  if (idx === -1) return null;
  store.users[idx] = { ...store.users[idx], isActive };
  writeStore(store);
  return toPublicUser(store.users[idx]);
}

export function deleteStudentById(id: string): boolean {
  const store = readStore();
  const target = store.users.find((u) => u.id === id && u.role === 'student');
  if (!target) return false;
  store.users = store.users.filter((u) => u.id !== id);
  store.complaints = store.complaints.filter((c) => c.studentId !== id);
  writeStore(store);
  return true;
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

export function getStudentDashboard(studentId: string): StudentDashboardData {
  const rows = listComplaints({ studentId });
  return {
    stats: computeStats(rows),
    categoryBreakdown: computeCategoryBreakdown(rows),
    monthlyTrend: computeMonthlyTrend(rows),
    recentComplaints: rows.slice(0, 5),
  };
}

export function getAdminDashboard(): AdminDashboardData {
  const store = readStore();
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
}

export function getAdminReports(): AdminReportData {
  const store = readStore();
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
}
