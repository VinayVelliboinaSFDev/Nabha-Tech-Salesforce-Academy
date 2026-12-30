import { useState } from 'react';
import Editor from '@monaco-editor/react';
import { AlertTriangle, FileCode2, Play, RotateCcw, Terminal } from 'lucide-react';
import { useTheme } from '../app/ThemeContext';
import { PLAYGROUND_SAMPLES } from '../playground/samples';
import {
  INITIAL_MOCK_RECORDS,
  simulateApex,
  type SimulatorResult,
} from '../playground/simulator';
import {
  Alert,
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '../components/ui';

export function PlaygroundPage() {
  const { theme } = useTheme();
  const [selectedSampleId, setSelectedSampleId] = useState(PLAYGROUND_SAMPLES[0].id);
  const [code, setCode] = useState(PLAYGROUND_SAMPLES[0].source);
  const [result, setResult] = useState<SimulatorResult | null>(null);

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

  return (
    <div className="mx-auto max-w-[1440px] space-y-5 px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <p className="m-0 text-xs font-bold uppercase tracking-wider text-nabha-blue dark:text-nabha-cyan">
            Apex Playground
          </p>
          <h1 className="m-0 text-2xl font-bold tracking-tight text-fg sm:text-3xl">
            Simulated Apex Sandbox
          </h1>
          <p className="m-0 text-sm text-fg-secondary">
            Practice a documented safe subset of Apex in Monaco Editor with mock
            Account, Contact, and Case records.
          </p>
        </div>
        <Badge variant="warning">
          <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
          SIMULATED OUTPUT — NOT LIVE SALESFORCE
        </Badge>
      </div>

      <Alert variant="warn" className="text-xs">
        <strong>Explicitly limited simulator:</strong> Supports primitives
        (<code>String</code>, <code>Integer</code>, <code>Boolean</code>,{' '}
        <code>Decimal</code>, <code>Id</code>), <code>List&lt;String&gt;</code>,{' '}
        <code>System.debug()</code>, bounded <code>for</code> loops, mock SOQL (
        <code>Account</code>/<code>Contact</code>/<code>Case</code>), and mock
        DML (<code>insert</code>/<code>update</code>/<code>delete</code>). Never
        runs arbitrary code or host <code>eval()</code>. Live Developer Org
        execution is available separately under{' '}
        <strong>Org Integration</strong>.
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
    </div>
  );
}
