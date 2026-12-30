import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BookOpen,
  Bot,
  Loader2,
  Send,
  ShieldCheck,
} from 'lucide-react';
import { useAuth } from '../app/AuthContext';
import { Alert, Badge, Button, Card } from '../components/ui';
import {
  aiApi,
  type AiConfig,
  type AiUsageSummary,
  type AssistantMode,
  type AssistantResponse,
} from '../services/ai';

const MODES: ReadonlyArray<{ id: AssistantMode; label: string }> = [
  { id: 'explain', label: 'Explain Lesson' },
  { id: 'code', label: 'Clarify Code' },
  { id: 'debug', label: 'Guide Debugging' },
  { id: 'interview', label: 'Interview Practice' },
];

export function AssistantPage() {
  const { user, accessToken } = useAuth();
  const [config, setConfig] = useState<AiConfig | null>(null);
  const [usage, setUsage] = useState<AiUsageSummary | null>(null);
  const [mode, setMode] = useState<AssistantMode>('explain');
  const [message, setMessage] = useState('');
  const [lessonSlug, setLessonSlug] = useState('');
  const [codeSnippet, setCodeSnippet] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [response, setResponse] = useState<AssistantResponse | null>(null);

  const loadMeta = useCallback(async () => {
    try {
      const cfg = await aiApi.getConfig();
      setConfig(cfg);
      if (accessToken) {
        const u = await aiApi.getUsage(accessToken);
        setUsage(u);
      }
    } catch {
      // non-fatal
    }
  }, [accessToken]);

  useEffect(() => {
    void loadMeta();
  }, [loadMeta]);

  const handleAsk = async () => {
    if (!accessToken || message.trim().length < 3) return;
    setLoading(true);
    setError(null);
    try {
      const res = await aiApi.ask(accessToken, {
        mode,
        message: message.trim(),
        lessonSlug: lessonSlug.trim() || undefined,
        codeSnippet: codeSnippet.trim() || undefined,
      });
      setResponse(res);
      await loadMeta();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to reach AI assistant.',
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <Badge variant="info">
              <Bot className="mr-1 h-3.5 w-3.5" aria-hidden="true" />
              V2.2 · AI Learning Assistant
            </Badge>
            <Badge variant="neutral">
              Provider: {config?.activeProvider ?? 'grounded-local'}
            </Badge>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-fg sm:text-3xl">
            Contextual AI Learning Assistant
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-fg-secondary">
            Grounded in approved academy content with PII scrubbing, daily
            quotas, cost observability, and strict no-fake-execution guarantees.
          </p>
        </div>
        {usage && (
          <Card className="px-4 py-2.5 text-xs text-fg-secondary">
            <p className="m-0 font-semibold text-fg">
              Quota: {usage.dailyQuotaRemaining} / {usage.dailyQuotaLimit} left
              today
            </p>
            <p className="m-0">
              {usage.totalEstimatedTokens} est. tokens · $
              {usage.totalEstimatedCostUsd.toFixed(4)}
            </p>
          </Card>
        )}
      </div>

      <Alert variant="info" className="flex items-start gap-2.5 text-xs">
        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
        <span>
          <strong>Privacy &amp; Honesty:</strong>{' '}
          {config?.privacyControls.note ??
            'Emails, tokens, Salesforce Org IDs, and API keys are redacted. Raw prompts are not persisted.'}{' '}
          The assistant <strong>never</strong> claims code was executed unless a
          real execution result is provided.
        </span>
      </Alert>

      {!user ? (
        <Card className="space-y-3 p-6 text-sm text-fg-secondary">
          <p className="m-0">
            Sign in to ask the contextual AI learning assistant and track your
            daily quota.
          </p>
          <Link to="/login" className="inline-block no-underline">
            <Button size="sm">Sign in</Button>
          </Link>
        </Card>
      ) : (
        <Card className="space-y-4 p-6">
          <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Assistant mode">
            {MODES.map((m) => (
              <button
                key={m.id}
                type="button"
                role="tab"
                aria-selected={mode === m.id}
                onClick={() => setMode(m.id)}
                className={`rounded-[var(--radius-control)] border px-3 py-1.5 text-xs font-medium transition-colors ${
                  mode === m.id
                    ? 'border-nabha-blue bg-accent-soft text-nabha-navy dark:text-nabha-cyan'
                    : 'border-border bg-surface text-fg-secondary hover:text-fg'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <input
              type="text"
              value={lessonSlug}
              onChange={(e) => setLessonSlug(e.target.value)}
              placeholder="Optional lesson slug (e.g. batch-apex)"
              aria-label="Lesson slug context"
              className="rounded-[var(--radius-control)] border border-border bg-surface px-3 py-1.5 text-sm text-fg"
            />
          </div>

          <textarea
            rows={3}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Ask a Salesforce question (e.g. How do governor limits reset in Batch Apex execute chunks?)…"
            aria-label="Your question"
            className="w-full rounded-[var(--radius-control)] border border-border bg-surface p-3 text-sm text-fg"
          />

          <textarea
            rows={4}
            value={codeSnippet}
            onChange={(e) => setCodeSnippet(e.target.value)}
            placeholder="Optional Apex / LWC snippet for static explanation (do not paste real org secrets or customer data)…"
            aria-label="Optional code snippet"
            className="w-full rounded-[var(--radius-control)] border border-border bg-surface p-3 font-mono text-xs text-fg"
          />

          {error && <Alert variant="error">{error}</Alert>}

          <Button
            size="sm"
            onClick={() => void handleAsk()}
            disabled={loading || message.trim().length < 3}
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <Send className="h-4 w-4" aria-hidden="true" />
            )}
            Ask Assistant
          </Button>
        </Card>
      )}

      {response && (
        <Card className="space-y-4 p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="info">{response.provider}</Badge>
              <Badge variant="neutral">{response.model}</Badge>
            </div>
            <Badge variant={response.codeWasExecuted ? 'success' : 'warning'}>
              {response.executionNotice}
            </Badge>
          </div>

          <div className="whitespace-pre-wrap rounded-[var(--radius-control)] border border-border bg-surface-subtle p-4 text-sm text-fg">
            {response.answer}
          </div>

          {response.sources.length > 0 && (
            <div className="space-y-2 border-t border-border pt-3">
              <p className="m-0 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-fg-muted">
                <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                Grounded Academy Sources ({response.sources.length})
              </p>
              <ul className="m-0 list-disc space-y-1 pl-5 text-xs text-fg-secondary">
                {response.sources.map((s) => (
                  <li key={`${s.type}-${s.id}`}>
                    <strong className="text-fg">{s.title}</strong> ({s.type})
                  </li>
                ))}
              </ul>
            </div>
          )}
        </Card>
      )}
    </div>
  );
}
