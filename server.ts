import express from 'express';
import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';
import { z } from 'zod';
import {
  hashPassword,
  requireAdmin,
  requireAuth,
  signAuthToken,
  verifyPassword,
  type AuthRequest,
} from './server/auth.ts';
import {
  createComplaint,
  createUser,
  deleteComplaintById,
  deleteStudentById,
  findAuthUserByEmail,
  getAdminDashboard,
  getAdminReports,
  getComplaintById,
  getStudentDashboard,
  hasAdminAccount,
  listComplaints,
  listStudents,
  setStudentActiveStatus,
  updateComplaintStatus,
  updateUserProfile,
} from './server/store.ts';

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const DIST_DIR = path.resolve(process.cwd(), 'dist');

app.disable('x-powered-by');
app.use(express.json({ limit: '1mb' }));

app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

const categorySchema = z.enum(['IT', 'Electricity', 'Water', 'Classroom', 'Other']);
const prioritySchema = z.enum(['Low', 'Medium', 'High']);
const statusSchema = z.enum(['Pending', 'In Progress', 'Resolved']);
const roleSchema = z.enum(['student', 'admin']);

const registerSchema = z.object({
  name: z.string().trim().min(2, 'Please enter your full name.').max(100),
  email: z.string().trim().email('Please enter a valid email address.').max(150),
  password: z.string().min(6, 'Password must be at least 6 characters.').max(128),
  rollNumber: z.string().trim().max(40).optional().default(''),
  campus: z.string().trim().max(80).optional().default('Bahadurabad Head Office'),
  department: z.string().trim().max(80).optional().default('Web & Mobile App Dev'),
  phone: z.string().trim().max(30).optional().default(''),
});

const bootstrapAdminSchema = z.object({
  name: z.string().trim().min(2, 'Please enter administrator name.').max(100),
  email: z.string().trim().email('Please enter a valid email address.').max(150),
  password: z.string().min(8, 'Admin password must be at least 8 characters.').max(128),
  campus: z.string().trim().max(80).optional().default('Bahadurabad Head Office'),
  phone: z.string().trim().max(30).optional().default(''),
});

const loginSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address.'),
  password: z.string().min(1, 'Password is required.'),
  role: roleSchema,
});

const profileUpdateSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters.').max(100),
  rollNumber: z.string().trim().max(40).optional().default(''),
  campus: z.string().trim().min(2, 'Campus is required.').max(80),
  department: z.string().trim().max(80).optional().default(''),
  phone: z.string().trim().max(30).optional().default(''),
});

const createComplaintSchema = z.object({
  title: z.string().trim().min(5, 'Title must be at least 5 characters.').max(160),
  studentName: z.string().trim().min(2, 'Student name is required.').max(100),
  email: z.string().trim().email('Please enter a valid email address.').max(150),
  category: categorySchema,
  priority: prioritySchema,
  description: z
    .string()
    .trim()
    .min(15, 'Please provide at least 15 characters describing the issue.')
    .max(2000),
});

const updateStatusSchema = z.object({
  status: statusSchema,
  adminNote: z.string().trim().max(1000).optional().default(''),
});

const toggleStudentSchema = z.object({
  isActive: z.boolean(),
});

function formatZodError(err: z.ZodError): string {
  return err.issues[0]?.message ?? 'Invalid input provided.';
}

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' });
});

app.get('/api/auth/setup-status', (_req, res) => {
  const configuredAdminEmail = process.env.ADMIN_EMAIL?.trim();
  res.json({
    hasAdmin: hasAdminAccount(),
    adminEmailRestricted: Boolean(configuredAdminEmail),
  });
});

