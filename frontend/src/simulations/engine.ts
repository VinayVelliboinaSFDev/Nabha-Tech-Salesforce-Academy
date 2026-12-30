import type {
  FailureBranch,
  SimulationScene,
  SimulationStep,
  TelemetrySnapshot,
} from './schema';

export type SimSpeed = 0.5 | 1 | 1.5 | 2;
export type SimExplanationMode = 'beginner' | 'advanced';
export type ParamValues = Record<string, number | boolean | string>;

export interface SimulationRunnerState {
  stepIndex: number;
  totalSteps: number;
  isPlaying: boolean;
  speed: SimSpeed;
  explanationMode: SimExplanationMode;
  interviewMode: boolean;
  interviewRevealed: boolean;
  activeFailureId: string | null;
  selectedEntityId: string | null;
  params: ParamValues;
}

export type SimulationRunnerAction =
  | { type: 'PLAY' }
  | { type: 'PAUSE' }
  | { type: 'TOGGLE_PLAY' }
  | { type: 'REPLAY' }
  | { type: 'NEXT' }
  | { type: 'PREVIOUS' }
  | { type: 'JUMP'; index: number }
  | { type: 'SET_SPEED'; speed: SimSpeed }
  | { type: 'SET_MODE'; mode: SimExplanationMode }
  | { type: 'TOGGLE_INTERVIEW' }
  | { type: 'REVEAL_INTERVIEW' }
  | { type: 'SET_FAILURE'; failureId: string | null }
  | { type: 'SELECT_ENTITY'; entityId: string | null }
  | { type: 'SET_PARAM'; id: string; value: number | boolean | string }
  | { type: 'LOAD_SCENE'; scene: SimulationScene };

export const SIM_SPEEDS: ReadonlyArray<SimSpeed> = [0.5, 1, 1.5, 2];

export function extractDefaultParams(scene: SimulationScene): ParamValues {
  const defaults: ParamValues = {};
  for (const param of scene.params) {
    defaults[param.id] = param.defaultValue;
  }
  return defaults;
}

export function createInitialRunnerState(
  scene: SimulationScene,
): SimulationRunnerState {
  return {
    stepIndex: 0,
    totalSteps: Math.max(1, scene.steps.length),
    isPlaying: false,
    speed: 1,
    explanationMode: 'beginner',
    interviewMode: false,
    interviewRevealed: false,
    activeFailureId: null,
    selectedEntityId: null,
    params: extractDefaultParams(scene),
  };
}

export function simulationRunnerReducer(
  state: SimulationRunnerState,
  action: SimulationRunnerAction,
): SimulationRunnerState {
  const maxIndex = Math.max(0, state.totalSteps - 1);

  switch (action.type) {
    case 'PLAY':
      return {
        ...state,
        stepIndex: state.stepIndex >= maxIndex ? 0 : state.stepIndex,
        isPlaying: true,
        interviewRevealed: false,
      };
    case 'PAUSE':
      return { ...state, isPlaying: false };
    case 'TOGGLE_PLAY':
      if (state.isPlaying) {
        return { ...state, isPlaying: false };
      }
      return {
        ...state,
        stepIndex: state.stepIndex >= maxIndex ? 0 : state.stepIndex,
        isPlaying: true,
        interviewRevealed: false,
      };
    case 'REPLAY':
      return {
        ...state,
        stepIndex: 0,
        isPlaying: false,
        interviewRevealed: false,
        selectedEntityId: null,
      };
    case 'NEXT':
      if (state.stepIndex >= maxIndex) {
        return { ...state, isPlaying: false };
      }
      return {
        ...state,
        stepIndex: state.stepIndex + 1,
        interviewRevealed: false,
      };
    case 'PREVIOUS':
      return {
        ...state,
        stepIndex: Math.max(0, state.stepIndex - 1),
        isPlaying: false,
        interviewRevealed: false,
      };
    case 'JUMP':
      return {
        ...state,
        stepIndex: Math.min(maxIndex, Math.max(0, action.index)),
        isPlaying: false,
        interviewRevealed: false,
      };
    case 'SET_SPEED':
      return { ...state, speed: action.speed };
    case 'SET_MODE':
      return { ...state, explanationMode: action.mode };
    case 'TOGGLE_INTERVIEW':
      return {
        ...state,
        interviewMode: !state.interviewMode,
        interviewRevealed: false,
        isPlaying: false,
      };
    case 'REVEAL_INTERVIEW':
      return { ...state, interviewRevealed: true };
    case 'SET_FAILURE':
      return { ...state, activeFailureId: action.failureId };
    case 'SELECT_ENTITY':
      return { ...state, selectedEntityId: action.entityId };
    case 'SET_PARAM':
      return {
        ...state,
        params: { ...state.params, [action.id]: action.value },
      };
    case 'LOAD_SCENE':
      return {
        ...createInitialRunnerState(action.scene),
        explanationMode: state.explanationMode,
        speed: state.speed,
        interviewMode: state.interviewMode,
      };
    default:
      return state;
  }
}

export function computeEffectiveTelemetry(
  step: SimulationStep,
  params: ParamValues,
  failureBranch: FailureBranch | null,
): TelemetrySnapshot {
  const base = step.telemetry;
  const volumeScale =
    typeof params.recordVolume === 'number'
      ? Math.max(1, params.recordVolume / 200)
      : 1;
  const cacheHit = params.cacheHit === true;
  const unbulkified = params.bulkified === false;

  const soqlUsed = unbulkified
    ? Math.round(base.soqlQueries.used * volumeScale * 25)
    : cacheHit
      ? Math.max(0, base.soqlQueries.used - 1)
      : base.soqlQueries.used;

  const dmlUsed = unbulkified
    ? Math.round(base.dmlStatements.used * volumeScale * 20)
    : base.dmlStatements.used;

  const cpuUsed = Math.round(
    base.cpuTimeMs.used * (cacheHit ? 0.65 : 1) * (volumeScale > 1 ? Math.min(volumeScale, 3) : 1),
  );

  const computed: TelemetrySnapshot = {
    ...base,
    soqlQueries: { used: soqlUsed, limit: base.soqlQueries.limit },
    dmlStatements: { used: dmlUsed, limit: base.dmlStatements.limit },
    cpuTimeMs: { used: cpuUsed, limit: base.cpuTimeMs.limit },
    heapBytes: {
      used: Math.round(base.heapBytes.used * (volumeScale > 1 ? Math.min(volumeScale, 2.5) : 1)),
      limit: base.heapBytes.limit,
    },
    callouts: base.callouts,
  };

  if (failureBranch && failureBranch.triggerStepId === step.id && failureBranch.telemetryOverride) {
    return {
      ...computed,
      ...failureBranch.telemetryOverride,
    };
  }

  return computed;
}

export function formatMegabytes(bytes: number): string {
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function getSimIntervalMs(speed: SimSpeed): number {
  return Math.round(2600 / speed);
}
