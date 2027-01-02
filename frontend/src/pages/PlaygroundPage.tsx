import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Editor from '@monaco-editor/react';
import {
  AlertTriangle,
  CheckCircle2,
  Cloud,
  Database,
  FileCode2,
  Loader2,
  Play,
  Plus,
  RefreshCw,
  RotateCcw,
  Terminal,
  UploadCloud,
} from 'lucide-react';
import { useAuth } from '../app/AuthContext';
import { useTheme } from '../app/ThemeContext';
import { PLAYGROUND_SAMPLES } from '../playground/samples';
import {
  INITIAL_MOCK_RECORDS,
  simulateApex,
  type SimulatorResult,
} from '../playground/simulator';
import {
  salesforceApi,
  type ApexClassSummary,
  type DeployApexClassResult,
  type ExecuteAnonymousResult,
  type SalesforceStatus,
  type SoqlQueryResult,
} from '../services/salesforce';
import {
  Alert,
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '../components/ui';

type PlaygroundMode = 'simulator' | 'org-apex' | 'live-soql';

const LIVE_SOQL_PRESETS: ReadonlyArray<{ id: string; label: string; query: string }> = [
  { id: 'accounts', label: 'Accounts (10)', query: 'SELECT Id, Name, Industry, Type FROM Account LIMIT 10' },
  { id: 'contacts', label: 'Contacts (10)', query: 'SELECT Id, FirstName, LastName, Email FROM Contact LIMIT 10' },
  { id: 'cases', label: 'Open Cases (10)', query: "SELECT Id, CaseNumber, Subject, Priority, Status FROM Case WHERE IsClosed = false LIMIT 10" },
  { id: 'opportunities', label: 'Opportunities (10)', query: 'SELECT Id, Name, StageName, Amount, CloseDate FROM Opportunity LIMIT 10' },
];

const NEW_CLASS_TEMPLATE = `public with sharing class HelloNabhaService {
    public static String greet(String name) {
        return 'Hello, ' + name + ' from Salesforce!';
    }
}
`;

export function PlaygroundPage() {
  const { accessToken } = useAuth();
  const { theme } = useTheme();
  const [mode, setMode] = useState<PlaygroundMode>('simulator');
  const [selectedSampleId, setSelectedSampleId] = useState(PLAYGROUND_SAMPLES[0].id);
  const [code, setCode] = useState(PLAYGROUND_SAMPLES[0].source);
  const [result, setResult] = useState<SimulatorResult | null>(null);

  // Live connected org state (reads either account connection or guest HttpOnly session)
  const [sfStatus, setSfStatus] = useState<SalesforceStatus | null>(null);
  const [sfLoading, setSfLoading] = useState(true);
  const [liveQuery, setLiveQuery] = useState(LIVE_SOQL_PRESETS[0].query);
  const [liveResult, setLiveResult] = useState<SoqlQueryResult | null>(null);
  const [liveError, setLiveError] = useState<string | null>(null);
  const [liveRunning, setLiveRunning] = useState(false);

  // Org Apex Classes (Tooling API) state
  const [apexClasses, setApexClasses] = useState<ApexClassSummary[]>([]);
  const [classesLoading, setClassesLoading] = useState(false);
  const [classesError, setClassesError] = useState<string | null>(null);
  const [selectedClassId, setSelectedClassId] = useState<string | null>(null);
  const [classNameInput, setClassNameInput] = useState('HelloNabhaService');
  const [classApiVersion, setClassApiVersion] = useState<number>(62.0);
  const [orgApexCode, setOrgApexCode] = useState(NEW_CLASS_TEMPLATE);
  const [classDetailLoading, setClassDetailLoading] = useState(false);
  const [confirmLiveAction, setConfirmLiveAction] = useState(false);
  const [execLoading, setExecLoading] = useState(false);
  const [execResult, setExecResult] = useState<ExecuteAnonymousResult | null>(null);
  const [deployLoading, setDeployLoading] = useState(false);
  const [deployResult, setDeployResult] = useState<DeployApexClassResult | null>(null);
  const [toolingError, setToolingError] = useState<string | null>(null);

  const loadSfStatus = useCallback(async () => {
    setSfLoading(true);
    try {
      const st = accessToken
        ? await salesforceApi.getStatus(accessToken)
        : await salesforceApi.getGuestStatus();
      setSfStatus(st);
    } catch {
      setSfStatus(null);
    } finally {
      setSfLoading(false);
    }
  }, [accessToken]);

  useEffect(() => {
    void loadSfStatus();
  }, [loadSfStatus]);

  const loadApexClasses = useCallback(async () => {
    if (!sfStatus?.connected) return;
    setClassesLoading(true);
    setClassesError(null);
    try {
      const res = accessToken
        ? await salesforceApi.listApexClasses(accessToken)
        : await salesforceApi.listGuestApexClasses();
      setApexClasses(res.classes);
    } catch (err) {
      setClassesError(
        err instanceof Error ? err.message : 'Unable to fetch Apex classes from org.',
      );
    } finally {
      setClassesLoading(false);
    }
  }, [accessToken, sfStatus?.connected]);

  useEffect(() => {
    if (mode === 'org-apex' && sfStatus?.connected && apexClasses.length === 0) {
      void loadApexClasses();
    }
  }, [mode, sfStatus?.connected, apexClasses.length, loadApexClasses]);

  const handleOpenApexClass = async (cls: ApexClassSummary) => {
    setClassDetailLoading(true);
    setToolingError(null);
    setExecResult(null);
    setDeployResult(null);
    setConfirmLiveAction(false);
    try {
      const detail = accessToken
        ? await salesforceApi.getApexClass(accessToken, cls.id)
        : await salesforceApi.getGuestApexClass(cls.id);
      setSelectedClassId(detail.id);
      setClassNameInput(detail.name);
      setClassApiVersion(detail.apiVersion);
      setOrgApexCode(detail.body);
    } catch (err) {
      setToolingError(
        err instanceof Error ? err.message : 'Unable to load Apex class source.',
      );
    } finally {
      setClassDetailLoading(false);
    }
  };

  const handleNewApexClass = () => {
    setSelectedClassId(null);
    setClassNameInput('HelloNabhaService');
    setClassApiVersion(62.0);
    setOrgApexCode(NEW_CLASS_TEMPLATE);
    setExecResult(null);
    setDeployResult(null);
    setToolingError(null);
    setConfirmLiveAction(false);
  };

  const handleTestInSimulator = () => {
    setCode(orgApexCode);
    setMode('simulator');
    setResult(simulateApex(orgApexCode));
  };

  const handleExecuteLiveAnonymous = async () => {
    if (!sfStatus?.connected || !confirmLiveAction) return;
    setExecLoading(true);
    setToolingError(null);
    setExecResult(null);
    try {
      const res = accessToken
        ? await salesforceApi.executeAnonymousApex(accessToken, orgApexCode)
        : await salesforceApi.executeGuestAnonymousApex(orgApexCode);
      setExecResult(res);
    } catch (err) {
      setToolingError(
        err instanceof Error ? err.message : 'Live Execute Anonymous failed.',
      );
    } finally {
      setExecLoading(false);
    }
  };

  const handleDeployToOrg = async () => {
    if (!sfStatus?.connected || !confirmLiveAction) return;
    setDeployLoading(true);
    setToolingError(null);
    setDeployResult(null);
    try {
      const payload = {
        name: classNameInput.trim(),
        body: orgApexCode,
        ...(selectedClassId ? { classId: selectedClassId } : {}),
        apiVersion: classApiVersion,
      };
      const res = accessToken
        ? await salesforceApi.deployApexClass(accessToken, payload)
        : await salesforceApi.deployGuestApexClass(payload);
      setDeployResult(res);
      if (res.success && res.classId) {
        setSelectedClassId(res.classId);
        await loadApexClasses();
      }
    } catch (err) {
      setToolingError(
        err instanceof Error ? err.message : 'Deploy to Salesforce org failed.',
      );
    } finally {
      setDeployLoading(false);
    }
  };

  const selectSample = (sampleId: string) => {
    const sample = PLAYGROUND_SAMPLES.find((s) => s.id === sampleId);
    if (!sample) return;
    setSelectedSampleId(sample.id);
    setCode(sample.source);
    setResult(null);
  };

  const handleRun = () => {
    setResult(simulateApex(code));
  };

  const handleReset = () => {
    const sample = PLAYGROUND_SAMPLES.find((s) => s.id === selectedSampleId);
    setCode(sample?.source ?? '');
    setResult(null);
  };

  const handleRunLiveQuery = async () => {
    if (!sfStatus?.connected) return;
    setLiveRunning(true);
    setLiveError(null);
    try {
      const data = accessToken
        ? await salesforceApi.runQuery(accessToken, liveQuery)
        : await salesforceApi.runGuestQuery(liveQuery);
      setLiveResult(data);
    } catch (err) {
      setLiveError(
        err instanceof Error ? err.message : 'Unable to execute SOQL query.',
      );
      setLiveResult(null);
    } finally {
      setLiveRunning(false);
    }
  };

  const counters = result?.counters ?? {
    soqlQueries: 0,
    soqlLimit: 100,
    dmlStatements: 0,
    dmlLimit: 150,
    statementsExecuted: 0,
    statementsLimit: 500,
    heapBytesEstimate: 0,
    heapLimitBytes: 6 * 1024 * 1024,
  };

  const recordsToShow = result?.mockRecords ?? INITIAL_MOCK_RECORDS;
  const isSandboxOrg =
    sfStatus?.connection?.loginUrl?.includes('test.salesforce.com') ?? false;

  return (
    <div className="mx-auto max-w-[1440px] space-y-5 px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <p className="m-0 text-xs font-bold uppercase tracking-wider text-nabha-blue dark:text-nabha-cyan">
            Apex &amp; SOQL Playground
          </p>
          <h1 className="m-0 text-2xl font-bold tracking-tight text-fg sm:text-3xl">
            {mode === 'simulator'
              ? 'Simulated Apex Sandbox'
              : mode === 'org-apex'
                ? 'Connected Org — Apex Classes Workbench'
                : 'Live Connected Org — SOQL Runner'}
          </h1>
          <p className="m-0 text-sm text-fg-secondary">
            {mode === 'simulator'
              ? 'Practice a documented safe subset of Apex in Monaco Editor with mock Account, Contact, and Case records.'
              : mode === 'org-apex'
                ? 'Fetch custom Apex classes from your connected org, edit in Monaco, test in Simulator, run Anonymous Apex live, or deploy via Tooling API.'
                : 'Execute approved read-only SELECT SOQL queries directly against your connected Salesforce org.'}
          </p>
        </div>
        {mode === 'simulator' ? (
          <Badge variant="warning">
            <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
            SIMULATED OUTPUT — NOT LIVE SALESFORCE
          </Badge>
        ) : (
          <Badge variant={sfStatus?.connected ? 'success' : 'neutral'}>
            <Cloud className="h-3.5 w-3.5" aria-hidden="true" />
            {sfStatus?.connected ? 'LIVE SALESFORCE ORG' : 'NO ORG CONNECTED'}
          </Badge>
        )}
      </div>

      {/* Connected Org Detection Bar */}
      <Card className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
        <div className="flex flex-wrap items-center gap-2.5 text-sm">
          {sfLoading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin text-fg-muted" aria-hidden="true" />
              <span className="text-fg-secondary">Checking connected Salesforce org…</span>
            </>
          ) : sfStatus?.connected && sfStatus.connection ? (
            <>
              <CheckCircle2 className="h-4 w-4 text-success" aria-hidden="true" />
              <span className="text-fg">
                Connected org:{' '}
                <strong>{sfStatus.connection.displayName}</strong>{' '}
                <span className="font-mono text-xs text-fg-muted">
                  ({sfStatus.connection.sfUsername})
                </span>
              </span>
              <Badge variant={sfStatus.mode === 'guest' ? 'warning' : 'info'}>
                {sfStatus.mode === 'guest' ? 'Temporary Session' : 'Saved Account'}
              </Badge>
            </>
          ) : (
            <>
              <Cloud className="h-4 w-4 text-fg-muted" aria-hidden="true" />
              <span className="text-fg-secondary">
                No live Salesforce org connected — simulator works offline anytime.
              </span>
            </>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex rounded-[var(--radius-control)] border border-border bg-surface-subtle p-0.5" role="tablist" aria-label="Playground mode">
            {(
              [
                ['simulator', 'Simulated Apex'],
                ['org-apex', 'Org Apex Classes'],
                ['live-soql', 'Live Org SOQL'],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={mode === id}
                onClick={() => setMode(id)}
                className={`cursor-pointer rounded-[var(--radius-control)] px-3 py-1 text-xs font-medium transition-colors ${
                  mode === id
                    ? 'bg-surface text-fg shadow-xs'
                    : 'text-fg-secondary hover:text-fg'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
          <Link to="/integrations/salesforce" className="no-underline">
            <Button variant={sfStatus?.connected ? 'secondary' : 'primary'} size="sm">
              {sfStatus?.connected ? 'Manage Org' : 'Connect Salesforce Org'}
            </Button>
          </Link>
        </div>
      </Card>

      {mode === 'org-apex' ? (
        <div className="space-y-4">
          {!sfStatus?.connected ? (
            <Card className="space-y-3 p-6 text-sm text-fg-secondary">
              <p className="m-0">
                Connect your Salesforce Developer Edition org or Sandbox to fetch
                your real Apex classes, edit them in Monaco, execute Anonymous
                Apex live, or deploy changes via the Salesforce Tooling API.
              </p>
              <Link to="/integrations/salesforce" className="inline-block no-underline">
                <Button size="sm">
                  <Cloud className="h-4 w-4" aria-hidden="true" />
                  Connect Salesforce Org
                </Button>
              </Link>
            </Card>
          ) : (
            <>
              <Alert variant="warn" className="text-xs">
                <strong>Live Tooling API Mode ({isSandboxOrg ? 'Sandbox' : 'Developer / Production'}):</strong>{' '}
                Fetching classes is read-only. <strong>Execute Anonymous Live</strong>{' '}
                and <strong>Deploy to Org</strong> run directly inside Salesforce
                (never on our server) and <strong>can modify real org records or
                metadata</strong>. Always verify the target org{' '}
                <code className="font-mono">{sfStatus.connection?.instanceUrl}</code>{' '}
                before confirming.{' '}
                <em>
                  (Salesforce blocks direct Tooling deploys in Production orgs
                  without passing tests; Developer Edition &amp; Sandbox orgs
                  support direct saves.)
                </em>
              </Alert>

              <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
                {/* Class Browser */}
                <Card className="flex flex-col lg:col-span-3">
                  <CardHeader className="flex flex-row items-center justify-between gap-2 py-3">
                    <CardTitle className="text-sm">
                      Apex Classes ({apexClasses.length})
                    </CardTitle>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={handleNewApexClass}
                        title="New Apex Class"
                        className="cursor-pointer rounded p-1 text-fg-secondary hover:bg-surface-subtle hover:text-fg"
                      >
                        <Plus className="h-4 w-4" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => void loadApexClasses()}
                        title="Refresh Classes"
                        className="cursor-pointer rounded p-1 text-fg-secondary hover:bg-surface-subtle hover:text-fg"
                      >
                        <RefreshCw
                          className={`h-4 w-4 ${classesLoading ? 'animate-spin' : ''}`}
                          aria-hidden="true"
                        />
                      </button>
                    </div>
                  </CardHeader>
                  <CardContent className="max-h-[500px] space-y-1 overflow-auto p-3">
                    {classesError && (
                      <Alert variant="error" className="text-xs">
                        {classesError}
                      </Alert>
                    )}
                    {classesLoading ? (
                      <div className="flex items-center gap-2 py-4 text-xs text-fg-muted">
                        <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                        Loading classes from org…
                      </div>
                    ) : apexClasses.length === 0 ? (
                      <p className="m-0 text-xs text-fg-muted">
                        No custom Apex classes found yet. Click <strong>+</strong>{' '}
                        to draft and deploy one.
                      </p>
                    ) : (
                      apexClasses.map((cls) => {
                        const active = cls.id === selectedClassId;
                        return (
                          <button
                            key={cls.id}
                            type="button"
                            onClick={() => void handleOpenApexClass(cls)}
                            className={`flex w-full cursor-pointer flex-col rounded-[var(--radius-control)] px-2.5 py-2 text-left transition-colors ${
                              active
                                ? 'bg-accent-soft text-nabha-navy dark:text-nabha-cyan'
                                : 'text-fg-secondary hover:bg-surface-subtle hover:text-fg'
                            }`}
                          >
                            <span className="truncate font-mono text-xs font-semibold">
                              {cls.name}
                            </span>
                            <span className="text-[11px] opacity-75">
                              v{cls.apiVersion} · {cls.status}
                            </span>
                          </button>
                        );
                      })
                    )}
                  </CardContent>
                </Card>

                {/* Editor + Live Actions */}
                <div className="space-y-4 lg:col-span-9">
                  <Card className="overflow-hidden">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-surface-subtle/60 px-3 py-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <input
                          type="text"
                          value={classNameInput}
                          onChange={(e) => setClassNameInput(e.target.value)}
                          aria-label="Apex class API name"
                          placeholder="ClassName"
                          className="w-48 rounded-[var(--radius-control)] border border-border bg-surface px-2.5 py-1 font-mono text-xs text-fg"
                        />
                        <Badge variant={selectedClassId ? 'info' : 'neutral'}>
                          {selectedClassId ? 'Updating Existing' : 'New Class Draft'}
                        </Badge>
                        {classDetailLoading && (
                          <Loader2 className="h-3.5 w-3.5 animate-spin text-fg-muted" aria-hidden="true" />
                        )}
                      </div>
                      <Button variant="secondary" size="sm" onClick={handleTestInSimulator}>
                        <Play className="h-3.5 w-3.5" aria-hidden="true" />
                        Copy to Simulator
                      </Button>
                    </div>
                    <div className="h-[360px] w-full">
                      <Editor
                        height="100%"
                        defaultLanguage="java"
                        value={orgApexCode}
                        onChange={(val) => setOrgApexCode(val ?? '')}
                        theme={theme === 'dark' ? 'vs-dark' : 'light'}
                        options={{
                          minimap: { enabled: false },
                          fontSize: 13,
                          lineNumbers: 'on',
                          scrollBeyondLastLine: false,
                          wordWrap: 'on',
                          automaticLayout: true,
                        }}
                      />
                    </div>
                    <div className="flex flex-col gap-3 border-t border-border bg-surface-subtle/40 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
                      <label className="flex cursor-pointer items-center gap-2 text-xs text-fg">
                        <input
                          type="checkbox"
                          checked={confirmLiveAction}
                          onChange={(e) => setConfirmLiveAction(e.target.checked)}
                        />
                        <span>
                          I confirm running/deploying against{' '}
                          <code className="font-mono">{sfStatus.connection?.sfUsername}</code>
                        </span>
                      </label>
                      <div className="flex flex-wrap items-center gap-2">
                        <Button
                          variant="secondary"
                          size="sm"
                          disabled={!confirmLiveAction || execLoading || deployLoading}
                          onClick={() => void handleExecuteLiveAnonymous()}
                        >
                          {execLoading ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                          ) : (
                            <Terminal className="h-3.5 w-3.5" aria-hidden="true" />
                          )}
                          Execute Anonymous Live
                        </Button>
                        <Button
                          size="sm"
                          disabled={!confirmLiveAction || deployLoading || execLoading}
                          onClick={() => void handleDeployToOrg()}
                        >
                          {deployLoading ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                          ) : (
                            <UploadCloud className="h-3.5 w-3.5" aria-hidden="true" />
                          )}
                          {selectedClassId ? 'Deploy Update to Org' : 'Create Class in Org'}
                        </Button>
                      </div>
                    </div>
                  </Card>

                  {/* Tooling Results */}
                  {(toolingError || execResult || deployResult) && (
                    <Card className="space-y-3 p-4">
                      {toolingError && (
                        <Alert variant="error" className="text-xs">
                          {toolingError}
                        </Alert>
                      )}
                      {execResult && (
                        <div className="space-y-2 text-xs">
                          <Alert
                            variant={execResult.compiled && execResult.success ? 'ok' : 'error'}
                          >
                            <strong>Live Anonymous Execution:</strong>{' '}
                            {execResult.compiled && execResult.success
                              ? 'Compiled and executed successfully in your Salesforce org.'
                              : execResult.compileProblem ??
                                execResult.exceptionMessage ??
                                'Execution failed.'}
                          </Alert>
                          {execResult.exceptionStackTrace && (
                            <pre className="m-0 overflow-auto rounded bg-slate-950 p-3 font-mono text-xs text-red-300">
                              {execResult.exceptionStackTrace}
                            </pre>
                          )}
                        </div>
                      )}
                      {deployResult && (
                        <div className="space-y-2 text-xs">
                          <Alert variant={deployResult.success ? 'ok' : 'error'}>
                            <strong>
                              Deploy {deployResult.mode === 'created' ? 'Create' : 'Update'} (
                              {deployResult.state}):
                            </strong>{' '}
                            {deployResult.success
                              ? `${deployResult.name} deployed live to your Salesforce org (Id: ${deployResult.classId}).`
                              : deployResult.errorMessage ?? 'Deployment failed.'}
                          </Alert>
                          {deployResult.errors.length > 0 && (
                            <ul className="list-disc space-y-1 pl-5 font-mono text-red-600 dark:text-red-400">
                              {deployResult.errors.map((e, idx) => (
                                <li key={idx}>{e}</li>
                              ))}
                            </ul>
                          )}
                        </div>
                      )}
                    </Card>
                  )}
                </div>
              </div>
            </>
          )}
        </div>
      ) : mode === 'live-soql' ? (
        <div className="space-y-4">
          <Alert variant="info" className="text-xs">
            <strong>Live Read-Only SOQL:</strong> Queries execute securely through
            our backend against your connected Salesforce org (OAuth tokens never
            leave the server). To view, edit, run, or deploy Apex classes, switch
            to <strong>Org Apex Classes</strong> above.
          </Alert>

          {!sfStatus?.connected ? (
            <Card className="space-y-3 p-6 text-sm text-fg-secondary">
              <p className="m-0">
                Connect your Salesforce Developer Edition org or Sandbox first to
                run live read-only SOQL queries here.
              </p>
              <Link to="/integrations/salesforce" className="inline-block no-underline">
                <Button size="sm">
                  <Cloud className="h-4 w-4" aria-hidden="true" />
                  Connect Salesforce Org
                </Button>
              </Link>
            </Card>
          ) : (
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
              <Card className="lg:col-span-3">
                <CardHeader className="py-3">
                  <CardTitle className="text-sm">Quick SOQL Queries</CardTitle>
                </CardHeader>
                <CardContent className="space-y-1.5 p-3">
                  {LIVE_SOQL_PRESETS.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => {
                        setLiveQuery(preset.query);
                        setLiveError(null);
                      }}
                      className="flex w-full cursor-pointer items-center gap-2 rounded-[var(--radius-control)] px-2.5 py-2 text-left text-xs font-medium text-fg-secondary transition-colors hover:bg-surface-subtle hover:text-fg"
                    >
                      <Database className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>{preset.label}</span>
                    </button>
                  ))}
                </CardContent>
              </Card>

              <Card className="flex flex-col overflow-hidden lg:col-span-9">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-surface-subtle/60 px-3 py-2">
                  <span className="font-mono text-xs text-fg">
                    {sfStatus.connection?.instanceUrl}
                  </span>
                  <Button
                    size="sm"
                    onClick={() => void handleRunLiveQuery()}
                    disabled={liveRunning}
                  >
                    {liveRunning ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                    ) : (
                      <Play className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                    Run Live SOQL
                  </Button>
                </div>
                <div className="h-[180px] w-full">
                  <Editor
                    height="100%"
                    defaultLanguage="sql"
                    value={liveQuery}
                    onChange={(val) => setLiveQuery(val ?? '')}
                    theme={theme === 'dark' ? 'vs-dark' : 'light'}
                    options={{
                      minimap: { enabled: false },
                      fontSize: 13,
                      lineNumbers: 'on',
                      scrollBeyondLastLine: false,
                      wordWrap: 'on',
                      automaticLayout: true,
                    }}
                  />
                </div>
              </Card>

              <Card className="lg:col-span-12">
                <CardHeader className="py-3">
                  <CardTitle className="flex items-center justify-between text-sm">
                    <span>Live Query Results</span>
                    {liveResult && (
                      <span className="font-mono text-xs font-normal text-fg-muted">
                        {liveResult.totalSize} record(s) · {liveResult.executedQuery}
                      </span>
                    )}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {liveError && (
                    <Alert variant="error" className="text-xs">
                      {liveError}
                    </Alert>
                  )}
                  {!liveResult && !liveError && (
                    <p className="m-0 text-xs text-fg-muted">
                      Click <strong>Run Live SOQL</strong> to query your connected
                      Salesforce org directly (auto-capped at 50 rows if{' '}
                      <code>LIMIT</code> is omitted).
                    </p>
                  )}
                  {liveResult && (
                    <pre className="m-0 max-h-96 overflow-auto rounded bg-slate-950 p-3 font-mono text-xs text-emerald-300">
                      {JSON.stringify(liveResult.records, null, 2)}
                    </pre>
                  )}
                </CardContent>
              </Card>
            </div>
          )}
        </div>
      ) : (
        <>
          <Alert variant="warn" className="text-xs">
            <strong>Explicitly limited simulator:</strong> Supports primitives
            (<code>String</code>, <code>Integer</code>, <code>Boolean</code>,{' '}
            <code>Decimal</code>, <code>Id</code>), <code>List&lt;String&gt;</code>,{' '}
            <code>System.debug()</code>, bounded <code>for</code> loops, mock SOQL (
            <code>Account</code>/<code>Contact</code>/<code>Case</code>), and mock
            DML (<code>insert</code>/<code>update</code>/<code>delete</code>). Never
            runs arbitrary code or host <code>eval()</code>. To inspect, edit,
            execute, or deploy real Apex classes against your connected org, switch
            to <strong>Org Apex Classes</strong> above.
          </Alert>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            {/* File List */}
            <Card className="lg:col-span-2">
              <CardHeader className="py-3">
                <CardTitle className="text-sm">Files</CardTitle>
              </CardHeader>
              <CardContent className="space-y-1.5 p-3">
                {PLAYGROUND_SAMPLES.map((sample) => {
                  const active = sample.id === selectedSampleId;
                  return (
                    <button
                      key={sample.id}
                      type="button"
                      onClick={() => selectSample(sample.id)}
                      className={`flex w-full cursor-pointer items-center gap-2 rounded-[var(--radius-control)] px-2.5 py-2 text-left text-xs font-medium transition-colors ${
                        active
                          ? 'bg-accent-soft text-nabha-navy dark:text-nabha-cyan'
                          : 'text-fg-secondary hover:bg-surface-subtle hover:text-fg'
                      }`}
                    >
                      <FileCode2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span className="truncate">{sample.filename}</span>
                    </button>
                  );
                })}
              </CardContent>
            </Card>

            {/* Monaco Editor + Run Controls */}
            <Card className="flex flex-col overflow-hidden lg:col-span-6">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-surface-subtle/60 px-3 py-2">
                <span className="text-xs font-semibold text-fg">
                  {PLAYGROUND_SAMPLES.find((s) => s.id === selectedSampleId)?.filename}
                </span>
                <div className="flex items-center gap-2">
                  <Button variant="secondary" size="sm" onClick={handleReset}>
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    Reset
                  </Button>
                  <Button size="sm" onClick={handleRun}>
                    <Play className="h-3.5 w-3.5" aria-hidden="true" />
                    Run Simulator
                  </Button>
                </div>
              </div>
              <div className="h-[380px] w-full">
                <Editor
                  height="100%"
                  defaultLanguage="java"
                  value={code}
                  onChange={(val) => setCode(val ?? '')}
                  theme={theme === 'dark' ? 'vs-dark' : 'light'}
                  options={{
                    minimap: { enabled: false },
                    fontSize: 13,
                    lineNumbers: 'on',
                    scrollBeyondLastLine: false,
                    wordWrap: 'on',
                    automaticLayout: true,
                  }}
                />
              </div>
            </Card>

            {/* Console, Errors & Governor Monitor */}
            <div className="space-y-4 lg:col-span-4">
              <Card>
                <CardHeader className="py-3">
                  <CardTitle className="text-sm">Governor Counters (Simulated)</CardTitle>
                </CardHeader>
                <CardContent className="grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <span className="text-fg-muted">SOQL Queries</span>
                    <p
                      className={`m-0 mt-0.5 text-base font-bold ${
                        counters.soqlQueries > counters.soqlLimit
                          ? 'text-red-600 dark:text-red-400'
                          : 'text-fg'
                      }`}
                    >
                      {counters.soqlQueries} / {counters.soqlLimit}
                    </p>
                  </div>
                  <div>
                    <span className="text-fg-muted">DML Statements</span>
                    <p className="m-0 mt-0.5 text-base font-bold text-fg">
                      {counters.dmlStatements} / {counters.dmlLimit}
                    </p>
                  </div>
                  <div>
                    <span className="text-fg-muted">Statements</span>
                    <p className="m-0 mt-0.5 text-base font-bold text-fg">
                      {counters.statementsExecuted} / {counters.statementsLimit}
                    </p>
                  </div>
                  <div>
                    <span className="text-fg-muted">Est. Heap</span>
                    <p className="m-0 mt-0.5 text-base font-bold text-fg">
                      {(counters.heapBytesEstimate / 1024).toFixed(1)} KB
                    </p>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="py-3">
                  <CardTitle className="flex items-center gap-1.5 text-sm">
                    <Terminal className="h-4 w-4" aria-hidden="true" />
                    Output &amp; Errors
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {!result && (
                    <p className="m-0 text-xs text-fg-muted">
                      Click <strong>Run Simulator</strong> to execute safely in the
                      browser sandbox.
                    </p>
                  )}

                  {result && (
                    <>
                      <Alert variant={result.ok ? 'ok' : 'error'} className="text-xs">
                        {result.explanation}
                      </Alert>

                      {result.errors.length > 0 && (
                        <div className="space-y-1">
                          {result.errors.map((err, i) => (
                            <div
                              key={i}
                              className="rounded border border-red-300 bg-red-50 px-2.5 py-1.5 text-xs text-red-900 dark:border-red-800 dark:bg-red-950 dark:text-red-200"
                            >
                              <strong>
                                Line {err.line} [{err.kind}]:
                              </strong>{' '}
                              {err.message}
                            </div>
                          ))}
                        </div>
                      )}

                      {result.logs.length > 0 && (
                        <pre className="m-0 max-h-48 overflow-auto rounded bg-slate-950 p-3 text-xs text-emerald-300">
                          {result.logs.join('\n')}
                        </pre>
                      )}
                    </>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Mock Org Records Table */}
          <Card>
            <CardHeader className="py-3">
              <CardTitle className="text-sm">
                Mock Org Records ({recordsToShow.length})
              </CardTitle>
            </CardHeader>
            <CardContent className="overflow-x-auto p-0">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-border bg-surface-subtle/50 text-fg-muted">
                    <th className="px-4 py-2">Id</th>
                    <th className="px-4 py-2">Object</th>
                    <th className="px-4 py-2">Fields</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {recordsToShow.map((rec) => (
                    <tr key={rec.Id}>
                      <td className="px-4 py-2 font-mono text-fg">{rec.Id}</td>
                      <td className="px-4 py-2">
                        <Badge variant="neutral">{rec.objectType}</Badge>
                      </td>
                      <td className="px-4 py-2 text-fg-secondary">
                        {JSON.stringify(rec.fields)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
