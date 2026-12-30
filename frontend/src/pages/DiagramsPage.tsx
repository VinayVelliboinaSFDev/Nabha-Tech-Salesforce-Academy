import { useState } from 'react';
import { DEMO_DIAGRAMS } from '../diagrams/definitions';
import { DiagramPlayer } from '../diagrams/DiagramPlayer';
import { SIMULATION_SCENES } from '../simulations/scenes';
import { SimulationRunner } from '../simulations/SimulationRunner';
import { Badge, Button } from '../components/ui';

export function DiagramsPage() {
  const [viewMode, setViewMode] = useState<'simulations' | 'flow'>('simulations');
  const [selectedSceneId, setSelectedSceneId] = useState(SIMULATION_SCENES[0].id);
  const [selectedFlowId, setSelectedFlowId] = useState(DEMO_DIAGRAMS[0].id);

  const selectedScene =
    SIMULATION_SCENES.find((s) => s.id === selectedSceneId) ?? SIMULATION_SCENES[0];
  const selectedFlow =
    DEMO_DIAGRAMS.find((d) => d.id === selectedFlowId) ?? DEMO_DIAGRAMS[0];

  return (
    <div className="mx-auto max-w-[1440px] space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <p className="m-0 text-xs font-bold uppercase tracking-wider text-nabha-blue dark:text-nabha-cyan">
            Interactive 2D Simulation &amp; Animation Engine · V1.4 (v2.0 Schema)
          </p>
          <h1 className="m-0 text-2xl font-bold tracking-tight text-fg sm:text-3xl">
            Interactive 2D Simulations
          </h1>
          <p className="m-0 text-sm text-fg-secondary">
            Schema-driven 6-mode runner with synchronized 2D stage, governor-limit
            HUD, What-If controls, Failure Paths, Interview Mode, and Monaco code sync.
          </p>
        </div>

        <div
          role="group"
          aria-label="Simulation engine view"
          className="flex gap-1 rounded-[var(--radius-control)] border border-border bg-surface p-1"
        >
          <Button
            variant={viewMode === 'simulations' ? 'primary' : 'ghost'}
            size="sm"
            aria-pressed={viewMode === 'simulations'}
            onClick={() => setViewMode('simulations')}
          >
            2D Simulation Engine
          </Button>
          <Button
            variant={viewMode === 'flow' ? 'primary' : 'ghost'}
            size="sm"
            aria-pressed={viewMode === 'flow'}
            onClick={() => setViewMode('flow')}
          >
            Node-Flow Helper
          </Button>
        </div>
      </div>

      {viewMode === 'simulations' ? (
        <>
          <div
            role="tablist"
            aria-label="Select a 2D simulation scene"
            className="flex flex-wrap gap-2"
          >
            {SIMULATION_SCENES.map((scene) => {
              const active = scene.id === selectedScene.id;
              return (
                <Button
                  key={scene.id}
                  role="tab"
                  aria-selected={active}
                  variant={active ? 'primary' : 'secondary'}
                  size="sm"
                  onClick={() => setSelectedSceneId(scene.id)}
                >
                  <span>{scene.title}</span>
                  <Badge variant={active ? 'neutral' : 'info'}>
                    {scene.mode}
                  </Badge>
                </Button>
              );
            })}
          </div>
          <SimulationRunner scene={selectedScene} />
        </>
      ) : (
        <>
          <div
            role="tablist"
            aria-label="Select a node-based flow diagram"
            className="flex flex-wrap gap-2"
          >
            {DEMO_DIAGRAMS.map((diagram) => {
              const active = diagram.id === selectedFlow.id;
              return (
                <Button
                  key={diagram.id}
                  role="tab"
                  aria-selected={active}
                  variant={active ? 'primary' : 'secondary'}
                  size="sm"
                  onClick={() => setSelectedFlowId(diagram.id)}
                >
                  {diagram.title}
                </Button>
              );
            })}
          </div>
          <DiagramPlayer definition={selectedFlow} />
        </>
      )}
    </div>
  );
}
