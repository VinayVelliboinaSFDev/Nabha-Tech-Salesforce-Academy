import { describe, expect, it } from 'vitest';
import { DEMO_DIAGRAMS } from './definitions';
import {
  createInitialEngineState,
  diagramEngineReducer,
  getStepIntervalMs,
} from './engine';
import { validateDiagramDefinition } from './schema';

describe('Diagram Schema Validation', () => {
  it('validates all built-in Salesforce demonstration diagrams', () => {
    expect(DEMO_DIAGRAMS.length).toBe(3);
    for (const diagram of DEMO_DIAGRAMS) {
      const result = validateDiagramDefinition(diagram);
      expect(result.valid).toBe(true);
      expect(result.errors).toEqual([]);
    }
  });

  it('rejects duplicate node IDs and dangling edge references', () => {
    const invalid = {
      ...DEMO_DIAGRAMS[0],
      nodes: [
        DEMO_DIAGRAMS[0].nodes[0],
        { ...DEMO_DIAGRAMS[0].nodes[0] }, // duplicate id
      ],
      edges: [
        {
          id: 'bad-edge',
          source: 'load',
          target: 'does-not-exist',
          kind: 'data',
        },
      ],
      steps: [
        {
          id: 's1',
          order: 1,
          title: 'Invalid step',
          activeNodeIds: ['missing-node'],
          activeEdgeIds: ['missing-edge'],
          beginnerExplanation: 'b',
          advancedExplanation: 'a',
        },
      ],
    };

    const result = validateDiagramDefinition(invalid);
    expect(result.valid).toBe(false);
    expect(result.errors.some((e) => e.includes('Duplicate node id'))).toBe(true);
    expect(result.errors.some((e) => e.includes('missing target node'))).toBe(true);
    expect(result.errors.some((e) => e.includes('missing active node'))).toBe(true);
    expect(result.errors.some((e) => e.includes('missing active edge'))).toBe(true);
  });
});

describe('Diagram Engine Reducer', () => {
  it('handles play, next, previous, restart, jump, and clamping deterministically', () => {
    let state = createInitialEngineState(3);
    expect(state.stepIndex).toBe(0);
    expect(state.isPlaying).toBe(false);

    state = diagramEngineReducer(state, { type: 'PLAY' });
    expect(state.isPlaying).toBe(true);

    state = diagramEngineReducer(state, { type: 'NEXT' });
    expect(state.stepIndex).toBe(1);

    state = diagramEngineReducer(state, { type: 'NEXT' });
    expect(state.stepIndex).toBe(2);

    // At final step, NEXT stops playback and stays clamped
    state = diagramEngineReducer(state, { type: 'NEXT' });
    expect(state.stepIndex).toBe(2);
    expect(state.isPlaying).toBe(false);

    // PLAY at final step wraps back to 0
    state = diagramEngineReducer(state, { type: 'PLAY' });
    expect(state.stepIndex).toBe(0);
    expect(state.isPlaying).toBe(true);

    // JUMP clamps out-of-range indices
    state = diagramEngineReducer(state, { type: 'JUMP_TO_STEP', index: 99 });
    expect(state.stepIndex).toBe(2);
    expect(state.isPlaying).toBe(false);

    state = diagramEngineReducer(state, { type: 'PREVIOUS' });
    expect(state.stepIndex).toBe(1);

    state = diagramEngineReducer(state, { type: 'RESTART' });
    expect(state.stepIndex).toBe(0);
    expect(state.selectedNodeId).toBeNull();
  });

  it('tracks speed, selection, and explanation mode', () => {
    let state = createInitialEngineState(4);

    state = diagramEngineReducer(state, { type: 'SET_SPEED', speed: 2 });
    expect(getStepIntervalMs(state.speed)).toBe(1200);

    state = diagramEngineReducer(state, { type: 'SELECT_NODE', nodeId: 'load' });
    expect(state.selectedNodeId).toBe('load');
    expect(state.selectedEdgeId).toBeNull();

    state = diagramEngineReducer(state, { type: 'SELECT_EDGE', edgeId: 'e1' });
    expect(state.selectedEdgeId).toBe('e1');
    expect(state.selectedNodeId).toBeNull();

    state = diagramEngineReducer(state, { type: 'SET_MODE', mode: 'advanced' });
    expect(state.explanationMode).toBe('advanced');
  });
});
