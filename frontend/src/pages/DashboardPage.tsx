import { Link } from 'react-router-dom';
import { Bookmark, BookOpen, Code2, FileText, Lock } from 'lucide-react';
import { HealthStatusCard } from '../components/HealthStatusCard';
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  EmptyState,
} from '../components/ui';

const UPCOMING_MODULES = [
  {
    version: 'V1.2',
    icon: Lock,
    title: 'Accounts & Authentication',
    detail: 'Guest/Student/Admin roles with Argon2id and RBAC guards.',
  },
  {
    version: 'V1.3',
    icon: BookOpen,
    title: 'Academy Courses & Progress',
    detail: 'Course catalog, published samples, bookmarks, and lesson notes.',
  },
  {
    version: 'V1.7',
    icon: Code2,
    title: 'Apex Playground',
    detail: 'Monaco editor with a clearly scoped simulator and governor monitor.',
  },
] as const;

export function DashboardPage() {
  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="m-0 text-xs font-bold uppercase tracking-wider text-nabha-blue dark:text-nabha-cyan">
            Dashboard Shell · V1.1
          </p>
          <h1 className="m-0 mt-1 text-2xl font-bold tracking-tight text-fg sm:text-3xl">
            Workspace Dashboard
          </h1>
          <p className="m-0 mt-1 text-sm text-fg-secondary">
            Live backend connectivity is active. Student enrollments and saved
            progress appear once V1.2–V1.3 are implemented.
          </p>
        </div>
        <Link to="/roadmap" className="no-underline">
          <Button variant="secondary" size="sm">
            View milestone plan
          </Button>
        </Link>
      </div>

      <HealthStatusCard />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <EmptyState
          icon={<BookOpen className="h-6 w-6" aria-hidden="true" />}
          title="No enrolled courses yet"
          description="Course models, public sample lessons, and student progress tracking will be added in V1.3 (Academy Engine)."
          action={
            <Link to="/roadmap" className="no-underline">
              <Button variant="secondary" size="sm">
                See V1.3 scope
              </Button>
            </Link>
          }
        />

        <EmptyState
          icon={<Bookmark className="h-6 w-6" aria-hidden="true" />}
          title="No bookmarks or notes saved"
          description="Once authentication (V1.2) and the academy engine (V1.3) land, your saved lessons and study notes will live here."
          action={
            <Link to="/status" className="no-underline">
              <Button variant="secondary" size="sm">
                Inspect system status
              </Button>
            </Link>
          }
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5 text-nabha-blue dark:text-nabha-cyan" aria-hidden="true" />
            Next Planned Capabilities
          </CardTitle>
          <CardDescription>
            Each milestone ships sequentially with tests and verified acceptance
            criteria.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {UPCOMING_MODULES.map(({ version, icon: Icon, title, detail }) => (
              <div
                key={version}
                className="flex flex-col gap-2 rounded-[var(--radius-control)] border border-border bg-surface-subtle/30 p-4"
              >
                <div className="flex items-center justify-between">
                  <Icon className="h-4 w-4 text-nabha-blue dark:text-nabha-cyan" aria-hidden="true" />
                  <Badge variant="neutral">{version}</Badge>
                </div>
                <h3 className="m-0 text-sm font-semibold text-fg">{title}</h3>
                <p className="m-0 text-xs leading-relaxed text-fg-secondary">
                  {detail}
                </p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
