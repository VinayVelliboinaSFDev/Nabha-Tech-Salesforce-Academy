import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AuthProvider } from '../app/AuthContext';
import { ThemeProvider } from '../app/ThemeContext';
import { SalesforceIntegrationPage } from './SalesforceIntegrationPage';

const mockConfig = {
  configured: false,
  missingEnvVars: ['SF_CLIENT_ID', 'SF_CLIENT_SECRET', 'SF_TOKEN_ENCRYPTION_KEY'],
  loginUrl: 'https://login.salesforce.com',
  apiVersion: '62.0',
  approvedScopes: ['api', 'refresh_token', 'openid'],
  redirectUri: 'http://localhost:4000/api/v1/integrations/salesforce/callback',
  apexExecutionSupported: false,
  approvedOperations: [
    {
      id: 'limits',
      method: 'GET',
      path: '/services/data/v62.0/limits',
      description: 'Inspect Developer Org API usage and daily limits.',
      readOnly: true,
    },
  ],
};

function renderPage() {
  return render(
    <ThemeProvider>
      <AuthProvider>
        <MemoryRouter initialEntries={['/integrations/salesforce']}>
          <SalesforceIntegrationPage />
        </MemoryRouter>
      </AuthProvider>
    </ThemeProvider>,
  );
}

describe('SalesforceIntegrationPage', () => {
  const fetchMock = vi.fn();

  beforeEach(() => {
    vi.stubGlobal('fetch', fetchMock);
    fetchMock.mockImplementation(async (input: RequestInfo | URL) => {
      const url = String(input);
      if (url.endsWith('/auth/refresh')) {
        return {
          ok: false,
          status: 401,
          json: async () => ({ message: 'Unauthenticated' }),
        };
      }
      if (url.endsWith('/integrations/salesforce/guest/status')) {
        return {
          ok: true,
          status: 200,
          json: async () => ({
            configured: false,
            connected: false,
            connection: null,
            mode: 'guest',
            sessionExpiresAt: null,
          }),
        };
      }
      if (url.endsWith('/integrations/salesforce/config')) {
        return {
          ok: true,
          status: 200,
          json: async () => mockConfig,
        };
      }
      return { ok: true, status: 200, json: async () => ({}) };
    });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    fetchMock.mockReset();
  });

  it('displays live org notice, Apex REST disclaimer, and approved operations', async () => {
    renderPage();

    await waitFor(() => {
      expect(
        screen.getByRole('heading', {
          name: /salesforce developer org integration/i,
        }),
      ).toBeInTheDocument();
    });

    expect(
      screen.getByText(/read-only rest scope only/i),
    ).toBeInTheDocument();
    expect(screen.getByText(/\/services\/data\/v62\.0\/limits/i)).toBeInTheDocument();
    expect(screen.getByText(/server setup required/i)).toBeInTheDocument();
  });

  it('shows Workbench-style direct Salesforce login and Sandbox selector when configured for guests', async () => {
    fetchMock.mockImplementation(async (input: RequestInfo | URL) => {
      const url = String(input);
      if (url.endsWith('/auth/refresh')) {
        return { ok: false, status: 401, json: async () => ({ message: 'Unauthenticated' }) };
      }
      if (url.endsWith('/integrations/salesforce/config')) {
        return {
          ok: true,
          status: 200,
          json: async () => ({ ...mockConfig, configured: true, missingEnvVars: [] }),
        };
      }
      if (url.endsWith('/integrations/salesforce/guest/status')) {
        return {
          ok: true,
          status: 200,
          json: async () => ({
            configured: true,
            connected: false,
            connection: null,
            mode: 'guest',
            sessionExpiresAt: null,
          }),
        };
      }
      return { ok: true, status: 200, json: async () => ({}) };
    });

    renderPage();

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /login with salesforce/i })).toBeInTheDocument();
    });
    expect(screen.getByLabelText(/environment/i)).toBeInTheDocument();
    expect(screen.getByText(/no nabha tech account required/i)).toBeInTheDocument();
  });
});
