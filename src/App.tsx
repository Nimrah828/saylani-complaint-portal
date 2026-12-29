import { useState } from 'react';
import { CheckCircle2, FilePlus2, X } from 'lucide-react';
import { api, setAuthToken } from './lib/api.ts';
import type {
  ComplaintRecord,
  ComplaintStatus,
  UserProfile,
} from './types.ts';
import { ComplaintDetailModal } from './components/ComplaintDetailModal.tsx';
import { ConfirmModal } from './components/ConfirmModal.tsx';
import { PortalLayout, type PortalPage } from './components/PortalLayout.tsx';
import { AdminComplaintsPage } from './pages/AdminComplaintsPage.tsx';
import { AdminDashboard } from './pages/AdminDashboard.tsx';
import { AuthPage } from './pages/AuthPage.tsx';
import { ManageStudentsPage } from './pages/ManageStudentsPage.tsx';
import { MyComplaintsPage } from './pages/MyComplaintsPage.tsx';
import { ProfilePage } from './pages/ProfilePage.tsx';
import { ReportsPage } from './pages/ReportsPage.tsx';
import { StudentDashboard } from './pages/StudentDashboard.tsx';
import { SubmitComplaintPage } from './pages/SubmitComplaintPage.tsx';

function getPageMeta(role: UserProfile['role'], page: PortalPage): {
  title: string;
  breadcrumb: string;
} {
  if (role === 'admin') {
    switch (page) {
      case 'complaints':
        return { title: 'All Complaints', breadcrumb: 'Admin Console / Complaints' };
      case 'students':
        return { title: 'Manage Students', breadcrumb: 'Admin Console / Students' };
      case 'reports':
        return { title: 'Reports & Analytics', breadcrumb: 'Admin Console / Reports' };
      default:
        return { title: 'Admin Dashboard', breadcrumb: 'Admin Console / Overview' };
    }
  }
  switch (page) {
    case 'submit':
      return { title: 'Submit Complaint', breadcrumb: 'Student Portal / New Ticket' };
    case 'complaints':
      return { title: 'My Complaints', breadcrumb: 'Student Portal / History' };
    case 'profile':
      return { title: 'Profile', breadcrumb: 'Student Portal / Account' };
    default:
      return { title: 'Student Dashboard', breadcrumb: 'Student Portal / Overview' };
  }
}

