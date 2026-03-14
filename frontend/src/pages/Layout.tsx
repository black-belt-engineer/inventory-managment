import { Link, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/auth-context';
import { Button } from '@/components/ui/button';

export default function Layout() {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/login', { replace: true });
  }

  return (
    <div className="min-h-svh bg-slate-900 text-slate-100 dark:bg-slate-950">
      <header className="sticky top-0 z-10 border-b border-slate-800 bg-slate-900/95 backdrop-blur dark:border-slate-800 dark:bg-slate-900/90 supports-[backdrop-filter]:dark:bg-slate-900/80">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-6 px-4">
          <nav className="flex items-center gap-2">
            <Link
              to="/assets"
              className="rounded-md px-3 py-2 text-sm font-medium text-slate-300 transition-colors hover:bg-indigo-600/20 hover:text-white dark:text-slate-300 dark:hover:bg-indigo-600/20 dark:hover:text-white"
            >
              {isAdmin ? 'Inventory' : 'My Equipment'}
            </Link>
            {isAdmin && (
              <>
                <Link
                  to="/analytics"
                  className="rounded-md px-3 py-2 text-sm font-medium text-slate-300 transition-colors hover:bg-indigo-600/20 hover:text-white dark:text-slate-300 dark:hover:bg-indigo-600/20 dark:hover:text-white"
                >
                  Analytics
                </Link>
                <Link
                  to="/risk"
                  className="rounded-md px-3 py-2 text-sm font-medium text-slate-300 transition-colors hover:bg-indigo-600/20 hover:text-white dark:text-slate-300 dark:hover:bg-indigo-600/20 dark:hover:text-white"
                >
                  Risk
                </Link>
              </>
            )}
            <Link
              to="/scan"
              className="rounded-md px-3 py-2 text-sm font-medium text-slate-300 transition-colors hover:bg-indigo-600/20 hover:text-white dark:text-slate-300 dark:hover:bg-indigo-600/20 dark:hover:text-white"
            >
              Scan
            </Link>
          </nav>
          <div className="flex items-center gap-4">
            <span className="hidden text-sm text-slate-400 dark:text-slate-500 sm:inline">
              {user?.email}
            </span>
            <span className="rounded-md bg-indigo-600/20 px-2.5 py-1 text-xs font-medium text-indigo-300 dark:bg-indigo-500/20 dark:text-indigo-300">
              {user?.role}
            </span>
            <Button variant="outline" size="sm" onClick={handleLogout}>
              Logout
            </Button>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-8 md:py-10">
        <Outlet />
      </main>
    </div>
  );
}
