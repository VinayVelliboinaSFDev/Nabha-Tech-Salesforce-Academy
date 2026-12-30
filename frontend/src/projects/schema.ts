import { z } from 'zod';

export const projectScenarioSchema = z.object({
  slug: z.string().min(1),
  title: z.string().min(1),
  category: z.string().min(1),
  level: z.enum(['BEGINNER', 'INTERMEDIATE', 'ADVANCED']),
  estimatedHours: z.number().int().min(1),
  status: z.enum(['COMPLETE', 'PLANNED']),
  simulationSceneId: z.string().optional(),
  summary: z.string().min(10),
  businessRequirement: z.string().min(20),
  currentPain: z.string().min(20),
  proposedArchitecture: z.string().min(20),
  implementationSteps: z
    .array(
      z.object({
        id: z.string().min(1),
        title: z.string().min(3),
        detail: z.string().min(10),
      }),
    )
    .min(3),
  codeExample: z.object({
    filename: z.string().min(1),
    language: z.string().min(1),
    source: z.string().min(20),
  }),
  testingNotes: z.array(z.string().min(10)).min(2),
  limitsAndPerformance: z.string().min(20),
  failureHandling: z.string().min(20),
  securityNotes: z.string().min(20),
  deploymentNotes: z.string().min(20),
  interviewDiscussion: z.array(z.string().min(10)).min(2),
});

export type ProjectScenario = z.infer<typeof projectScenarioSchema>;
