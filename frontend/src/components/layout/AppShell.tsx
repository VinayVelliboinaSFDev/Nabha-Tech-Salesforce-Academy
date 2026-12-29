import { useEffect, useState, type ReactNode } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  Activity,
  Compass,
  LayoutDashboard,
  Map,
  Menu,
  X,
} from 'lucide-react';
import { BrandMark, Button, ThemeToggle } from '../ui';
import { cn } from '../../utils/cn';

const NAV_ITEMS = [
  { to: '/', label: 'Overview', icon: Compass, end: true },
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, end: false },
  { to: '/roadmap', label: 'Roadmap', icon: Map, end: false },
  { to: '/status', label: 'System Status', icon: Activity, end: false },
] as const;

export function AppShell({ children }: { children: ReactNode }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileMenuOpen]);

  return (
    <div className="flex min-h-screen flex-col bg-bg text-fg">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <header className="sticky top-0 z-40 border-b border-border bg-surface/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <NavLink
            to="/"
            className="flex items-center gap-3 rounded-lg py-1 pr-2 text-left no-underline"
          >
            <BrandMark />
            <div className="leading-tight">
              <span className="block text-sm font-bold tracking-tight text-fg sm:text-base">
                Nabha Tech
              </span>
              <span className="block text-xs font-medium text-fg-muted">
                Salesforce Academy
              </span>
            </div>
          </NavLink>

          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-1 md:flex"
          >
            {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) =>
                  cn(
                    'inline-flex items-center gap-2 rounded-[var(--radius-control)] px-3 py-2 text-sm font-medium transition-colors',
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
          </nav>

          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Button
              variant="secondary"
              size="sm"
              className="md:hidden"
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
            className="border-t border-border bg-surface px-4 py-3 md:hidden"
          >
            <div className="flex flex-col gap-1">
              {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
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
            · V1.1 UI &amp; Design System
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
              href="http://localhost:4000/api/docs"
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
