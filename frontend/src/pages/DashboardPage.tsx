import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, BookOpen, CheckCircle2, FileText } from 'lucide-react';
import { useAuth } from '../app/AuthContext';
import { HealthStatusCard } from '../components/HealthStatusCard';
import { academyApi, type StudentDashboardData } from '../services/academy';
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  EmptyState,
  Skeleton,
} from '../components/ui';

export function DashboardPage() {
  const { user, accessToken } = useAuth();
  const [dashboard, setDashboard] = useState<StudentDashboardData | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!accessToken) {
      setDashboard(null);
      return;
    }
    let active = true;
    setLoading(true);
    academyApi
      .getMyDashboard(accessToken)
      .then((res) => {
        if (!active) return;
        setDashboard(res);
      })
      .catch(() => {
        if (!active) return;
        setDashboard(null);
      })
      .finally(() => {
        if (!active) return;
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [accessToken]);

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="m-0 text-xs font-bold uppercase tracking-wider text-nabha-blue dark:text-nabha-cyan">
            Dashboard · V1.3
          </p>
          <h1 className="m-0 mt-1 text-2xl font-bold tracking-tight text-fg sm:text-3xl">
            {user ? `Welcome, ${user.fullName}` : 'Workspace Dashboard'}
          </h1>
          <p className="m-0 mt-1 text-sm text-fg-secondary">
            {user
              ? 'Your persisted lesson progress, bookmarks, and notes.'
              : 'Browse public sample lessons in the Academy, or sign in to persist your progress.'}
          </p>
        </div>
        <Link to="/academy" className="no-underline">
          <Button size="sm">
            <BookOpen className="h-4 w-4" aria-hidden="true" />
            Open Academy
          </Button>
        </Link>
      </div>

      {user && loading && <Skeleton className="h-28 w-full" />}

      {user && dashboard && (
        <>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <Card>
              <CardHeader className="border-b-0 pb-1">
                <CardDescription>Completed</CardDescription>
                <CardTitle className="text-3xl font-extrabold">
                  {dashboard.summary.completedLessons}
                </CardTitle>
              </CardHeader>
            </Card>
            <Card>
              <CardHeader className="border-b-0 pb-1">
                <CardDescription>In Progress</CardDescription>
                <CardTitle className="text-3xl font-extrabold">
                  {dashboard.summary.inProgressLessons}
                </CardTitle>
              </CardHeader>
            </Card>
            <Card>
              <CardHeader className="border-b-0 pb-1">
                <CardDescription>Bookmarks</CardDescription>
                <CardTitle className="text-3xl font-extrabold">
                  {dashboard.summary.bookmarkCount}
                </CardTitle>
              </CardHeader>
            </Card>
            <Card>
              <CardHeader className="border-b-0 pb-1">
                <CardDescription>Study Notes</CardDescription>
                <CardTitle className="text-3xl font-extrabold">
                  {dashboard.summary.noteCount}
                </CardTitle>
              </CardHeader>
            </Card>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {dashboard.progress.length === 0 ? (
              <EmptyState
                icon={<CheckCircle2 className="h-6 w-6" aria-hidden="true" />}
                title="No lesson progress yet"
                description="Open a lesson in the Academy and mark it complete to track your learning."
                action={
                  <Link to="/academy" className="no-underline">
                    <Button variant="secondary" size="sm">
                      Browse lessons
                    </Button>
                  </Link>
                }
              />
            ) : (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-base">
                    <CheckCircle2 className="h-4 w-4 text-nabha-green" aria-hidden="true" />
                    Recent Progress
                  </CardTitle>
                </CardHeader>
                <CardContent className="divide-y divide-border p-0">
                  {dashboard.progress.map((entry) => (
                    <Link
                      key={entry.lesson.id}
                      to={`/academy/lessons/${entry.lesson.slug}`}
                      className="flex items-center justify-between gap-3 px-5 py-3 no-underline hover:bg-surface-subtle/40"
                    >
                      <div>
                        <p className="m-0 text-sm font-semibold text-fg">
                          {entry.lesson.title}
                        </p>
                        <p className="m-0 text-xs text-fg-muted">
                          {entry.lesson.module.course.title}
                        </p>
                      </div>
                      <Badge
                        variant={
                          entry.status === 'COMPLETED' ? 'success' : 'info'
                        }
                      >
                        {entry.status === 'COMPLETED' ? 'Completed' : 'In progress'}
                      </Badge>
                    </Link>
                  ))}
                </CardContent>
              </Card>
            )}

            {dashboard.bookmarks.length === 0 ? (
              <EmptyState
                icon={<Bookmark className="h-6 w-6" aria-hidden="true" />}
                title="No bookmarks saved yet"
                description="Bookmark any lesson to jump back to it quickly from your dashboard."
              />
            ) : (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-base">
                    <Bookmark className="h-4 w-4 text-nabha-amber" aria-hidden="true" />
                    Bookmarked Lessons
                  </CardTitle>
                </CardHeader>
                <CardContent className="divide-y divide-border p-0">
                  {dashboard.bookmarks.map((item) => (
                    <Link
                      key={item.lesson.id}
                      to={`/academy/lessons/${item.lesson.slug}`}
                      className="flex items-center justify-between gap-3 px-5 py-3 no-underline hover:bg-surface-subtle/40"
                    >
                      <div>
                        <p className="m-0 text-sm font-semibold text-fg">
                          {item.lesson.title}
                        </p>
                        <p className="m-0 text-xs text-fg-muted">
                          {item.lesson.module.title}
                        </p>
                      </div>
                      <span className="text-xs text-fg-muted">
                        {item.lesson.estimatedMinutes} min
                      </span>
                    </Link>
                  ))}
                </CardContent>
              </Card>
            )}
          </div>
        </>
      )}

      {!user && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <EmptyState
            icon={<BookOpen className="h-6 w-6" aria-hidden="true" />}
            title="Start with public sample lessons"
            description="No account required to explore our published public sample lessons."
            action={
              <Link to="/academy" className="no-underline">
                <Button size="sm">Browse Academy</Button>
              </Link>
            }
          />
          <EmptyState
            icon={<FileText className="h-6 w-6" aria-hidden="true" />}
            title="Track progress & notes"
            description="Create a student account to persist lesson completion, bookmarks, and study notes."
            action={
              <Link to="/register" className="no-underline">
                <Button variant="secondary" size="sm">
                  Create account
                </Button>
              </Link>
            }
          />
        </div>
      )}

      <HealthStatusCard />
    </div>
  );
}
