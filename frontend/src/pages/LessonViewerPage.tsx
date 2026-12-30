import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  Check,
  CheckCircle2,
  Copy,
  Lock,
  Save,
  Trash2,
} from 'lucide-react';
import { useAuth } from '../app/AuthContext';
import {
  academyApi,
  type LessonDetail,
  type ProgressStatus,
} from '../services/academy';
import { ApiError } from '../services/auth';
import {
  Alert,
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  EmptyState,
  Skeleton,
} from '../components/ui';
import { cn } from '../utils/cn';

function CodeBlock({
  title,
  code,
  language,
}: {
  title: string;
  code: string;
  language?: string | null;
}) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard may be unavailable in restricted contexts.
    }
  };

  return (
    <Card className="overflow-hidden border-slate-700">
      <div className="flex items-center justify-between bg-nabha-navy px-4 py-2 text-xs text-slate-200">
        <span className="font-semibold">
          {title} {language ? `(${language})` : ''}
        </span>
        <button
          type="button"
          onClick={() => void handleCopy()}
          className="inline-flex cursor-pointer items-center gap-1 rounded bg-slate-700/80 px-2 py-1 text-xs font-medium text-white hover:bg-slate-600"
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5" aria-hidden="true" />
              Copied
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
              Copy
            </>
          )}
        </button>
      </div>
      <pre className="m-0 overflow-x-auto bg-slate-950 p-4 text-xs leading-relaxed text-sky-100 sm:text-sm">
        <code>{code}</code>
      </pre>
    </Card>
  );
}

