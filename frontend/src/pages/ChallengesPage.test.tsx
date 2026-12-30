import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AuthProvider } from '../app/AuthContext';
import { ThemeProvider } from '../app/ThemeContext';
import { ChallengesPage } from './ChallengesPage';

describe('ChallengesPage', () => {
  const fetchMock = vi.fn();

  beforeEach(() => {
    vi.stubGlobal('fetch', fetchMock);
    fetchMock.mockImplementation(async (input: RequestInfo | URL) => {
      const url = String(input);
      if (url.endsWith('/auth/refresh')) {
        return { ok: false, status: 401, json: async () => ({ message: 'Unauthenticated' }) };
      }
      if (url.endsWith('/challenges/quizzes')) {
        return {
          ok: true,
          status: 200,
          json: async () => [
            {
              slug: 'apex-governor-limits',
              title: 'Apex & Governor Limits',
              category: 'Apex',
              difficulty: 'BEGINNER',
              passPercent: 70,
              summary: 'Test your governor-limit knowledge.',
              questionCount: 4,
            },
          ],
        };
      }
      if (url.endsWith('/challenges/coding')) {
        return {
          ok: true,
          status: 200,
          json: async () => [
            {
              slug: 'bulk-safe-account-contact-sync',
              title: 'Bulk-Safe Account Query & Map',
              category: 'Apex',
              difficulty: 'BEGINNER',
              summary: 'Query outside the loop.',
              tags: ['bulkification'],
              publicTestCount: 2,
              hiddenTestCount: 3,
            },
          ],
        };
      }
      return { ok: true, status: 200, json: async () => ({}) };
    });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    fetchMock.mockReset();
  });

  it('renders quizzes and coding challenge tabs with server-side grading notice', async () => {
    const user = userEvent.setup();
    render(
      <ThemeProvider>
        <AuthProvider>
          <MemoryRouter initialEntries={['/challenges']}>
            <ChallengesPage />
          </MemoryRouter>
        </AuthProvider>
      </ThemeProvider>,
    );

    await waitFor(() => {
      expect(screen.getByText(/apex & governor limits/i)).toBeInTheDocument();
    });

    expect(screen.getByText(/server-side grading/i)).toBeInTheDocument();

    await user.click(screen.getByRole('tab', { name: /coding/i }));
    expect(screen.getByText(/bulk-safe account query & map/i)).toBeInTheDocument();
    expect(screen.getByText(/2 public · 3 hidden/i)).toBeInTheDocument();
  });
});
