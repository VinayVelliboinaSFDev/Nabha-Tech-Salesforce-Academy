import type { DiagramDefinition } from '../schema';
import { batchApexDiagram } from './batchApex';
import { orderOfExecutionDiagram } from './orderOfExecution';
import { queueableApexDiagram } from './queueableApex';

export const DEMO_DIAGRAMS: ReadonlyArray<DiagramDefinition> = [
  orderOfExecutionDiagram,
  batchApexDiagram,
  queueableApexDiagram,
];
