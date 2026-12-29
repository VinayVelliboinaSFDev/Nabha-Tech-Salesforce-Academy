import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from './App';

const okPayload = {
  status: 'ok' as const,
  service: 'nabha-tech-salesforce-academy-api',
  version: '1.0.0',
  environment: 'development',
  timestamp: '2026-12-30T00:00:00.000Z',
  uptimeSeconds: 10.5,
  database: { status: 'up' as const, latencyMs: 3 },
};

describe('App', () => {
  const fetchMock = vi.fn();

  beforeEach(() => {
    vi.stubGlobal('fetch', fetchMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    fetchMock.mockReset();
  });

  it('shows healthy status when API and database are up', async () => {
    fetchMock.mockResolvedValue({
      status: 200,
      json: async () => okPayload,
    });

    render(<App />);

    expect(
      screen.getByRole('heading', { name: /nabha tech – salesforce academy/i }),
    ).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByText(/all systems operational/i)).toBeInTheDocument();
    });
    expect(screen.getByText(/connected \(3 ms\)/i)).toBeInTheDocument();
  });

  it('shows degraded warning when backend returns 503', async () => {
    fetchMock.mockResolvedValue({
      status: 503,
      json: async () => ({
        ...okPayload,
        status: 'degraded',
        database: { status: 'down', latencyMs: 5 },
      }),
    });

    render(<App />);

    await waitFor(() => {
      expect(
        screen.getByText(/degraded — database unavailable/i),
      ).toBeInTheDocument();
    });
    expect(screen.getByText(/down \(5 ms\)/i)).toBeInTheDocument();
  });

  it('shows error banner on network failure and allows retry', async () => {
    fetchMock
      .mockRejectedValueOnce(new Error('Failed to fetch'))
      .mockResolvedValueOnce({
        status: 200,
        json: async () => okPayload,
      });

    const user = userEvent.setup();
    render(<App />);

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