app.post('/api/auth/bootstrap-admin', (req, res) => {
  if (hasAdminAccount()) {
    res.status(409).json({
      error: 'An administrator account already exists. Please sign in instead.',
    });
    return;
  }

  const parsed = bootstrapAdminSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: formatZodError(parsed.error) });
    return;
  }

  const configuredAdminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  if (configuredAdminEmail && parsed.data.email.toLowerCase() !== configuredAdminEmail) {
    res.status(403).json({
      error: 'This email is not authorized to claim the initial administrator account.',
    });
    return;
  }

  try {
    const user = createUser({
      name: parsed.data.name,
      email: parsed.data.email,
      passwordHash: hashPassword(parsed.data.password),
      role: 'admin',
      rollNumber: 'ADMIN-HQ',
      campus: parsed.data.campus,
      department: 'Campus Administration',
      phone: parsed.data.phone,
    });
    const token = signAuthToken(user);
    res.status(201).json({ user, token });
  } catch (err) {
    if (err instanceof Error && err.message === 'EMAIL_EXISTS') {
      res.status(409).json({ error: 'An account with this email already exists.' });
      return;
    }
    throw err;
  }
});

app.post('/api/auth/register', (req, res) => {
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: formatZodError(parsed.error) });
    return;
  }

  try {
    const user = createUser({
      name: parsed.data.name,
      email: parsed.data.email,
      passwordHash: hashPassword(parsed.data.password),
      role: 'student',
      rollNumber: parsed.data.rollNumber,
      campus: parsed.data.campus,
      department: parsed.data.department,
      phone: parsed.data.phone,
    });
    const token = signAuthToken(user);
    res.status(201).json({ user, token });
  } catch (err) {
    if (err instanceof Error && err.message === 'EMAIL_EXISTS') {
      res.status(409).json({ error: 'An account with this email already exists. Please sign in.' });
      return;
    }
    throw err;
  }
});

app.post('/api/auth/login', (req, res) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: formatZodError(parsed.error) });
    return;
  }

  const stored = findAuthUserByEmail(parsed.data.email);
  if (!stored || !verifyPassword(parsed.data.password, stored.passwordHash)) {
    res.status(401).json({ error: 'Invalid email or password.' });
    return;
  }

  if (stored.role !== parsed.data.role) {
    res.status(403).json({
      error:
        stored.role === 'admin'
          ? 'This account is an administrator account. Switch to the Admin tab to sign in.'
          : 'This account is registered as a student. Switch to the Student tab to sign in.',
    });
    return;
  }

  if (!stored.isActive) {
    res.status(403).json({
      error: 'Your student account has been deactivated. Please contact campus administration.',
    });
    return;
  }

  const user = {
    id: stored.id,
    name: stored.name,
    email: stored.email,
    role: stored.role,
    rollNumber: stored.rollNumber,
    campus: stored.campus,
    department: stored.department,
    phone: stored.phone,
    isActive: stored.isActive,
    createdAt: stored.createdAt,
  };
  const token = signAuthToken(user);
  res.json({ user, token });
});

app.get('/api/auth/me', requireAuth, (req: AuthRequest, res) => {
  res.json({ user: req.user });
});

app.patch('/api/profile', requireAuth, (req: AuthRequest, res) => {
  const parsed = profileUpdateSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: formatZodError(parsed.error) });
    return;
  }
  const updated = updateUserProfile(req.user!.id, parsed.data);
  if (!updated) {
    res.status(404).json({ error: 'User account not found.' });
    return;
  }
  res.json({ user: updated });
});

app.get('/api/dashboard/student', requireAuth, (req: AuthRequest, res) => {
  res.json(getStudentDashboard(req.user!.id));
});

app.get('/api/dashboard/admin', requireAuth, requireAdmin, (_req, res) => {
  res.json(getAdminDashboard());
});

