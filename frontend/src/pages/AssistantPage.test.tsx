import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AuthProvider } from '../app/AuthContext';
import { ThemeProvider } from '../app/ThemeContext';
import { AssistantPage } from './AssistantPage';

describe('AssistantPage', () => {
  const fetchMock = vi.fn();

  beforeEach(() => {
    vi.stubGlobal('fetch', fetchMock);
    fetchMock.mockImplementation(async (input: RequestInfo | URL) => {
      const url = String(input);
      if (url.endsWith('/auth/refresh')) {
        return { ok: false, status: 401, json: async () => ({ message: 'Unauthenticated' }) };
      }
      if (url.endsWith('/ai/config')) {
        return {
          ok: true,
          status: 200,
          json: async () => ({
            activeProvider: 'grounded-local',
            model: 'academy-grounded-retriever-v1',
            dailyQuota: 30,
            externalConfigured: false,
            privacyControls: {
              piiScrubbingEnabled: true,
              rawPromptsPersisted: false,
              note: 'PII scrubbed before leaving the server.',
            },
            modes: ['explain', 'code', 'debug', 'interview'],
          }),
        };
      }
      return { ok: true, status: 200, json: async () => ({}) };
    });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    fetchMock.mockReset();
  });

  it('displays provider mode, privacy controls, and no-fake-execution notice', async () => {
    render(
      <ThemeProvider>
        <AuthProvider>
          <MemoryRouter initialEntries={['/assistant']}>
            <AssistantPage />
          </MemoryRouter>
        </AuthProvider>
      </ThemeProvider>,
    );

    await waitFor(() => {
      expect(
        screen.getByRole('heading', {
          name: /contextual ai learning assistant/i,
        }),
      ).toBeInTheDocument();
    });

    expect(screen.getByText(/provider: grounded-local/i)).toBeInTheDocument();
    expect(screen.getByText(/privacy & honesty/i)).toBeInTheDocument();
  });
});
