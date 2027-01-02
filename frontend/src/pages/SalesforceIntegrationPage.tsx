import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  CheckCircle2,
  Cloud,
  Database,
  ExternalLink,
  History,
  KeyRound,
  Link2,
  Loader2,
  Play,
  ShieldCheck,
  Unplug,
} from 'lucide-react';
import { useAuth } from '../app/AuthContext';
import { Badge, Button, Card } from '../components/ui';
import { ApiError } from '../services/auth';
import {
  salesforceApi,
  type SalesforceAuditLogItem,
  type SalesforceConfig,
  type SalesforceEnvironment,
  type SalesforceStatus,
  type SObjectDescribeResult,
  type SObjectSummary,
  type SoqlQueryResult,
} from '../services/salesforce';

type ActiveOpTab = 'limits' | 'sobjects' | 'describe' | 'query';

export function SalesforceIntegrationPage() {
  const { user, accessToken } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();

  const [config, setConfig] = useState<SalesforceConfig | null>(null);
  const [status, setStatus] = useState<SalesforceStatus | null>(null);
  const [auditLogs, setAuditLogs] = useState<SalesforceAuditLogItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [banner, setBanner] = useState<{
    kind: 'success' | 'error';
    text: string;
  } | null>(null);

  const [activeTab, setActiveTab] = useState<ActiveOpTab>('limits');
  const [environment, setEnvironment] =
    useState<SalesforceEnvironment>('production');
  const [limitsResult, setLimitsResult] = useState<Record<string, unknown> | null>(null);
  const [sobjectsResult, setSobjectsResult] = useState<SObjectSummary[] | null>(null);
  const [describeTarget, setDescribeTarget] = useState('Account');
  const [describeResult, setDescribeResult] = useState<SObjectDescribeResult | null>(null);
  const [soqlInput, setSoqlInput] = useState(
    'SELECT Id, Name, Industry FROM Account LIMIT 10',
  );
  const [queryResult, setQueryResult] = useState<SoqlQueryResult | null>(null);
  const [opLoading, setOpLoading] = useState(false);
  const [opError, setOpError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const cfg = await salesforceApi.getConfig();
      setConfig(cfg);

      if (accessToken) {
        const [st, logs] = await Promise.all([
          salesforceApi.getStatus(accessToken),
          salesforceApi.getAuditLogs(accessToken, 1, 15),
        ]);
        setStatus(st);
        setAuditLogs(logs.items);
      } else {
        const guestStatus = await salesforceApi.getGuestStatus();
        setStatus(guestStatus);
        setAuditLogs([]);
      }
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : 'Unable to load Salesforce integration details.',
      );
    } finally {
      setLoading(false);
    }
  }, [accessToken]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  useEffect(() => {
    const callbackStatus = searchParams.get('status');
    const reason = searchParams.get('reason');
    const mode = searchParams.get('mode');
    if (!callbackStatus) return;

    if (callbackStatus === 'connected') {
      setBanner({
        kind: 'success',
        text:
          mode === 'guest'
            ? 'Salesforce Org connected via a temporary server-encrypted session (expires automatically in 2 hours). OAuth tokens are never sent to your browser.'
            : 'Salesforce Developer Org connected successfully. OAuth tokens are encrypted server-side and never sent to your browser.',
      });
    } else if (callbackStatus === 'error') {
      setBanner({
        kind: 'error',
        text: `OAuth connection did not complete (${reason ?? 'unknown_error'}).`,
      });
    }
    setSearchParams({}, { replace: true });
  }, [searchParams, setSearchParams]);

  const handleConnect = async () => {
    setActionLoading(true);
    setBanner(null);
    try {
      const res = accessToken
        ? await salesforceApi.connect(accessToken)
        : await salesforceApi.connectGuest(environment);
      window.location.assign(res.authorizationUrl);
    } catch (err) {
      setBanner({
        kind: 'error',
        text: err instanceof Error ? err.message : 'Unable to start OAuth flow.',
      });
      setActionLoading(false);
    }
  };

  const handleDisconnect = async () => {
    setActionLoading(true);
    setBanner(null);
    try {
      const res = accessToken
        ? await salesforceApi.disconnect(accessToken)
        : await salesforceApi.disconnectGuest();
      setBanner({ kind: 'success', text: res.message });
      setLimitsResult(null);
      setSobjectsResult(null);
      setDescribeResult(null);
      setQueryResult(null);
      await loadData();
    } catch (err) {
      setBanner({
        kind: 'error',
        text: err instanceof Error ? err.message : 'Unable to disconnect org.',
      });
    } finally {
      setActionLoading(false);
    }
  };

  const refreshAuditLogs = async () => {
    if (!accessToken) return;
    try {
      const logs = await salesforceApi.getAuditLogs(accessToken, 1, 15);
      setAuditLogs(logs.items);
    } catch {
      // ignore non-fatal log refresh errors
    }
  };

  const handleRunLimits = async () => {
    setOpLoading(true);
    setOpError(null);
    try {
      const data = accessToken
        ? await salesforceApi.getLimits(accessToken)
        : await salesforceApi.getGuestLimits();
      setLimitsResult(data);
      await refreshAuditLogs();
    } catch (err) {
      setOpError(err instanceof Error ? err.message : 'Failed to fetch limits.');
    } finally {
      setOpLoading(false);
    }
  };

  const handleListSObjects = async () => {
    setOpLoading(true);
    setOpError(null);
    try {
      const data = accessToken
        ? await salesforceApi.listSObjects(accessToken)
        : await salesforceApi.listGuestSObjects();
      setSobjectsResult(data.sobjects);
      await refreshAuditLogs();
    } catch (err) {
      setOpError(err instanceof Error ? err.message : 'Failed to list SObjects.');
    } finally {
      setOpLoading(false);
    }
  };

  const handleDescribe = async () => {
    setOpLoading(true);
    setOpError(null);
    try {
      const data = accessToken
        ? await salesforceApi.describeSObject(accessToken, describeTarget)
        : await salesforceApi.describeGuestSObject(describeTarget);
      setDescribeResult(data);
      await refreshAuditLogs();
    } catch (err) {
      setOpError(
        err instanceof Error ? err.message : 'Failed to describe SObject.',
      );
    } finally {
      setOpLoading(false);
    }
  };

  const handleRunQuery = async () => {
    setOpLoading(true);
    setOpError(null);
    try {
      const data = accessToken
        ? await salesforceApi.runQuery(accessToken, soqlInput)
        : await salesforceApi.runGuestQuery(soqlInput);
      setQueryResult(data);
      await refreshAuditLogs();
    } catch (err) {
      setOpError(err instanceof Error ? err.message : 'SOQL query rejected.');
      await refreshAuditLogs();
    } finally {
      setOpLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <Badge variant="info">
              <Cloud className="mr-1 h-3.5 w-3.5" aria-hidden="true" />
              Live Salesforce Developer Org
            </Badge>
            <Badge variant="warning">OAuth 2.0 + PKCE (S256)</Badge>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-fg sm:text-3xl">
            Salesforce Developer Org Integration
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-fg-secondary">
            Opt-in, server-side OAuth connection for inspecting a real Salesforce
            Developer Edition org using approved read-only REST operations.
          </p>
        </div>
        <Link to="/playground" className="no-underline">
          <Button variant="secondary" size="sm">
            Open Simulated Playground
          </Button>
        </Link>
      </div>

      {/* Clear boundary notice: Live Org vs Simulated Playground & Apex limitation */}
      <div
        role="note"
        className="flex items-start gap-3 rounded-[var(--radius-card)] border border-warning/30 bg-warning/10 p-4 text-sm text-fg"
      >
        <AlertTriangle
          className="mt-0.5 h-5 w-5 shrink-0 text-warning"
          aria-hidden="true"
        />
        <div className="space-y-1">
          <p className="m-0 font-semibold">
            Live Org Connection — Read-Only REST Scope Only
          </p>
          <p className="m-0 text-fg-secondary">
            Ordinary Salesforce REST APIs do <strong>not</strong> execute
            arbitrary Apex source. This integration exposes only approved
            read-only operations (Limits, SObjects, Describe, and SELECT-only
            SOQL). For hands-on Apex experimentation, use the explicitly labeled{' '}
            <Link
              to="/playground"
              className="font-medium text-nabha-blue underline dark:text-nabha-cyan"
            >
              Simulated Apex Playground
            </Link>
            .
          </p>
        </div>
      </div>

      {banner && (
        <div
          role={banner.kind === 'error' ? 'alert' : 'status'}
          className={`flex items-start gap-2.5 rounded-[var(--radius-card)] border p-4 text-sm ${
            banner.kind === 'success'
              ? 'border-success/40 bg-success/10 text-fg'
              : 'border-danger/40 bg-danger/10 text-fg'
          }`}
        >
          {banner.kind === 'success' ? (
            <CheckCircle2
              className="mt-0.5 h-4 w-4 shrink-0 text-success"
              aria-hidden="true"
            />
          ) : (
            <AlertTriangle
              className="mt-0.5 h-4 w-4 shrink-0 text-danger"
              aria-hidden="true"
            />
          )}
          <span>{banner.text}</span>
        </div>
      )}

      {loading ? (
        <Card className="flex items-center justify-center gap-2 p-8 text-sm text-fg-secondary">
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          Loading Salesforce integration status…
        </Card>
      ) : error ? (
        <Card className="border-danger/40 p-6 text-sm text-danger">
          {error}
        </Card>
      ) : (
        <>
          <div className="grid gap-6 lg:grid-cols-2">
            {/* Connection status card */}
            <Card className="space-y-4 p-6">
              <div className="flex items-center justify-between gap-2">
                <h2 className="flex items-center gap-2 text-lg font-semibold text-fg">
                  <Link2 className="h-5 w-5 text-nabha-blue dark:text-nabha-cyan" aria-hidden="true" />
                  Org Connection
                </h2>
                {status?.connected ? (
                  <Badge variant="success">Connected</Badge>
                ) : config?.configured ? (
                  <Badge variant="neutral">Not connected</Badge>
                ) : (
                  <Badge variant="warning">Server setup required</Badge>
                )}
              </div>

              {!config?.configured ? (
                <div className="space-y-3 text-sm text-fg-secondary">
                  <p className="m-0">
                    Salesforce OAuth is not configured on this backend yet. Add
                    the missing environment variables to <code>.env</code> and
                    restart the API server:
                  </p>
                  <ul className="list-disc space-y-1 pl-5 font-mono text-xs text-fg">
                    {config?.missingEnvVars.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                  <p className="m-0 text-xs text-fg-muted">
                    See <code>docs/salesforce-oauth-setup.md</code> for Connected
                    App and External Client App setup steps. Once configured,
                    visitors can connect directly via Salesforce consent (like
                    Workbench) without creating an account first.
                  </p>
                </div>
              ) : status?.connected && status.connection ? (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant={status.mode === 'guest' ? 'warning' : 'info'}>
                      {status.mode === 'guest'
                        ? 'Temporary Session (Server-Encrypted)'
                        : 'Saved to Your Account'}
                    </Badge>
                    {status.sessionExpiresAt && (
                      <span className="text-xs text-fg-muted">
                        Expires{' '}
                        {new Date(status.sessionExpiresAt).toLocaleTimeString()}
                      </span>
                    )}
                  </div>
                  <dl className="grid grid-cols-1 gap-2 text-sm sm:grid-cols-2">
                    <div>
                      <dt className="text-xs font-medium text-fg-muted">
                        Display Name
                      </dt>
                      <dd className="m-0 font-medium text-fg">
                        {status.connection.displayName}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs font-medium text-fg-muted">
                        Username
                      </dt>
                      <dd className="m-0 break-all text-fg">
                        {status.connection.sfUsername}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs font-medium text-fg-muted">
                        Org ID
                      </dt>
                      <dd className="m-0 font-mono text-xs text-fg">
                        {status.connection.orgId}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs font-medium text-fg-muted">
                        Instance URL
                      </dt>
                      <dd className="m-0 break-all font-mono text-xs text-fg">
                        {status.connection.instanceUrl}
                      </dd>
                    </div>
                  </dl>
                  <div className="flex flex-wrap gap-1.5">
                    {status.connection.scopes.map((scope) => (
                      <Badge key={scope} variant="neutral">
                        scope: {scope}
                      </Badge>
                    ))}
                  </div>
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => void handleDisconnect()}
                      disabled={actionLoading}
                    >
                      {actionLoading ? (
                        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                      ) : (
                        <Unplug className="h-4 w-4" aria-hidden="true" />
                      )}
                      Disconnect &amp; Revoke
                    </Button>
                    {!user && (
                      <Link to="/login" className="text-xs font-medium text-nabha-blue underline dark:text-nabha-cyan">
                        Sign in to save connections &amp; audit trail
                      </Link>
                    )}
                  </div>
                </div>
              ) : (
                <div className="space-y-4 text-sm text-fg-secondary">
                  <p className="m-0">
                    Connect straight from Salesforce consent (just like
                    Workbench or dataloader.io). OAuth 2.0 + PKCE tokens are
                    encrypted with AES-256-GCM strictly on the server and never
                    sent to your browser.
                  </p>
                  {!user && (
                    <div className="space-y-1.5">
                      <label
                        htmlFor="sf-env-select"
                        className="block text-xs font-medium text-fg"
                      >
                        Environment
                      </label>
                      <select
                        id="sf-env-select"
                        value={environment}
                        onChange={(e) =>
                          setEnvironment(
                            e.target.value === 'sandbox'
                              ? 'sandbox'
                              : 'production',
                          )
                        }
                        className="w-full rounded-[var(--radius-control)] border border-border bg-surface px-3 py-2 text-sm text-fg"
                      >
                        <option value="production">
                          Production / Developer Edition (login.salesforce.com)
                        </option>
                        <option value="sandbox">
                          Sandbox (test.salesforce.com)
                        </option>
                      </select>
                      <p className="m-0 text-xs text-fg-muted">
                        No Nabha Tech account required — uses a temporary
                        2-hour HttpOnly server session.
                      </p>
                    </div>
                  )}
                  <div className="flex flex-wrap items-center gap-3">
                    <Button
                      size="sm"
                      onClick={() => void handleConnect()}
                      disabled={actionLoading}
                    >
                      {actionLoading ? (
                        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                      ) : (
                        <KeyRound className="h-4 w-4" aria-hidden="true" />
                      )}
                      {user ? 'Connect Developer Org' : 'Login with Salesforce'}
                    </Button>
                    {!user && (
                      <Link
                        to="/login"
                        className="text-xs font-medium text-fg-secondary underline hover:text-fg"
                      >
                        Or sign in to your account
                      </Link>
                    )}
                  </div>
                </div>
              )}
            </Card>

            {/* Security guarantees & approved operations */}
            <Card className="space-y-4 p-6">
              <h2 className="flex items-center gap-2 text-lg font-semibold text-fg">
                <ShieldCheck className="h-5 w-5 text-success" aria-hidden="true" />
                Approved Security &amp; Operations
              </h2>
              <div className="space-y-2 text-xs text-fg-secondary">
                <p className="m-0">
                  <strong>API Version:</strong> v{config?.apiVersion ?? '62.0'} ·{' '}
                  <strong>Least-privilege scopes:</strong>{' '}
                  {(config?.approvedScopes ?? []).join(', ') || 'api, refresh_token, openid'}
                </p>
                {config?.redirectUri && (
                  <p className="m-0 break-all">
                    <strong>Callback URL:</strong>{' '}
                    <code className="font-mono">{config.redirectUri}</code>
                  </p>
                )}
              </div>
              <ul className="space-y-2 text-sm">
                {(config?.approvedOperations ?? []).map((op) => (
                  <li
                    key={op.id}
                    className="rounded-[var(--radius-control)] border border-border bg-surface-subtle p-2.5"
                  >
                    <div className="flex items-center gap-2">
                      <Badge variant="info">{op.method}</Badge>
                      <code className="break-all font-mono text-xs text-fg">
                        {op.path}
                      </code>
                    </div>
                    <p className="mb-0 mt-1 text-xs text-fg-secondary">
                      {op.description}
                    </p>
                  </li>
                ))}
              </ul>
              <a
                href="https://help.salesforce.com/s/articleView?id=sf.remoteaccess_oauth_web_server_flow.htm"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-nabha-blue hover:underline dark:text-nabha-cyan"
              >
                Salesforce OAuth 2.0 Web Server Flow Docs
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </Card>
          </div>

          {/* Approved Read-Only Operations Runner (Account or Guest session) */}
          {status?.connected && (
            <Card className="space-y-4 p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="flex items-center gap-2 text-lg font-semibold text-fg">
                  <Database className="h-5 w-5 text-nabha-blue dark:text-nabha-cyan" aria-hidden="true" />
                  Read-Only Org Explorer
                </h2>
                <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Approved Salesforce operations">
                  {(
                    [
                      ['limits', 'Org Limits'],
                      ['sobjects', 'SObjects'],
                      ['describe', 'Describe'],
                      ['query', 'SOQL Query'],
                    ] as const
                  ).map(([id, label]) => (
                    <button
                      key={id}
                      type="button"
                      role="tab"
                      aria-selected={activeTab === id}
                      onClick={() => {
                        setActiveTab(id);
                        setOpError(null);
                      }}
                      className={`rounded-[var(--radius-control)] px-3 py-1.5 text-xs font-medium transition-colors ${
                        activeTab === id
                          ? 'bg-accent-soft text-nabha-navy dark:text-nabha-cyan'
                          : 'bg-surface-subtle text-fg-secondary hover:text-fg'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              {opError && (
                <div
                  role="alert"
                  className="rounded-[var(--radius-control)] border border-danger/40 bg-danger/10 p-3 text-sm text-danger"
                >
                  {opError}
                </div>
              )}

              {activeTab === 'limits' && (
                <div className="space-y-3">
                  <Button size="sm" onClick={() => void handleRunLimits()} disabled={opLoading}>
                    {opLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Play className="h-4 w-4" />}
                    Fetch Org Limits
                  </Button>
                  {limitsResult && (
                    <pre className="max-h-80 overflow-auto rounded-[var(--radius-control)] border border-border bg-surface-subtle p-3 font-mono text-xs text-fg">
                      {JSON.stringify(limitsResult, null, 2)}
                    </pre>
                  )}
                </div>
              )}

              {activeTab === 'sobjects' && (
                <div className="space-y-3">
                  <Button size="sm" onClick={() => void handleListSObjects()} disabled={opLoading}>
                    {opLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Play className="h-4 w-4" />}
                    List Queryable SObjects
                  </Button>
                  {sobjectsResult && (
                    <div className="max-h-80 overflow-auto rounded-[var(--radius-control)] border border-border">
                      <table className="w-full text-left text-xs">
                        <thead className="border-b border-border bg-surface-subtle text-fg-secondary">
                          <tr>
                            <th className="px-3 py-2 font-medium">API Name</th>
                            <th className="px-3 py-2 font-medium">Label</th>
                            <th className="px-3 py-2 font-medium">Custom</th>
                          </tr>
                        </thead>
                        <tbody>
                          {sobjectsResult.slice(0, 100).map((obj) => (
                            <tr key={obj.name} className="border-b border-border last:border-0">
                              <td className="px-3 py-2 font-mono text-fg">{obj.name}</td>
                              <td className="px-3 py-2 text-fg-secondary">{obj.label}</td>
                              <td className="px-3 py-2">{obj.custom ? 'Yes' : 'No'}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'describe' && (
                <div className="space-y-3">
                  <div className="flex flex-wrap gap-2">
                    <input
                      type="text"
                      value={describeTarget}
                      onChange={(e) => setDescribeTarget(e.target.value)}
                      placeholder="Account"
                      aria-label="SObject API name"
                      className="rounded-[var(--radius-control)] border border-border bg-surface px-3 py-1.5 text-sm text-fg"
                    />
                    <Button size="sm" onClick={() => void handleDescribe()} disabled={opLoading}>
                      {opLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Play className="h-4 w-4" />}
                      Describe SObject
                    </Button>
                  </div>
                  {describeResult && (
                    <div className="max-h-80 overflow-auto rounded-[var(--radius-control)] border border-border">
                      <table className="w-full text-left text-xs">
                        <thead className="border-b border-border bg-surface-subtle text-fg-secondary">
                          <tr>
                            <th className="px-3 py-2 font-medium">Field API Name</th>
                            <th className="px-3 py-2 font-medium">Label</th>
                            <th className="px-3 py-2 font-medium">Type</th>
                            <th className="px-3 py-2 font-medium">Nullable</th>
                          </tr>
                        </thead>
                        <tbody>
                          {describeResult.fields.slice(0, 120).map((field) => (
                            <tr key={field.name} className="border-b border-border last:border-0">
                              <td className="px-3 py-2 font-mono text-fg">{field.name}</td>
                              <td className="px-3 py-2 text-fg-secondary">{field.label}</td>
                              <td className="px-3 py-2 font-mono">{field.type}</td>
                              <td className="px-3 py-2">{field.nillable ? 'Yes' : 'No'}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'query' && (
                <div className="space-y-3">
                  <textarea
                    rows={3}
                    value={soqlInput}
                    onChange={(e) => setSoqlInput(e.target.value)}
                    aria-label="Read-only SOQL SELECT query"
                    className="w-full rounded-[var(--radius-control)] border border-border bg-surface p-3 font-mono text-xs text-fg"
                  />
                  <Button size="sm" onClick={() => void handleRunQuery()} disabled={opLoading}>
                    {opLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Play className="h-4 w-4" />}
                    Run Read-Only SELECT Query
                  </Button>
                  {queryResult && (
                    <div className="space-y-2">
                      <p className="m-0 text-xs text-fg-secondary">
                        Executed: <code className="font-mono">{queryResult.executedQuery}</code> ({queryResult.totalSize} records)
                      </p>
                      <pre className="max-h-80 overflow-auto rounded-[var(--radius-control)] border border-border bg-surface-subtle p-3 font-mono text-xs text-fg">
                        {JSON.stringify(queryResult.records, null, 2)}
                      </pre>
                    </div>
                  )}
                </div>
              )}
            </Card>
          )}

          {/* Audit log */}
          {user && (
            <Card className="space-y-4 p-6">
              <h2 className="flex items-center gap-2 text-lg font-semibold text-fg">
                <History className="h-5 w-5 text-fg-secondary" aria-hidden="true" />
                Audit Trail
              </h2>
              {auditLogs.length === 0 ? (
                <p className="m-0 text-sm text-fg-secondary">
                  No Salesforce integration events recorded yet.
                </p>
              ) : (
                <div className="overflow-x-auto rounded-[var(--radius-control)] border border-border">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-border bg-surface-subtle text-fg-secondary">
                      <tr>
                        <th className="px-3 py-2 font-medium">Action</th>
                        <th className="px-3 py-2 font-medium">Status</th>
                        <th className="px-3 py-2 font-medium">Target</th>
                        <th className="px-3 py-2 font-medium">Latency</th>
                        <th className="px-3 py-2 font-medium">Timestamp</th>
                      </tr>
                    </thead>
                    <tbody>
                      {auditLogs.map((log) => (
                        <tr key={log.id} className="border-b border-border last:border-0">
                          <td className="px-3 py-2 font-mono text-fg">{log.action}</td>
                          <td className="px-3 py-2">
                            <Badge
                              variant={
                                log.status === 'SUCCESS'
                                  ? 'success'
                                  : log.status === 'DENIED'
                                    ? 'warning'
                                    : 'error'
                              }
                            >
                              {log.status}
                            </Badge>
                          </td>
                          <td className="max-w-xs truncate px-3 py-2 font-mono text-fg-secondary">
                            {log.errorMessage || log.target || '—'}
                          </td>
                          <td className="px-3 py-2 text-fg-secondary">
                            {log.durationMs != null ? `${log.durationMs} ms` : '—'}
                          </td>
                          <td className="px-3 py-2 text-fg-secondary">
                            {new Date(log.createdAt).toLocaleString()}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </Card>
          )}
        </>
      )}
    </div>
  );
}
