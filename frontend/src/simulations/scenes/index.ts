import type { SimulationScene } from '../schema';
import { apexCodeSyncScene } from './apexCodeSync';
import { batchTimelineScene } from './batchTimeline';
import { caseStateMachineScene } from './caseStateMachine';
import { dataModelScene } from './dataModel';
import { oauthSequenceScene } from './oauthSequence';
import { securityArchitectureScene } from './securityArchitecture';

export const SIMULATION_SCENES: ReadonlyArray<SimulationScene> = [
  apexCodeSyncScene,
  batchTimelineScene,
  oauthSequenceScene,
  securityArchitectureScene,
  caseStateMachineScene,
  dataModelScene,
];
