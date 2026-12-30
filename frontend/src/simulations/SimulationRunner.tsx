import {
  lazy,
  Suspense,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
  type KeyboardEvent,
} from 'react';
import Editor, { type OnMount } from '@monaco-editor/react';
import { MotionConfig } from 'framer-motion';
import {
  AlertTriangle,
  Box,
  ExternalLink,
  Eye,
  HelpCircle,
  Layers,
  Pause,
  Play,
  RotateCcw,
  SkipBack,
  SkipForward,
  Sliders,
} from 'lucide-react';
import { useTheme } from '../app/ThemeContext';
import {
  computeEffectiveTelemetry,
  createInitialRunnerState,
  getSimIntervalMs,
  SIM_SPEEDS,
  simulationRunnerReducer,
  type SimSpeed,
} from './engine';
import { validateSimulationScene, type SimulationScene } from './schema';
import { SimulationStage2D } from './SimulationStage2D';
import { TelemetryHud } from './TelemetryHud';
import {
  Alert,
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Skeleton,
} from '../components/ui';

const LazySimulationStage3D = lazy(() =>
  import('./SimulationStage3D').then((m) => ({
    default: m.SimulationStage3D,
  })),
);

type MonacoEditorInstance = Parameters<OnMount>[0];

export function SimulationRunner({ scene }: { scene: SimulationScene }) {
  const { theme } = useTheme();
  const [stageMode, setStageMode] = useState<'2d' | '3d'>('2d');
  const validation = useMemo(() => validateSimulationScene(scene), [scene]);

  const [state, dispatch] = useReducer(
    simulationRunnerReducer,
    scene,
    createInitialRunnerState,
  );

  const editorRef = useRef<MonacoEditorInstance | null>(null);
  const decorationsRef = useRef<string[]>([]);

  useEffect(() => {
    dispatch({ type: 'LOAD_SCENE', scene });
  }, [scene]);

  useEffect(() => {
    if (!state.isPlaying) return;
    const timer = window.setInterval(() => {
      dispatch({ type: 'NEXT' });
    }, getSimIntervalMs(state.speed));
    return () => window.clearInterval(timer);
  }, [state.isPlaying, state.speed]);

  const activeStep = scene.steps[state.stepIndex] ?? scene.steps[0];
  const activeFailure =
    scene.failureBranches.find((b) => b.id === state.activeFailureId) ?? null;
  const isFailureTriggered = Boolean(
    activeFailure && activeFailure.triggerStepId === activeStep.id,
  );
  const telemetry = computeEffectiveTelemetry(
    activeStep,
    state.params,
    activeFailure,
  );
  const selectedEntity = scene.entities.find(
    (e) => e.id === state.selectedEntityId,
  );

  useEffect(() => {
    const editor = editorRef.current;
    if (!editor) return;
    const lines = activeStep.codeLines ?? [];
    if (lines.length === 0) {
      decorationsRef.current = editor.deltaDecorations(decorationsRef.current, []);
      return;
    }
    const startLine = Math.min(...lines);
    const endLine = Math.max(...lines);
    decorationsRef.current = editor.deltaDecorations(decorationsRef.current, [
      {
        range: {
          startLineNumber: startLine,
          startColumn: 1,
          endLineNumber: endLine,
          endColumn: 1,
        },
        options: {
          isWholeLine: true,
          className: isFailureTriggered
            ? 'sim-code-line-error'
            : 'sim-code-line-active',
        },
      },
    ]);
    editor.revealLineInCenterIfOutsideViewport(startLine);
  }, [activeStep, isFailureTriggered]);

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (
      event.target instanceof HTMLInputElement ||
      event.target instanceof HTMLSelectElement ||
      event.target instanceof HTMLTextAreaElement
    ) {
      return;
    }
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
      dispatch({ type: 'REPLAY' });
    }
  };

  if (!validation.valid) {
    return (
      <Alert variant="error" className="space-y-1">
        <p className="m-0 font-semibold">Invalid SimulationScene (v2.0)</p>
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
        aria-label={`${scene.title} interactive 2D simulation. Space plays or pauses, Left and Right arrows step, R replays.`}
        className="space-y-4 rounded-[var(--radius-card)] focus-visible:outline-3 focus-visible:outline-focus"
      >
        {/* Top bar */}
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="info">{scene.mode}</Badge>
              <Badge variant="neutral">{scene.category}</Badge>
              {scene.isTeachingModel && (
                <Badge variant="warning">Simplified Teaching Model</Badge>
              )}
            </div>
            <h2 className="m-0 text-xl font-bold tracking-tight text-fg sm:text-2xl">
              {scene.title}
            </h2>
            <p className="m-0 text-sm text-fg-secondary">{scene.subtitle}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div
              role="group"
              aria-label="Stage renderer"
              className="flex items-center gap-1 rounded-[var(--radius-control)] border border-border bg-surface p-0.5"
            >
              <Button
                variant={stageMode === '2d' ? 'primary' : 'ghost'}
                size="sm"
                aria-pressed={stageMode === '2d'}
                onClick={() => setStageMode('2d')}
              >
                <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                2D
              </Button>
              <Button
                variant={stageMode === '3d' ? 'primary' : 'ghost'}
                size="sm"
                aria-pressed={stageMode === '3d'}
                onClick={() => setStageMode('3d')}
              >
                <Box className="h-3.5 w-3.5" aria-hidden="true" />
                3D
              </Button>
            </div>

            <Button
              variant={state.interviewMode ? 'primary' : 'secondary'}
              size="sm"
              aria-pressed={state.interviewMode}
              onClick={() => dispatch({ type: 'TOGGLE_INTERVIEW' })}
            >
              <HelpCircle className="h-4 w-4" aria-hidden="true" />
              Interview Mode
            </Button>

            <div
              role="group"
              aria-label="Explanation depth"
              className="flex items-center gap-1 rounded-[var(--radius-control)] border border-border bg-surface p-0.5"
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
        </div>

        {/* Interactive What-If controls & Break-It Failure Toggle */}
        {(scene.params.length > 0 || scene.failureBranches.length > 0) && (
          <Card>
            <CardContent className="flex flex-wrap items-center gap-5 py-3">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-fg-muted">
                <Sliders className="h-3.5 w-3.5" aria-hidden="true" />
                What-If Controls
              </span>

              {scene.params.map((param) => {
                const value = state.params[param.id];
                if (param.kind === 'slider') {
                  return (
                    <label
                      key={param.id}
                      className="flex items-center gap-2 text-xs font-medium text-fg"
                      title={param.affectsDescription}
                    >
                      <span>{param.label}:</span>
                      <input
                        type="range"
                        min={param.min ?? 1}
                        max={param.max ?? 100}
                        step={param.step ?? 1}
                        value={typeof value === 'number' ? value : 0}
                        onChange={(e) =>
                          dispatch({
                            type: 'SET_PARAM',
                            id: param.id,
                            value: Number(e.target.value),
                          })
                        }
                      />
                      <span className="font-bold text-nabha-blue dark:text-nabha-cyan">
                        {String(value)}
                      </span>
                    </label>
                  );
                }

                if (param.kind === 'toggle') {
                  return (
                    <label
                      key={param.id}
                      className="flex cursor-pointer items-center gap-2 text-xs font-medium text-fg"
                      title={param.affectsDescription}
                    >
                      <input
                        type="checkbox"
                        checked={value === true}
                        onChange={(e) =>
                          dispatch({
                            type: 'SET_PARAM',
                            id: param.id,
                            value: e.target.checked,
                          })
                        }
                      />
                      <span>{param.label}</span>
                    </label>
                  );
                }

                return null;
              })}

              {scene.failureBranches.length > 0 && (
                <div className="ml-auto flex flex-wrap items-center gap-2">
                  <Button
                    variant={!state.activeFailureId ? 'secondary' : 'ghost'}
                    size="sm"
                    onClick={() =>
                      dispatch({ type: 'SET_FAILURE', failureId: null })
                    }
                  >
                    Happy Path
                  </Button>
                  {scene.failureBranches.map((branch) => {
                    const active = state.activeFailureId === branch.id;
                    return (
                      <Button
                        key={branch.id}
                        variant={active ? 'primary' : 'secondary'}
                        size="sm"
                        className={
                          active
                            ? '!border-red-600 !bg-red-600 !text-white hover:!bg-red-700'
                            : ''
                        }
                        onClick={() => {
                          dispatch({
                            type: 'SET_FAILURE',
                            failureId: active ? null : branch.id,
                          });
                          const targetIdx = scene.steps.findIndex(
                            (s) => s.id === branch.triggerStepId,
                          );
                          if (targetIdx >= 0) {
                            dispatch({ type: 'JUMP', index: targetIdx });
                          }
                        }}
                      >
                        <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                        Break It: {branch.label}
                      </Button>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* 3 Synchronized Panels */}
        <div
          className={`grid grid-cols-1 gap-4 ${
            scene.codeSnippet ? 'xl:grid-cols-12' : 'lg:grid-cols-12'
          }`}
        >
          {/* Panel 1: Interactive 2D Stage + Controls + Telemetry HUD */}
          <Card
            className={`overflow-hidden ${
              scene.codeSnippet ? 'xl:col-span-5' : 'lg:col-span-8'
            }`}
          >
            {stageMode === '3d' ? (
              <Suspense
                fallback={
                  <div className="p-6">
                    <Skeleton className="h-[340px] w-full" />
                  </div>
                }
              >
                <LazySimulationStage3D
                  scene={scene}
                  activeEntityIds={activeStep.activeEntityIds}
                  activeEdgeIds={activeStep.activeEdgeIds}
                  selectedEntityId={state.selectedEntityId}
                  hasFailure={isFailureTriggered}
                  onSelectEntity={(entityId) =>
                    dispatch({
                      type: 'SELECT_ENTITY',
                      entityId: entityId || null,
                    })
                  }
                />
              </Suspense>
            ) : (
              <SimulationStage2D
                scene={scene}
                activeEntityIds={activeStep.activeEntityIds}
                activeEdgeIds={activeStep.activeEdgeIds}
                selectedEntityId={state.selectedEntityId}
                hasFailure={isFailureTriggered}
                onSelectEntity={(entityId) =>
                  dispatch({ type: 'SELECT_ENTITY', entityId })
                }
              />
            )}

            {/* Playback Controls */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border bg-surface px-4 py-2.5">
              <div className="flex items-center gap-1">
                <Button
                  variant="secondary"
                  size="sm"
                  aria-label="Replay simulation"
                  onClick={() => dispatch({ type: 'REPLAY' })}
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  aria-label="Previous step"
                  disabled={state.stepIndex <= 0}
                  onClick={() => dispatch({ type: 'PREVIOUS' })}
                >
                  <SkipBack className="h-3.5 w-3.5" aria-hidden="true" />
                </Button>
                <Button
                  size="sm"
                  aria-label={state.isPlaying ? 'Pause' : 'Play'}
                  onClick={() => dispatch({ type: 'TOGGLE_PLAY' })}
                >
                  {state.isPlaying ? (
                    <>
                      <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                      Pause
                    </>
                  ) : (
                    <>
                      <Play className="h-3.5 w-3.5" aria-hidden="true" />
                      Play
                    </>
                  )}
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  aria-label="Next step"
                  disabled={state.stepIndex >= scene.steps.length - 1}
                  onClick={() => dispatch({ type: 'NEXT' })}
                >
                  <SkipForward className="h-3.5 w-3.5" aria-hidden="true" />
                </Button>
              </div>
              <div className="flex items-center gap-2 text-xs text-fg-secondary">
                <span className="font-semibold">
                  {state.stepIndex + 1}/{scene.steps.length}
                </span>
                <select
                  aria-label="Simulation speed"
                  value={state.speed}
                  onChange={(e) =>
                    dispatch({
                      type: 'SET_SPEED',
                      speed: Number(e.target.value) as SimSpeed,
                    })
                  }
                  className="rounded border border-border-strong bg-surface px-1.5 py-1 text-xs text-fg"
                >
                  {SIM_SPEEDS.map((s) => (
                    <option key={s} value={s}>
                      {s}x
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <TelemetryHud telemetry={telemetry} />
          </Card>

          {/* Panel 2: Explanation / Entity Inspector / Interview Mode */}
          <Card
            aria-live="polite"
            className={`flex flex-col ${
              scene.codeSnippet ? 'xl:col-span-3' : 'lg:col-span-4'
            }`}
          >
            <CardHeader className="py-3">
              <CardTitle className="text-sm">
                {selectedEntity
                  ? `Inspector: ${selectedEntity.label}`
                  : `Step ${activeStep.order}: ${activeStep.title}`}
              </CardTitle>
            </CardHeader>
            <CardContent className="flex-1 space-y-3 p-4 text-xs sm:text-sm">
              {selectedEntity ? (
                <div className="space-y-2">
                  <Badge variant="neutral">{selectedEntity.kind}</Badge>
                  <p className="m-0 text-fg-secondary">{selectedEntity.details}</p>
                  {selectedEntity.limitsNote && (
                    <Alert variant="warn" className="text-xs">
                      {selectedEntity.limitsNote}
                    </Alert>
                  )}
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() =>
                      dispatch({ type: 'SELECT_ENTITY', entityId: null })
                    }
                  >
                    Back to step explanation
                  </Button>
                </div>
              ) : isFailureTriggered && activeFailure ? (
                <Alert variant="error" className="space-y-1 text-xs">
                  <p className="m-0 font-bold">{activeFailure.errorType}</p>
                  <p className="m-0">
                    {state.explanationMode === 'beginner'
                      ? activeFailure.explanationBeginner
                      : activeFailure.explanationAdvanced}
                  </p>
                </Alert>
              ) : state.interviewMode && !state.interviewRevealed ? (
                <div className="space-y-3">
                  <Alert variant="info" className="text-xs">
                    <p className="m-0 font-semibold">Predict before revealing</p>
                    <p className="m-0 mt-1">
                      {activeStep.interviewPrompt?.question ??
                        `What happens during step ${activeStep.order} ("${activeStep.title}") and how do governor limits change?`}
                    </p>
                  </Alert>
                  <Button
                    size="sm"
                    className="w-full"
                    onClick={() => dispatch({ type: 'REVEAL_INTERVIEW' })}
                  >
                    <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                    Reveal explanation
                  </Button>
                </div>
              ) : (
                <div className="space-y-3">
                  <p className="m-0 leading-relaxed text-fg-secondary">
                    {state.explanationMode === 'beginner'
                      ? activeStep.beginnerExplanation
                      : activeStep.advancedExplanation}
                  </p>
                  {activeStep.packetPayload && (
                    <div className="space-y-1">
                      <span className="text-[11px] font-bold uppercase tracking-wide text-fg-muted">
                        Inspectable Payload (JSON)
                      </span>
                      <pre className="m-0 overflow-x-auto rounded bg-slate-950 p-2.5 text-[11px] text-sky-200">
                        {JSON.stringify(activeStep.packetPayload, null, 2)}
                      </pre>
                    </div>
                  )}
                  {activeStep.variables && (
                    <div className="space-y-1">
                      <span className="text-[11px] font-bold uppercase tracking-wide text-fg-muted">
                        Runtime Variables
                      </span>
                      <div className="grid grid-cols-1 gap-1 rounded border border-border bg-surface-subtle/30 p-2 text-[11px]">
                        {Object.entries(activeStep.variables).map(([k, v]) => (
                          <div key={k} className="flex justify-between gap-2">
                            <code className="text-fg-muted">{k}</code>
                            <code className="font-semibold text-fg">{v}</code>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              <div className="space-y-1.5 border-t border-border pt-3">
                <p className="m-0 text-[11px] font-bold uppercase tracking-wide text-fg-muted">
                  Step Timeline
                </p>
                <div className="flex flex-wrap gap-1">
                  {scene.steps.map((s, idx) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => dispatch({ type: 'JUMP', index: idx })}
                      aria-current={idx === state.stepIndex ? 'step' : undefined}
                      className={`h-6 min-w-6 cursor-pointer rounded px-1.5 text-xs font-semibold ${
                        idx === state.stepIndex
                          ? 'bg-nabha-blue text-white dark:bg-nabha-cyan dark:text-nabha-navy'
                          : 'border border-border bg-surface text-fg-secondary hover:bg-surface-subtle'
                      }`}
                    >
                      {s.order}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1 border-t border-border pt-2">
                {scene.references.map((ref) => (
                  <a
                    key={ref.url}
                    href={ref.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-[11px] font-medium text-nabha-blue hover:underline dark:text-nabha-cyan"
                  >
                    {ref.label}
                    <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
                  </a>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Panel 3: Synchronized Monaco Code Editor */}
          {scene.codeSnippet && (
            <Card className="flex flex-col overflow-hidden xl:col-span-4">
              <div className="flex items-center justify-between border-b border-border bg-surface-subtle/60 px-3 py-2 text-xs">
                <span className="font-semibold text-fg">
                  {scene.codeSnippet.filename}
                </span>
                <Badge variant="neutral">{scene.codeSnippet.language}</Badge>
              </div>
              <div className="h-[360px] w-full flex-1 xl:h-auto xl:min-h-[420px]">
                <Editor
                  height="100%"
                  defaultLanguage={scene.codeSnippet.language === 'apex' ? 'java' : scene.codeSnippet.language}
                  value={scene.codeSnippet.source}
                  theme={theme === 'dark' ? 'vs-dark' : 'light'}
                  options={{
                    readOnly: true,
                    minimap: { enabled: false },
                    fontSize: 12,
                    lineNumbers: 'on',
                    scrollBeyondLastLine: false,
                    wordWrap: 'on',
                    automaticLayout: true,
                  }}
                  onMount={(editor) => {
                    editorRef.current = editor;
                  }}
                />
              </div>
            </Card>
          )}
        </div>

        <p className="m-0 text-xs text-fg-muted">
          {scene.simplificationNote} · Keyboard: <code>Space</code> Play/Pause ·{' '}
          <code>←</code>/<code>→</code> Step · <code>R</code> Replay ·{' '}
          Reduced-motion respected automatically.
        </p>
      </div>
    </MotionConfig>
  );
}
