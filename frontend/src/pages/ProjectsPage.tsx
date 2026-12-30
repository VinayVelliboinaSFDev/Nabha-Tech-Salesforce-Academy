import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Briefcase, Clock } from 'lucide-react';
import { PLANNED_PROJECT_COUNT, REAL_WORLD_PROJECTS } from '../projects/data';
import { Badge, Button, Card, CardContent } from '../components/ui';

type LevelFilter = 'ALL' | 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED';

export function ProjectsPage() {
  const [level, setLevel] = useState<LevelFilter>('ALL');

  const projects = useMemo(() => {
    if (level === 'ALL') return REAL_WORLD_PROJECTS;
    return REAL_WORLD_PROJECTS.filter((p) => p.level === level);
  }, [level]);

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <p className="m-0 text-xs font-bold uppercase tracking-wider text-nabha-blue dark:text-nabha-cyan">
            Real-World Projects · V1.6
          </p>
          <h1 className="m-0 text-2xl font-bold tracking-tight text-fg sm:text-3xl">
            Salesforce Project Scenarios
          </h1>
          <p className="m-0 text-sm text-fg-secondary">
            End-to-end architecture blueprints with code, failure handling,
            security, deployment notes, and interview prompts. Showing{' '}
            <strong>{REAL_WORLD_PROJECTS.length}</strong> reviewed scenarios of{' '}
            <strong>{PLANNED_PROJECT_COUNT}</strong> planned.
          </p>
        </div>
        <Badge variant="info">
          <Briefcase className="h-3.5 w-3.5" aria-hidden="true" />
          {REAL_WORLD_PROJECTS.length} / {PLANNED_PROJECT_COUNT} Authored
        </Badge>
      </div>

      <div
        role="group"
        aria-label="Filter projects by difficulty"
        className="flex flex-wrap gap-2"
      >
        {(['ALL', 'BEGINNER', 'INTERMEDIATE', 'ADVANCED'] as const).map((item) => (
          <Button
            key={item}
            variant={level === item ? 'primary' : 'secondary'}
            size="sm"
            aria-pressed={level === item}
            onClick={() => setLevel(item)}
          >
            {item === 'ALL' ? 'All levels' : item}
          </Button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {projects.map((project) => (
          <Card key={project.slug} className="flex h-full flex-col">
            <CardContent className="flex h-full flex-col gap-3 p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Badge variant="info">{project.level}</Badge>
                <Badge variant="neutral">{project.category}</Badge>
              </div>
              <h2 className="m-0 text-lg font-bold tracking-tight text-fg">
                {project.title}
              </h2>
              <p className="m-0 text-sm leading-relaxed text-fg-secondary">
                {project.summary}
              </p>
              <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-border pt-3">
                <span className="inline-flex items-center gap-1 text-xs text-fg-muted">
                  <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                  {project.estimatedHours} hrs est.
                </span>
                <Link to={`/projects/${project.slug}`} className="no-underline">
                  <Button size="sm">
                    Open blueprint
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
