import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AuthProvider } from './app/AuthContext';
import { ThemeProvider } from './app/ThemeContext';
import { AppRoutes } from './App';

const okPayload = {
  status: 'ok' as const,
  service: 'nabha-tech-salesforce-academy-api',
  version: '1.0.0',
  environment: 'development',
  timestamp: '2026-12-30T00:00:00.000Z',
  uptimeSeconds: 10.5,
  database: { status: 'up' as const, latencyMs: 3 },
};

function renderAt(initialEntry = '/') {
  return render(
    <ThemeProvider>
      <AuthProvider>
        <MemoryRouter initialEntries={[initialEntry]}>
          <AppRoutes />
        </MemoryRouter>
      </AuthProvider>
    </ThemeProvider>,
  );
}

describe('V1.1 + V1.2 Frontend', () => {
  const fetchMock = vi.fn();

  beforeEach(() => {
    vi.stubGlobal('fetch', fetchMock);
    window.localStorage.clear();
    document.documentElement.dataset.theme = 'light';
    document.documentElement.classList.remove('dark');
    // Default: unauthenticated refresh returns 401
    fetchMock.mockImplementation(async (input: RequestInfo | URL) => {
      const url = String(input);
      if (url.endsWith('/auth/refresh')) {
        return {
          ok: false,
          status: 401,
          json: async () => ({ message: 'Refresh token is required' }),
        };
      }
      return {
        ok: true,
        status: 200,
        json: async () => okPayload,
      };
    });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    fetchMock.mockReset();
  });

  it('renders landing page with Learning Tracks and updated navigation', () => {
    renderAt('/');

    expect(
      screen.getByRole('heading', { name: /salesforce systems mastery/i }),
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /^home$/i })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /view roadmap/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /explore delivery plan/i })).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /learning tracks/i })).toBeInTheDocument();
    expect(screen.getByText('Salesforce Fundamentals')).toBeInTheDocument();
    expect(screen.getByText('Core Apex')).toBeInTheDocument();
    expect(screen.getByText('Advanced Apex')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /open dashboard/i })).toBeInTheDocument();
  });

  it('toggles dark/light theme and persists preference in localStorage', async () => {
    const user = userEvent.setup();
    renderAt('/');

    const toggle = screen.getByRole('button', { name: /switch to dark theme/i });
    await user.click(toggle);

    expect(document.documentElement.dataset.theme).toBe('dark');
    expect(document.documentElement.classList.contains('dark')).toBe(true);
    expect(window.localStorage.getItem('nabha-theme')).toBe('dark');

    await user.click(
      screen.getByRole('button', { name: /switch to light theme/i }),
    );
    expect(document.documentElement.dataset.theme).toBe('light');
    expect(window.localStorage.getItem('nabha-theme')).toBe('light');
  });

  it('filters roadmap milestones cleanly', async () => {
    const user = userEvent.setup();
    renderAt('/roadmap');

    expect(screen.getByText('V1.0')).toBeInTheDocument();
    expect(screen.getByText('V1.2')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /^current$/i }));

    expect(screen.getByText('V2.3')).toBeInTheDocument();
    expect(screen.queryByText('V1.0')).not.toBeInTheDocument();
  });

  it('renders Interactive 2D Simulations explorer and switches scenes', async () => {
    const user = userEvent.setup();
    renderAt('/diagrams');

    expect(
      screen.getByRole('heading', { name: /interactive 2d simulations/i }),
    ).toBeInTheDocument();
    expect(screen.getByText('Simplified Teaching Model')).toBeInTheDocument();

    await user.click(
      screen.getByRole('tab', { name: /batch apex execution timeline/i }),
    );
    expect(
      screen.getByRole('heading', { name: /batch apex execution timeline/i }),
    ).toBeInTheDocument();
  });

  it('renders Academy course catalogue', async () => {
    fetchMock.mockImplementation(async (input: RequestInfo | URL) => {
      const url = String(input);
      if (url.endsWith('/auth/refresh')) {
        return {
          ok: false,
          status: 401,
          json: async () => ({ message: 'Refresh token is required' }),
        };
      }
      if (url.includes('/academy/courses')) {
        return {
          ok: true,
          status: 200,
          json: async () => ({
            items: [
              {
                id: 'c1',
                slug: 'salesforce-fundamentals-apex-essentials',
                title: 'Salesforce Fundamentals & Apex Essentials',
                summary: 'Multi-tenant architecture and bulk-safe Apex triggers.',
                level: 'BEGINNER',
                estimatedHours: 4,
                isPublicSample: true,
                moduleCount: 2,
                lessonCount: 3,
                publicSampleLessonCount: 2,
              },
            ],
            pagination: { page: 1, limit: 9, total: 1, totalPages: 1 },
          }),
        };
      }
      return { ok: true, status: 200, json: async () => okPayload };
    });

    renderAt('/academy');

    await waitFor(() => {
      expect(
        screen.getByText(/salesforce fundamentals & apex essentials/i),
      ).toBeInTheDocument();
    });
    expect(screen.getByText('Public Sample')).toBeInTheDocument();
  });

  it('redirects unauthenticated visitors from /admin to /login', async () => {
    renderAt('/admin');

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /sign in/i })).toBeInTheDocument();
    });
  });

  it('blocks STUDENT users from viewing /admin', async () => {
    fetchMock.mockImplementation(async (input: RequestInfo | URL) => {
      const url = String(input);
      if (url.endsWith('/auth/refresh')) {
        return {
          ok: true,
          status: 200,
          json: async () => ({
            accessToken: 'test-token',
            user: {
              id: 'u1',
              email: 'student@example.com',
              fullName: 'Asha Student',
              role: 'STUDENT',
              createdAt: '2026-12-30T00:00:00.000Z',
            },
          }),
        };
      }
      return { ok: true, status: 200, json: async () => okPayload };
    });

    renderAt('/admin');

    await waitFor(() => {
      expect(screen.getByText(/access restricted/i)).toBeInTheDocument();
    });
  });

  it('shows healthy status on /status when API and database are up', async () => {
    renderAt('/status');

    await waitFor(() => {
      expect(screen.getByText(/all systems operational/i)).toBeInTheDocument();
    });
    expect(screen.getByText(/connected \(3 ms\)/i)).toBeInTheDocument();
  });
});
