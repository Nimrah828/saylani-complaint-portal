import { useState, type ReactNode } from 'react';
import {
  BarChart3,
  ClipboardList,
  FilePlus2,
  LayoutDashboard,
  LogOut,
  Menu,
  UserCircle,
  Users,
  X,
} from 'lucide-react';
import type { UserProfile } from '../types.ts';
import { SaylaniLogo } from './SaylaniLogo.tsx';

export type StudentPage = 'dashboard' | 'submit' | 'complaints' | 'profile';
export type AdminPage = 'dashboard' | 'complaints' | 'students' | 'reports';
export type PortalPage = StudentPage | AdminPage;

interface NavItem {
  id: PortalPage;
  label: string;
  icon: typeof LayoutDashboard;
}

const STUDENT_NAV: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'submit', label: 'Submit Complaint', icon: FilePlus2 },
  { id: 'complaints', label: 'My Complaints', icon: ClipboardList },
  { id: 'profile', label: 'Profile', icon: UserCircle },
];

const ADMIN_NAV: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'complaints', label: 'All Complaints', icon: ClipboardList },
  { id: 'students', label: 'Manage Students', icon: Users },
  { id: 'reports', label: 'Reports', icon: BarChart3 },
];

interface PortalLayoutProps {
  user: UserProfile;
  activePage: PortalPage;
  pageTitle: string;
  breadcrumb: string;
  headerAction?: ReactNode;
  onNavigate: (page: PortalPage) => void;
  onLogout: () => void;
  children: ReactNode;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'S';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function PortalLayout({
  user,
  activePage,
  pageTitle,
  breadcrumb,
  headerAction,
  onNavigate,
  onLogout,
  children,
}: PortalLayoutProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const navItems = user.role === 'admin' ? ADMIN_NAV : STUDENT_NAV;

  const handleSelect = (page: PortalPage) => {
    onNavigate(page);
    setMobileOpen(false);
  };

  const sidebarContent = (
    <div className="flex h-full flex-col bg-[#0B2545] text-white">
      <div className="flex items-center justify-between px-5 py-5 border-b border-white/10">
        <SaylaniLogo
          variant="dark"
          subtitle={user.role === 'admin' ? 'Admin Console' : 'Student Portal'}
        />
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className="lg:hidden rounded-lg p-1.5 text-slate-300 hover:bg-white/10 hover:text-white cursor-pointer"
          aria-label="Close navigation menu"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <div className="px-4 pt-5 pb-2">
        <p className="px-3 text-[11px] font-semibold uppercase tracking-[0.1em] text-slate-400">
          {user.role === 'admin' ? 'Administration' : 'Student Services'}
        </p>
      </div>

      <nav className="flex-1 space-y-1 px-3 overflow-y-auto" aria-label="Sidebar navigation">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activePage === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelect(item.id)}
              className={`w-full flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                isActive
                  ? 'bg-[#009A44] text-white shadow-sm'
                  : 'text-slate-200 hover:bg-[#13345D] hover:text-white'
              }`}
            >
              <Icon className="h-4.5 w-4.5 shrink-0" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="border-t border-white/10 p-4 space-y-3">
        <div className="flex items-center gap-3 rounded-xl bg-white/5 px-3 py-2.5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#8DC63F]/20 font-display text-xs font-bold text-[#8DC63F]">
            {getInitials(user.name)}
          </div>
          <div className="min-w-0 leading-tight">
            <p className="text-sm font-semibold text-white truncate">{user.name}</p>
            <p className="text-[11px] text-slate-300 truncate">{user.campus}</p>
          </div>
        </div>

        <button
          type="button"
          onClick={onLogout}
          className="w-full flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-slate-200 hover:bg-rose-500/15 hover:text-rose-200 transition-colors cursor-pointer whitespace-nowrap"
        >
          <LogOut className="h-4.5 w-4.5 shrink-0" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#F6F8F7]">
      <aside className="hidden lg:fixed lg:inset-y-0 lg:flex lg:w-64 lg:flex-col z-30">
        {sidebarContent}
      </aside>

      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
        >
          <div
            className="fixed inset-0 bg-[#0B2545]/55 backdrop-blur-[1px]"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative flex w-64 max-w-[82vw] flex-col z-50">
            {sidebarContent}
          </div>
        </div>
      )}

      <div className="flex flex-1 flex-col lg:pl-64 min-w-0">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b border-slate-200 bg-white/95 backdrop-blur-sm px-4 sm:px-6 lg:px-8 no-print">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden rounded-lg border border-slate-200 p-2 text-[#0B2545] hover:bg-slate-50 cursor-pointer shrink-0"
              aria-label="Open navigation menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="sm:hidden shrink-0">
              <SaylaniLogo variant="light" size="sm" compact />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-medium text-slate-500 truncate">{breadcrumb}</p>
              <h1 className="font-display text-base sm:text-lg font-bold text-[#0B2545] truncate leading-tight">
                {pageTitle}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {headerAction}
            <div className="hidden sm:flex items-center gap-2.5 border-l border-slate-200 pl-3">
              <div className="text-right leading-tight">
                <p className="text-xs font-semibold text-[#0B2545] whitespace-nowrap">
                  {user.name}
                </p>
                <p className="text-[11px] font-medium text-[#009A44] whitespace-nowrap">
                  {user.role === 'admin' ? 'Administrator' : 'Student'}
                </p>
              </div>
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#0B2545] font-display text-xs font-bold text-white">
                {getInitials(user.name)}
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 min-w-0">
          <div className="mx-auto max-w-7xl animate-portal-in">{children}</div>
        </main>
      </div>
    </div>
  );
}