app.get('/api/complaints', requireAuth, (req: AuthRequest, res) => {
  const search = typeof req.query.search === 'string' ? req.query.search : undefined;
  const category = typeof req.query.category === 'string' ? req.query.category : undefined;
  const status = typeof req.query.status === 'string' ? req.query.status : undefined;
  const priority = typeof req.query.priority === 'string' ? req.query.priority : undefined;

  const complaints = listComplaints({
    studentId: req.user!.role === 'admin' ? undefined : req.user!.id,
    search,
    category,
    status,
    priority,
  });

  res.json({ complaints });
});

app.get('/api/complaints/:id', requireAuth, (req: AuthRequest, res) => {
  const id = String(req.params.id);
  const complaint = getComplaintById(id);
  if (!complaint) {
    res.status(404).json({ error: 'Complaint not found.' });
    return;
  }
  if (req.user!.role !== 'admin' && complaint.studentId !== req.user!.id) {
    res.status(403).json({ error: 'You do not have permission to view this complaint.' });
    return;
  }
  res.json({ complaint });
});

app.post('/api/complaints', requireAuth, (req: AuthRequest, res) => {
  const parsed = createComplaintSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: formatZodError(parsed.error) });
    return;
  }

  const complaint = createComplaint({
    user: req.user!,
    title: parsed.data.title,
    studentName: parsed.data.studentName,
    email: parsed.data.email,
    category: parsed.data.category,
    priority: parsed.data.priority,
    description: parsed.data.description,
  });

  res.status(201).json({ complaint });
});

app.patch('/api/complaints/:id/status', requireAuth, requireAdmin, (req: AuthRequest, res) => {
  const id = String(req.params.id);
  const parsed = updateStatusSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: formatZodError(parsed.error) });
    return;
  }

  const updated = updateComplaintStatus({
    id,
    status: parsed.data.status,
    adminNote: parsed.data.adminNote,
    adminName: req.user!.name,
  });

  if (!updated) {
    res.status(404).json({ error: 'Complaint not found.' });
    return;
  }

  res.json({ complaint: updated });
});

app.delete('/api/complaints/:id', requireAuth, requireAdmin, (req: AuthRequest, res) => {
  const id = String(req.params.id);
  const deleted = deleteComplaintById(id);
  if (!deleted) {
    res.status(404).json({ error: 'Complaint not found.' });
    return;
  }
  res.json({ deleted: true, id });
});

app.get('/api/admin/students', requireAuth, requireAdmin, (req: AuthRequest, res) => {
  const search = typeof req.query.search === 'string' ? req.query.search : undefined;
  res.json({ students: listStudents(search) });
});

app.patch('/api/admin/students/:id/status', requireAuth, requireAdmin, (req: AuthRequest, res) => {
  const id = String(req.params.id);
  const parsed = toggleStudentSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: formatZodError(parsed.error) });
    return;
  }
  const updated = setStudentActiveStatus(id, parsed.data.isActive);
  if (!updated) {
    res.status(404).json({ error: 'Student account not found.' });
    return;
  }
  res.json({ student: updated });
});

app.delete('/api/admin/students/:id', requireAuth, requireAdmin, (req: AuthRequest, res) => {
  const id = String(req.params.id);
  const deleted = deleteStudentById(id);
  if (!deleted) {
    res.status(404).json({ error: 'Student account not found.' });
    return;
  }
  res.json({ deleted: true, id });
});

app.get('/api/admin/reports', requireAuth, requireAdmin, (_req, res) => {
  res.json(getAdminReports());
});

app.use('/api', (_req, res) => {
  res.status(404).json({ error: 'API endpoint not found.' });
});

app.use(
  (
    err: unknown,
    _req: express.Request,
    res: express.Response,
    _next: express.NextFunction,
  ) => {
    console.error('Unhandled server error:', err);
    res.status(500).json({ error: 'An unexpected server error occurred. Please try again.' });
  },
);

async function startServer(): Promise<void> {
  if (process.env.NODE_ENV === 'production' && fs.existsSync(DIST_DIR)) {
    app.use(express.static(DIST_DIR));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(DIST_DIR, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Saylani Student Complaint Portal listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
