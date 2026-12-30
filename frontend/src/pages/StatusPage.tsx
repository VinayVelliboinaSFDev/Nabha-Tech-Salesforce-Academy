import { ExternalLink } from 'lucide-react';
import { HealthStatusCard } from '../components/HealthStatusCard';
import { getApiDocsUrl } from '../services/health';
import { Button, Card, CardContent } from '../components/ui';

export function StatusPage() {
  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      <div className="space-y-1">
        <p className="m-0 text-xs font-bold uppercase tracking-wider text-nabha-blue dark:text-nabha-cyan">
          Live Diagnostics
        </p>
        <h1 className="m-0 text-2xl font-bold tracking-tight text-fg sm:text-3xl">
          System Status
        </h1>
        <p className="m-0 text-sm text-fg-secondary">
          Verifies real-time connectivity between the React frontend, NestJS
          REST API, and PostgreSQL database via Prisma.
        </p>
      </div>

      <HealthStatusCard />

      <Card>
        <CardContent className="flex flex-wrap items-center justify-between gap-4 p-5">
          <div>
            <h2 className="m-0 text-base font-semibold text-fg">
              OpenAPI / Swagger Documentation
            </h2>
            <p className="m-0 mt-1 text-sm text-fg-secondary">
              Inspect backend endpoints and schemas served by NestJS.
            </p>
          </div>
          <a
            href={getApiDocsUrl()}
            target="_blank"
            rel="noreferrer"
            className="no-underline"
          >
            <Button variant="secondary" size="sm">
              Open Swagger UI
              <ExternalLink className="h-4 w-4" aria-hidden="true" />
            </Button>
          </a>
        </CardContent>
      </Card>
    </div>
  );
}
