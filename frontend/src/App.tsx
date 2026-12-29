import { useCallback, useEffect, useState } from 'react';
import { fetchHealth, getApiBaseUrl, type HealthResponse } from './services/health';

type ViewState =
  | { kind: 'loading' }
  | { kind: 'ready'; httpStatus: number; data: HealthResponse }
  | { kind: 'error'; message: string };

export function App() {
  const [state, setState] = useState<ViewState>({ kind: 'loading' });

  const loadHealth = useCallback(async (signal?: AbortSignal) => {
    setState({ kind: 'loading' });
    try {
      const result = await fetchHealth(signal);
      setState({
        kind: 'ready',
        httpStatus: result.httpStatus,
        data: result.data,
      });
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') {
        return;
      }
      const message =
        error instanceof Error
          ? error.message
          : 'Unable to reach the backend health endpoint.';
      setState({ kind: 'error', message });
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    void loadHealth(controller.signal);
    return () => controller.abort();
  }, [loadHealth]);

  const apiUrl = getApiBaseUrl();

  return (
    <main className="page">
      <div className="container">
        <header className="hero">
          <p className="eyebrow">V1.0 Foundation</p>
          <h1>Nabha Tech – Salesforce Academy</h1>
          <p className="subtitle">
            Local development workspace is running. This foundation screen
            verifies live connectivity between the React frontend, NestJS API,
            and PostgreSQL database.
          </p>
        </header>

        <section
          className="card"
          aria-labelledby="health-heading"
          aria-live="polite"
        >
          <div className="card-header">
            <h2 id="health-heading">System Health</h2>
            <button
              type="button"
              className="button"
              onClick={() => void loadHealth()}
              disabled={state.kind === 'loading'}
            >
              {state.kind === 'loading' ? 'Checking…' : 'Recheck status'}
            </button>
          </div>

          {state.kind === 'loading' && (
            <p className="status-message">
              Checking API health at <code>{apiUrl}/health</code>…
            </p>
          )}

          {state.kind === 'error' && (
            <div className="banner banner-error" role="alert">
              <strong>Backend unreachable</strong>
              <p>
                Could not connect to <code>{apiUrl}/health</code>. Confirm the
                NestJS backend is running and CORS is configured.
              </p>
              <p className="detail">Error: {state.message}</p>
            </div>
          )}

          {state.kind === 'ready' && (
            <>
              <div
                className={
                  state.data.status === 'ok'
                    ? 'banner banner-ok'
                    : 'banner banner-warn'
                }
              >
                <strong>
                  {state.data.status === 'ok'
                    ? 'All systems operational'
                    : 'Degraded — database unavailable'}
                </strong>
                <span>HTTP {state.httpStatus}</span>
              </div>

              <dl className="metrics">
                <div>
                  <dt>API Service</dt>
                  <dd>{state.data.service}</dd>
                </div>
                <div>
                  <dt>Version</dt>
                  <dd>{state.data.version}</dd>
                </div>
                <div>
                  <dt>Environment</dt>
                  <dd>{state.data.environment}</dd>
                </div>
                <div>
                  <dt>Database</dt>
                  <dd>
                    {state.data.database.status === 'up' ? 'Connected' : 'Down'}{' '}
                    ({state.data.database.latencyMs} ms)
                  </dd>
                </div>
                <div>
                  <dt>API Uptime</dt>
                  <dd>{state.data.uptimeSeconds} s</dd>
                </div>
                <div>
                  <dt>Checked At</dt>
                  <dd>{new Date(state.data.timestamp).toLocaleTimeString()}</dd>
                </div>
              </dl>
            </>
          )}
        </section>

        <footer className="footer">
          <p>
            API Docs:{' '}
            <a href="http://localhost:4000/api/docs" target="_blank" rel="noreferrer">
              http://localhost:4000/api/docs
            </a>
          </p>
          <p className="muted">
            Design system, themes, authentication, and academy modules arrive in
            subsequent milestones (V1.1+).
          </p>
        </footer>
      </div>
    </main>
  );
}
