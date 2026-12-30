import { z } from 'zod';

export const simulationModeSchema = z.enum([
  'architecture',
  'sequence',
  'timeline',
  'state-machine',
  'data-model',
  'code-sync',
]);

export type SimulationMode = z.infer<typeof simulationModeSchema>;

export const telemetryMeterSchema = z.object({
  used: z.number().min(0),
  limit: z.number().positive(),
});

export const telemetrySnapshotSchema = z.object({
  transactionId: z.string().min(1),
  transactionLabel: z.string().min(1),
  resetOnEntry: z.boolean().optional(),
  soqlQueries: telemetryMeterSchema,
  dmlStatements: telemetryMeterSchema,
  cpuTimeMs: telemetryMeterSchema,
  heapBytes: telemetryMeterSchema,
  callouts: telemetryMeterSchema,
});

export type TelemetrySnapshot = z.infer<typeof telemetrySnapshotSchema>;

export const interactiveParamSchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1),
  kind: z.enum(['slider', 'toggle', 'select']),
  defaultValue: z.union([z.number(), z.boolean(), z.string()]),
  min: z.number().optional(),
  max: z.number().optional(),
  step: z.number().optional(),
  options: z
    .array(z.object({ value: z.string(), label: z.string() }))
    .optional(),
  affectsDescription: z.string().min(1),
});

export type InteractiveParam = z.infer<typeof interactiveParamSchema>;

export const failureBranchSchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1),
  triggerStepId: z.string().min(1),
  errorType: z.string().min(1),
  explanationBeginner: z.string().min(1),
  explanationAdvanced: z.string().min(1),
  telemetryOverride: telemetrySnapshotSchema.partial().optional(),
});

export type FailureBranch = z.infer<typeof failureBranchSchema>;

export const simulationAssetTypeSchema = z.enum([
  // People & Actors
  'avatar-user',
  'avatar-admin',
  'avatar-developer',
  'avatar-customer',
  'avatar-bot',
  // Real-World Metaphor Props
  'building-multitenant',
  'gate-security',
  'turnstile',
  'padlock',
  'conveyor-belt',
  'crate-batch',
  'mailbox-dispatch',
  'api-bridge',
  'filing-cabinet',
  'glass-vault',
  // Salesforce-Inspired 3D Icons & Badges
  'cloud-node',
  'db-cylinder',
  'bolt-trigger',
  'gear-pipeline',
  'gauge-pillar',
]);

export type SimulationAssetType = z.infer<typeof simulationAssetTypeSchema>;

export const simulationAnimationStateSchema = z.enum([
  'idle',
  'active',
  'blocked',
  'error',
  'reset',
]);

export type SimulationAnimationState = z.infer<
  typeof simulationAnimationStateSchema
>;

export const simulationEntitySchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1),
  subtitle: z.string().optional(),
  kind: z.enum([
    'client',
    'ui',
    'apex',
    'flow',
    'security',
    'database',
    'queue',
    'external',
    'state',
    'boundary',
  ]),
  assetType: simulationAssetTypeSchema.optional(),
  icon: z.string().optional(),
  animationState: simulationAnimationStateSchema.optional(),
  x: z.number(), // 0..1000 logical 2D canvas coordinates
  y: z.number(), // 0..420 logical 2D canvas coordinates
  details: z.string().min(1),
  limitsNote: z.string().optional(),
});

export type SimulationEntity = z.infer<typeof simulationEntitySchema>;

export const simulationEdgeSchema = z.object({
  id: z.string().min(1),
  source: z.string().min(1),
  target: z.string().min(1),
  label: z.string().optional(),
  kind: z.enum(['normal', 'data', 'async', 'error']).default('normal'),
});

export type SimulationEdge = z.infer<typeof simulationEdgeSchema>;