export function LessonViewerPage() {
  const { slug } = useParams<{ slug: string }>();
  const { user, accessToken, isInitializing } = useAuth();
  const [lesson, setLesson] = useState<LessonDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorStatus, setErrorStatus] = useState<number | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [noteDraft, setNoteDraft] = useState('');
  const [savingMessage, setSavingMessage] = useState<string | null>(null);
  const [actionBusy, setActionBusy] = useState(false);

  useEffect(() => {
    if (!slug || isInitializing) return;
    let active = true;
    setLoading(true);
    setErrorStatus(null);
    setErrorMessage(null);
    setSavingMessage(null);

    academyApi
      .getLesson(slug, accessToken)
      .then((res) => {
        if (!active) return;
        setLesson(res);
        setNoteDraft(res.userState?.note ?? '');
      })
      .catch((err) => {
        if (!active) return;
        if (err instanceof ApiError) {
          setErrorStatus(err.status);
          setErrorMessage(err.message);
        } else {
          setErrorMessage(
            err instanceof Error ? err.message : 'Unable to load lesson.',
          );
        }
      })
      .finally(() => {
        if (!active) return;
        setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [slug, accessToken, isInitializing]);

  const handleSetStatus = async (status: ProgressStatus) => {
    if (!lesson || !accessToken) return;
    setActionBusy(true);
    setSavingMessage(null);
    try {
      await academyApi.updateProgress(lesson.id, { status }, accessToken);
      setLesson((current) =>
        current && current.userState
          ? {
              ...current,
              userState: { ...current.userState, progressStatus: status },
            }
          : current,
      );
      setSavingMessage(
        status === 'COMPLETED'
          ? 'Marked as completed.'
          : 'Progress updated.',
      );
    } finally {
      setActionBusy(false);
    }
  };

  const handleToggleBookmark = async () => {
    if (!lesson || !accessToken || !lesson.userState) return;
    setActionBusy(true);
    setSavingMessage(null);
    try {
      if (lesson.userState.isBookmarked) {
        await academyApi.removeBookmark(lesson.id, accessToken);
      } else {
        await academyApi.addBookmark(lesson.id, accessToken);
      }
      const next = !lesson.userState.isBookmarked;
      setLesson((current) =>
        current && current.userState
          ? {
              ...current,
              userState: { ...current.userState, isBookmarked: next },
            }
          : current,
      );
      setSavingMessage(next ? 'Lesson bookmarked.' : 'Bookmark removed.');
    } finally {
      setActionBusy(false);
    }
  };

  const handleSaveNote = async () => {
    if (!lesson || !accessToken) return;
    setActionBusy(true);
    setSavingMessage(null);
    try {
      await academyApi.saveNote(lesson.id, noteDraft, accessToken);
      setSavingMessage('Study note saved.');
    } finally {
      setActionBusy(false);
    }
  };

  const handleDeleteNote = async () => {
    if (!lesson || !accessToken) return;
    setActionBusy(true);
    setSavingMessage(null);
    try {
      await academyApi.deleteNote(lesson.id, accessToken);
      setNoteDraft('');
      setSavingMessage('Study note deleted.');
    } finally {
      setActionBusy(false);
    }
  };

  if (loading || isInitializing) {
    return (
      <div className="mx-auto max-w-7xl space-y-4 px-4 py-8 sm:px-6 lg:px-8">
        <Skeleton className="h-8 w-80" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (errorStatus === 401) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
        <EmptyState
          icon={<Lock className="h-6 w-6" aria-hidden="true" />}
          title="Sign in to view this lesson"
          description="This published lesson is reserved for registered student accounts. Sign in or create a free account to continue."
          action={
            <div className="flex flex-wrap justify-center gap-2">
              <Link to="/login" state={{ from: `/academy/lessons/${slug}` }} className="no-underline">
                <Button size="sm">Sign in</Button>
              </Link>
              <Link to="/register" className="no-underline">
                <Button variant="secondary" size="sm">
                  Create account
                </Button>
              </Link>
            </div>
          }
        />
      </div>
    );
  }

  if (errorMessage || !lesson) {
    return (
      <div className="mx-auto max-w-3xl space-y-4 px-4 py-8 sm:px-6">
        <Alert variant="error">{errorMessage ?? 'Lesson not found.'}</Alert>
        <Link to="/academy" className="no-underline">
          <Button variant="secondary" size="sm">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to catalogue
          </Button>
        </Link>
      </div>
    );
  }

  const status = lesson.userState?.progressStatus ?? 'NOT_STARTED';
  const isBookmarked = lesson.userState?.isBookmarked ?? false;

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6 lg:px-8">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 text-sm">
        <Link
          to={`/academy/courses/${lesson.course.slug}`}
          className="inline-flex items-center gap-1.5 font-medium text-nabha-blue hover:underline dark:text-nabha-cyan"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          {lesson.course.title}
        </Link>
        <div className="flex items-center gap-2">
          <Badge variant="info">{lesson.level}</Badge>
          {lesson.isPublicSample && <Badge variant="success">Public Sample</Badge>}
          {lesson.status === 'DRAFT' && <Badge variant="warning">Draft (Admin)</Badge>}
        </div>
      </div>

      {/* Desktop 3-pane layout per PROJECT_CONTEXT.md */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left pane: course/module navigation */}
        <aside className="lg:col-span-3" aria-label="Course outline">
          <Card className="lg:sticky lg:top-20">
            <CardHeader className="py-3">
              <CardTitle className="text-sm">Course Outline</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 p-4">
              {lesson.course.modules.map((mod) => (
                <div key={mod.id} className="space-y-1.5">
                  <p className="m-0 text-xs font-bold uppercase tracking-wide text-fg-muted">
                    {mod.title}
                  </p>
                  <ul className="m-0 list-none space-y-1 p-0">
                    {mod.lessons.map((item) => {
                      const active = item.slug === lesson.slug;
                      return (
                        <li key={item.id}>
                          <Link
                            to={`/academy/lessons/${item.slug}`}
                            className={cn(
                              'block rounded-[var(--radius-control)] px-2.5 py-1.5 text-xs font-medium no-underline transition-colors',
                              active
                                ? 'bg-accent-soft text-nabha-navy dark:text-nabha-cyan'
                                : 'text-fg-secondary hover:bg-surface-subtle hover:text-fg',
                            )}
                          >
                            {item.title}
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))}
            </CardContent>
          </Card>
        </aside>

        {/* Center pane: lesson content, steps, code blocks */}
        <article className="space-y-6 lg:col-span-6">
          <header className="space-y-2">
            <p className="m-0 text-xs font-bold uppercase tracking-wider text-nabha-blue dark:text-nabha-cyan">
              {lesson.module.title} · {lesson.estimatedMinutes} min
            </p>
            <h1 className="m-0 text-2xl font-bold tracking-tight text-fg sm:text-3xl">
              {lesson.title}
            </h1>
            <p className="m-0 text-sm leading-relaxed text-fg-secondary sm:text-base">
              {lesson.summary}
            </p>
          </header>

          {lesson.steps.length > 0 && (
            <Card>
              <CardHeader className="py-3">
                <CardTitle className="text-base">Step-by-step execution</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {lesson.steps.map((step) => (
                  <div
                    key={step.id}
                    className="flex gap-3 rounded-[var(--radius-control)] border border-border bg-surface-subtle/30 p-3"
                  >
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-nabha-blue text-xs font-bold text-white dark:bg-nabha-cyan dark:text-nabha-navy">
                      {step.stepNumber}
                    </span>
                    <div className="space-y-1">
                      <p className="m-0 text-sm font-semibold text-fg">
                        {step.title}
                      </p>
                      <p className="m-0 text-sm text-fg-secondary">
                        {step.explanation}
                      </p>
                      {step.highlight && (
                        <Badge variant="neutral">{step.highlight}</Badge>
                      )}
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}

          {lesson.contentBlocks.map((block) => {
            if (block.type === 'CODE') {
              return (
                <CodeBlock
                  key={block.id}
                  title={block.title}
                  code={block.body}
                  language={block.codeLanguage}
                />
              );
            }

            if (block.type === 'CALLOUT') {
              return (
                <Alert key={block.id} variant="info" className="space-y-1">
                  <p className="m-0 font-semibold">{block.title}</p>
                  <p className="m-0 whitespace-pre-line">{block.body}</p>
                </Alert>
              );
            }

            if (block.type === 'KEY_POINTS') {
              return (
                <Card key={block.id}>
                  <CardHeader className="py-3">
                    <CardTitle className="text-base">{block.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ul className="m-0 list-disc space-y-2 pl-5 text-sm text-fg-secondary">
                      {block.body.split('\n').map((line, i) => (
                        <li key={i}>{line}</li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              );
            }

            return (
              <Card key={block.id}>
                <CardHeader className="py-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <CardTitle className="text-base">{block.title}</CardTitle>
                    {block.type === 'INTERVIEW_QA' && (
                      <Badge variant="info">Interview</Badge>
                    )}
                    {block.type === 'EXERCISE' && (
                      <Badge variant="success">Exercise</Badge>
                    )}
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="m-0 whitespace-pre-line text-sm leading-relaxed text-fg-secondary">
                    {block.body}
                  </p>
                </CardContent>
              </Card>
            );
          })}

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
            {lesson.navigation.previous ? (
              <Link
                to={`/academy/lessons/${lesson.navigation.previous.slug}`}
                className="no-underline"
              >
                <Button variant="secondary" size="sm">
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  {lesson.navigation.previous.title}
                </Button>
              </Link>
            ) : (
              <span />
            )}
            {lesson.navigation.next && (
              <Link
                to={`/academy/lessons/${lesson.navigation.next.slug}`}
                className="no-underline"
              >
                <Button size="sm">
                  {lesson.navigation.next.title}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Button>
              </Link>
            )}
          </div>
        </article>

        {/* Right pane: progress, bookmark, study notes */}
        <aside className="lg:col-span-3" aria-label="Study tools">
          <Card className="lg:sticky lg:top-20">
            <CardHeader className="py-3">
              <CardTitle className="text-sm">Study Tools</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 p-4">
              {!user ? (
                <div className="space-y-3 text-sm text-fg-secondary">
                  <p className="m-0">
                    Sign in to track lesson completion, save bookmarks, and keep
                    personal study notes.
                  </p>
                  <Link
                    to="/login"
                    state={{ from: `/academy/lessons/${lesson.slug}` }}
                    className="block no-underline"
                  >
                    <Button size="sm" className="w-full">
                      Sign in
                    </Button>
                  </Link>
                </div>
              ) : (
                <>
                  {savingMessage && (
                    <Alert variant="ok" className="py-2 text-xs">
                      {savingMessage}
                    </Alert>
                  )}

                  <div className="space-y-2">
                    <p className="m-0 text-xs font-semibold uppercase tracking-wide text-fg-muted">
                      Progress
                    </p>
                    <Button
                      variant={status === 'COMPLETED' ? 'secondary' : 'primary'}
                      size="sm"
                      className="w-full"
                      disabled={actionBusy}
                      onClick={() =>
                        void handleSetStatus(
                          status === 'COMPLETED' ? 'IN_PROGRESS' : 'COMPLETED',
                        )
                      }
                    >
                      <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                      {status === 'COMPLETED'
                        ? 'Completed (mark in progress)'
                        : 'Mark complete'}
                    </Button>

                    <Button
                      variant="secondary"
                      size="sm"
                      className="w-full"
                      disabled={actionBusy}
                      onClick={() => void handleToggleBookmark()}
                    >
                      <Bookmark
                        className={cn(
                          'h-4 w-4',
                          isBookmarked && 'fill-current text-nabha-amber',
                        )}
                        aria-hidden="true"
                      />
                      {isBookmarked ? 'Bookmarked' : 'Bookmark lesson'}
                    </Button>
                  </div>

                  <div className="space-y-2 border-t border-border pt-4">
                    <label
                      htmlFor="lesson-note"
                      className="block text-xs font-semibold uppercase tracking-wide text-fg-muted"
                    >
                      Study Notes
                    </label>
                    <textarea
                      id="lesson-note"
                      rows={5}
                      value={noteDraft}
                      onChange={(e) => setNoteDraft(e.target.value)}
                      placeholder="Write your notes or exercise solution…"
                      className="w-full rounded-[var(--radius-control)] border border-border-strong bg-surface p-2.5 text-sm text-fg placeholder:text-fg-muted"
                    />
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        className="flex-1"
                        disabled={actionBusy}
                        onClick={() => void handleSaveNote()}
                      >
                        <Save className="h-3.5 w-3.5" aria-hidden="true" />
                        Save
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        aria-label="Delete note"
                        disabled={actionBusy || !noteDraft}
                        onClick={() => void handleDeleteNote()}
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </Button>
                    </div>
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        </aside>
      </div>
    </div>
  );
}
