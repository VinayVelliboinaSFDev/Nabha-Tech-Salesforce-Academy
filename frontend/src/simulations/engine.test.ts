import { describe, expect, it } from 'vitest';
import {
  computeEffectiveTelemetry,
  createInitialRunnerState,
  simulationRunnerReducer,
} from './engine';
import { SIMULATION_SCENES } from './scenes';
import { validateSimulationScene } from './schema';

describe('SimulationScene v2.0 Schema Validation', () => {
  it('validates all 6 built-in scenes covering all 6 simulation modes', () => {
    const modes = new Set(SIMULATION_SCENES.map((s) => s.mode));
    expect(modes).toEqual(
      new Set([
        'architecture',
        'sequence',
        'timeline',
        'state-machine',
        'data-model',
        'code-sync',
      ]),
    );

    for (const scene of SIMULATION_SCENES) {
      const result = validateSimulationScene(scene);
      expect(result.valid).toBe(true);
      expect(result.errors).toEqual([]);
    }
  });

  it('rejects duplicate entity ids, dangling edges, and bad failure branch triggerStepId', () => {
    const base = SIMULATION_SCENES[0];
    const invalid = {
      ...base,
      entities: [base.entities[0], { ...base.entities[0] }],
      edges: [{ id: 'bad', source: base.entities[0].id, target: 'missing', kind: 'data' }],
      failureBranches: [
        {
          id: 'bad-fail',
          label: 'Bad',
          triggerStepId: 'does-not-exist',
          errorType: 'Error',
          explanationBeginner: 'b',
          explanationAdvanced: 'a',
        },
      ],
    };

    const result = validateSimulationScene(invalid);
    expect(result.valid).toBe(false);
    expect(result.errors.some((e) => e.includes('Duplicate entity id'))).toBe(true);
    expect(result.errors.some((e) => e.includes('missing target'))).toBe(true);
    expect(result.errors.some((e) => e.includes('missing triggerStepId'))).toBe(true);
  });
});

describe('SimulationRunner Reducer & Telemetry', () => {
  it('handles playback, What-If params, Interview Mode, and Failure-Path state', () => {
    const scene = SIMULATION_SCENES[0]; // apexCodeSyncScene
    let state = createInitialRunnerState(scene);

    state = simulationRunnerReducer(state, { type: 'NEXT' });
    expect(state.stepIndex).toBe(1);

    state = simulationRunnerReducer(state, { type: 'TOGGLE_INTERVIEW' });
    expect(state.interviewMode).toBe(true);
    expect(state.interviewRevealed).toBe(false);

    state = simulationRunnerReducer(state, { type: 'REVEAL_INTERVIEW' });
    expect(state.interviewRevealed).toBe(true);

    state = simulationRunnerReducer(state, {
      type: 'SET_PARAM',
      id: 'bulkified',
      value: false,
    });
    expect(state.params.bulkified).toBe(false);

    state = simulationRunnerReducer(state, {
      type: 'SET_FAILURE',
      failureId: scene.failureBranches[0].id,
    });
    expect(state.activeFailureId).toBe(scene.failureBranches[0].id);

    state = simulationRunnerReducer(state, { type: 'REPLAY' });
    expect(state.stepIndex).toBe(0);
    expect(state.interviewRevealed).toBe(false);
  });

  it('dynamically updates telemetry for unbulkified What-If toggle and LimitException branch', () => {
    const scene = SIMULATION_SCENES[0];
    const queryStep = scene.steps[2]; // cs3: 1 SOQL query normally

    const bulkTelemetry = computeEffectiveTelemetry(
      queryStep,
      { bulkified: true, recordVolume: 200 },
      null,
    );
    expect(bulkTelemetry.soqlQueries.used).toBe(1);

    const unbulkTelemetry = computeEffectiveTelemetry(
      queryStep,
      { bulkified: false, recordVolume: 400 },
      null,
    );
    expect(unbulkTelemetry.soqlQueries.used).toBeGreaterThan(1);

    const failureTelemetry = computeEffectiveTelemetry(
      queryStep,
      { bulkified: true, recordVolume: 200 },
      scene.failureBranches[0],
    );
    expect(failureTelemetry.soqlQueries.used).toBe(101);
  });

  it('verifies Batch Apex scenes reset governor limits on separate execute() chunks', () => {
    const batch = SIMULATION_SCENES.find((s) => s.mode === 'timeline');
    expect(batch).toBeDefined();
    const chunk1 = batch!.steps[1];
    const chunk2 = batch!.steps[2];
    expect(chunk1.telemetry.transactionId).not.toBe(chunk2.telemetry.transactionId);
    expect(chunk1.telemetry.resetOnEntry).toBe(true);
    expect(chunk2.telemetry.resetOnEntry).toBe(true);
  });
});
