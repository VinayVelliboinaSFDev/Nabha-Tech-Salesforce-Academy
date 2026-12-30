import { useEffect, useMemo, useReducer, type KeyboardEvent } from 'react';
import {
  Background,
  Controls,
  MarkerType,
  ReactFlow,
  type Edge,
  type Node,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { MotionConfig } from 'framer-motion';
import {
  ExternalLink,
  Info,
  Pause,
  Play,
  RotateCcw,
  SkipBack,
  SkipForward,
} from 'lucide-react';
import {
  createInitialEngineState,
  diagramEngineReducer,
  getStepIntervalMs,
  PLAYBACK_SPEEDS,
  type PlaybackSpeed,
} from './engine';
import { DiagramNodeCard } from './DiagramNodeCard';
import { validateDiagramDefinition, type DiagramDefinition } from './schema';
import {
  Alert,
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '../components/ui';

const nodeTypes = {
  academyNode: DiagramNodeCard,
};

function strokeForEdge(kind: string, isActive: boolean): string {
  if (kind === 'error') return isActive ? '#dc2626' : '#f87171';
  if (kind === 'async') return isActive ? '#6366f1' : '#818cf8';
  if (kind === 'data') return isActive ? '#1689e8' : '#38bdf8';
  return isActive ? '#102b4e' : '#94a3b8';
}

export function DiagramPlayer({
  definition,
}: {
  definition: DiagramDefinition;
}) {
  const validation = useMemo(
    () => validateDiagramDefinition(definition),
    [definition],
  );

  const [state, dispatch] = useReducer(
    diagramEngineReducer,
    definition.steps.length,
    createInitialEngineState,
  );

  useEffect(() => {
    dispatch({
      type: 'RESET_FOR_DIAGRAM',
      totalSteps: definition.steps.length,
    });
  }, [definition.id, definition.steps.length]);

  useEffect(() => {
    if (!state.isPlaying) return;
    const timer = window.setInterval(() => {
      dispatch({ type: 'NEXT' });
    }, getStepIntervalMs(state.speed));
    return () => window.clearInterval(timer);
  }, [state.isPlaying, state.speed]);

  const activeStep = definition.steps[state.stepIndex] ?? definition.steps[0];
  const selectedNode = definition.nodes.find(
    (node) => node.id === state.selectedNodeId,
  );
  const selectedEdge = definition.edges.find(
    (edge) => edge.id === state.selectedEdgeId,
  );

  const nodes: Node[] = useMemo(() => {
    const activeSet = new Set(activeStep?.activeNodeIds ?? []);
    const errorSet = new Set(activeStep?.errorNodeIds ?? []);
    return definition.nodes.map((node) => ({
      id: node.id,
      type: 'academyNode',
      position: node.position,
      data: {
        label: node.label,
        subtitle: node.subtitle,
        category: node.category,
        isActive: activeSet.has(node.id),
        isError: errorSet.has(node.id),
        isSelected: state.selectedNodeId === node.id,
      },
    }));
  }, [definition.nodes, activeStep, state.selectedNodeId]);

  const edges: Edge[] = useMemo(() => {
    const activeEdgeSet = new Set(activeStep?.activeEdgeIds ?? []);
    return definition.edges.map((edge) => {
      const isActive = activeEdgeSet.has(edge.id);
      const stroke = strokeForEdge(edge.kind, isActive);
      return {
        id: edge.id,
        source: edge.source,
        target: edge.target,
        label: edge.label,
        animated: isActive,
        style: {
          stroke,
          strokeWidth: isActive ? 3 : 1.75,
        },
        labelStyle: {
          fontSize: 11,
          fontWeight: isActive ? 700 : 500,
        },
        markerEnd: {
          type: MarkerType.ArrowClosed,
          color: stroke,
        },
      };
    });
  }, [definition.edges, activeStep]);

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.target instanceof HTMLSelectElement) return;
    if (event.key === ' ') {
      event.preventDefault();
      dispatch({ type: 'TOGGLE_PLAY' });
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      dispatch({ type: 'NEXT' });
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      dispatch({ type: 'PREVIOUS' });
    } else if (event.key === 'r' || event.key === 'R') {
      event.preventDefault();
      dispatch({ type: 'RESTART' });
    }
  };

  if (!validation.valid) {
    return (
      <Alert variant="error" className="space-y-1">
        <p className="m-0 font-semibold">Invalid diagram definition</p>
        <ul className="m-0 list-disc pl-5 text-xs">
          {validation.errors.map((err, i) => (
            <li key={i}>{err}</li>
          ))}
        </ul>
      </Alert>
    );
  }

  return (
    <MotionConfig reducedMotion="user">
      <div
        tabIndex={0}
        onKeyDown={handleKeyDown}
        aria-label={`${definition.title} interactive diagram. Use Space to play or pause, Left and Right arrows to step, R to restart.`}
        className="space-y-4 rounded-[var(--radius-card)] focus-visible:outline-3 focus-visible:outline-focus"
      >
        {/* Header & teaching-model notice */}
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="info">{definition.category}</Badge>
              {definition.isTeachingModel && (
                <Badge variant="warning">Simplified Teaching Model</Badge>
              )}
            </div>
            <h2 className="m-0 text-xl font-bold tracking-tight text-fg sm:text-2xl">
              {definition.title}
            </h2>
            <p className="m-0 text-sm text-fg-secondary">{definition.subtitle}</p>
          </div>
          <div
            role="group"
            aria-label="Explanation depth"
            className="flex items-center gap-1 rounded-[var(--radius-control)] border border-border bg-surface p-1"
          >
            <Button
              variant={state.explanationMode === 'beginner' ? 'primary' : 'ghost'}
              size="sm"
              aria-pressed={state.explanationMode === 'beginner'}
              onClick={() => dispatch({ type: 'SET_MODE', mode: 'beginner' })}
            >
              Beginner
            </Button>
            <Button
              variant={state.explanationMode === 'advanced' ? 'primary' : 'ghost'}
              size="sm"
              aria-pressed={state.explanationMode === 'advanced'}
              onClick={() => dispatch({ type: 'SET_MODE', mode: 'advanced' })}
            >
              Advanced
            </Button>
          </div>
        </div>

        <Alert variant="info" className="flex items-start gap-2 text-xs">
          <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{definition.simplificationNote}</span>
        </Alert>

        {/* Main canvas + Inspector */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <Card className="overflow-hidden lg:col-span-8">
            <div className="h-[420px] w-full bg-bg sm:h-[460px]">
              <ReactFlow
                key={definition.id}
                nodes={nodes}
                edges={edges}
                nodeTypes={nodeTypes}
                fitView
                fitViewOptions={{ padding: 0.2 }}
                nodesDraggable={false}
                nodesConnectable={false}
                onNodeClick={(_evt, node) =>
                  dispatch({ type: 'SELECT_NODE', nodeId: node.id })
                }
                onEdgeClick={(_evt, edge) =>
                  dispatch({ type: 'SELECT_EDGE', edgeId: edge.id })
                }
                onPaneClick={() => dispatch({ type: 'SELECT_NODE', nodeId: null })}
                proOptions={{ hideAttribution: true }}
              >
                <Background gap={20} size={1} />
                <Controls showInteractive={false} />
              </ReactFlow>
            </div>

            {/* Playback control bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border bg-surface px-4 py-3">
              <div className="flex flex-wrap items-center gap-1.5">
                <Button
                  variant="secondary"
                  size="sm"
                  aria-label="Restart diagram"
                  onClick={() => dispatch({ type: 'RESTART' })}
                >
                  <RotateCcw className="h-4 w-4" aria-hidden="true" />
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  aria-label="Previous step"
                  disabled={state.stepIndex <= 0}
                  onClick={() => dispatch({ type: 'PREVIOUS' })}
                >
                  <SkipBack className="h-4 w-4" aria-hidden="true" />
                </Button>
                <Button
                  size="sm"
                  aria-label={state.isPlaying ? 'Pause playback' : 'Play diagram'}
                  onClick={() => dispatch({ type: 'TOGGLE_PLAY' })}
                >
                  {state.isPlaying ? (
                    <>
                      <Pause className="h-4 w-4" aria-hidden="true" />
                      Pause
                    </>
                  ) : (
                    <>
                      <Play className="h-4 w-4" aria-hidden="true" />
                      Play
                    </>
                  )}
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  aria-label="Next step"
                  disabled={state.stepIndex >= definition.steps.length - 1}
                  onClick={() => dispatch({ type: 'NEXT' })}
                >
                  <SkipForward className="h-4 w-4" aria-hidden="true" />
                </Button>
              </div>

              <div className="flex items-center gap-3 text-xs text-fg-secondary">
                <span className="font-semibold">
                  Step {state.stepIndex + 1} / {definition.steps.length}
                </span>
                <label className="flex items-center gap-1.5">
                  <span>Speed</span>
                  <select
                    aria-label="Playback speed"
                    value={state.speed}
                    onChange={(e) =>
                      dispatch({
                        type: 'SET_SPEED',
                        speed: Number(e.target.value) as PlaybackSpeed,
                      })
                    }
                    className="rounded border border-border-strong bg-surface px-1.5 py-1 text-xs text-fg"
                  >
                    {PLAYBACK_SPEEDS.map((speed) => (
                      <option key={speed} value={speed}>
                        {speed}x
                      </option>
                    ))}
                  </select>
                </label>
              </div>
            </div>
          </Card>

          {/* Right Inspector */}
          <Card className="flex flex-col lg:col-span-4" aria-live="polite">
            <CardHeader className="py-3">
              <CardTitle className="text-base">
                {selectedNode
                  ? 'Node Inspector'
                  : selectedEdge
                    ? 'Edge Inspector'
                    : `Step ${activeStep.order}: ${activeStep.title}`}
              </CardTitle>
            </CardHeader>
            <CardContent className="flex-1 space-y-4 text-sm">
              {selectedNode ? (
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-bold text-fg">{selectedNode.label}</span>
                    <Badge variant="neutral">{selectedNode.category}</Badge>
                  </div>
                  <p className="m-0 text-fg-secondary">
                    {state.explanationMode === 'beginner'
                      ? selectedNode.beginnerDescription
                      : selectedNode.advancedDescription}
                  </p>
                  {selectedNode.limitsNote && (
                    <Alert variant="warn" className="text-xs">
                      <strong>Limits:</strong> {selectedNode.limitsNote}
                    </Alert>
                  )}
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => dispatch({ type: 'SELECT_NODE', nodeId: null })}
                  >
                    Back to current step
                  </Button>
                </div>
              ) : selectedEdge ? (
                <div className="space-y-2">
                  <p className="m-0 font-semibold text-fg">
                    {selectedEdge.label ?? 'Transition'}
                  </p>
                  <p className="m-0 text-xs text-fg-secondary">
                    {selectedEdge.source} → {selectedEdge.target} ({selectedEdge.kind})
                  </p>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => dispatch({ type: 'SELECT_EDGE', edgeId: null })}
                  >
                    Back to current step
                  </Button>
                </div>
              ) : (
                <div className="space-y-3">
                  {activeStep.transactionPhase && (
                    <Badge
                      variant={
                        activeStep.errorNodeIds?.length ? 'error' : 'info'
                      }
                    >
                      {activeStep.transactionPhase}
                    </Badge>
                  )}
                  <p className="m-0 leading-relaxed text-fg-secondary">
                    {state.explanationMode === 'beginner'
                      ? activeStep.beginnerExplanation
                      : activeStep.advancedExplanation}
                  </p>
                  {activeStep.dataLabel && (
                    <div className="rounded-[var(--radius-control)] border border-border bg-surface-subtle/40 px-3 py-2 text-xs">
                      <span className="font-semibold text-fg">Data flow:</span>{' '}
                      <span className="text-fg-secondary">{activeStep.dataLabel}</span>
                    </div>
                  )}
                </div>
              )}

              {/* Step jump timeline */}
              <div className="space-y-1.5 border-t border-border pt-3">
                <p className="m-0 text-xs font-bold uppercase tracking-wide text-fg-muted">
                  Execution Timeline
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {definition.steps.map((step, index) => (
                    <button
                      key={step.id}
                      type="button"
                      onClick={() => dispatch({ type: 'JUMP_TO_STEP', index })}
                      aria-current={index === state.stepIndex ? 'step' : undefined}
                      className={`h-7 min-w-7 cursor-pointer rounded px-2 text-xs font-semibold transition-colors ${
                        index === state.stepIndex
                          ? 'bg-nabha-blue text-white dark:bg-nabha-cyan dark:text-nabha-navy'
                          : 'border border-border bg-surface text-fg-secondary hover:bg-surface-subtle'
                      }`}
                    >
                      {step.order}
                    </button>
                  ))}
                </div>
              </div>

              {/* Official references */}
              <div className="space-y-1 border-t border-border pt-3">
                <p className="m-0 text-xs font-bold uppercase tracking-wide text-fg-muted">
                  Official Reference
                </p>
                {definition.references.map((ref) => (
                  <a
                    key={ref.url}
                    href={ref.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-medium text-nabha-blue hover:underline dark:text-nabha-cyan"
                  >
                    {ref.label}
                    <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
                  </a>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        <p className="m-0 text-xs text-fg-muted">
          Keyboard shortcuts (when diagram is focused): <code>Space</code>{' '}
          Play/Pause · <code>←</code>/<code>→</code> Step · <code>R</code>{' '}
          Restart. Reduced-motion preferences are respected automatically.
        </p>
      </div>
    </MotionConfig>
  );
}
