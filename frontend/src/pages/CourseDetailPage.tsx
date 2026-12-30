import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Bookmark,
  CheckCircle2,
  Clock,
  Lock,
  PlayCircle,
} from 'lucide-react';
import { useAuth } from '../app/AuthContext';
import { academyApi, type CourseDetail } from '../services/academy';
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
} from '../components/ui';

export function CourseDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { accessToken, isInitializing } = useAuth();
  const [course, setCourse] = useState<CourseDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!slug || isInitializing) return;
    let active = true;
    setLoading(true);
    setError(null);
    academyApi
      .getCourse(slug, accessToken)
      .then((res) => {
        if (!active) return;
        setCourse(res);
      })
      .catch((err) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Unable to load course.');
      })
      .finally(() => {
        if (!active) return;
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [slug, accessToken, isInitializing]);

  if (loading || isInitializing) {
    return (
      <div className="mx-auto max-w-5xl space-y-4 px-4 py-8 sm:px-6">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-28 w-full" />
        <Skeleton className="h-44 w-full" />
      </div>
    );
  }

  if (error || !course) {
    return (
      <div className="mx-auto max-w-3xl space-y-4 px-4 py-8 sm:px-6">
        <Alert variant="error">{error ?? 'Course not found.'}</Alert>
        <Link to="/academy" className="no-underline">
          <Button variant="secondary" size="sm">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to catalogue
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      <Link
        to="/academy"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-nabha-blue hover:underline dark:text-nabha-cyan"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to courses
      </Link>

      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="info">{course.level}</Badge>
          {course.isPublicSample && <Badge variant="success">Public Sample</Badge>}
          <span className="inline-flex items-center gap-1 text-xs text-fg-muted">
            <Clock className="h-3.5 w-3.5" aria-hidden="true" />
            {course.estimatedHours} hours estimated
          </span>
        </div>
        <h1 className="m-0 text-2xl font-bold tracking-tight text-fg sm:text-3xl">
          {course.title}
        </h1>
        <p className="m-0 max-w-3xl text-sm leading-relaxed text-fg-secondary sm:text-base">
          {course.description}
        </p>
      </div>

      <div className="space-y-5">
        {course.modules.map((mod, idx) => (
          <Card key={mod.id}>
            <CardHeader>
              <CardTitle>
                Module {idx + 1}: {mod.title}
              </CardTitle>
              <CardDescription>{mod.summary}</CardDescription>
            </CardHeader>
            <CardContent className="divide-y divide-border p-0">
              {mod.lessons.map((lesson) => {
                const locked = !lesson.isPublicSample && !accessToken;
                return (
                  <Link
                    key={lesson.id}
                    to={`/academy/lessons/${lesson.slug}`}
                    className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 no-underline transition-colors hover:bg-surface-subtle/50 sm:px-6"
                  >
                    <div className="flex items-start gap-3">
                      {lesson.progressStatus === 'COMPLETED' ? (
                        <CheckCircle2
                          className="mt-0.5 h-5 w-5 shrink-0 text-nabha-green"
                          aria-hidden="true"
                        />
                      ) : locked ? (
                        <Lock
                          className="mt-0.5 h-5 w-5 shrink-0 text-fg-muted"
                          aria-hidden="true"
                        />
                      ) : (
                        <PlayCircle
                          className="mt-0.5 h-5 w-5 shrink-0 text-nabha-blue dark:text-nabha-cyan"
                          aria-hidden="true"
                        />
                      )}
                      <div>
                        <p className="m-0 text-sm font-semibold text-fg">
                          {lesson.title}
                        </p>
                        <p className="m-0 mt-0.5 text-xs text-fg-secondary">
                          {lesson.summary}
                        </p>
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      {lesson.isBookmarked && (
                        <Bookmark
                          className="h-4 w-4 text-nabha-amber"
                          aria-label="Bookmarked"
                        />
                      )}
                      <span className="text-xs text-fg-muted">
                        {lesson.estimatedMinutes} min
                      </span>
                      {lesson.isPublicSample ? (
                        <Badge variant="success">Public Sample</Badge>
                      ) : locked ? (
                        <Badge variant="warning">Sign in</Badge>
                      ) : (
                        <Badge variant="neutral">Student</Badge>
                      )}
                    </div>
                  </Link>
                );
              })}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
