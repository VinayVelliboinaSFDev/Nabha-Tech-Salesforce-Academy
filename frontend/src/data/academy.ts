export type MilestoneStatus = 'completed' | 'current' | 'planned';

export interface MilestoneItem {
  version: string;
  title: string;
  summary: string;
  status: MilestoneStatus;
}

export interface LearningTrack {
  slug: string;
  title: string;
  levelLabel: string;
  modules: number;
  lessons: number;
  summary: string;
}

export const LEARNING_TRACKS: ReadonlyArray<LearningTrack> = [
  {
    slug: 'salesforce-fundamentals-apex-essentials',
    title: 'Salesforce Fundamentals',
    levelLabel: 'Beginner',
    modules: 3,
    lessons: 10,
    summary:
      'Multi-tenant org basics, sandboxes, record IDs, data modeling, permissions, reports, and Sales & Service Cloud overview.',
  },
  {
    slug: 'core-apex',
    title: 'Core Apex',
    levelLabel: 'Beginner → Intermediate',
    modules: 7,
    lessons: 30,
    summary:
      'Apex syntax, OOP, collections, SOQL/SOSL, DML, exceptions, bulkification, triggers, Invocable Apex, security, testing, and deployment.',
  },
  {
    slug: 'advanced-apex',
    title: 'Advanced Apex',
    levelLabel: 'Intermediate → Advanced',
    modules: 3,
    lessons: 11,
    summary:
      'Inheritance & interfaces, Async Apex (Future, Queueable, Batch, Schedulable, Finalizers), REST integrations, LWC, and Platform Events.',
  },
];

export const ACADEMY_TOTAL_COURSES = LEARNING_TRACKS.length;
export const ACADEMY_TOTAL_MODULES = LEARNING_TRACKS.reduce(
  (sum, track) => sum + track.modules,
  0,
);
export const ACADEMY_TOTAL_LESSONS = LEARNING_TRACKS.reduce(
  (sum, track) => sum + track.lessons,
  0,
);

export const DELIVERY_MILESTONES: ReadonlyArray<MilestoneItem> = [
  { version: 'V1.0', title: 'Foundation', summary: 'React, NestJS, PostgreSQL, Prisma, Docker, health API, and CI checks', status: 'completed' },
  { version: 'V1.1', title: 'UI & Design System', summary: 'Design tokens, dark/light themes, reusable UI primitives, responsive shell', status: 'completed' },
  { version: 'V1.2', title: 'Authentication & RBAC', summary: 'Registration, login, Argon2id hashing, token lifecycle, role guards', status: 'completed' },
  { version: 'V1.3', title: 'Academy Engine', summary: 'Courses, modules, lessons, student progress, bookmarks, and notes', status: 'completed' },
  { version: 'V1.4', title: 'Interactive 2D/3D Simulation Engine', summary: 'Schema-driven 6-mode 2D/3D simulation runner with telemetry HUD', status: 'completed' },
  { version: 'V1.5', title: 'Curriculum Content', summary: '3-track structured catalog: 13 modules & 51 reviewed lessons', status: 'completed' },
  { version: 'V1.6', title: 'Real-World Projects', summary: '30 end-to-end Salesforce implementation walkthroughs (30 / 30 authored)', status: 'completed' },
  { version: 'V1.7', title: 'Apex Playground', summary: 'Monaco editor with safe simulator + connected org Tooling API Workbench', status: 'completed' },
  { version: 'V1.8', title: 'Salesforce Org Integration', summary: 'Opt-in OAuth 2.0 + PKCE with encrypted tokens (Account & Guest modes)', status: 'completed' },
  { version: 'V1.9', title: 'Interview Preparation', summary: 'Categorized question bank (300 / 300 unique) and mock interviews', status: 'completed' },
  { version: 'V2.0', title: 'Challenges & Analytics', summary: 'Server-graded quizzes, coding challenges, and learning insights', status: 'completed' },
  { version: 'V2.1', title: 'Admin CMS', summary: 'Content editor, diagram versioning, review and publish workflow', status: 'completed' },
  { version: 'V2.2', title: 'AI Learning Assistant', summary: 'Context-aware lesson explanations with privacy and quota controls', status: 'completed' },
  { version: 'V2.3', title: 'Production Readiness', summary: 'Security review, load testing, accessibility audit, and deployment docs', status: 'current' },
];
