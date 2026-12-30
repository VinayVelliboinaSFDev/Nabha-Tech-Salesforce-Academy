import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Award,
  BarChart3,
  CheckCircle2,
  Code2,
  Loader2,
  Lock,
  Play,
  ShieldCheck,
  Trophy,
  XCircle,
} from 'lucide-react';
import { useAuth } from '../app/AuthContext';
import { Badge, Button, Card } from '../components/ui';
import {
  challengesApi,
  type CodingChallengeDetail,
  type CodingChallengeSummary,
  type CodingSubmissionResult,
  type LearningAnalytics,
  type QuizForAttempt,
  type QuizSubmissionResult,
  type QuizSummary,
} from '../services/challenges';

type Tab = 'quizzes' | 'coding' | 'analytics';

export function ChallengesPage() {
  const { user, accessToken } = useAuth();
  const [activeTab, setActiveTab] = useState<Tab>('quizzes');

  const [quizzes, setQuizzes] = useState<QuizSummary[]>([]);
  const [challenges, setChallenges] = useState<CodingChallengeSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Quiz state
  const [activeQuiz, setActiveQuiz] = useState<QuizForAttempt | null>(null);
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [quizResult, setQuizResult] = useState<QuizSubmissionResult | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Coding challenge state
  const [activeChallenge, setActiveChallenge] =
    useState<CodingChallengeDetail | null>(null);
  const [codeDraft, setCodeDraft] = useState('');
  const [codingResult, setCodingResult] =
    useState<CodingSubmissionResult | null>(null);

  // Analytics state
  const [analytics, setAnalytics] = useState<LearningAnalytics | null>(null);
  const [analyticsLoading, setAnalyticsLoading] = useState(false);

  useEffect(() => {
    setLoading(true);
    Promise.all([
      challengesApi.listQuizzes(),
      challengesApi.listCodingChallenges(),
    ])
      .then(([qz, ch]) => {
        setQuizzes(qz);
        setChallenges(ch);
      })
      .catch((err) => {
        setError(
          err instanceof Error ? err.message : 'Failed to load challenges.',
        );
      })
      .finally(() => setLoading(false));
  }, []);

  const loadAnalytics = useCallback(async () => {
    if (!accessToken) {
      setAnalytics(null);
      return;
    }
    setAnalyticsLoading(true);
    try {
      const data = await challengesApi.getMyAnalytics(accessToken);
      setAnalytics(data);
    } catch {
      // ignore non-fatal analytics load error
    } finally {
      setAnalyticsLoading(false);
    }
  }, [accessToken]);

  useEffect(() => {
    if (activeTab === 'analytics') {
      void loadAnalytics();
    }
  }, [activeTab, loadAnalytics]);

  const handleOpenQuiz = async (slug: string) => {
    setError(null);
    setQuizResult(null);
    setQuizAnswers({});
    try {
      const quiz = await challengesApi.getQuiz(slug);
      setActiveQuiz(quiz);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not open quiz.');
    }
  };

  const handleSubmitQuiz = async () => {
    if (!accessToken || !activeQuiz) return;
    setSubmitting(true);
    setError(null);
    try {
      const answers = activeQuiz.questions.map((q) => ({
        questionId: q.id,
        selectedIndex: quizAnswers[q.id] ?? -1,
      }));
      const res = await challengesApi.submitQuiz(
        accessToken,
        activeQuiz.slug,
        answers,
      );
      setQuizResult(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Quiz submission failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleOpenChallenge = async (slug: string) => {
    setError(null);
    setCodingResult(null);
    try {
      const detail = await challengesApi.getCodingChallenge(slug);
      setActiveChallenge(detail);
      setCodeDraft(detail.starterCode);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Could not open challenge.',
      );
    }
  };

  const handleSubmitChallenge = async () => {
    if (!accessToken || !activeChallenge) return;
    setSubmitting(true);
    setError(null);
    try {
      const res = await challengesApi.submitCodingChallenge(
        accessToken,
        activeChallenge.slug,
        codeDraft,
      );
      setCodingResult(res);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Challenge evaluation failed.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <Badge variant="info">
              <Trophy className="mr-1 h-3.5 w-3.5" aria-hidden="true" />
              V2.0 · Challenges &amp; Analytics
            </Badge>
            <Badge variant="success">
              <ShieldCheck className="mr-1 h-3.5 w-3.5" aria-hidden="true" />
              Server-Side Grading
            </Badge>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-fg sm:text-3xl">
            Quizzes, Challenges &amp; Analytics
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-fg-secondary">
            Correct answers and hidden test cases remain strictly server-side
            until graded. Analytics derive exclusively from your recorded
            platform activity.
          </p>
        </div>
        <div
          role="tablist"
          aria-label="Challenges and analytics sections"
          className="flex gap-1 rounded-[var(--radius-control)] border border-border bg-surface-subtle p-1"
        >
          {(
            [
              ['quizzes', 'Quizzes'],
              ['coding', 'Coding'],
              ['analytics', 'Analytics'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={activeTab === id}
              onClick={() => setActiveTab(id)}
              className={`rounded-[var(--radius-control)] px-3 py-1.5 text-sm font-medium transition-colors ${
                activeTab === id
                  ? 'bg-surface text-fg shadow-sm'
                  : 'text-fg-secondary hover:text-fg'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-[var(--radius-control)] border border-red-300 bg-red-50 p-3 text-sm text-red-800 dark:border-red-800 dark:bg-red-950 dark:text-red-200"
        >
          {error}
        </div>
      )}

      {loading ? (
        <Card className="flex items-center justify-center gap-2 p-8 text-sm text-fg-secondary">
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          Loading challenges…
        </Card>
      ) : activeTab === 'quizzes' ? (
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="space-y-3 lg:col-span-1">
            {quizzes.map((q) => (
              <Card
                key={q.slug}
                className={`space-y-2 p-4 ${
                  activeQuiz?.slug === q.slug ? 'border-nabha-blue' : ''
                }`}
              >
                <div className="flex flex-wrap items-center gap-1.5">
                  <Badge variant="info">{q.category}</Badge>
                  <Badge variant="neutral">{q.difficulty}</Badge>
                </div>
                <h2 className="m-0 text-base font-semibold text-fg">{q.title}</h2>
                <p className="m-0 text-xs text-fg-secondary">{q.summary}</p>
                <div className="flex items-center justify-between pt-1 text-xs text-fg-muted">
                  <span>
                    {q.questionCount} Qs · Pass {q.passPercent}%
                  </span>
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => void handleOpenQuiz(q.slug)}
                  >
                    Start Quiz
                  </Button>
                </div>
              </Card>
            ))}
          </div>

          <div className="lg:col-span-2">
            {!activeQuiz ? (
              <Card className="p-8 text-center text-sm text-fg-secondary">
                Select a quiz on the left to begin. Answers are graded strictly
                on the server.
              </Card>
            ) : (
              <Card className="space-y-5 p-6">
                <div>
                  <h2 className="m-0 text-lg font-semibold text-fg">
                    {activeQuiz.title}
                  </h2>
                  <p className="mb-0 mt-1 text-xs text-fg-secondary">
                    Passing score: {activeQuiz.passPercent}% · Correct answers
                    are withheld until submission.
                  </p>
                </div>

                {activeQuiz.questions.map((q, idx) => {
                  const breakdown = quizResult?.breakdown.find(
                    (b) => b.questionId === q.id,
                  );
                  return (
                    <div
                      key={q.id}
                      className="space-y-2 rounded-[var(--radius-control)] border border-border p-4"
                    >
                      <p className="m-0 text-sm font-medium text-fg">
                        {idx + 1}. {q.prompt}
                      </p>
                      <div className="space-y-1.5">
                        {q.options.map((opt, optIdx) => {
                          const selected = quizAnswers[q.id] === optIdx;
                          return (
                            <label
                              key={opt}
                              className={`flex cursor-pointer items-center gap-2 rounded-[var(--radius-control)] border px-3 py-2 text-xs transition-colors ${
                                selected
                                  ? 'border-nabha-blue bg-accent-soft text-fg'
                                  : 'border-border bg-surface text-fg-secondary hover:text-fg'
                              }`}
                            >
                              <input
                                type="radio"
                                name={q.id}
                                checked={selected}
                                disabled={Boolean(quizResult)}
                                onChange={() =>
                                  setQuizAnswers((prev) => ({
                                    ...prev,
                                    [q.id]: optIdx,
                                  }))
                                }
                              />
                              <span>{opt}</span>
                            </label>
                          );
                        })}
                      </div>
                      {breakdown && (
                        <div
                          className={`mt-2 flex items-start gap-2 rounded-[var(--radius-control)] p-2.5 text-xs ${
                            breakdown.correct
                              ? 'bg-emerald-50 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200'
                              : 'bg-red-50 text-red-900 dark:bg-red-950 dark:text-red-200'
                          }`}
                        >
                          {breakdown.correct ? (
                            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                          ) : (
                            <XCircle className="mt-0.5 h-4 w-4 shrink-0" />
                          )}
                          <span>{breakdown.explanation}</span>
                        </div>
                      )}
                    </div>
                  );
                })}

                {quizResult ? (
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-control)] border border-border bg-surface-subtle p-4 text-sm">
                    <span className="font-semibold text-fg">
                      Result: {quizResult.score} / {quizResult.maxScore} (
                      {quizResult.scorePercent}%) —{' '}
                      {quizResult.passed ? 'Passed' : 'Keep practicing'}
                    </span>
                    {quizResult.unlockedAchievements.length > 0 && (
                      <Badge variant="success">
                        <Award className="mr-1 h-3.5 w-3.5" />
                        Unlocked: {quizResult.unlockedAchievements.join(', ')}
                      </Badge>
                    )}
                  </div>
                ) : !user ? (
                  <Link to="/login" className="inline-block no-underline">
                    <Button size="sm">Sign in to submit &amp; grade</Button>
                  </Link>
                ) : (
                  <Button
                    size="sm"
                    onClick={() => void handleSubmitQuiz()}
                    disabled={submitting}
                  >
                    {submitting ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Play className="h-4 w-4" />
                    )}
                    Submit &amp; Grade Quiz
                  </Button>
                )}
              </Card>
            )}
          </div>
        </div>
      ) : activeTab === 'coding' ? (
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="space-y-3 lg:col-span-1">
            {challenges.map((c) => (
              <Card
                key={c.slug}
                className={`space-y-2 p-4 ${
                  activeChallenge?.slug === c.slug ? 'border-nabha-blue' : ''
                }`}
              >
                <div className="flex flex-wrap items-center gap-1.5">
                  <Badge variant="info">{c.category}</Badge>
                  <Badge variant="neutral">{c.difficulty}</Badge>
                </div>
                <h2 className="m-0 text-base font-semibold text-fg">{c.title}</h2>
                <p className="m-0 text-xs text-fg-secondary">{c.summary}</p>
                <div className="flex items-center justify-between pt-1 text-xs text-fg-muted">
                  <span>
                    {c.publicTestCount} public · {c.hiddenTestCount} hidden
                  </span>
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => void handleOpenChallenge(c.slug)}
                  >
                    Solve
                  </Button>
                </div>
              </Card>
            ))}
          </div>

          <div className="lg:col-span-2">
            {!activeChallenge ? (
              <Card className="p-8 text-center text-sm text-fg-secondary">
                Select a coding challenge on the left. Solutions are checked by
                an isolated static rule evaluator on the server (no arbitrary
                host code execution).
              </Card>
            ) : (
              <Card className="space-y-4 p-6">
                <div>
                  <h2 className="m-0 flex items-center gap-2 text-lg font-semibold text-fg">
                    <Code2 className="h-5 w-5 text-nabha-blue dark:text-nabha-cyan" />
                    {activeChallenge.title}
                  </h2>
                  <p className="mb-0 mt-1 text-sm text-fg-secondary">
                    {activeChallenge.prompt}
                  </p>
                </div>

                <div className="rounded-[var(--radius-control)] border border-border bg-surface-subtle p-3 text-xs">
                  <p className="m-0 font-semibold text-fg">
                    Public checks ({activeChallenge.publicTests.length}) ·{' '}
                    <span className="inline-flex items-center gap-1 text-fg-secondary">
                      <Lock className="h-3 w-3" aria-hidden="true" />
                      {activeChallenge.hiddenTestCount} hidden server-side checks
                    </span>
                  </p>
                  <ul className="mb-0 mt-1.5 list-disc pl-5 text-fg-secondary">
                    {activeChallenge.publicTests.map((t) => (
                      <li key={t.id}>
                        <strong>{t.label}:</strong> {t.expectedDescription}
                      </li>
                    ))}
                  </ul>
                </div>

                <textarea
                  rows={12}
                  value={codeDraft}
                  onChange={(e) => setCodeDraft(e.target.value)}
                  aria-label="Apex coding challenge solution"
                  className="w-full rounded-[var(--radius-control)] border border-border bg-surface p-3 font-mono text-xs text-fg"
                />

                {!user ? (
                  <Link to="/login" className="inline-block no-underline">
                    <Button size="sm">Sign in to evaluate</Button>
                  </Link>
                ) : (
                  <Button
                    size="sm"
                    onClick={() => void handleSubmitChallenge()}
                    disabled={submitting}
                  >
                    {submitting ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Play className="h-4 w-4" />
                    )}
                    Evaluate Submission
                  </Button>
                )}

                {codingResult && (
                  <div className="space-y-2 border-t border-border pt-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                      <span className="font-semibold text-fg">
                        Tests Passed: {codingResult.passedCount} /{' '}
                        {codingResult.totalCount}
                      </span>
                      <Badge variant={codingResult.passedAll ? 'success' : 'warning'}>
                        {codingResult.evaluationMode}
                      </Badge>
                    </div>
                    <ul className="m-0 list-none space-y-1.5 p-0 text-xs">
                      {codingResult.results.map((r) => (
                        <li
                          key={r.id}
                          className={`flex items-start gap-2 rounded-[var(--radius-control)] border p-2.5 ${
                            r.passed
                              ? 'border-emerald-300 bg-emerald-50 text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950 dark:text-emerald-200'
                              : 'border-red-300 bg-red-50 text-red-900 dark:border-red-800 dark:bg-red-950 dark:text-red-200'
                          }`}
                        >
                          {r.passed ? (
                            <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                          ) : (
                            <XCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                          )}
                          <span>
                            <strong>{r.label}</strong> — {r.message}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </Card>
            )}
          </div>
        </div>
      ) : !user ? (
        <Card className="space-y-3 p-6 text-sm text-fg-secondary">
          <p className="m-0">
            Sign in to view your real learning analytics and unlocked
            achievements.
          </p>
          <Link to="/login" className="inline-block no-underline">
            <Button size="sm">Sign in</Button>
          </Link>
        </Card>
      ) : analyticsLoading || !analytics ? (
        <Card className="flex items-center justify-center gap-2 p-8 text-sm text-fg-secondary">
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          Computing analytics from your activity…
        </Card>
      ) : (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Card className="p-4">
              <p className="m-0 text-xs font-medium text-fg-muted">
                Lessons Completed
              </p>
              <p className="mb-0 mt-1 text-2xl font-bold text-fg">
                {analytics.summary.completedLessons}
              </p>
            </Card>
            <Card className="p-4">
              <p className="m-0 text-xs font-medium text-fg-muted">
                Quizzes Passed
              </p>
              <p className="mb-0 mt-1 text-2xl font-bold text-fg">
                {analytics.summary.uniqueQuizzesPassed} /{' '}
                {analytics.summary.totalQuizzes}
              </p>
            </Card>
            <Card className="p-4">
              <p className="m-0 text-xs font-medium text-fg-muted">
                Challenges Solved
              </p>
              <p className="mb-0 mt-1 text-2xl font-bold text-fg">
                {analytics.summary.uniqueChallengesSolved} /{' '}
                {analytics.summary.totalChallenges}
              </p>
            </Card>
            <Card className="p-4">
              <p className="m-0 text-xs font-medium text-fg-muted">
                Avg Quiz Score
              </p>
              <p className="mb-0 mt-1 text-2xl font-bold text-fg">
                {analytics.summary.avgQuizScorePercent != null
                  ? `${analytics.summary.avgQuizScorePercent}%`
                  : '—'}
              </p>
            </Card>
          </div>

          <Card className="space-y-3 p-6">
            <h2 className="m-0 flex items-center gap-2 text-lg font-semibold text-fg">
              <BarChart3 className="h-5 w-5 text-nabha-blue dark:text-nabha-cyan" />
              Achievements ({analytics.achievements.length})
            </h2>
            {analytics.achievements.length === 0 ? (
              <p className="m-0 text-sm text-fg-secondary">
                No achievements unlocked yet. Complete a lesson, quiz, coding
                challenge, or mock interview to earn badges.
              </p>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {analytics.achievements.map((a) => (
                  <div
                    key={a.code}
                    className="rounded-[var(--radius-control)] border border-border bg-surface-subtle p-3"
                  >
                    <p className="m-0 flex items-center gap-1.5 text-sm font-semibold text-fg">
                      <Award className="h-4 w-4 text-nabha-blue dark:text-nabha-cyan" />
                      {a.title}
                    </p>
                    <p className="mb-0 mt-1 text-xs text-fg-secondary">
                      {a.description}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      )}
    </div>
  );
}
