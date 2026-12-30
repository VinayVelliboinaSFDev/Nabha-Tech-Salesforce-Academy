import { z } from 'zod';

export const diagramNodeCategorySchema = z.enum([
  'client',
  'validation',
  'automation',
  'apex',
  'database',
  'async',
  'error',
  'boundary',
]);

export type DiagramNodeCategory = z.infer<typeof diagramNodeCategorySchema>;

export const diagramEdgeKindSchema = z.enum([
  'normal',
  'data',
  'error',
  'async',
]);

export type DiagramEdgeKind = z.infer<typeof diagramEdgeKindSchema>;

export const diagramNodeSchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1),
  subtitle: z.string().optional(),
  category: diagramNodeCategorySchema,
  position: z.object({
    x: z.number(),
    y: z.number(),
  }),
  beginnerDescription: z.string().min(1),
  advancedDescription: z.string().min(1),
  limitsNote: z.string().optional(),
});

export const diagramEdgeSchema = z.object({
  id: z.string().min(1),
  source: z.string().min(1),
  target: z.string().min(1),
  label: z.string().optional(),
  kind: diagramEdgeKindSchema.default('normal'),
});

export const diagramStepSchema = z.object({
  id: z.string().min(1),
  order: z.number().int().min(1),
  title: z.string().min(1),
  activeNodeIds: z.array(z.string().min(1)).min(1),
  activeEdgeIds: z.array(z.string().min(1)).default([]),
  errorNodeIds: z.array(z.string().min(1)).optional(),
  dataLabel: z.string().optional(),
  transactionPhase: z.string().optional(),
  beginnerExplanation: z.string().min(1),
  advancedExplanation: z.string().min(1),
});

export const diagramReferenceSchema = z.object({
  label: z.string().min(1),
  url: z.string().url(),
});

export const diagramDefinitionSchema = z.object({
  schemaVersion: z.literal('1.0'),
  id: z.string().min(1),
  title: z.string().min(1),
  subtitle: z.string().min(1),
  category: z.string().min(1),
  isTeachingModel: z.boolean().default(true),
  simplificationNote: z.string().min(1),
  nodes: z.array(diagramNodeSchema).min(2),
  edges: z.array(diagramEdgeSchema).min(1),
  steps: z.array(diagramStepSchema).min(1),
  references: z.array(diagramReferenceSchema).min(1),
});

export type DiagramNodeDef = z.infer<typeof diagramNodeSchema>;
export type DiagramEdgeDef = z.infer<typeof diagramEdgeSchema>;
export type DiagramStepDef = z.infer<typeof diagramStepSchema>;
export type DiagramDefinition = z.infer<typeof diagramDefinitionSchema>;

export interface DiagramValidationResult {
  valid: boolean;
  diagram?: DiagramDefinition;
  errors: string[];
}

export function validateDiagramDefinition(
  input: unknown,
): DiagramValidationResult {
  const parsed = diagramDefinitionSchema.safeParse(input);
  if (!parsed.success) {
    return {
      valid: false,
      errors: parsed.error.issues.map(
        (issue) => `${issue.path.join('.') || 'root'}: ${issue.message}`,
      ),
    };
  }

  const diagram = parsed.data;
  const errors: string[] = [];

  const nodeIds = new Set<string>();
  for (const node of diagram.nodes) {
    if (nodeIds.has(node.id)) {
      errors.push(`Duplicate node id: "${node.id}"`);
    }
    nodeIds.add(node.id);
  }

  const edgeIds = new Set<string>();
  for (const edge of diagram.edges) {
    if (edgeIds.has(edge.id)) {
      errors.push(`Duplicate edge id: "${edge.id}"`);
    }
    edgeIds.add(edge.id);
    if (!nodeIds.has(edge.source)) {
      errors.push(`Edge "${edge.id}" references missing source node "${edge.source}"`);
    }
    if (!nodeIds.has(edge.target)) {
      errors.push(`Edge "${edge.id}" references missing target node "${edge.target}"`);
    }
  }

  for (const step of diagram.steps) {
    for (const nodeId of step.activeNodeIds) {
      if (!nodeIds.has(nodeId)) {
        errors.push(`Step "${step.id}" references missing active node "${nodeId}"`);
      }
    }
    for (const edgeId of step.activeEdgeIds) {
      if (!edgeIds.has(edgeId)) {
        errors.push(`Step "${step.id}" references missing active edge "${edgeId}"`);
      }
    }
    for (const nodeId of step.errorNodeIds ?? []) {
      if (!nodeIds.has(nodeId)) {
        errors.push(`Step "${step.id}" references missing error node "${nodeId}"`);
      }
    }
  }

  if (errors.length > 0) {
    return { valid: false, errors };
  }

  return { valid: true, diagram, errors: [] };
}
