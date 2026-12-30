export type PlaybackSpeed = 0.5 | 1 | 1.5 | 2;
export type ExplanationMode = 'beginner' | 'advanced';

export interface DiagramEngineState {
  stepIndex: number;
  totalSteps: number;
  isPlaying: boolean;
  speed: PlaybackSpeed;
  selectedNodeId: string | null;
  selectedEdgeId: string | null;
  explanationMode: ExplanationMode;
}

export type DiagramEngineAction =
  | { type: 'PLAY' }
  | { type: 'PAUSE' }
  | { type: 'TOGGLE_PLAY' }
  | { type: 'RESTART' }
  | { type: 'NEXT' }
  | { type: 'PREVIOUS' }
  | { type: 'JUMP_TO_STEP'; index: number }
  | { type: 'SET_SPEED'; speed: PlaybackSpeed }
  | { type: 'SELECT_NODE'; nodeId: string | null }
  | { type: 'SELECT_EDGE'; edgeId: string | null }
  | { type: 'SET_MODE'; mode: ExplanationMode }
  | { type: 'RESET_FOR_DIAGRAM'; totalSteps: number };

export const PLAYBACK_SPEEDS: ReadonlyArray<PlaybackSpeed> = [0.5, 1, 1.5, 2];

export function createInitialEngineState(totalSteps: number): DiagramEngineState {
  return {
    stepIndex: 0,
    totalSteps: Math.max(1, totalSteps),
    isPlaying: false,
    speed: 1,
    selectedNodeId: null,
    selectedEdgeId: null,
    explanationMode: 'beginner',
  };
}

export function diagramEngineReducer(
  state: DiagramEngineState,
  action: DiagramEngineAction,
): DiagramEngineState {
  const maxIndex = Math.max(0, state.totalSteps - 1);

  switch (action.type) {
    case 'PLAY':
      return {
        ...state,
        stepIndex: state.stepIndex >= maxIndex ? 0 : state.stepIndex,
        isPlaying: true,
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
      };
    case 'RESTART':
      return {
        ...state,
        stepIndex: 0,
        isPlaying: false,
        selectedNodeId: null,
        selectedEdgeId: null,
      };
    case 'NEXT':
      if (state.stepIndex >= maxIndex) {
        return { ...state, isPlaying: false };
      }
      return { ...state, stepIndex: state.stepIndex + 1 };
    case 'PREVIOUS':
      return {
        ...state,
        stepIndex: Math.max(0, state.stepIndex - 1),
        isPlaying: false,
      };
    case 'JUMP_TO_STEP':
      return {
        ...state,
        stepIndex: Math.min(maxIndex, Math.max(0, action.index)),
        isPlaying: false,
      };
    case 'SET_SPEED':
      return { ...state, speed: action.speed };
    case 'SELECT_NODE':
      return { ...state, selectedNodeId: action.nodeId, selectedEdgeId: null };
    case 'SELECT_EDGE':
      return { ...state, selectedEdgeId: action.edgeId, selectedNodeId: null };
    case 'SET_MODE':
      return { ...state, explanationMode: action.mode };
    case 'RESET_FOR_DIAGRAM':
      return {
        ...createInitialEngineState(action.totalSteps),
        explanationMode: state.explanationMode,
        speed: state.speed,
      };
    default:
      return state;
  }
}

export function getStepIntervalMs(speed: PlaybackSpeed): number {
  return Math.round(2400 / speed);
}
