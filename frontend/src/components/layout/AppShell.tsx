import { useEffect, useRef, useState, type ReactNode } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  Activity,
  BookOpen,
  Bot,
  Briefcase,
  ChevronDown,
  Cloud,
  Code2,
  Compass,
  GitBranch,
  LayoutDashboard,
  LogOut,
  Map,
  Menu,
  MessageSquareText,
  Shield,
  Trophy,
  X,
} from 'lucide-react';
import { useAuth } from '../../app/AuthContext';
import { getApiDocsUrl } from '../../services/health';
import { Badge, BrandMark, Button, ThemeToggle } from '../ui';
import { cn } from '../../utils/cn';

const PRIMARY_NAV_ITEMS = [
  { to: '/', label: 'Overview', icon: Compass, end: true },
  { to: '/academy', label: 'Academy', icon: BookOpen, end: false },
  { to: '/projects', label: 'Projects', icon: Briefcase, end: false },
  { to: '/diagrams', label: 'Simulations', icon: GitBranch, end: false },
  { to: '/playground', label: 'Playground', icon: Code2, end: false },
] as const;

const MORE_NAV_ITEMS = [
  { to: '/assistant', label: 'AI Tutor', icon: Bot, end: false },
  { to: '/challenges', label: 'Challenges', icon: Trophy, end: false },
  { to: '/interviews', label: 'Interviews', icon: MessageSquareText, end: false },
  { to: '/integrations/salesforce', label: 'Org Integration', icon: Cloud, end: false },
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, end: false },
  { to: '/roadmap', label: 'Roadmap', icon: Map, end: false },
  { to: '/status', label: 'System Status', icon: Activity, end: false },
] as const;

const ALL_NAV_ITEMS = [...PRIMARY_NAV_ITEMS, ...MORE_NAV_ITEMS] as const;

