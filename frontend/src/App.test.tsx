import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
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
      <MemoryRouter initialEntries={[initialEntry]}>
        <AppRoutes />
      </MemoryRouter>
    </ThemeProvider>,
  );
}

describe('V1.1 UI and Design System', () => {
  const fetchMock = vi.fn();

  beforeEach(() => {
    vi.stubGlobal('fetch', fetchMock);
    window.localStorage.clear();
    document.documentElement.dataset.theme = 'light';
    document.documentElement.classList.remove('dark');
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    fetchMock.mockReset();
  });

  it('renders landing page with curriculum overview and navigation', () => {
    renderAt('/');

    expect(
      screen.getByRole('heading', { name: /master salesforce architecture/i }),
    ).toBeInTheDocument();
    expect(screen.getByText(/10-module curriculum outline/i)).toBeInTheDocument();
    expect(screen.getByText('Salesforce Fundamentals')).toBeInTheDocument();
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

    const lightToggle = screen.getByRole('button', {
      name: /switch to light theme/i,
    });
    await user.click(lightToggle);

    expect(document.documentElement.dataset.theme).toBe('light');
    expect(document.documentElement.classList.contains('dark')).toBe(false);
    expect(window.localStorage.getItem('nabha-theme')).toBe('light');
  });

  it('filters roadmap milestones cleanly', async () => {
    const user = userEvent.setup();
    renderAt('/roadmap');

    expect(screen.getByText('V1.0')).toBeInTheDocument();
    expect(screen.getByText('V1.1')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /^completed$/i }));

    expect(screen.getByText('V1.0')).toBeInTheDocument();
    expect(screen.queryByText('V1.1')).not.toBeInTheDocument();
  });

  it('shows healthy status on /status when API and database are up', async () => {
    fetchMock.mockResolvedValue({
      status: 200,
      json: async () => okPayload,
    });

    renderAt('/status');

    await waitFor(() => {
      expect(screen.getByText(/all systems operational/i)).toBeInTheDocument();
    });
    expect(screen.getByText(/connected \(3 ms\)/i)).toBeInTheDocument();
  });

  it('shows degraded warning on /dashboard when backend returns 503', async () => {
    fetchMock.mockResolvedValue({
      status: 503,
      json: async () => ({
        ...okPayload,
        status: 'degraded',
        database: { status: 'down', latencyMs: 5 },
      }),
    });

    renderAt('/dashboard');

    await waitFor(() => {
      expect(
        screen.getByText(/degraded — database unavailable/i),
      ).toBeInTheDocument();
    });
    expect(screen.getByText(/down \(5 ms\)/i)).toBeInTheDocument();
    expect(screen.getByText(/no enrolled courses yet/i)).toBeInTheDocument();
  });

  it('shows error banner on network failure and allows retry', async () => {
    fetchMock
      .mockRejectedValueOnce(new Error('Failed to fetch'))
      .mockResolvedValueOnce({
        status: 200,
        json: async () => okPayload,
      });

    const user = userEvent.setup();
    renderAt('/status');

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent(/backend unreachable/i);
    });

    await user.click(screen.getByRole('button', { name: /recheck status/i }));

    await waitFor(() => {
      expect(screen.getByText(/all systems operational/i)).toBeInTheDocument();
    });
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
});
