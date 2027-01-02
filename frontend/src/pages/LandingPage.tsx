import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Briefcase,
  Code2,
  GitBranch,
  Layers,
  ShieldCheck,
} from 'lucide-react';
import {
  ACADEMY_TOTAL_COURSES,
  ACADEMY_TOTAL_LESSONS,
  ACADEMY_TOTAL_MODULES,
  LEARNING_TRACKS,
} from '../data/academy';
import { Badge, Button, Card, CardContent } from '../components/ui';

const PILLARS = [
  {
    icon: GitBranch,
    title: 'Animated Architecture Explorer',
    description:
      'Step-by-step data-driven diagrams for order of execution, async Apex, Flows, security, and integrations.',
  },
  {
    icon: Briefcase,
    title: 'Real-World Projects',
    description:
      'Target of 30 realistic Salesforce implementation scenarios with architecture, failure handling, and deployment notes.',
  },
  {
    icon: Code2,
    title: 'Apex Playground & Org Connect',
    description:
      'Scoped Apex simulator for fast practice plus optional, server-secured Developer Org OAuth integration.',
  },
  {
    icon: ShieldCheck,
    title: 'Verified Platform Accuracy',
    description:
      'Every lesson follows a mandatory 14-point structure aligned with official Salesforce documentation and governor limits.',
  },
] as const;

