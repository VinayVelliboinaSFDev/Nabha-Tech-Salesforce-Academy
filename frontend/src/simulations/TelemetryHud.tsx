import { formatMegabytes } from './engine';
import type { TelemetrySnapshot } from './schema';
import { Badge } from '../components/ui';

function Meter({
  label,
  used,
  limit,
  display,
}: {
  label: string;
  used: number;
  limit: number;
  display: string;
}) {
  const pct = Math.min(100, Math.round((used / limit) * 100));
  const breached = used > limit;
  const warn = !breached && pct >= 70;

  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between text-[11px]">
        <span className="font-semibold text-fg-secondary">{label}</span>
        <span
          className={
            breached
              ? 'font-bold text-red-600 dark:text-red-400'
              : warn
                ? 'font-semibold text-amber-600 dark:text-amber-400'
                : 'font-semibold text-fg'
          }
        >
          {display}
        </span>
      </div>
      <div className="h-2 w-full overflow-hidden rounded-full bg-surface-subtle">
        <div
          className={`h-full rounded-full transition-all duration-300 ${
            breached
              ? 'bg-red-500'
              : warn
                ? 'bg-amber-500'
                : 'bg-nabha-blue dark:bg-nabha-cyan'
          }`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

export function TelemetryHud({ telemetry }: { telemetry: TelemetrySnapshot }) {
  return (
    <div className="space-y-2.5 border-t border-border bg-surface/80 px-4 py-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-bold uppercase tracking-wider text-fg-muted">
            Simulated Governor Telemetry
          </span>
          <Badge variant={telemetry.resetOnEntry ? 'success' : 'info'}>
            {telemetry.transactionLabel}
            {telemetry.resetOnEntry ? ' · Limits Reset' : ''}
          </Badge>
        </div>
        <span className="text-[10px] font-medium text-fg-muted">
          Simulated (not live org)
        </span>
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        <Meter
          label="SOQL"
          used={telemetry.soqlQueries.used}
          limit={telemetry.soqlQueries.limit}
          display={`${telemetry.soqlQueries.used}/${telemetry.soqlQueries.limit}`}
        />
        <Meter
          label="DML"
          used={telemetry.dmlStatements.used}
          limit={telemetry.dmlStatements.limit}
          display={`${telemetry.dmlStatements.used}/${telemetry.dmlStatements.limit}`}
        />
        <Meter
          label="CPU Time"
          used={telemetry.cpuTimeMs.used}
          limit={telemetry.cpuTimeMs.limit}
          display={`${telemetry.cpuTimeMs.used}/${telemetry.cpuTimeMs.limit} ms`}
        />
        <Meter
          label="Heap"
          used={telemetry.heapBytes.used}
          limit={telemetry.heapBytes.limit}
          display={`${formatMegabytes(telemetry.heapBytes.used)} / 6 MB`}
        />
        <Meter
          label="Callouts"
          used={telemetry.callouts.used}
          limit={telemetry.callouts.limit}
          display={`${telemetry.callouts.used}/${telemetry.callouts.limit}`}
        />
      </div>
    </div>
  );
}