export function AppShell({ children }: { children: ReactNode }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const moreRef = useRef<HTMLDivElement | null>(null);
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const isMoreActive = MORE_NAV_ITEMS.some(({ to }) =>
    location.pathname.startsWith(to),
  );

  useEffect(() => {
    setMobileMenuOpen(false);
    setMoreOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!mobileMenuOpen && !moreOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMobileMenuOpen(false);
        setMoreOpen(false);
      }
    };
    const handleClickOutside = (event: MouseEvent) => {
      if (
        moreRef.current &&
        !moreRef.current.contains(event.target as Node)
      ) {
        setMoreOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [mobileMenuOpen, moreOpen]);

  const handleLogout = async () => {
    await logout();
    navigate('/', { replace: true });
  };

  return (
    <div className="flex min-h-screen flex-col bg-bg text-fg">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <header className="sticky top-0 z-40 border-b border-border bg-surface/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 px-4 sm:px-6 lg:gap-3 lg:px-8">
          <NavLink
            to="/"
            className="flex shrink-0 items-center gap-2.5 rounded-lg py-1 pr-2 text-left no-underline whitespace-nowrap"
          >
            <BrandMark />
            <div className="leading-tight whitespace-nowrap">
              <span className="block text-sm font-bold tracking-tight text-fg whitespace-nowrap sm:text-base">
                Nabha Tech
              </span>
              <span className="block text-xs font-medium text-fg-muted whitespace-nowrap">
                Salesforce Academy
              </span>
            </div>
          </NavLink>

          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-1 lg:flex"
          >
            {PRIMARY_NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) =>
                  cn(
                    'inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-[var(--radius-control)] px-2.5 py-2 text-sm font-medium transition-colors',
                    isActive
                      ? 'bg-accent-soft text-nabha-navy dark:text-nabha-cyan'
                      : 'text-fg-secondary hover:bg-surface-subtle hover:text-fg',
                  )
                }
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                {label}
              </NavLink>
            ))}

            <div className="relative" ref={moreRef}>
              <button
                type="button"
                aria-expanded={moreOpen}
                aria-haspopup="menu"
                onClick={() => setMoreOpen((open) => !open)}
                className={cn(
                  'inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-[var(--radius-control)] px-2.5 py-2 text-sm font-medium transition-colors',
                  isMoreActive || moreOpen
                    ? 'bg-accent-soft text-nabha-navy dark:text-nabha-cyan'
                    : 'text-fg-secondary hover:bg-surface-subtle hover:text-fg',
                )}
              >
                More
                <ChevronDown
                  className={cn(
                    'h-4 w-4 shrink-0 transition-transform',
                    moreOpen && 'rotate-180',
                  )}
                  aria-hidden="true"
                />
              </button>

              {moreOpen && (
                <div
                  role="menu"
                  aria-label="More pages"
                  className="absolute left-0 top-full z-50 mt-2 w-56 rounded-[var(--radius-card)] border border-border bg-surface p-1.5 shadow-lg"
                >
                  {MORE_NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
                    <NavLink
                      key={to}
                      to={to}
                      end={end}
                      role="menuitem"
                      className={({ isActive }) =>
                        cn(
                          'flex items-center gap-2.5 rounded-[var(--radius-control)] px-3 py-2 text-sm font-medium no-underline transition-colors',
                          isActive
                            ? 'bg-accent-soft text-nabha-navy dark:text-nabha-cyan'
                            : 'text-fg-secondary hover:bg-surface-subtle hover:text-fg',
                        )
                      }
                    >
                      <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                      {label}
                    </NavLink>
                  ))}
                  {user?.role === 'ADMIN' && (
                    <NavLink
                      to="/admin"
                      role="menuitem"
                      className={({ isActive }) =>
                        cn(
                          'mt-1 flex items-center gap-2.5 rounded-[var(--radius-control)] border-t border-border px-3 py-2 pt-2.5 text-sm font-medium no-underline transition-colors',
                          isActive
                            ? 'bg-accent-soft text-nabha-navy dark:text-nabha-cyan'
                            : 'text-fg-secondary hover:bg-surface-subtle hover:text-fg',
                        )
                      }
                    >
                      <Shield className="h-4 w-4 shrink-0" aria-hidden="true" />
                      Admin
                    </NavLink>
                  )}
                </div>
              )}
            </div>
          </nav>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            {user ? (
              <div className="hidden items-center gap-2 lg:flex">
                <Badge variant={user.role === 'ADMIN' ? 'info' : 'neutral'} className="whitespace-nowrap">
                  {user.fullName}
                </Badge>
                <Button variant="ghost" size="sm" onClick={() => void handleLogout()} className="whitespace-nowrap">
                  <LogOut className="h-4 w-4" aria-hidden="true" />
                  Sign out
                </Button>
              </div>
            ) : (
              <div className="hidden items-center gap-1.5 lg:flex">
                <NavLink to="/login" className="no-underline">
                  <Button variant="ghost" size="sm" className="whitespace-nowrap">
                    Sign in
                  </Button>
                </NavLink>
                <NavLink to="/register" className="no-underline">
                  <Button size="sm" className="whitespace-nowrap">Register</Button>
                </NavLink>
              </div>
            )}
            <ThemeToggle />
            <Button
              variant="secondary"
              size="sm"
              className="lg:hidden"
              aria-label={
                mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'
              }
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-navigation"
              onClick={() => setMobileMenuOpen((open) => !open)}
            >
              {mobileMenuOpen ? (
                <X className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Menu className="h-4 w-4" aria-hidden="true" />
              )}
            </Button>
          </div>
        </div>

        {mobileMenuOpen && (
          <nav
            id="mobile-navigation"
            aria-label="Mobile navigation"
            className="border-t border-border bg-surface px-4 py-3 lg:hidden"
          >
            <div className="flex flex-col gap-1">
              {ALL_NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={end}
                  className={({ isActive }) =>
                    cn(
                      'inline-flex items-center gap-2.5 rounded-[var(--radius-control)] px-3 py-2.5 text-sm font-medium transition-colors',
                      isActive
                        ? 'bg-accent-soft text-nabha-navy dark:text-nabha-cyan'
                        : 'text-fg-secondary hover:bg-surface-subtle hover:text-fg',
                    )
                  }
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                  {label}
                </NavLink>
              ))}
              {user?.role === 'ADMIN' && (
                <NavLink
                  to="/admin"
                  className={({ isActive }) =>
                    cn(
                      'inline-flex items-center gap-2.5 rounded-[var(--radius-control)] px-3 py-2.5 text-sm font-medium transition-colors',
                      isActive
                        ? 'bg-accent-soft text-nabha-navy dark:text-nabha-cyan'
                        : 'text-fg-secondary hover:bg-surface-subtle hover:text-fg',
                    )
                  }
                >
                  <Shield className="h-4 w-4" aria-hidden="true" />
                  Admin
                </NavLink>
              )}
              <div className="mt-2 border-t border-border pt-2">
                {user ? (
                  <div className="flex items-center justify-between gap-2 px-2">
                    <span className="text-sm font-medium text-fg">
                      {user.fullName}
                    </span>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => void handleLogout()}
                    >
                      Sign out
                    </Button>
                  </div>
                ) : (
                  <div className="flex gap-2">
                    <NavLink to="/login" className="flex-1 no-underline">
                      <Button variant="secondary" size="sm" className="w-full">
                        Sign in
                      </Button>
                    </NavLink>
                    <NavLink to="/register" className="flex-1 no-underline">
                      <Button size="sm" className="w-full">
                        Register
                      </Button>
                    </NavLink>
                  </div>
                )}
              </div>
            </div>
          </nav>
        )}
      </header>

      <main id="main-content" className="flex-1">
        {children}
      </main>

      <footer className="mt-12 border-t border-border bg-surface">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-6 text-sm text-fg-secondary sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <p className="m-0">
            <strong className="font-semibold text-fg">
              Nabha Tech – Salesforce Academy
            </strong>{' '}
            · Learn Salesforce. Understand the Execution.
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <NavLink
              to="/roadmap"
              className="text-fg-secondary underline-offset-4 hover:text-fg hover:underline"
            >
              Roadmap
            </NavLink>
            <NavLink
              to="/status"
              className="text-fg-secondary underline-offset-4 hover:text-fg hover:underline"
            >
              System Status
            </NavLink>
            <a
              href={getApiDocsUrl()}
              target="_blank"
              rel="noreferrer"
              className="text-nabha-blue underline-offset-4 hover:underline dark:text-nabha-cyan"
            >
              API Docs
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
