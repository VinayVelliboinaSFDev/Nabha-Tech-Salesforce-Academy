import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bookmark,
  BookmarkCheck,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Loader2,
  MessageSquareText,
  Play,
  Search,
  Trophy,
} from 'lucide-react';
import { useAuth } from '../app/AuthContext';
import { Badge, Button, Card } from '../components/ui';
import {
  interviewsApi,
  type InterviewDifficulty,
  type InterviewMeta,
  type InterviewQuestionItem,
  type MockInterviewSession,
} from '../services/interviews';

const DIFFICULTIES: ReadonlyArray<InterviewDifficulty> = [
  'BEGINNER',
  'INTERMEDIATE',
  'ADVANCED',
];

const RUBRIC_LABELS: Record<number, string> = {
  0: '0 · Missed',
  1: '1 · Partial',
  2: '2 · Solid',
  3: '3 · Strong',
};

export function InterviewsPage() {
  const { user, accessToken } = useAuth();
  const [activeTab, setActiveTab] = useState<'bank' | 'mock'>('bank');

  const [meta, setMeta] = useState<InterviewMeta | null>(null);
  const [questions, setQuestions] = useState<InterviewQuestionItem[]>([]);
  const [pagination, setPagination] = useState({
    page: 1,
    total: 0,
    totalPages: 1,
  });
  const [category, setCategory] = useState('');
  const [difficulty, setDifficulty] = useState('');
  const [search, setSearch] = useState('');
  const [bookmarkedOnly, setBookmarkedOnly] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Mock interview state
  const [sessions, setSessions] = useState<MockInterviewSession[]>([]);
  const [activeSession, setActiveSession] = useState<MockInterviewSession | null>(null);
  const [mockCategory, setMockCategory] = useState('');
  const [mockDifficulty, setMockDifficulty] = useState('');
  const [mockCount, setMockCount] = useState(5);
  const [revealedMockIds, setRevealedMockIds] = useState<Record<string, boolean>>({});
  const [mockScores, setMockScores] = useState<Record<string, number>>({});
  const [mockNotes, setMockNotes] = useState<Record<string, string>>({});
  const [mockLoading, setMockLoading] = useState(false);
  const [mockMessage, setMockMessage] = useState<string | null>(null);

  const loadQuestions = useCallback(
    async (page = 1) => {
      setLoading(true);
      setError(null);
      try {
        const res = await interviewsApi.listQuestions(
          {
            category: category || undefined,
            difficulty: difficulty || undefined,
            search: search || undefined,
            bookmarkedOnly,
            page,
            limit: 15,
          },
          accessToken,
        );
        setQuestions(res.items);
        setPagination({
          page: res.pagination.page,
          total: res.pagination.total,
          totalPages: res.pagination.totalPages,
        });
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : 'Unable to load interview questions.',
        );
      } finally {
        setLoading(false);
      }
    },
    [accessToken, bookmarkedOnly, category, difficulty, search],
  );

  useEffect(() => {
    void interviewsApi
      .getMeta()
      .then(setMeta)
      .catch(() => {
        // non-fatal
      });
  }, []);

  useEffect(() => {
    void loadQuestions(1);
  }, [loadQuestions]);

  useEffect(() => {
    if (!accessToken) {
      setSessions([]);
      return;
    }
    void interviewsApi
      .listSessions(accessToken)
      .then(setSessions)
      .catch(() => {
        // non-fatal
      });
  }, [accessToken]);

  const handleToggleBookmark = async (item: InterviewQuestionItem) => {
    if (!accessToken) return;
    try {
      if (item.bookmarked) {
        await interviewsApi.removeBookmark(accessToken, item.id);
      } else {
        await interviewsApi.addBookmark(accessToken, item.id);
      }
      setQuestions((prev) =>
        prev.map((q) =>
          q.id === item.id ? { ...q, bookmarked: !q.bookmarked } : q,
        ),
      );
    } catch {
      // ignore transient error
    }
  };

  const handleStartMock = async () => {
    if (!accessToken) return;
    setMockLoading(true);
    setMockMessage(null);
    try {
      const session = await interviewsApi.createSession(accessToken, {
        category: mockCategory || undefined,
        difficulty: mockDifficulty || undefined,
        questionCount: mockCount,
      });
      setActiveSession(session);
      setRevealedMockIds({});
      const initialScores: Record<string, number> = {};
      for (const qid of session.questionIds) {
        initialScores[qid] = 2;
      }
      setMockScores(initialScores);
      setMockNotes({});
    } catch (err) {
      setMockMessage(
        err instanceof Error ? err.message : 'Could not start mock session.',
      );
    } finally {
      setMockLoading(false);
    }
  };

  const handleSubmitMock = async () => {
    if (!accessToken || !activeSession) return;
    setMockLoading(true);
    setMockMessage(null);
    try {
      const answers = activeSession.questionIds.map((qid) => ({
        questionId: qid,
        selfScore: mockScores[qid] ?? 0,
        notes: mockNotes[qid] ?? '',
      }));
      const completed = await interviewsApi.submitSession(
        accessToken,
        activeSession.id,
        answers,
      );
      setActiveSession(completed);
      setMockMessage(
        `Session scored: ${completed.totalScore} / ${completed.maxScore} (${completed.scorePercent}%) using transparent self-assessment rubric.`,
      );
      const updatedList = await interviewsApi.listSessions(accessToken);
      setSessions(updatedList);
    } catch (err) {
      setMockMessage(
        err instanceof Error ? err.message : 'Could not submit session.',
      );
    } finally {
      setMockLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <Badge variant="info">
              <MessageSquareText className="mr-1 h-3.5 w-3.5" aria-hidden="true" />
              V1.9 · Interview Preparation
            </Badge>
            <Badge variant="neutral">
              {meta?.totalQuestions ?? 50} / {meta?.targetQuestions ?? 300}+ curated questions
            </Badge>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-fg sm:text-3xl">
            Salesforce Interview Preparation
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-fg-secondary">
            Searchable, accurate Q&amp;A across all 10 core Salesforce domains
            with practical project context, bookmarks, and self-scored mock
            interview sessions.
          </p>
        </div>
        <div
          role="tablist"
          aria-label="Interview preparation views"
          className="flex gap-1.5 rounded-[var(--radius-control)] border border-border bg-surface-subtle p-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'bank'}
            onClick={() => setActiveTab('bank')}
            className={`rounded-[var(--radius-control)] px-3 py-1.5 text-sm font-medium transition-colors ${
              activeTab === 'bank'
                ? 'bg-surface text-fg shadow-sm'
                : 'text-fg-secondary hover:text-fg'
            }`}
          >
            Question Bank
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'mock'}
            onClick={() => setActiveTab('mock')}
            className={`rounded-[var(--radius-control)] px-3 py-1.5 text-sm font-medium transition-colors ${
              activeTab === 'mock'
                ? 'bg-surface text-fg shadow-sm'
                : 'text-fg-secondary hover:text-fg'
            }`}
          >
            Mock Interview
          </button>
        </div>
      </div>

      {activeTab === 'bank' ? (
        <div className="space-y-4">
          <Card className="grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-fg-muted"
                aria-hidden="true"
              />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search questions or tags…"
                aria-label="Search interview questions"
                className="w-full rounded-[var(--radius-control)] border border-border bg-surface py-1.5 pl-9 pr-3 text-sm text-fg"
              />
            </div>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              aria-label="Filter by category"
              className="rounded-[var(--radius-control)] border border-border bg-surface px-3 py-1.5 text-sm text-fg"
            >
              <option value="">All Categories (10)</option>
              {(meta?.categories ?? []).map((cat) => (
                <option key={cat} value={cat}>
                  {cat} ({meta?.countsByCategory[cat] ?? 0})
                </option>
              ))}
            </select>
            <select
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value)}
              aria-label="Filter by difficulty"
              className="rounded-[var(--radius-control)] border border-border bg-surface px-3 py-1.5 text-sm text-fg"
            >
              <option value="">All Difficulties</option>
              {DIFFICULTIES.map((diff) => (
                <option key={diff} value={diff}>
                  {diff}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => setBookmarkedOnly((v) => !v)}
              disabled={!user}
              className={`inline-flex items-center justify-center gap-2 rounded-[var(--radius-control)] border px-3 py-1.5 text-sm font-medium transition-colors disabled:opacity-50 ${
                bookmarkedOnly
                  ? 'border-nabha-blue bg-accent-soft text-nabha-navy dark:text-nabha-cyan'
                  : 'border-border bg-surface text-fg-secondary hover:text-fg'
              }`}
            >
              <Bookmark className="h-4 w-4" aria-hidden="true" />
              {bookmarkedOnly ? 'Bookmarked Only' : 'Show Bookmarked'}
            </button>
          </Card>

          {loading ? (
            <Card className="flex items-center justify-center gap-2 p-8 text-sm text-fg-secondary">
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              Loading interview questions…
            </Card>
          ) : error ? (
            <Card className="border-danger/40 p-6 text-sm text-red-700 dark:text-red-300">
              {error}
            </Card>
          ) : questions.length === 0 ? (
            <Card className="p-8 text-center text-sm text-fg-secondary">
              No questions match your current filters.
            </Card>
          ) : (
            <div className="space-y-3">
              {questions.map((item) => {
                const isExpanded = expandedId === item.id;
                return (
                  <Card key={item.id} className="p-5">
                    <div className="flex items-start justify-between gap-3">
                      <div className="space-y-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <Badge variant="info">{item.category}</Badge>
                          <Badge
                            variant={
                              item.difficulty === 'ADVANCED'
                                ? 'error'
                                : item.difficulty === 'INTERMEDIATE'
                                  ? 'warning'
                                  : 'success'
                            }
                          >
                            {item.difficulty}
                          </Badge>
                        </div>
                        <h2 className="m-0 text-base font-semibold text-fg">
                          {item.question}
                        </h2>
                      </div>
                      <div className="flex shrink-0 items-center gap-1.5">
                        {user && (
                          <Button
                            variant="ghost"
                            size="sm"
                            aria-label={
                              item.bookmarked
                                ? 'Remove bookmark'
                                : 'Bookmark question'
                            }
                            onClick={() => void handleToggleBookmark(item)}
                          >
                            {item.bookmarked ? (
                              <BookmarkCheck className="h-4 w-4 text-nabha-blue dark:text-nabha-cyan" />
                            ) : (
                              <Bookmark className="h-4 w-4" />
                            )}
                          </Button>
                        )}
                        <Button
                          variant="secondary"
                          size="sm"
                          aria-expanded={isExpanded}
                          onClick={() =>
                            setExpandedId(isExpanded ? null : item.id)
                          }
                        >
                          {isExpanded ? (
                            <>
                              Hide Answer <ChevronUp className="h-4 w-4" />
                            </>
                          ) : (
                            <>
                              View Answer <ChevronDown className="h-4 w-4" />
                            </>
                          )}
                        </Button>
                      </div>
                    </div>

                    {isExpanded && (
                      <div className="mt-4 space-y-3 border-t border-border pt-4 text-sm">
                        <div>
                          <h3 className="m-0 text-xs font-semibold uppercase tracking-wide text-fg-muted">
                            Accurate Answer
                          </h3>
                          <p className="mb-0 mt-1 text-fg">{item.answer}</p>
                        </div>
                        <div className="rounded-[var(--radius-control)] border border-border bg-surface-subtle p-3">
                          <h3 className="m-0 text-xs font-semibold uppercase tracking-wide text-fg-muted">
                            Practical Project Context
                          </h3>
                          <p className="mb-0 mt-1 text-fg-secondary">
                            {item.projectContext}
                          </p>
                        </div>
                        <div>
                          <h3 className="m-0 text-xs font-semibold uppercase tracking-wide text-fg-muted">
                            Evaluation Rubric Points
                          </h3>
                          <ul className="mb-0 mt-1 list-disc space-y-0.5 pl-5 text-xs text-fg-secondary">
                            {item.rubricPoints.map((pt) => (
                              <li key={pt}>{pt}</li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    )}
                  </Card>
                );
              })}

              {pagination.totalPages > 1 && (
                <div className="flex items-center justify-between pt-2 text-xs text-fg-secondary">
                  <span>
                    Page {pagination.page} of {pagination.totalPages} ({pagination.total} questions)
                  </span>
                  <div className="flex gap-2">
                    <Button
                      variant="secondary"
                      size="sm"
                      disabled={pagination.page <= 1}
                      onClick={() => void loadQuestions(pagination.page - 1)}
                    >
                      Previous
                    </Button>
                    <Button
                      variant="secondary"
                      size="sm"
                      disabled={pagination.page >= pagination.totalPages}
                      onClick={() => void loadQuestions(pagination.page + 1)}
                    >
                      Next
                    </Button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      ) : !user ? (
        <Card className="space-y-3 p-6 text-sm text-fg-secondary">
          <p className="m-0">
            Sign in to start persisted mock interview sessions and track your
            self-assessment scores over time.
          </p>
          <Link to="/login" className="inline-block no-underline">
            <Button size="sm">Sign in to start</Button>
          </Link>
        </Card>
      ) : (
        <div className="space-y-6">
          <Card className="space-y-4 p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="m-0 text-lg font-semibold text-fg">
                Start a Mock Interview Session
              </h2>
              <Badge variant="neutral">Transparent 0–3 self-score rubric</Badge>
            </div>
            <div className="grid gap-3 sm:grid-cols-4">
              <select
                value={mockCategory}
                onChange={(e) => setMockCategory(e.target.value)}
                aria-label="Mock session category"
                className="rounded-[var(--radius-control)] border border-border bg-surface px-3 py-1.5 text-sm text-fg"
              >
                <option value="">All Categories</option>
                {(meta?.categories ?? []).map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
              <select
                value={mockDifficulty}
                onChange={(e) => setMockDifficulty(e.target.value)}
                aria-label="Mock session difficulty"
                className="rounded-[var(--radius-control)] border border-border bg-surface px-3 py-1.5 text-sm text-fg"
              >
                <option value="">Mixed Difficulty</option>
                {DIFFICULTIES.map((diff) => (
                  <option key={diff} value={diff}>
                    {diff}
                  </option>
                ))}
              </select>
              <select
                value={mockCount}
                onChange={(e) => setMockCount(Number(e.target.value))}
                aria-label="Number of questions"
                className="rounded-[var(--radius-control)] border border-border bg-surface px-3 py-1.5 text-sm text-fg"
              >
                <option value={3}>3 Questions</option>
                <option value={5}>5 Questions</option>
                <option value={10}>10 Questions</option>
              </select>
              <Button
                size="sm"
                onClick={() => void handleStartMock()}
                disabled={mockLoading}
              >
                <Play className="h-4 w-4" aria-hidden="true" />
                Start Session
              </Button>
            </div>

            {mockMessage && (
              <div
                role="status"
                className="flex items-center gap-2 rounded-[var(--radius-control)] border border-emerald-300 bg-emerald-50 p-3 text-sm text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950 dark:text-emerald-200"
              >
                <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{mockMessage}</span>
              </div>
            )}
          </Card>

          {activeSession && activeSession.questions && (
            <Card className="space-y-5 p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="m-0 text-base font-semibold text-fg">
                  {activeSession.title}
                </h3>
                <Badge
                  variant={
                    activeSession.status === 'COMPLETED' ? 'success' : 'warning'
                  }
                >
                  {activeSession.status === 'COMPLETED'
                    ? `Scored ${activeSession.totalScore}/${activeSession.maxScore} (${activeSession.scorePercent}%)`
                    : 'In Progress'}
                </Badge>
              </div>

              <div className="space-y-4">
                {activeSession.questions.map((q, idx) => {
                  const revealed = Boolean(revealedMockIds[q.id]);
                  return (
                    <div
                      key={q.id}
                      className="space-y-3 rounded-[var(--radius-control)] border border-border p-4"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <p className="m-0 text-sm font-semibold text-fg">
                          Q{idx + 1}. {q.question}
                        </p>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() =>
                            setRevealedMockIds((prev) => ({
                              ...prev,
                              [q.id]: !prev[q.id],
                            }))
                          }
                        >
                          {revealed ? 'Hide Model Answer' : 'Reveal Model Answer'}
                        </Button>
                      </div>

                      {revealed && (
                        <div className="space-y-2 rounded-[var(--radius-control)] bg-surface-subtle p-3 text-xs text-fg-secondary">
                          <p className="m-0 text-fg">{q.answer}</p>
                          <ul className="mb-0 list-disc pl-4">
                            {q.rubricPoints.map((p) => (
                              <li key={p}>{p}</li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {activeSession.status === 'IN_PROGRESS' && (
                        <div className="grid gap-2 sm:grid-cols-2">
                          <div className="flex flex-wrap gap-1.5">
                            {[0, 1, 2, 3].map((score) => (
                              <button
                                key={score}
                                type="button"
                                onClick={() =>
                                  setMockScores((prev) => ({
                                    ...prev,
                                    [q.id]: score,
                                  }))
                                }
                                className={`rounded-[var(--radius-control)] border px-2.5 py-1 text-xs font-medium transition-colors ${
                                  mockScores[q.id] === score
                                    ? 'border-nabha-blue bg-accent-soft text-nabha-navy dark:text-nabha-cyan'
                                    : 'border-border bg-surface text-fg-secondary'
                                }`}
                              >
                                {RUBRIC_LABELS[score]}
                              </button>
                            ))}
                          </div>
                          <input
                            type="text"
                            placeholder="Optional self-review notes…"
                            value={mockNotes[q.id] ?? ''}
                            onChange={(e) =>
                              setMockNotes((prev) => ({
                                ...prev,
                                [q.id]: e.target.value,
                              }))
                            }
                            className="rounded-[var(--radius-control)] border border-border bg-surface px-3 py-1 text-xs text-fg"
                          />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {activeSession.status === 'IN_PROGRESS' && (
                <Button
                  size="sm"
                  onClick={() => void handleSubmitMock()}
                  disabled={mockLoading}
                >
                  <Trophy className="h-4 w-4" aria-hidden="true" />
                  Submit &amp; Score Session
                </Button>
              )}
            </Card>
          )}

          {sessions.length > 0 && (
            <Card className="space-y-3 p-6">
              <h3 className="m-0 text-base font-semibold text-fg">
                Recent Mock Sessions
              </h3>
              <div className="overflow-x-auto rounded-[var(--radius-control)] border border-border">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-border bg-surface-subtle text-fg-secondary">
                    <tr>
                      <th className="px-3 py-2 font-medium">Session</th>
                      <th className="px-3 py-2 font-medium">Status</th>
                      <th className="px-3 py-2 font-medium">Score</th>
                      <th className="px-3 py-2 font-medium">Started</th>
                    </tr>
                  </thead>
                  <tbody>
                    {sessions.map((s) => (
                      <tr key={s.id} className="border-b border-border last:border-0">
                        <td className="px-3 py-2 font-medium text-fg">{s.title}</td>
                        <td className="px-3 py-2">
                          <Badge
                            variant={
                              s.status === 'COMPLETED' ? 'success' : 'warning'
                            }
                          >
                            {s.status}
                          </Badge>
                        </td>
                        <td className="px-3 py-2 text-fg">
                          {s.totalScore != null
                            ? `${s.totalScore}/${s.maxScore} (${s.scorePercent}%)`
                            : '—'}
                        </td>
                        <td className="px-3 py-2 text-fg-secondary">
                          {new Date(s.startedAt).toLocaleString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          )}
        </div>
      )}
    </div>
  );
}
