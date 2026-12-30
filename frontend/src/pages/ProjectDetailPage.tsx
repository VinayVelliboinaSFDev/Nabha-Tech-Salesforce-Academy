import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Circle, GitBranch, Shield } from 'lucide-react';
import { REAL_WORLD_PROJECTS } from '../projects/data';
import {
  Alert,
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '../components/ui';

function storageKey(slug: string): string {
  return `nabha-project-steps-${slug}`;
}

export function ProjectDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const project = REAL_WORLD_PROJECTS.find((p) => p.slug === slug);
  const [completedSteps, setCompletedSteps] = useState<string[]>([]);

  useEffect(() => {
    if (!project) return;
    try {
      const saved = window.localStorage.getItem(storageKey(project.slug));
      setCompletedSteps(saved ? (JSON.parse(saved) as string[]) : []);
    } catch {
      setCompletedSteps([]);
    }
  }, [project]);

  if (!project) {
    return (
      <div className="mx-auto max-w-3xl space-y-4 px-4 py-8">
        <Alert variant="error">Project scenario not found.</Alert>
        <Link to="/projects" className="no-underline">
          <Button variant="secondary" size="sm">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to projects
          </Button>
        </Link>
      </div>
    );
  }

  const toggleStep = (stepId: string) => {
    const next = completedSteps.includes(stepId)
      ? completedSteps.filter((id) => id !== stepId)
      : [...completedSteps, stepId];
    setCompletedSteps(next);
    try {
      window.localStorage.setItem(storageKey(project.slug), JSON.stringify(next));
    } catch {
      // Ignore storage errors.
    }
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Link
          to="/projects"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-nabha-blue hover:underline dark:text-nabha-cyan"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to project catalogue
        </Link>
        {project.simulationSceneId && (
          <Link to="/simulations" className="no-underline">
            <Button variant="secondary" size="sm">
              <GitBranch className="h-4 w-4" aria-hidden="true" />
              Open 2D/3D Simulation
            </Button>
          </Link>
        )}
      </div>

      <div className="space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="info">{project.level}</Badge>
          <Badge variant="neutral">{project.category}</Badge>
        </div>
        <h1 className="m-0 text-2xl font-bold tracking-tight text-fg sm:text-3xl">
          {project.title}
        </h1>
        <p className="m-0 text-sm text-fg-secondary sm:text-base">
          {project.summary}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Card>
          <CardHeader className="py-3">
            <CardTitle className="text-base">Business Requirement</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-fg-secondary">
            {project.businessRequirement}
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="py-3">
            <CardTitle className="text-base">Current Pain</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-fg-secondary">
            {project.currentPain}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="py-3">
          <CardTitle className="text-base">Proposed Architecture</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-fg-secondary">
          {project.proposedArchitecture}
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex-row flex-wrap items-center justify-between gap-2 py-3">
          <CardTitle className="text-base">
            Implementation Steps ({completedSteps.length}/{project.implementationSteps.length})
          </CardTitle>
          <span className="text-xs text-fg-muted">
            Checklist saved locally in your browser
          </span>
        </CardHeader>
        <CardContent className="space-y-2">
          {project.implementationSteps.map((step) => {
            const done = completedSteps.includes(step.id);
            return (
              <button
                key={step.id}
                type="button"
                onClick={() => toggleStep(step.id)}
                className="flex w-full cursor-pointer items-start gap-3 rounded-[var(--radius-control)] border border-border bg-surface-subtle/20 p-3 text-left transition-colors hover:bg-surface-subtle/60"
              >
                {done ? (
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-nabha-green" aria-hidden="true" />
                ) : (
                  <Circle className="mt-0.5 h-5 w-5 shrink-0 text-fg-muted" aria-hidden="true" />
                )}
                <div>
                  <p className={`m-0 text-sm font-semibold ${done ? 'text-fg-muted line-through' : 'text-fg'}`}>
                    {step.title}
                  </p>
                  <p className="m-0 mt-0.5 text-xs text-fg-secondary">
                    {step.detail}
                  </p>
                </div>
              </button>
            );
          })}
        </CardContent>
      </Card>

      <Card className="overflow-hidden border-slate-700">
        <div className="flex items-center justify-between bg-nabha-navy px-4 py-2 text-xs text-slate-200">
          <span className="font-semibold">{project.codeExample.filename}</span>
          <Badge variant="neutral">{project.codeExample.language}</Badge>
        </div>
        <pre className="m-0 overflow-x-auto bg-slate-950 p-4 text-xs leading-relaxed text-sky-100 sm:text-sm">
          <code>{project.codeExample.source}</code>
        </pre>
      </Card>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Card>
          <CardHeader className="py-3">
            <CardTitle className="text-base">Limits &amp; Performance</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-fg-secondary">
            {project.limitsAndPerformance}
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="py-3">
            <CardTitle className="text-base">Failure Handling</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-fg-secondary">
            {project.failureHandling}
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="py-3">
            <CardTitle className="flex items-center gap-1.5 text-base">
              <Shield className="h-4 w-4 text-nabha-blue dark:text-nabha-cyan" aria-hidden="true" />
              Security Notes
            </CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-fg-secondary">
            {project.securityNotes}
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="py-3">
            <CardTitle className="text-base">Deployment Notes</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-fg-secondary">
            {project.deploymentNotes}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="py-3">
          <CardTitle className="text-base">Testing &amp; Interview Discussion</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm text-fg-secondary">
          <div>
            <p className="m-0 font-semibold text-fg">Testing Scenarios</p>
            <ul className="m-0 mt-1 list-disc pl-5">
              {project.testingNotes.map((note, i) => (
                <li key={i}>{note}</li>
              ))}
            </ul>
          </div>
          <div>
            <p className="m-0 font-semibold text-fg">Interview Discussion</p>
            <ul className="m-0 mt-1 list-disc pl-5">
              {project.interviewDiscussion.map((q, i) => (
                <li key={i}>{q}</li>
              ))}
            </ul>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
