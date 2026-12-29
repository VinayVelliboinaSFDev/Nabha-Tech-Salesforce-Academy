import { useMemo, useState } from 'react';
import {
  DELIVERY_MILESTONES,
  type MilestoneStatus,
} from '../data/academy';
import {
  Badge,
  Button,
  Card,
  CardContent,
  EmptyState,
} from '../components/ui';
import { Filter } from 'lucide-react';

type FilterValue = 'all' | MilestoneStatus;

const FILTERS: ReadonlyArray<{ value: FilterValue; label: string }> = [
  { value: 'all', label: 'All milestones' },
  { value: 'completed', label: 'Completed' },
  { value: 'current', label: 'Current' },
  { value: 'planned', label: 'Planned' },
];

function badgeVariantFor(status: MilestoneStatus) {
  if (status === 'completed') return 'success' as const;
  if (status === 'current') return 'info' as const;
  return 'neutral' as const;
}

export function RoadmapPage() {
  const [filter, setFilter] = useState<FilterValue>('all');

  const items = useMemo(() => {
    if (filter === 'all') return DELIVERY_MILESTONES;
    return DELIVERY_MILESTONES.filter((item) => item.status === filter);
  }, [filter]);

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      <div className="space-y-1">
        <p className="m-0 text-xs font-bold uppercase tracking-wider text-nabha-blue dark:text-nabha-cyan">
          Delivery Roadmap
        </p>
        <h1 className="m-0 text-2xl font-bold tracking-tight text-fg sm:text-3xl">
          Milestones V1.0 – V2.3
        </h1>
        <p className="m-0 text-sm text-fg-secondary">
          Tracks the exact milestone sequence from{' '}
          <code>DEVELOPMENT_ROADMAP.md</code>.
        </p>
      </div>

      <div
        role="group"
        aria-label="Filter milestones by status"
        className="flex flex-wrap gap-2"
      >
        {FILTERS.map(({ value, label }) => {
          const active = filter === value;
          return (
            <Button
              key={value}
              variant={active ? 'primary' : 'secondary'}
              size="sm"
              aria-pressed={active}
              onClick={() => setFilter(value)}
            >
              {label}
            </Button>
          );
        })}
      </div>

      {items.length === 0 ? (
        <EmptyState
          icon={<Filter className="h-6 w-6" aria-hidden="true" />}
          title="No milestones match this filter"
          description="Select another status filter to view roadmap items."
          action={
            <Button variant="secondary" size="sm" onClick={() => setFilter('all')}>
              Reset filter
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <Card key={item.version} className="h-full">
              <CardContent className="flex h-full flex-col gap-3 p-5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-bold text-nabha-blue dark:text-nabha-cyan">
                    {item.version}
                  </span>
                  <Badge variant={badgeVariantFor(item.status)}>
                    {item.status === 'completed'
                      ? 'Completed'
                      : item.status === 'current'
                        ? 'Current'
                        : 'Planned'}
                  </Badge>
                </div>
                <h2 className="m-0 text-base font-semibold text-fg">
                  {item.title}
                </h2>
                <p className="m-0 text-sm leading-relaxed text-fg-secondary">
                  {item.summary}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