export const simulationStepSchema = z.object({
  id: z.string().min(1),
  order: z.number().int().min(1),
  title: z.string().min(1),
  activeEntityIds: z.array(z.string().min(1)).min(1),
  activeEdgeIds: z.array(z.string().min(1)).default([]),
  codeLines: z.array(z.number().int().min(1)).optional(),
  variables: z.record(z.string(), z.string()).optional(),
  packetPayload: z.record(z.string(), z.unknown()).optional(),
  telemetry: telemetrySnapshotSchema,
  beginnerExplanation: z.string().min(1),
  advancedExplanation: z.string().min(1),
  interviewPrompt: z
    .object({
      question: z.string().min(1),
      revealHint: z.string().min(1),
    })
    .optional(),
});

export type SimulationStep = z.infer<typeof simulationStepSchema>;

export const simulationSceneSchema = z.object({
  schemaVersion: z.literal('2.0'),
  id: z.string().min(1),
  title: z.string().min(1),
  subtitle: z.string().min(1),
  mode: simulationModeSchema,
  category: z.string().min(1),
  isTeachingModel: z.boolean().default(true),
  simplificationNote: z.string().min(1),
  codeSnippet: z
    .object({
      language: z.string().min(1),
      filename: z.string().min(1),
      source: z.string().min(1),
    })
    .optional(),
  entities: z.array(simulationEntitySchema).min(2),
  edges: z.array(simulationEdgeSchema).min(1),
  params: z.array(interactiveParamSchema).default([]),
  steps: z.array(simulationStepSchema).min(1),
  failureBranches: z.array(failureBranchSchema).default([]),
  references: z
    .array(z.object({ label: z.string().min(1), url: z.string().url() }))
    .min(1),
});

export type SimulationScene = z.infer<typeof simulationSceneSchema>;

export interface SimulationValidationResult {
  valid: boolean;
  scene?: SimulationScene;
  errors: string[];
}

export function validateSimulationScene(
  input: unknown,
): SimulationValidationResult {
  const parsed = simulationSceneSchema.safeParse(input);
  if (!parsed.success) {
    return {
      valid: false,
      errors: parsed.error.issues.map(
        (issue) => `${issue.path.join('.') || 'root'}: ${issue.message}`,
      ),
    };
  }

  const scene = parsed.data;
  const errors: string[] = [];

  const entityIds = new Set<string>();
  for (const entity of scene.entities) {
    if (entityIds.has(entity.id)) {
      errors.push(`Duplicate entity id: "${entity.id}"`);
    }
    entityIds.add(entity.id);
  }

  const edgeIds = new Set<string>();
  for (const edge of scene.edges) {
    if (edgeIds.has(edge.id)) {
      errors.push(`Duplicate edge id: "${edge.id}"`);
    }
    edgeIds.add(edge.id);
    if (!entityIds.has(edge.source)) {
      errors.push(`Edge "${edge.id}" references missing source "${edge.source}"`);
    }
    if (!entityIds.has(edge.target)) {
      errors.push(`Edge "${edge.id}" references missing target "${edge.target}"`);
    }
  }

  const stepIds = new Set<string>();
  for (const step of scene.steps) {
    if (stepIds.has(step.id)) {
      errors.push(`Duplicate step id: "${step.id}"`);
    }
    stepIds.add(step.id);
    for (const id of step.activeEntityIds) {
      if (!entityIds.has(id)) {
        errors.push(`Step "${step.id}" references missing entity "${id}"`);
      }
    }
    for (const id of step.activeEdgeIds) {
      if (!edgeIds.has(id)) {
        errors.push(`Step "${step.id}" references missing edge "${id}"`);
      }
    }
  }

  for (const branch of scene.failureBranches) {
    if (!stepIds.has(branch.triggerStepId)) {
      errors.push(
        `Failure branch "${branch.id}" references missing triggerStepId "${branch.triggerStepId}"`,
      );
    }
  }

  if (errors.length > 0) {
    return { valid: false, errors };
  }

  return { valid: true, scene, errors: [] };
}
