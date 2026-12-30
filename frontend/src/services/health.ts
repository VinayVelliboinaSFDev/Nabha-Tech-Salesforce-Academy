export interface HealthResponse {
  status: 'ok' | 'degraded';
  service: string;
  version: string;
  environment: string;
  timestamp: string;
  uptimeSeconds: number;
  database: {
    status: 'up' | 'down';
    latencyMs: number;
  };
}

export function getApiBaseUrl(): string {
  const configured = import.meta.env.VITE_API_URL?.trim();
  if (configured) {
    return configured.replace(/\/+$/, '');
  }
  return 'http://localhost:4000/api/v1';
}

export function getApiDocsUrl(): string {
  const base = getApiBaseUrl();
  if (base.startsWith('/')) {
    return '/api/docs';
  }
  return base.replace(/\/api\/v1$/, '') + '/api/docs';
}

export async function fetchHealth(signal?: AbortSignal): Promise<{
  httpStatus: number;
  data: HealthResponse;
}> {
  const response = await fetch(`${getApiBaseUrl()}/health`, {
    method: 'GET',
    headers: { Accept: 'application/json' },
    signal,
  });

  const data = (await response.json()) as HealthResponse;
  return { httpStatus: response.status, data };
}
