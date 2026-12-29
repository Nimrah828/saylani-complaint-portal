import { useCallback, useEffect, useState } from 'react';
import {
  CheckCircle2,
  Search,
  Trash2,
  UserCheck,
  Users,
  UserX,
} from 'lucide-react';
import { api, formatShortDate } from '../lib/api.ts';
import type { StudentSummary } from '../types.ts';
import { ConfirmModal } from '../components/ConfirmModal.tsx';
import { ErrorBanner } from '../components/StatusText.tsx';

interface ManageStudentsPageProps {
  refreshKey: number;
  onDataChanged: () => void;
}

export function ManageStudentsPage({
  refreshKey,
  onDataChanged,
}: ManageStudentsPageProps) {
  const [students, setStudents] = useState<StudentSummary[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [studentToDelete, setStudentToDelete] = useState<StudentSummary | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadStudents = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.getStudents(search);
      setStudents(res.students);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load students.');
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => {
    const timer = window.setTimeout(loadStudents, 180);
    return () => window.clearTimeout(timer);
  }, [loadStudents, refreshKey]);

  async function toggleStatus(student: StudentSummary) {
    setBusyId(student.id);
    setError(null);
    try {
      await api.setStudentActiveStatus(student.id, !student.isActive);
      setStudents((prev) =>
        prev.map((s) => (s.id === student.id ? { ...s, isActive: !student.isActive } : s)),
      );
      onDataChanged();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not update student status.');
    } finally {
      setBusyId(null);
    }
  }

  async function confirmDeleteStudent() {
    if (!studentToDelete) return;
    setDeleting(true);
    setError(null);
    try {
      await api.deleteStudent(studentToDelete.id);
      setStudents((prev) => prev.filter((s) => s.id !== studentToDelete.id));
      setStudentToDelete(null);
      onDataChanged();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not remove student account.');
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 min-w-0">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search students by name, email, roll number, or campus..."
            className="w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3.5 py-2 text-sm text-[#0B2545] placeholder:text-slate-400 focus:border-[#009A44] focus:outline-none focus:ring-2 focus:ring-[#009A44]/20"
          />
        </div>
        <p className="text-xs font-semibold text-slate-600 tabular-nums whitespace-nowrap">
          {loading ? 'Loading...' : `${students.length} Student${students.length === 1 ? '' : 's'}`}
        </p>
      </div>

      {error && <ErrorBanner message={error} onDismiss={() => setError(null)} />}

      <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        {loading ? (
          <div className="p-5 space-y-3">
            {[1, 2, 3, 4].map((row) => (
              <div key={row} className="h-12 w-full animate-pulse rounded-lg bg-slate-100" />
            ))}
          </div>
        ) : students.length === 0 ? (
          <div className="px-6 py-14 text-center">
            <Users className="mx-auto h-10 w-10 text-slate-300" />
            <h3 className="mt-3 font-display text-base font-bold text-[#0B2545]">
              No student records found
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              Try a different search term or wait for new student registrations.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[860px] text-left text-sm">
              <thead className="bg-slate-50/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500 border-b border-slate-200">
                <tr>
                  <th className="px-5 py-3">Student</th>
                  <th className="px-5 py-3">Roll Number</th>
                  <th className="px-5 py-3">Campus / Department</th>
                  <th className="px-5 py-3">Tickets (T · P · R)</th>
                  <th className="px-5 py-3">Joined</th>
                  <th className="px-5 py-3">Account</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {students.map((student) => (
                  <tr key={student.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-[#0B2545] leading-tight">{student.name}</p>
                      <p className="text-xs text-slate-500">{student.email}</p>
                    </td>
                    <td className="px-5 py-3.5 font-mono text-xs font-medium text-slate-700 whitespace-nowrap">
                      {student.rollNumber || '—'}
                    </td>
                    <td className="px-5 py-3.5">
                      <p className="text-xs font-medium text-[#0B2545]">{student.campus}</p>
                      <p className="text-xs text-slate-500">{student.department}</p>
                    </td>
                    <td className="px-5 py-3.5 font-mono text-xs text-slate-700 tabular-nums whitespace-nowrap">
                      <span className="font-semibold text-[#0B2545]">
                        {student.totalComplaints}
                      </span>{' '}
                      ·{' '}
                      <span className="text-amber-700">{student.pendingComplaints}</span> ·{' '}
                      <span className="text-emerald-700">{student.resolvedComplaints}</span>
                    </td>
                    <td className="px-5 py-3.5 font-mono text-xs text-slate-500 tabular-nums whitespace-nowrap">
                      {formatShortDate(student.createdAt)}
                    </td>
                    <td className="px-5 py-3.5">
                      {student.isActive ? (
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 whitespace-nowrap">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          <span>Active</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-rose-700 whitespace-nowrap">
                          <UserX className="h-3.5 w-3.5" />
                          <span>Suspended</span>
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-3.5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={busyId === student.id}
                          onClick={() => toggleStatus(student)}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-[#0B2545] hover:border-[#009A44] hover:text-[#009A44] cursor-pointer disabled:opacity-60"
                        >
                          {student.isActive ? (
                            <>
                              <UserX className="h-3.5 w-3.5" />
                              <span>Suspend</span>
                            </>
                          ) : (
                            <>
                              <UserCheck className="h-3.5 w-3.5" />
                              <span>Activate</span>
                            </>
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => setStudentToDelete(student)}
                          aria-label={`Remove ${student.name}`}
                          className="inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white p-1.5 text-slate-500 hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <ConfirmModal
        open={Boolean(studentToDelete)}
        title="Remove Student Account"
        description={
          studentToDelete
            ? `Remove ${studentToDelete.name} (${studentToDelete.email}) and their ${studentToDelete.totalComplaints} complaint record(s)? This action cannot be undone.`
            : ''
        }
        confirmLabel="Remove Student"
        busy={deleting}
        onConfirm={confirmDeleteStudent}
        onCancel={() => setStudentToDelete(null)}
      />
    </div>
  );
}
