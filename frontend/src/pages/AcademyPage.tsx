import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, Clock, Layers } from 'lucide-react';
import {
  academyApi,
  type DifficultyLevel,
  type PaginatedCourses,
} from '../services/academy';
import {
  Alert,
  Badge,
  Button,
  Card,
  CardContent,
  EmptyState,
  Skeleton,
} from '../components/ui';

const LEVELS: ReadonlyArray<{ value: DifficultyLevel | ''; label: string }> = [
  { value: '', label: 'All levels' },
  { value: 'BEGINNER', label: 'Beginner' },
  { value: 'INTERMEDIATE', label: 'Intermediate' },
  { value: 'ADVANCED', label: 'Advanced' },
];

export function AcademyPage() {
  const [level, setLevel] = useState<DifficultyLevel | ''>('');
  const [page, setPage] = useState(1);
  const [data, setData] = useState<PaginatedCourses | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    academyApi
      .listCourses({ page, limit: 9, level })
      .then((res) => {
        if (!active) return;
        setData(res);
      })
      .catch((err) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Unable to load courses.');
      })
      .finally(() => {
        if (!active) return;
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [page, level]);

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      <div className="space-y-1">
        <p className="m-0 text-xs font-bold uppercase tracking-wider text-nabha-blue dark:text-nabha-cyan">
          Academy Catalogue · V1.3
        </p>
        <h1 className="m-0 text-2xl font-bold tracking-tight text-fg sm:text-3xl">
          Salesforce Courses
        </h1>
        <p className="m-0 text-sm text-fg-secondary">
          Explore published courses and public sample lessons. Sign in to track
          progress, bookmark lessons, and save study notes.
        </p>
      </div>

      <div
        role="group"
        aria-label="Filter courses by difficulty"
        className="flex flex-wrap gap-2"
      >
        {LEVELS.map((item) => (
          <Button
            key={item.label}
            variant={level === item.value ? 'primary' : 'secondary'}
            size="sm"
            aria-pressed={level === item.value}
            onClick={() => {
              setLevel(item.value);
              setPage(1);
            }}
          >
            {item.label}
          </Button>
        ))}
      </div>

      {loading && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          <Skeleton className="h-52 w-full" />
          <Skeleton className="h-52 w-full" />
        </div>
      )}

      {error && <Alert variant="error">{error}</Alert>}

      {!loading && !error && data && data.items.length === 0 && (
        <EmptyState
          icon={<BookOpen className="h-6 w-6" aria-hidden="true" />}
          title="No published courses match this filter"
          description="Try selecting All levels to view available courses."
          action={
            <Button variant="secondary" size="sm" onClick={() => setLevel('')}>
              Show all levels
            </Button>
          }
        />
      )}

      {!loading && !error && data && data.items.length > 0 && (
        <>
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {data.items.map((course) => (
              <Card key={course.id} className="flex h-full flex-col">
                <CardContent className="flex h-full flex-col gap-4 p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <Badge variant="info">{course.level}</Badge>
                    {course.isPublicSample && (
                      <Badge variant="success">Public Sample</Badge>
                    )}
                  </div>
                  <div className="space-y-1.5">
                    <h2 className="m-0 text-lg font-bold tracking-tight text-fg">
                      {course.title}
                    </h2>
                    <p className="m-0 text-sm leading-relaxed text-fg-secondary">
                      {course.summary}
                    </p>
                  </div>
                  <div className="mt-auto flex flex-wrap gap-3 border-t border-border pt-3 text-xs text-fg-muted">
                    <span className="inline-flex items-center gap-1">
                      <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                      {course.moduleCount} modules
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                      {course.lessonCount} lessons
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                      {course.estimatedHours}h
                    </span>
                  </div>
                  <Link
                    to={`/academy/courses/${course.slug}`}
                    className="no-underline"
                  >
                    <Button className="w-full" size="sm">
                      Open course
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            ))}
          </div>

          {data.pagination.totalPages > 1 && (
            <div className="flex items-center justify-center gap-3 pt-2">
              <Button
                variant="secondary"
                size="sm"
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
              >
                Previous
              </Button>
              <span className="text-sm text-fg-secondary">
                Page {data.pagination.page} of {data.pagination.totalPages}
              </span>
              <Button
                variant="secondary"
                size="sm"
                disabled={page >= data.pagination.totalPages}
                onClick={() => setPage((p) => p + 1)}
              >
                Next
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
