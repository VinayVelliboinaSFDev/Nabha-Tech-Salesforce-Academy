import { z } from 'zod';

export const moduleOutlineSchema = z.object({
  number: z.number().int().min(1).max(10),
  slug: z.string().min(1),
  title: z.string().min(1),
  summary: z.string().min(1),
  targetLessonCount: z.number().int().min(1),
  plannedLessons: z
    .array(
      z.object({
        slug: z.string().min(1),
        title: z.string().min(1),
        level: z.enum(['BEGINNER', 'INTERMEDIATE', 'ADVANCED']),
        status: z.enum(['AUTHORED', 'PLANNED']),
      }),
    )
    .min(1),
});

export type ModuleOutline = z.infer<typeof moduleOutlineSchema>;

export const fullLessonContentSchema = z.object({
  slug: z.string().min(1),
  moduleNumber: z.number().int().min(1).max(10),
  title: z.string().min(1),
  summary: z.string().min(10),
  level: z.enum(['BEGINNER', 'INTERMEDIATE', 'ADVANCED']),
  estimatedMinutes: z.number().int().min(5).max(120),
  isPublicSample: z.boolean(),
  simulationSceneId: z.string().optional(),
  conceptDefinition: z.string().min(40),
  whyNeeded: z.string().min(30),
  businessUseCase: z.string().min(30),
  executionSteps: z
    .array(
      z.object({
        stepNumber: z.number().int().min(1),
        title: z.string().min(3),
        explanation: z.string().min(15),
        highlight: z.string().optional(),
      }),
    )
    .min(2),
  codeExample: z
    .object({
      language: z.string().min(1),
      title: z.string().min(1),
      source: z.string().min(20),
    })
    .optional(),
  realWorldApplication: z.string().min(30),
  behindTheScenes: z.string().min(30),
  limitsAndSecurity: z.string().min(30),
  commonMistakes: z.array(z.string().min(10)).min(2),
  bestPractices: z.array(z.string().min(10)).min(2),
  interviewQuestions: z
    .array(
      z.object({
        difficulty: z.enum(['BASIC', 'INTERMEDIATE', 'ADVANCED']),
        question: z.string().min(10),
        answer: z.string().min(20),
      }),
    )
    .min(2),
  handsOnExercise: z.string().min(30),
  knowledgeCheck: z.object({
    question: z.string().min(10),
    options: z.array(z.string().min(1)).min(3),
    correctIndex: z.number().int().min(0),
    explanation: z.string().min(20),
  }),
  reviewMeta: z.object({
    status: z.enum(['REVIEWED', 'DRAFT']),
    officialReferences: z.array(z.string().url()).min(1),
  }),
});

export type FullLessonContent = z.infer<typeof fullLessonContentSchema>;
