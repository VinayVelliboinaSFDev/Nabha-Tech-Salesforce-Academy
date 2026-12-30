import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AuthProvider } from '../app/AuthContext';
import { ThemeProvider } from '../app/ThemeContext';
import { AdminPage } from './AdminPage';

describe('AdminPage (CMS)', () => {
  const fetchMock = vi.fn();

  beforeEach(() => {
    vi.stubGlobal('fetch', fetchMock);
    fetchMock.mockImplementation(async (input: RequestInfo | URL) => {
      const url = String(input);
      if (url.endsWith('/auth/refresh')) {
        return {
          ok: true,
          status: 200,
          json: async () => ({
            accessToken: 'admin-token',
            user: {
              id: 'a1',
              email: 'admin@nabha.example',
              fullName: 'Nabha Admin',
              role: 'ADMIN',
              createdAt: '2026-12-30T00:00:00.000Z',
            },
          }),
        };
      }
      if (url.endsWith('/admin/overview')) {
        return {
          ok: true,
          status: 200,
          json: async () => ({
            totalUsers: 5,
            studentCount: 4,
            adminCount: 1,
            activeSessions: 2,
            cmsCounts: { draft: 1, inReview: 1, published: 2, archived: 0, total: 4 },
          }),
        };
      }
      if (url.includes('/admin/cms/items')) {
        return {
          ok: true,
          status: 200,
          json: async () => [],
        };
      }
      return { ok: true, status: 200, json: async () => ({ items: [] }) };
    });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    fetchMock.mockReset();
  });

  it('renders admin CMS overview metrics and switches to CMS Content tab', async () => {
    const user = userEvent.setup();
    render(
      <ThemeProvider>
        <AuthProvider>
          <MemoryRouter initialEntries={['/admin']}>
            <AdminPage />
          </MemoryRouter>
        </AuthProvider>
      </ThemeProvider>,
    );

    await waitFor(() => {
      expect(screen.getByText(/cms workflow summary/i)).toBeInTheDocument();
    });

    await user.click(screen.getByRole('tab', { name: /cms content/i }));
    expect(screen.getByText(/create draft content item/i)).toBeInTheDocument();
  });
});
