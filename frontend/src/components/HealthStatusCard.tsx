import { RefreshCw } from 'lucide-react';
import { useHealth } from '../hooks/useHealth';
import { getApiBaseUrl } from '../services/health';
import {
  Alert,
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Skeleton,
} from './ui';

export function HealthStatusCard() {
  const { state, refresh } = useHealth();
  const apiUrl = getApiBaseUrl();

  return (
    <Card aria-live="polite">
      <CardHeader className="flex-row flex-wrap items-center justify-between gap-3">
        <div>
          <CardTitle>System Health</CardTitle>
          <CardDescription>
            Live check against <code>{apiUrl}/health</code>
          </CardDescription>
        </div>
        <Button
          variant="primary"
          size="sm"
          onClick={() => void refresh()}
          disabled={state.kind === 'loading'}
        >
          <RefreshCw
            className={`h-4 w-4 ${state.kind === 'loading' ? 'animate-spin' : ''}`}
            aria-hidden="true"
          />
          {state.kind === 'loading' ? 'Checking…' : 'Recheck status'}
        </Button>
      </CardHeader>

      <CardContent className="space-y-4">
        {state.kind === 'loading' && (
          <div className="space-y-3" aria-label="Checking backend health">
            <Skeleton className="h-11 w-full" />
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <Skeleton className="h-14 w-full" />
              <Skeleton className="h-14 w-full" />
              <Skeleton className="h-14 w-full" />
            </div>
          </div>
        )}

        {state.kind === 'error' && (
          <Alert variant="error" className="space-y-1">
            <p className="m-0 font-semibold">Backend unreachable</p>
            <p className="m-0">
              Could not connect to <code>{apiUrl}/health</code>. Confirm the
              NestJS backend is running and CORS is configured.
            </p>
            <p className="m-0 text-xs opacity-90">Error: {state.message}</p>
          </Alert>
        )}

        {state.kind === 'ready' && (
          <>
            <Alert
              variant={state.data.status === 'ok' ? 'ok' : 'warn'}
              className="flex flex-wrap items-center justify-between gap-2 font-medium"
            >
              <span>
                {state.data.status === 'ok'
                  ? 'All systems operational'
                  : 'Degraded — database unavailable'}
              </span>
              <Badge variant={state.data.status === 'ok' ? 'success' : 'warning'}>
                HTTP {state.httpStatus}
              </Badge>
            </Alert>

            <dl className="m-0 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wider text-fg-muted">
                  API Service
                </dt>
                <dd className="mt-1 break-words font-semibold text-fg">
                  {state.data.service}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wider text-fg-muted">
                  Version
                </dt>
                <dd className="mt-1 font-semibold text-fg">
                  {state.data.version}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wider text-fg-muted">
                  Environment
                </dt>
                <dd className="mt-1 font-semibold text-fg">
                  {state.data.environment}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wider text-fg-muted">
                  Database
                </dt>
                <dd className="mt-1 font-semibold text-fg">
                  {state.data.database.status === 'up' ? 'Connected' : 'Down'} (
                  {state.data.database.latencyMs} ms)
                </dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wider text-fg-muted">
                  API Uptime
                </dt>
                <dd className="mt-1 font-semibold text-fg">
                  {state.data.uptimeSeconds} s
                </dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wider text-fg-muted">
                  Checked At
                </dt>
                <dd className="mt-1 font-semibold text-fg">
                  {new Date(state.data.timestamp).toLocaleTimeString()}
                </dd>
              </div>
            </dl>
          </>
        )}
      </CardContent>
    </Card>
  );
}
