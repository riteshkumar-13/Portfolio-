import { Link, NavLink, Navigate, Outlet, useNavigate } from 'react-router-dom';
import {
  Briefcase,
  ExternalLink,
  FileUp,
  FolderKanban,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Mail,
  Moon,
  Sun,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';
import { cn, Skeleton } from '@/components/ui/Primitives';

const adminNav = [
  { to: '/admin', label: 'Profile & About', icon: LayoutDashboard, end: true },
  { to: '/admin/academics', label: 'Education & Results', icon: GraduationCap },
  { to: '/admin/projects', label: 'Projects', icon: FolderKanban },
  { to: '/admin/experience', label: 'Exp, Skills & Certs', icon: Briefcase },
  { to: '/admin/documents', label: 'Uploads & Resume', icon: FileUp },
  { to: '/admin/messages', label: 'Contact Enquiries', icon: Mail },
];

export default function AdminLayout() {
  const { user, loading, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl space-y-4 p-8">
        <Skeleton className="h-12 w-64" />
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/admin/login" replace />;
  }

  const handleLogout = async () => {
    await logout();
    navigate('/admin/login', { replace: true });
  };

  return (
    <div className="min-h-screen bg-surface text-ink">
      <header className="sticky top-0 z-30 border-b border-borderc bg-surface-card/90 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <Link to="/admin" className="text-base font-bold text-ink">
              Ritesh Portfolio CMS
            </Link>
            <span className="hidden rounded-full bg-blue-500/10 px-2.5 py-0.5 font-mono text-xs text-accent sm:inline-block">
              {user.email}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle theme"
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-borderc bg-surface text-ink-muted hover:text-ink"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
            <Link
              to="/"
              className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-borderc bg-surface px-3 text-xs font-medium text-ink hover:bg-surface-muted"
            >
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              View Live Site
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 text-xs font-semibold text-rose-500 hover:bg-rose-500/20"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              Sign Out
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-7xl gap-6 px-4 py-6 sm:px-6 lg:grid-cols-12">
        <aside className="lg:col-span-3">
          <nav
            aria-label="Admin navigation"
            className="flex gap-1.5 overflow-x-auto rounded-2xl glass-card p-2 lg:flex-col"
          >
            {adminNav.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    cn(
                      'flex shrink-0 items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors',
                      isActive
                        ? 'bg-gradient-to-r from-blue-600 to-violet-600 text-white font-semibold'
                        : 'text-ink-muted hover:bg-surface-muted hover:text-ink'
                    )
                  }
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </nav>
        </aside>

        <main className="min-w-0 lg:col-span-9">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
