import { motion } from 'framer-motion';
import type { SimulationEdge, SimulationEntity, SimulationScene } from './schema';

const KIND_COLOR: Record<SimulationEntity['kind'], string> = {
  client: '#64748b',
  ui: '#0284c7',
  apex: '#1689e8',
  flow: '#0ea5e9',
  security: '#d97706',
  database: '#16a34a',
  queue: '#6366f1',
  external: '#8b5cf6',
  state: '#0891b2',
  boundary: '#102b4e',
};

function edgeStroke(kind: SimulationEdge['kind'], active: boolean): string {
  if (kind === 'error') return active ? '#dc2626' : '#f87171';
  if (kind === 'async') return active ? '#6366f1' : '#a5b4fc';
  if (kind === 'data') return active ? '#1689e8' : '#38bdf8';
  return active ? '#102b4e' : '#94a3b8';
}

export function SimulationStage2D({
  scene,
  activeEntityIds,
  activeEdgeIds,
  selectedEntityId,
  hasFailure,
  onSelectEntity,
}: {
  scene: SimulationScene;
  activeEntityIds: string[];
  activeEdgeIds: string[];
  selectedEntityId: string | null;
  hasFailure: boolean;
  onSelectEntity: (entityId: string) => void;
}) {
  const activeSet = new Set(activeEntityIds);
  const activeEdgeSet = new Set(activeEdgeIds);
  const entityMap = new Map(scene.entities.map((e) => [e.id, e]));

  return (
    <div className="relative w-full overflow-hidden bg-bg">
      {/* Subtle grid background */}
      <svg
        viewBox="0 0 1000 380"
        className="h-[320px] w-full select-none sm:h-[380px]"
        role="img"
        aria-label={`${scene.title} interactive 2D simulation canvas (${scene.mode} mode)`}
      >
        <defs>
          <pattern
            id="sim-grid"
            width="28"
            height="28"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M 28 0 L 0 0 0 28"
              fill="none"
              stroke="currentColor"
              strokeOpacity="0.08"
              strokeWidth="1"
            />
          </pattern>
          <marker
            id="sim-arrow"
            viewBox="0 0 10 10"
            refX="9"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
          >
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#64748b" />
          </marker>
        </defs>

        <rect width="1000" height="380" fill="url(#sim-grid)" />

        {/* Sequence swimlanes background when mode === 'sequence' */}
        {scene.mode === 'sequence' &&
          scene.entities.map((entity) => (
            <line
              key={`lane-${entity.id}`}
              x1={entity.x}
              y1={entity.y + 34}
              x2={entity.x}
              y2={350}
              stroke="#94a3b8"
              strokeDasharray="6 6"
              strokeOpacity="0.55"
              strokeWidth="1.5"
            />
          ))}

        {/* Edges & traveling animated packets */}
        {scene.edges.map((edge, idx) => {
          const src = entityMap.get(edge.source);
          const tgt = entityMap.get(edge.target);
          if (!src || !tgt) return null;

          const active = activeEdgeSet.has(edge.id);
          const yOffset = scene.mode === 'sequence' ? 95 + idx * 52 : 0;
          const x1 = src.x;
          const y1 = scene.mode === 'sequence' ? yOffset : src.y;
          const x2 = tgt.x;
          const y2 = scene.mode === 'sequence' ? yOffset : tgt.y;
          const stroke = edgeStroke(edge.kind, active);

          return (
            <g key={edge.id}>
              <line
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke={stroke}
                strokeWidth={active ? 3.2 : 1.8}
                strokeDasharray={edge.kind === 'async' ? '7 5' : undefined}
                markerEnd="url(#sim-arrow)"
              />
              {edge.label && (
                <text
                  x={(x1 + x2) / 2}
                  y={(y1 + y2) / 2 - 10}
                  textAnchor="middle"
                  className="fill-fg-secondary text-[11px] font-semibold"
                >
                  {edge.label}
                </text>
              )}
              {active && (
                <motion.circle
                  r={6.5}
                  fill={hasFailure ? '#dc2626' : stroke}
                  initial={{ cx: x1, cy: y1 }}
                  animate={{ cx: x2, cy: y2 }}
                  transition={{
                    duration: 1.15,
                    repeat: Infinity,
                    ease: 'easeInOut',
                  }}
                />
              )}
            </g>
          );
        })}

        {/* Entities (clickable 2D cards) */}
        {scene.entities.map((entity) => {
          const isActive = activeSet.has(entity.id);
          const isSelected = selectedEntityId === entity.id;
          const accent = hasFailure && isActive ? '#dc2626' : KIND_COLOR[entity.kind];
          const w = 164;
          const h = 64;

          return (
            <motion.g
              key={entity.id}
              transform={`translate(${entity.x - w / 2}, ${entity.y - h / 2})`}
              initial={false}
              animate={{
                scale: isActive ? 1.05 : 1,
              }}
              transition={{ duration: 0.2 }}
              style={{ transformOrigin: `${entity.x}px ${entity.y}px`, cursor: 'pointer' }}
              onClick={() => onSelectEntity(entity.id)}
              role="button"
              tabIndex={0}
              aria-label={`Inspect ${entity.label}`}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onSelectEntity(entity.id);
                }
              }}
            >
              <rect
                width={w}
                height={h}
                rx={11}
                className="fill-surface"
                stroke={isActive || isSelected ? accent : '#94a3b8'}
                strokeWidth={isActive ? 2.8 : isSelected ? 2.4 : 1.4}
              />
              <rect x={0} y={0} width={7} height={h} rx={4} fill={accent} />
              <text
                x={18}
                y={27}
                className="fill-fg text-[12px] font-bold"
              >
                {entity.label}
              </text>
              {entity.subtitle && (
                <text
                  x={18}
                  y={45}
                  className="fill-fg-muted text-[10px]"
                >
                  {entity.subtitle}
                </text>
              )}
            </motion.g>
          );
        })}
      </svg>
    </div>
  );
}