export function LandingPage() {
  return (
    <div className="mx-auto max-w-7xl space-y-16 px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      <section className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          <Badge variant="info">Nabha Tech · Salesforce Academy</Badge>
          <h1 className="m-0 text-3xl font-extrabold leading-tight tracking-tight text-fg sm:text-5xl">
            Salesforce Systems Mastery
          </h1>
          <p className="m-0 max-w-2xl text-base leading-relaxed text-fg-secondary sm:text-lg">
            Learn Salesforce from core fundamentals to production Apex with clear
            definitions, practical business requirements, hands-on practice, and
            interview preparation.
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <Link to="/dashboard" className="no-underline">
              <Button size="lg">
                Open Dashboard
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </Link>
          </div>
          <dl className="m-0 grid max-w-lg grid-cols-3 gap-4 border-t border-border pt-6">
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wide text-fg-muted">
                Courses
              </dt>
              <dd className="mt-1 text-2xl font-bold text-fg">
                {ACADEMY_TOTAL_COURSES}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wide text-fg-muted">
                Modules
              </dt>
              <dd className="mt-1 text-2xl font-bold text-fg">
                {ACADEMY_TOTAL_MODULES}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wide text-fg-muted">
                Lessons
              </dt>
              <dd className="mt-1 text-2xl font-bold text-fg">
                {ACADEMY_TOTAL_LESSONS}
              </dd>
            </div>
          </dl>
        </div>

        <div className="lg:col-span-5">
          <Card className="overflow-hidden border-border-strong">
            <div className="flex items-center justify-between border-b border-border bg-surface-subtle/60 px-4 py-2.5 text-xs font-semibold text-fg-secondary">
              <span className="inline-flex items-center gap-1.5">
                <Layers className="h-3.5 w-3.5 text-nabha-blue dark:text-nabha-cyan" aria-hidden="true" />
                Lesson Workspace Layout Preview
              </span>
              <Badge variant="neutral">UI Shell</Badge>
            </div>
            <CardContent className="p-4">
              <svg
                viewBox="0 0 420 260"
                className="h-auto w-full"
                role="img"
                aria-label="Schematic preview of the planned three-pane Salesforce lesson workspace: navigation sidebar, center diagram and code canvas, and right concept inspector"
              >
                <rect
                  x="0"
                  y="0"
                  width="420"
                  height="260"
                  rx="10"
                  fill="currentColor"
                  className="text-surface-subtle/60"
                />
                {/* Left pane */}
                <rect
                  x="12"
                  y="14"
                  width="86"
                  height="232"
                  rx="8"
                  className="fill-surface stroke-border"
                  strokeWidth="1.5"
                />
                <rect x="24" y="30" width="58" height="8" rx="4" className="fill-nabha-blue/80 dark:fill-nabha-cyan/80" />
                <rect x="24" y="48" width="62" height="6" rx="3" className="fill-border-strong" />
                <rect x="24" y="62" width="50" height="6" rx="3" className="fill-border" />
                <rect x="24" y="76" width="60" height="6" rx="3" className="fill-border" />
                <rect x="24" y="96" width="56" height="8" rx="4" className="fill-nabha-slate/60 dark:fill-fg-muted/50" />
                <rect x="24" y="114" width="60" height="6" rx="3" className="fill-border" />
                <rect x="24" y="128" width="46" height="6" rx="3" className="fill-border" />

                {/* Center pane */}
                <rect
                  x="110"
                  y="14"
                  width="202"
                  height="232"
                  rx="8"
                  className="fill-surface stroke-border"
                  strokeWidth="1.5"
                />
                <rect x="124" y="30" width="120" height="10" rx="5" className="fill-fg" />
                <rect x="124" y="48" width="174" height="6" rx="3" className="fill-border-strong" />

                {/* Diagram flow nodes */}
                <rect x="126" y="76" width="50" height="32" rx="6" className="fill-accent-soft stroke-nabha-blue dark:stroke-nabha-cyan" strokeWidth="1.5" />
                <rect x="188" y="76" width="50" height="32" rx="6" className="fill-accent-soft stroke-nabha-blue dark:stroke-nabha-cyan" strokeWidth="1.5" />
                <rect x="250" y="76" width="50" height="32" rx="6" className="fill-emerald-50 stroke-nabha-green dark:fill-emerald-950" strokeWidth="1.5" />
                <line x1="176" y1="92" x2="188" y2="92" className="stroke-nabha-blue dark:stroke-nabha-cyan" strokeWidth="2" />
                <line x1="238" y1="92" x2="250" y2="92" className="stroke-nabha-green" strokeWidth="2" />

                {/* Code block area */}
                <rect x="124" y="128" width="174" height="72" rx="6" className="fill-nabha-navy" />
                <rect x="136" y="144" width="68" height="6" rx="3" className="fill-nabha-cyan" />
                <rect x="148" y="158" width="110" height="6" rx="3" className="fill-slate-400" />
                <rect x="148" y="172" width="90" height="6" rx="3" className="fill-emerald-400" />
                <rect x="136" y="186" width="48" height="6" rx="3" className="fill-amber-400" />

                {/* Playback bar */}
                <rect x="124" y="214" width="174" height="18" rx="9" className="fill-surface-subtle" />
                <circle cx="138" cy="223" r="5" className="fill-nabha-blue dark:fill-nabha-cyan" />
                <rect x="150" y="221" width="96" height="4" rx="2" className="fill-nabha-blue/50 dark:fill-nabha-cyan/50" />

                {/* Right inspector pane */}
                <rect
                  x="324"
                  y="14"
                  width="84"
                  height="232"
                  rx="8"
                  className="fill-surface stroke-border"
                  strokeWidth="1.5"
                />
                <rect x="336" y="30" width="56" height="8" rx="4" className="fill-nabha-blue/80 dark:fill-nabha-cyan/80" />
                <rect x="336" y="48" width="60" height="5" rx="2.5" className="fill-border-strong" />
                <rect x="336" y="60" width="54" height="5" rx="2.5" className="fill-border" />
                <rect x="336" y="72" width="58" height="5" rx="2.5" className="fill-border" />
                <rect x="336" y="96" width="60" height="42" rx="6" className="fill-accent-soft" />
                <rect x="336" y="150" width="60" height="42" rx="6" className="fill-surface-subtle" />
              </svg>
              <p className="mt-3 mb-0 text-xs text-fg-muted">
                Schematic preview only. Interactive diagrams and lessons arrive
                inside the Academy.
              </p>
            </CardContent>
          </Card>
        </div>
      </section>

      <section aria-labelledby="pillars-heading" className="space-y-6">
        <div className="space-y-1">
          <h2 id="pillars-heading" className="m-0 text-2xl font-bold tracking-tight text-fg">
            Built for real Salesforce engineering
          </h2>
          <p className="m-0 text-sm text-fg-secondary">
            Planned core capabilities mapped cleanly to our sequential delivery
            roadmap.
          </p>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {PILLARS.map(({ icon: Icon, title, description }) => (
            <Card key={title} className="h-full">
              <CardContent className="flex h-full flex-col gap-3 p-5">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent-soft text-nabha-blue dark:text-nabha-cyan">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="m-0 text-base font-semibold text-fg">{title}</h3>
                <p className="m-0 text-sm leading-relaxed text-fg-secondary">
                  {description}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      <section aria-labelledby="curriculum-heading" className="space-y-6">
        <div className="space-y-1">
          <h2 id="curriculum-heading" className="m-0 text-2xl font-bold tracking-tight text-fg">
            Learning Tracks
          </h2>
          <p className="m-0 text-sm text-fg-secondary">
            Follow a clear 3-course path from Salesforce fundamentals to
            production Apex engineering.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {LEARNING_TRACKS.map((track) => (
            <Card key={track.slug} className="flex h-full flex-col">
              <CardContent className="flex h-full flex-col gap-3 p-5">
                <div className="flex items-center justify-between gap-2">
                  <Badge variant="info">{track.levelLabel}</Badge>
                  <span className="text-xs font-medium text-fg-muted">
                    {track.modules} modules · {track.lessons} lessons
                  </span>
                </div>
                <h3 className="m-0 text-lg font-bold text-fg">
                  {track.title}
                </h3>
                <p className="m-0 flex-1 text-sm leading-relaxed text-fg-secondary">
                  {track.summary}
                </p>
                <div className="pt-2">
                  <Link
                    to={`/academy/courses/${track.slug}`}
                    className="no-underline"
                  >
                    <Button variant="secondary" size="sm" className="w-full">
                      Open course
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}
