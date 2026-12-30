export type MilestoneStatus = 'completed' | 'current' | 'planned';

export interface MilestoneItem {
  version: string;
  title: string;
  summary: string;
  status: MilestoneStatus;
}

export const CURRICULUM_MODULES: ReadonlyArray<{
  number: string;
  title: string;
  focus: string;
}> = [
  { number: '01', title: 'Salesforce Fundamentals', focus: 'Orgs, objects, fields, relationships, and data model basics' },
  { number: '02', title: 'Apex Development', focus: 'Triggers, order of execution, bulkification, and governor limits' },
  { number: '03', title: 'Async Apex', focus: 'Batch, Queueable, Future, and Scheduled Apex patterns' },
  { number: '04', title: 'Lightning Web Components', focus: 'Component lifecycle, reactivity, and parent/child messaging' },
  { number: '05', title: 'Salesforce Flows & Automation', focus: 'Record-triggered flows, fault paths, and orchestration' },
  { number: '06', title: 'Salesforce Security', focus: 'CRUD/FLS, sharing rules, OWD, and record-level access' },
  { number: '07', title: 'Salesforce Integrations', focus: 'REST APIs, OAuth flows, Platform Events, and CDC' },
  { number: '08', title: 'Data Management & LDV', focus: 'High-volume migrations, indexing, skinniness, and archiving' },
  { number: '09', title: 'Salesforce Architecture', focus: 'Trigger frameworks, transaction boundaries, and multi-org design' },
  { number: '10', title: 'DevOps & Advanced Salesforce', focus: 'Source-driven deployment, testing discipline, and release quality' },
];

export const DELIVERY_MILESTONES: ReadonlyArray<MilestoneItem> = [
  { version: 'V1.0', title: 'Foundation', summary: 'React, NestJS, PostgreSQL, Prisma, Docker, health API, and CI checks', status: 'completed' },
  { version: 'V1.1', title: 'UI & Design System', summary: 'Design tokens, dark/light themes, reusable UI primitives, responsive shell', status: 'completed' },
  { version: 'V1.2', title: 'Authentication & RBAC', summary: 'Registration, login, Argon2id hashing, token lifecycle, role guards', status: 'completed' },
  { version: 'V1.3', title: 'Academy Engine', summary: 'Courses, modules, lessons, student progress, bookmarks, and notes', status: 'completed' },
  { version: 'V1.4', title: 'Interactive 2D/3D Simulation Engine', summary: 'Schema-driven 6-mode 2D/3D simulation runner with telemetry HUD', status: 'completed' },
  { version: 'V1.5', title: 'Curriculum Content', summary: '10 module outlines & reviewed lessons (9 / 120 authored)', status: 'completed' },
  { version: 'V1.6', title: 'Real-World Projects', summary: '30 end-to-end Salesforce implementation walkthroughs (4 / 30 authored)', status: 'completed' },
  { version: 'V1.7', title: 'Apex Playground', summary: 'Monaco editor with an explicitly scoped, safe Apex simulator', status: 'completed' },
  { version: 'V1.8', title: 'Salesforce Org Integration', summary: 'Opt-in OAuth connection with encrypted tokens and approved ops', status: 'completed' },
  { version: 'V1.9', title: 'Interview Preparation', summary: 'Categorized question bank (50 / 300+ Batch 1) and mock interviews', status: 'completed' },
  { version: 'V2.0', title: 'Challenges & Analytics', summary: 'Server-graded quizzes, coding challenges, and learning insights', status: 'completed' },
  { version: 'V2.1', title: 'Admin CMS', summary: 'Content editor, diagram versioning, review and publish workflow', status: 'completed' },
  { version: 'V2.2', title: 'AI Learning Assistant', summary: 'Context-aware lesson explanations with privacy and quota controls', status: 'completed' },
  { version: 'V2.3', title: 'Production Readiness', summary: 'Security review, load testing, accessibility audit, and deployment', status: 'current' },
];