export default function App() {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [activePage, setActivePage] = useState<PortalPage>('dashboard');
  const [refreshKey, setRefreshKey] = useState(0);
  const [selectedComplaint, setSelectedComplaint] = useState<ComplaintRecord | null>(null);
  const [complaintToDelete, setComplaintToDelete] = useState<ComplaintRecord | null>(null);
  const [deletingComplaint, setDeletingComplaint] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  function showToast(message: string) {
    setToast(message);
    window.setTimeout(() => {
      setToast((curr) => (curr === message ? null : curr));
    }, 3600);
  }

  function handleAuthenticated(profile: UserProfile) {
    setUser(profile);
    setActivePage('dashboard');
    setSelectedComplaint(null);
    setRefreshKey((k) => k + 1);
  }

  function handleLogout() {
    setAuthToken(null);
    setUser(null);
    setActivePage('dashboard');
    setSelectedComplaint(null);
    setComplaintToDelete(null);
  }

  async function handleUpdateComplaintStatus(
    id: string,
    status: ComplaintStatus,
    adminNote = '',
  ) {
    const res = await api.updateComplaintStatus(id, { status, adminNote });
    setSelectedComplaint((curr) => (curr?.id === id ? res.complaint : curr));
    setRefreshKey((k) => k + 1);
    showToast(`${res.complaint.ticketCode} updated to ${status}.`);
  }

  async function handleConfirmDeleteComplaint() {
    if (!complaintToDelete) return;
    setDeletingComplaint(true);
    try {
      await api.deleteComplaint(complaintToDelete.id);
      const code = complaintToDelete.ticketCode;
      setSelectedComplaint((curr) => (curr?.id === complaintToDelete.id ? null : curr));
      setComplaintToDelete(null);
      setRefreshKey((k) => k + 1);
      showToast(`Complaint ${code} deleted.`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to delete complaint.');
    } finally {
      setDeletingComplaint(false);
    }
  }

  if (!user) {
    return <AuthPage onAuthenticated={handleAuthenticated} />;
  }

  const meta = getPageMeta(user.role, activePage);

  const headerAction =
    user.role === 'student' && activePage !== 'submit' ? (
      <button
        type="button"
        onClick={() => setActivePage('submit')}
        className="inline-flex items-center gap-1.5 rounded-lg bg-[#009A44] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#007F38] transition-colors cursor-pointer whitespace-nowrap shrink-0"
      >
        <FilePlus2 className="h-3.5 w-3.5" />
        <span className="hidden sm:inline">Submit Complaint</span>
        <span className="sm:hidden">New</span>
      </button>
    ) : undefined;

  return (
    <>
      <PortalLayout
        user={user}
        activePage={activePage}
        pageTitle={meta.title}
        breadcrumb={meta.breadcrumb}
        headerAction={headerAction}
        onNavigate={setActivePage}
        onLogout={handleLogout}
      >
        {user.role === 'student' ? (
          activePage === 'submit' ? (
            <SubmitComplaintPage
              user={user}
              onSubmitted={() => {
                setRefreshKey((k) => k + 1);
                showToast('Complaint submitted successfully.');
              }}
              onViewMyComplaints={() => setActivePage('complaints')}
            />
          ) : activePage === 'complaints' ? (
            <MyComplaintsPage
              refreshKey={refreshKey}
              onSelectComplaint={setSelectedComplaint}
              onNavigateSubmit={() => setActivePage('submit')}
            />
          ) : activePage === 'profile' ? (
            <ProfilePage
              user={user}
              onUserUpdated={(updated) => {
                setUser(updated);
                showToast('Profile saved.');
              }}
            />
          ) : (
            <StudentDashboard
              user={user}
              refreshKey={refreshKey}
              onNavigateSubmit={() => setActivePage('submit')}
              onNavigateComplaints={() => setActivePage('complaints')}
              onSelectComplaint={setSelectedComplaint}
            />
          )
        ) : activePage === 'complaints' ? (
          <AdminComplaintsPage
            refreshKey={refreshKey}
            onSelectComplaint={setSelectedComplaint}
            onQuickStatusChange={(id, nextStatus) =>
              handleUpdateComplaintStatus(id, nextStatus)
            }
            onRequestDelete={setComplaintToDelete}
          />
        ) : activePage === 'students' ? (
          <ManageStudentsPage
            refreshKey={refreshKey}
            onDataChanged={() => setRefreshKey((k) => k + 1)}
          />
        ) : activePage === 'reports' ? (
          <ReportsPage refreshKey={refreshKey} />
        ) : (
          <AdminDashboard
            refreshKey={refreshKey}
            onSelectComplaint={setSelectedComplaint}
            onRequestDelete={setComplaintToDelete}
            onNavigateAllComplaints={() => setActivePage('complaints')}
            onNavigateReports={() => setActivePage('reports')}
          />
        )}
      </PortalLayout>

      <ComplaintDetailModal
        complaint={selectedComplaint}
        role={user.role}
        onClose={() => setSelectedComplaint(null)}
        onUpdateStatus={user.role === 'admin' ? handleUpdateComplaintStatus : undefined}
        onRequestDelete={user.role === 'admin' ? setComplaintToDelete : undefined}
      />

      <ConfirmModal
        open={Boolean(complaintToDelete)}
        title="Delete Complaint"
        description={
          complaintToDelete
            ? `Permanently delete complaint ${complaintToDelete.ticketCode} ("${complaintToDelete.title}")? This action cannot be undone.`
            : ''
        }
        confirmLabel="Delete Complaint"
        busy={deletingComplaint}
        onConfirm={handleConfirmDeleteComplaint}
        onCancel={() => setComplaintToDelete(null)}
      />

      {toast && (
        <div
          role="status"
          className="fixed bottom-5 right-5 z-50 flex items-center gap-2.5 rounded-xl bg-[#0B2545] px-4 py-3 text-sm font-medium text-white shadow-lg animate-portal-in no-print"
        >
          <CheckCircle2 className="h-4 w-4 text-[#8DC63F] shrink-0" />
          <span>{toast}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            className="ml-1 text-slate-300 hover:text-white cursor-pointer"
            aria-label="Dismiss notification"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}
    </>
  );
}
