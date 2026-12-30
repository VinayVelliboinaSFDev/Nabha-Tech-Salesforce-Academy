import * as path from 'node:path';
import dotenv from 'dotenv';
import {
  ContentBlockType,
  DifficultyLevel,
  PrismaClient,
  PublishStatus,
} from '@prisma/client';
import { BATCH_1_NEW_LESSONS } from '../src/curriculum/lessons/batch1';
import { BATCH_2_LESSONS } from '../src/curriculum/lessons/batch2';
import { BATCH_3_LESSONS } from '../src/curriculum/lessons/batch3';
import { BATCH_4_LESSONS } from '../src/curriculum/lessons/batch4';
import { BATCH_5_LESSONS } from '../src/curriculum/lessons/batch5';
import { BATCH_6_LESSONS } from '../src/curriculum/lessons/batch6';
import { BATCH_7_LESSONS } from '../src/curriculum/lessons/batch7';
import { BATCH_8_LESSONS } from '../src/curriculum/lessons/batch8';
import { BATCH_9_LESSONS } from '../src/curriculum/lessons/batch9';
import { BATCH_10_LESSONS } from '../src/curriculum/lessons/batch10';
import { BATCH_11_LESSONS } from '../src/curriculum/lessons/batch11';
import { BATCH_12_LESSONS } from '../src/curriculum/lessons/batch12';
import { BATCH_13_LESSONS } from '../src/curriculum/lessons/batch13';
import { BATCH_14_LESSONS } from '../src/curriculum/lessons/batch14';
import { BATCH_15_LESSONS } from '../src/curriculum/lessons/batch15';
import { BATCH_16_LESSONS } from '../src/curriculum/lessons/batch16';
import { BATCH_17_LESSONS } from '../src/curriculum/lessons/batch17';
import { BATCH_18_LESSONS } from '../src/curriculum/lessons/batch18';
import { BATCH_19_LESSONS } from '../src/curriculum/lessons/batch19';
import { BATCH_20_LESSONS } from '../src/curriculum/lessons/batch20';
import { BATCH_21_LESSONS } from '../src/curriculum/lessons/batch21';
import { BATCH_22_LESSONS } from '../src/curriculum/lessons/batch22';

dotenv.config({ path: path.resolve(process.cwd(), '..', '.env') });
dotenv.config({ path: path.resolve(process.cwd(), '.env') });

const prisma = new PrismaClient();

async function seed() {
  const course = await prisma.course.upsert({
    where: { slug: 'salesforce-fundamentals-apex-essentials' },
    update: {
      title: 'Salesforce Fundamentals',
      summary:
        'Complete Admin & Platform foundation covering org basics, data modeling, UI, security, reports, and Service Cloud.',
      description:
        'A structured beginner learning path organized into ordered modules covering every core Salesforce Admin and platform concept.',
      level: DifficultyLevel.BEGINNER,
      estimatedHours: 6,
      status: PublishStatus.PUBLISHED,
      isPublicSample: true,
      sortOrder: 1,
    },
    create: {
      slug: 'salesforce-fundamentals-apex-essentials',
      title: 'Salesforce Fundamentals',
      summary:
        'Complete Admin & Platform foundation covering org basics, data modeling, UI, security, reports, and Service Cloud.',
      description:
        'A structured beginner learning path organized into ordered modules covering every core Salesforce Admin and platform concept.',
      level: DifficultyLevel.BEGINNER,
      estimatedHours: 6,
      status: PublishStatus.PUBLISHED,
      isPublicSample: true,
      sortOrder: 1,
    },
  });

  const module1 = await prisma.module.upsert({
    where: { courseId_slug: { courseId: course.id, slug: 'platform-foundations' } },
    update: {
      title: '1. Platform & Org Basics',
      summary: 'Multi-tenant architecture, sandboxes, releases, and Salesforce Record IDs.',
      status: PublishStatus.PUBLISHED,
      sortOrder: 1,
    },
    create: {
      courseId: course.id,
      slug: 'platform-foundations',
      title: '1. Platform & Org Basics',
      summary: 'Multi-tenant architecture, sandboxes, releases, and Salesforce Record IDs.',
      status: PublishStatus.PUBLISHED,
      sortOrder: 1,
    },
  });

  const module1DataUi = await prisma.module.upsert({
    where: { courseId_slug: { courseId: course.id, slug: 'data-modeling-ui' } },
    update: {
      title: '2. Data Modeling & UI',
      summary: 'Objects, relationships, formulas, roll-ups, validation rules, and Lightning Pages.',
      status: PublishStatus.PUBLISHED,
      sortOrder: 2,
    },
    create: {
      courseId: course.id,
      slug: 'data-modeling-ui',
      title: '2. Data Modeling & UI',
      summary: 'Objects, relationships, formulas, roll-ups, validation rules, and Lightning Pages.',
      status: PublishStatus.PUBLISHED,
      sortOrder: 2,
    },
  });

  const module1Admin = await prisma.module.upsert({
    where: { courseId_slug: { courseId: course.id, slug: 'admin-tools-service' } },
    update: {
      title: '3. Admin Tools, Security & Service',
      summary: 'Permission Sets, reports, dashboards, Case management, AppExchange, and config vs. code.',
      status: PublishStatus.PUBLISHED,
      sortOrder: 3,
    },
    create: {
      courseId: course.id,
      slug: 'admin-tools-service',
      title: '3. Admin Tools, Security & Service',
      summary: 'Permission Sets, reports, dashboards, Case management, AppExchange, and config vs. code.',
      status: PublishStatus.PUBLISHED,
      sortOrder: 3,
    },
  });

  const apexCourse = await prisma.course.upsert({
    where: { slug: 'salesforce-architecture-core-path' },
    update: {
      title: 'Apex & Asynchronous Development',
      summary:
        'Master collections, SOQL/SOSL, DML, bulk-safe triggers, order of execution, Batch Apex, and Queueable jobs.',
      description:
        'Step-by-step developer path from core Apex fundamentals through production triggers and isolated asynchronous transactions.',
      level: DifficultyLevel.INTERMEDIATE,
      estimatedHours: 8,
      status: PublishStatus.PUBLISHED,
      isPublicSample: true,
      sortOrder: 2,
    },
    create: {
      slug: 'salesforce-architecture-core-path',
      title: 'Apex & Asynchronous Development',
      summary:
        'Master collections, SOQL/SOSL, DML, bulk-safe triggers, order of execution, Batch Apex, and Queueable jobs.',
      description:
        'Step-by-step developer path from core Apex fundamentals through production triggers and isolated asynchronous transactions.',
      level: DifficultyLevel.INTERMEDIATE,
      estimatedHours: 8,
      status: PublishStatus.PUBLISHED,
      isPublicSample: true,
      sortOrder: 2,
    },
  });

  const module2 = await prisma.module.upsert({
    where: { courseId_slug: { courseId: apexCourse.id, slug: 'core-apex-triggers' } },
    update: {
      title: '1. Core Apex & Triggers',
      summary: 'Collections, SOQL, SOSL, partial-success DML, bulk-safe triggers, and Order of Execution.',
      status: PublishStatus.PUBLISHED,
      sortOrder: 1,
    },
    create: {
      courseId: apexCourse.id,
      slug: 'core-apex-triggers',
      title: '1. Core Apex & Triggers',
      summary: 'Collections, SOQL, SOSL, partial-success DML, bulk-safe triggers, and Order of Execution.',
      status: PublishStatus.PUBLISHED,
      sortOrder: 1,
    },
  });

  const moduleAsyncApex = await prisma.module.upsert({
    where: { courseId_slug: { courseId: apexCourse.id, slug: 'async-apex' } },
    update: {
      title: '2. Asynchronous Apex',
      summary: 'Batch Apex isolated transactions, Queueable Apex, and resilient job chaining.',
      status: PublishStatus.PUBLISHED,
      sortOrder: 2,
    },
    create: {
      courseId: apexCourse.id,
      slug: 'async-apex',
      title: '2. Asynchronous Apex',
      summary: 'Batch Apex isolated transactions, Queueable Apex, and resilient job chaining.',
      status: PublishStatus.PUBLISHED,
      sortOrder: 2,
    },
  });

  const platformCourse = await prisma.course.upsert({
    where: { slug: 'ui-automation-security-integrations' },
    update: {
      title: 'UI, Automation, Security & Integrations',
      summary:
        'Build modern Lightning Web Components, Flows, layered security models, and OAuth 2.0 REST integrations.',
      description:
        'Cross-functional Salesforce engineering path covering frontend LWCs, declarative Flows, CRUD/FLS/Sharing, and external integrations.',
      level: DifficultyLevel.INTERMEDIATE,
      estimatedHours: 6,
      status: PublishStatus.PUBLISHED,
      isPublicSample: true,
      sortOrder: 3,
    },
    create: {
      slug: 'ui-automation-security-integrations',
      title: 'UI, Automation, Security & Integrations',
      summary:
        'Build modern Lightning Web Components, Flows, layered security models, and OAuth 2.0 REST integrations.',
      description:
        'Cross-functional Salesforce engineering path covering frontend LWCs, declarative Flows, CRUD/FLS/Sharing, and external integrations.',
      level: DifficultyLevel.INTERMEDIATE,
      estimatedHours: 6,
      status: PublishStatus.PUBLISHED,
      isPublicSample: true,
      sortOrder: 3,
    },
  });

  const moduleLwc = await prisma.module.upsert({
    where: { courseId_slug: { courseId: platformCourse.id, slug: 'lwc-development' } },
    update: {
      title: '1. Lightning Web Components',
      summary: 'LWC lifecycle hooks, reactivity, and component architecture.',
      status: PublishStatus.PUBLISHED,
      sortOrder: 1,
    },
    create: {
      courseId: platformCourse.id,
      slug: 'lwc-development',
      title: '1. Lightning Web Components',
      summary: 'LWC lifecycle hooks, reactivity, and component architecture.',
      status: PublishStatus.PUBLISHED,
      sortOrder: 1,
    },
  });

  const moduleFlows = await prisma.module.upsert({
    where: { courseId_slug: { courseId: platformCourse.id, slug: 'flows-automation' } },
    update: {
      title: '2. Flows & Automation',
      summary: 'Before-Save vs. After-Save Record-Triggered Flows and bulkification.',
      status: PublishStatus.PUBLISHED,
      sortOrder: 2,
    },
    create: {
      courseId: platformCourse.id,
      slug: 'flows-automation',
      title: '2. Flows & Automation',
      summary: 'Before-Save vs. After-Save Record-Triggered Flows and bulkification.',
      status: PublishStatus.PUBLISHED,
      sortOrder: 2,
    },
  });

  const moduleSecurity = await prisma.module.upsert({
    where: { courseId_slug: { courseId: platformCourse.id, slug: 'salesforce-security' } },
    update: {
      title: '3. Salesforce Security',
      summary: 'Strictly separated CRUD, FLS, and Record-Level Sharing layers.',
      status: PublishStatus.PUBLISHED,
      sortOrder: 3,
    },
    create: {
      courseId: platformCourse.id,
      slug: 'salesforce-security',
      title: '3. Salesforce Security',
      summary: 'Strictly separated CRUD, FLS, and Record-Level Sharing layers.',
      status: PublishStatus.PUBLISHED,
      sortOrder: 3,
    },
  });

  const moduleIntegrations = await prisma.module.upsert({
    where: { courseId_slug: { courseId: platformCourse.id, slug: 'salesforce-integrations' } },
    update: {
      title: '4. Salesforce Integrations',
      summary: 'REST APIs, OAuth 2.0 flows, and secure callout architecture.',
      status: PublishStatus.PUBLISHED,
      sortOrder: 4,
    },
    create: {
      courseId: platformCourse.id,
      slug: 'salesforce-integrations',
      title: '4. Salesforce Integrations',
      summary: 'REST APIs, OAuth 2.0 flows, and secure callout architecture.',
      status: PublishStatus.PUBLISHED,
      sortOrder: 4,
    },
  });

  const moduleDataManagement = await prisma.module.upsert({
    where: { courseId_slug: { courseId: platformCourse.id, slug: 'data-management-ldv' } },
    update: {
      title: '5. Data Management & Large Data Volumes',
      summary: 'Data governance, Bulk API 2.0, indexing, selectivity, data skew, and archiving.',
      status: PublishStatus.PUBLISHED,
      sortOrder: 5,
    },
    create: {
      courseId: platformCourse.id,
      slug: 'data-management-ldv',
      title: '5. Data Management & Large Data Volumes',
      summary: 'Data governance, Bulk API 2.0, indexing, selectivity, data skew, and archiving.',
      status: PublishStatus.PUBLISHED,
      sortOrder: 5,
    },
  });

  const architectureCourse = await prisma.course.upsert({
    where: { slug: 'enterprise-architecture-devops' },
    update: {
      title: 'Architecture & DevOps',
      summary:
        'Enterprise design patterns, trigger frameworks, multi-org strategy, SFDX CI/CD, observability, and Agentforce.',
      description:
        'Senior Salesforce engineering path covering scalable architecture, automated testing and delivery pipelines, and advanced platform capabilities.',
      level: DifficultyLevel.ADVANCED,
      estimatedHours: 8,
      status: PublishStatus.PUBLISHED,
      isPublicSample: false,
      sortOrder: 4,
    },
    create: {
      slug: 'enterprise-architecture-devops',
      title: 'Architecture & DevOps',
      summary:
        'Enterprise design patterns, trigger frameworks, multi-org strategy, SFDX CI/CD, observability, and Agentforce.',
      description:
        'Senior Salesforce engineering path covering scalable architecture, automated testing and delivery pipelines, and advanced platform capabilities.',
      level: DifficultyLevel.ADVANCED,
      estimatedHours: 8,
      status: PublishStatus.PUBLISHED,
      isPublicSample: false,
      sortOrder: 4,
    },
  });

  const moduleArchitecture = await prisma.module.upsert({
    where: { courseId_slug: { courseId: architectureCourse.id, slug: 'salesforce-architecture' } },
    update: {
      title: '1. Salesforce Architecture',
      summary: 'Layered architecture, design patterns, transactions, multi-org strategy, and scalability.',
      status: PublishStatus.PUBLISHED,
      sortOrder: 1,
    },
    create: {
      courseId: architectureCourse.id,
      slug: 'salesforce-architecture',
      title: '1. Salesforce Architecture',
      summary: 'Layered architecture, design patterns, transactions, multi-org strategy, and scalability.',
      status: PublishStatus.PUBLISHED,
      sortOrder: 1,
    },
  });

  const moduleDevOps = await prisma.module.upsert({
    where: { courseId_slug: { courseId: architectureCourse.id, slug: 'devops-advanced-salesforce' } },
    update: {
      title: '2. DevOps & Advanced Salesforce',
      summary: 'SFDX, Git, CI/CD, static analysis, release management, observability, and Agentforce.',
      status: PublishStatus.PUBLISHED,
      sortOrder: 2,
    },
    create: {
      courseId: architectureCourse.id,
      slug: 'devops-advanced-salesforce',
      title: '2. DevOps & Advanced Salesforce',
      summary: 'SFDX, Git, CI/CD, static analysis, release management, observability, and Agentforce.',
      status: PublishStatus.PUBLISHED,
      sortOrder: 2,
    },
  });

  // Lesson 1: Published public sample
  const lesson1 = await prisma.lesson.upsert({
    where: { slug: 'multi-tenant-architecture-basics' },
    update: {
      moduleId: module1.id,
      title: 'Multi-Tenant Architecture & Declarative vs Programmatic',
      summary:
        'Learn why Salesforce enforces governor limits and how to decide between Flow/config and Apex code.',
      level: DifficultyLevel.BEGINNER,
      estimatedMinutes: 15,
      status: PublishStatus.PUBLISHED,
      isPublicSample: true,
      sortOrder: 1,
    },
    create: {
      moduleId: module1.id,
      slug: 'multi-tenant-architecture-basics',
      title: 'Multi-Tenant Architecture & Declarative vs Programmatic',
      summary:
        'Learn why Salesforce enforces governor limits and how to decide between Flow/config and Apex code.',
      level: DifficultyLevel.BEGINNER,
      estimatedMinutes: 15,
      status: PublishStatus.PUBLISHED,
      isPublicSample: true,
      sortOrder: 1,
    },
  });

  await prisma.lessonStep.deleteMany({ where: { lessonId: lesson1.id } });
  await prisma.lessonStep.createMany({
    data: [
      {
        lessonId: lesson1.id,
        stepNumber: 1,
        title: 'Shared runtime infrastructure',
        explanation:
          'Multiple customer orgs share underlying application servers and database infrastructure while remaining logically isolated by org ID.',
        highlight: 'Isolation + shared compute',
      },
      {
        lessonId: lesson1.id,
        stepNumber: 2,
        title: 'Metadata-driven execution',
        explanation:
          'Your custom objects, fields, validation rules, and Flows are stored as metadata and interpreted at runtime by the platform.',
        highlight: 'Zero manual server upgrades',
      },
      {
        lessonId: lesson1.id,
        stepNumber: 3,
        title: 'Governor limits protect all tenants',
        explanation:
          'Because resources are shared, each Apex transaction enforces limits (for example, synchronous transactions allow up to 100 SOQL queries and 150 DML statements).',
        highlight: 'Predictable fairness at scale',
      },
    ],
  });

  await prisma.contentBlock.deleteMany({ where: { lessonId: lesson1.id } });
  await prisma.contentBlock.createMany({
    data: [
      {
        lessonId: lesson1.id,
        type: ContentBlockType.OVERVIEW,
        title: 'Concept in simple language',
        body: 'Think of Salesforce like a modern apartment building: every tenant has a private, locked apartment (your Org), while sharing the electricity, plumbing, and building security (compute, storage, upgrades). Governor limits are the circuit breakers that stop one tenant from knocking out power for everyone else.',
        sortOrder: 1,
      },
      {
        lessonId: lesson1.id,
        type: ContentBlockType.KEY_POINTS,
        title: 'Declarative vs Programmatic: How to choose',
        body: 'Start with declarative tools (Validation Rules, Formula Fields, Record-Triggered Flows) when requirements fit cleanly and remain maintainable.\nMove to Apex when you need complex cross-object algorithms, custom transactional orchestration, high-volume batch processing, or advanced integrations.\nCombine both intentionally: avoid duplicating the same business rule in both Flow and Apex unless strictly required.',
        sortOrder: 2,
      },
      {
        lessonId: lesson1.id,
        type: ContentBlockType.CALLOUT,
        title: 'Business requirement example',
        body: 'A support team wants to set Case Priority to High whenever an Enterprise Account opens a Case. A simple Record-Triggered Flow handles this cleanly without writing Apex or maintaining unit tests for trivial field updates.',
        sortOrder: 3,
      },
      {
        lessonId: lesson1.id,
        type: ContentBlockType.INTERVIEW_QA,
        title: 'Interview Question: Why does Salesforce have governor limits?',
        body: 'Strong answer: Salesforce runs on a multi-tenant architecture where customers share runtime and database resources. Governor limits prevent any single org or poorly written transaction from monopolizing CPU, memory, SOQL, or DML capacity, ensuring reliable performance for every tenant.',
        sortOrder: 4,
      },
      {
        lessonId: lesson1.id,
        type: ContentBlockType.EXERCISE,
        title: 'Hands-on check',
        body: 'List three automation requirements from a service desk (e.g., auto-closing stale cases, validating phone format, calling an external shipping API with retries) and decide whether each belongs in Validation Rule, Flow, or Apex. Write your reasoning in Study Notes.',
        sortOrder: 5,
      },
    ],
  });

  // Lesson 2: Published, student-only (requires authentication)
  const lesson2 = await prisma.lesson.upsert({
    where: { slug: 'standard-custom-objects-relationships' },
    update: {
      moduleId: module1.id,
      title: 'Standard vs Custom Objects & Relationships',
      summary:
        'Design clean Salesforce schemas using Lookup, Master-Detail, and Junction Objects.',
      level: DifficultyLevel.BEGINNER,
      estimatedMinutes: 20,
      status: PublishStatus.PUBLISHED,
      isPublicSample: false,
      sortOrder: 2,
    },
    create: {
      moduleId: module1.id,
      slug: 'standard-custom-objects-relationships',
      title: 'Standard vs Custom Objects & Relationships',
      summary:
        'Design clean Salesforce schemas using Lookup, Master-Detail, and Junction Objects.',
      level: DifficultyLevel.BEGINNER,
      estimatedMinutes: 20,
      status: PublishStatus.PUBLISHED,
      isPublicSample: false,
      sortOrder: 2,
    },
  });

  await prisma.lessonStep.deleteMany({ where: { lessonId: lesson2.id } });
  await prisma.lessonStep.createMany({
    data: [
      {
        lessonId: lesson2.id,
        stepNumber: 1,
        title: 'Start with standard objects',
        explanation:
          'Account, Contact, Case, and Opportunity ship with built-in reporting, sharing, and standard automation. Reuse them whenever they match the domain concept.',
        highlight: 'Avoid reinventing Account/Contact',
      },
      {
        lessonId: lesson2.id,
        stepNumber: 2,
        title: 'Choose Lookup vs Master-Detail carefully',
        explanation:
          'Master-Detail enforces parent ownership, cascade deletes, and enables Roll-Up Summary fields. Lookup creates a looser link with independent sharing.',
        highlight: 'Ownership & cascade delete',
      },
      {
        lessonId: lesson2.id,
        stepNumber: 3,
        title: 'Model many-to-many with Junction Objects',
        explanation:
          'A custom object with two Master-Detail relationships models many-to-many links cleanly (for example, Student_Enrollment__c linking Contact and Course__c).',
        highlight: 'Two Master-Detail fields',
      },
    ],
  });

  await prisma.contentBlock.deleteMany({ where: { lessonId: lesson2.id } });
  await prisma.contentBlock.createMany({
    data: [
      {
        lessonId: lesson2.id,
        type: ContentBlockType.OVERVIEW,
        title: 'Why data modeling comes first',
        body: 'Data model choices directly shape your sharing model, Flow simplicity, SOQL performance, and reporting flexibility. Changing a Master-Detail to a Lookup later is much harder once records and automation exist.',
        sortOrder: 1,
      },
      {
        lessonId: lesson2.id,
        type: ContentBlockType.KEY_POINTS,
        title: 'Common mistakes to avoid',
        body: 'Creating duplicate custom objects when standard Account or Case fits.\nUsing Master-Detail when child records must have independent owners or sharing rules.\nForgetting to index external ID or lookup fields used in large-data-volume queries.',
        sortOrder: 2,
      },
      {
        lessonId: lesson2.id,
        type: ContentBlockType.INTERVIEW_QA,
        title: 'Interview Question: When would you pick Master-Detail over Lookup?',
        body: 'Use Master-Detail when the child record should not exist without the parent, must inherit parent sharing/ownership, should be deleted when the parent is deleted, or when you need declarative Roll-Up Summary fields on the parent.',
        sortOrder: 3,
      },
    ],
  });

  // Lesson 3: Published public sample with complete Apex code example
  const lesson3 = await prisma.lesson.upsert({
    where: { slug: 'apex-triggers-bulkification-basics' },
    update: {
      moduleId: module2.id,
      title: 'Apex Triggers & Bulkification Basics',
      summary:
        'Write governor-limit-safe triggers that process up to 200 records per batch cleanly.',
      level: DifficultyLevel.INTERMEDIATE,
      estimatedMinutes: 25,
      status: PublishStatus.PUBLISHED,
      isPublicSample: true,
      sortOrder: 1,
    },
    create: {
      moduleId: module2.id,
      slug: 'apex-triggers-bulkification-basics',
      title: 'Apex Triggers & Bulkification Basics',
      summary:
        'Write governor-limit-safe triggers that process up to 200 records per batch cleanly.',
      level: DifficultyLevel.INTERMEDIATE,
      estimatedMinutes: 25,
      status: PublishStatus.PUBLISHED,
      isPublicSample: true,
      sortOrder: 1,
    },
  });

  await prisma.lessonStep.deleteMany({ where: { lessonId: lesson3.id } });
  await prisma.lessonStep.createMany({
    data: [
      {
        lessonId: lesson3.id,
        stepNumber: 1,
        title: 'Collect parent IDs into a Set',
        explanation:
          'Iterate through Trigger.new once to gather unique AccountId values instead of running SOQL inside the loop.',
        highlight: 'Zero SOQL in loops',
      },
      {
        lessonId: lesson3.id,
        stepNumber: 2,
        title: 'Execute one bulkified SOQL query',
        explanation:
          'Query all referenced Account records in a single Map<Id, Account> query for O(1) lookup.',
        highlight: '1 SOQL query for 200 records',
      },
      {
        lessonId: lesson3.id,
        stepNumber: 3,
        title: 'Apply changes in memory',
        explanation:
          'In a before-insert/before-update trigger, modifying Trigger.new fields automatically persists with no extra DML statement.',
        highlight: '0 extra DML needed',
      },
    ],
  });

  await prisma.contentBlock.deleteMany({ where: { lessonId: lesson3.id } });
  await prisma.contentBlock.createMany({
    data: [
      {
        lessonId: lesson3.id,
        type: ContentBlockType.OVERVIEW,
        title: 'Why bulkification is mandatory',
        body: 'In Salesforce, Data Loader, API calls, and batch jobs pass up to 200 records into a trigger invocation at once. Placing a SOQL query or DML statement inside a for-loop breaks immediately once a batch exceeds governor limits.',
        sortOrder: 1,
      },
      {
        lessonId: lesson3.id,
        type: ContentBlockType.CODE,
        title: 'Bulk-safe Case trigger and handler (Apex)',
        codeLanguage: 'apex',
        body: `trigger CaseTrigger on Case (before insert) {
    if (Trigger.isBefore && Trigger.isInsert) {
        CaseTriggerHandler.assignPriorityFromAccount(Trigger.new);
    }
}

public with sharing class CaseTriggerHandler {
    public static void assignPriorityFromAccount(List<Case> newCases) {
        Set<Id> accountIds = new Set<Id>();
        for (Case c : newCases) {
            if (c.AccountId != null && String.isBlank(c.Priority)) {
                accountIds.add(c.AccountId);
            }
        }
        if (accountIds.isEmpty()) {
            return;
        }

        Map<Id, Account> accountsById = new Map<Id, Account>([
            SELECT Id, Industry
            FROM Account
            WHERE Id IN :accountIds
        ]);

        for (Case c : newCases) {
            Account parent = accountsById.get(c.AccountId);
            if (parent != null && parent.Industry == 'Financial Services') {
                c.Priority = 'High';
            }
        }
    }
}`,
        sortOrder: 2,
      },
      {
        lessonId: lesson3.id,
        type: ContentBlockType.CALLOUT,
        title: 'Governor limits & security note',
        body: 'Using `with sharing` respects record-level sharing rules for the running user. In a synchronous transaction, this pattern consumes only 1 SOQL query and 0 extra DML statements regardless of whether 1 or 200 Cases are inserted.',
        sortOrder: 3,
      },
      {
        lessonId: lesson3.id,
        type: ContentBlockType.EXERCISE,
        title: 'Hands-on exercise',
        body: 'Extend `assignPriorityFromAccount` mentally or in your Study Notes so it also sets `c.Priority = \'Medium\'` for `Healthcare` accounts and write down what unit test scenarios you would assert (bulk insert of 200 Cases, null AccountId, existing Priority preserved).',
        sortOrder: 4,
      },
    ],
  });

  // Lesson 4: DRAFT (unpublished) — must remain hidden from guests & students
  await prisma.lesson.upsert({
    where: { slug: 'draft-trigger-recursion-control' },
    update: {
      moduleId: module2.id,
      title: 'Draft: Trigger Recursion Control',
      summary: 'Unpublished draft lesson used to verify access control.',
      level: DifficultyLevel.ADVANCED,
      estimatedMinutes: 20,
      status: PublishStatus.DRAFT,
      isPublicSample: false,
      sortOrder: 2,
    },
    create: {
      moduleId: module2.id,
      slug: 'draft-trigger-recursion-control',
      title: 'Draft: Trigger Recursion Control',
      summary: 'Unpublished draft lesson used to verify access control.',
      level: DifficultyLevel.ADVANCED,
      estimatedMinutes: 20,
      status: PublishStatus.DRAFT,
      isPublicSample: false,
      sortOrder: 2,
    },
  });

  // Route existing inline lessons into their ordered course modules
  await prisma.lesson.update({
    where: { slug: 'standard-custom-objects-relationships' },
    data: { moduleId: module1DataUi.id, sortOrder: 1 },
  });
  await prisma.lesson.update({
    where: { slug: 'apex-triggers-bulkification-basics' },
    data: { moduleId: module2.id, sortOrder: 5 },
  });
  await prisma.lesson.update({
    where: { slug: 'draft-trigger-recursion-control' },
    data: { moduleId: module2.id, sortOrder: 7 },
  });

  const ALL_CURRICULUM_LESSONS = [
    ...BATCH_1_NEW_LESSONS,
    ...BATCH_2_LESSONS,
    ...BATCH_3_LESSONS,
    ...BATCH_4_LESSONS,
    ...BATCH_5_LESSONS,
    ...BATCH_6_LESSONS,
    ...BATCH_7_LESSONS,
    ...BATCH_8_LESSONS,
    ...BATCH_9_LESSONS,
    ...BATCH_10_LESSONS,
    ...BATCH_11_LESSONS,
    ...BATCH_12_LESSONS,
    ...BATCH_13_LESSONS,
    ...BATCH_14_LESSONS,
    ...BATCH_15_LESSONS,
    ...BATCH_16_LESSONS,
    ...BATCH_17_LESSONS,
    ...BATCH_18_LESSONS,
    ...BATCH_19_LESSONS,
    ...BATCH_20_LESSONS,
    ...BATCH_21_LESSONS,
    ...BATCH_22_LESSONS,
  ];

  // Explicit ordered placement across Courses & Modules for a clean learning path.
  const lessonPlacement: Record<string, { moduleId: string; sortOrder: number }> = {
    // Course 1 — Salesforce Fundamentals (Complete Admin Path: 12/12)
    'sandboxes-release-cycles': { moduleId: module1.id, sortOrder: 2 },
    'salesforce-record-ids': { moduleId: module1.id, sortOrder: 3 },
    'fields-formulas-rollups': { moduleId: module1DataUi.id, sortOrder: 2 },
    'validation-rules-duplicate-rules': { moduleId: module1DataUi.id, sortOrder: 3 },
    'page-layouts-lightning-pages': { moduleId: module1DataUi.id, sortOrder: 4 },
    'profiles-permission-sets-intro': { moduleId: module1Admin.id, sortOrder: 1 },
    'reports-dashboards-basics': { moduleId: module1Admin.id, sortOrder: 2 },
    'case-management-service-cloud': { moduleId: module1Admin.id, sortOrder: 3 },
    'appexchange-managed-packages': { moduleId: module1Admin.id, sortOrder: 4 },
    'declarative-vs-code-framework': { moduleId: module1Admin.id, sortOrder: 5 },
    // Course 2 — Apex & Asynchronous Development
    'apex-collections-lists-sets-maps': { moduleId: module2.id, sortOrder: 1 },
    'soql-relationships-aggregates': { moduleId: module2.id, sortOrder: 2 },
    'sosl-full-text-search': { moduleId: module2.id, sortOrder: 3 },
    'dml-statements-vs-database-methods': { moduleId: module2.id, sortOrder: 4 },
    'order-of-execution-deep-dive': { moduleId: module2.id, sortOrder: 6 },
    'trigger-recursion-control': { moduleId: module2.id, sortOrder: 7 },
    'exception-handling-custom-errors': { moduleId: module2.id, sortOrder: 8 },
    'apex-governor-limits-guide': { moduleId: module2.id, sortOrder: 9 },
    'apex-unit-testing-best-practices': { moduleId: module2.id, sortOrder: 10 },
    'dynamic-apex-schema-describe': { moduleId: module2.id, sortOrder: 11 },
    'apex-security-user-mode': { moduleId: module2.id, sortOrder: 12 },
    'batch-apex-isolated-transactions': { moduleId: moduleAsyncApex.id, sortOrder: 3 },
    'queueable-apex-chaining': { moduleId: moduleAsyncApex.id, sortOrder: 4 },
    'async-apex-comparison-matrix': { moduleId: moduleAsyncApex.id, sortOrder: 1 },
    'future-methods-limitations': { moduleId: moduleAsyncApex.id, sortOrder: 2 },
    'transaction-finalizers-retries': { moduleId: moduleAsyncApex.id, sortOrder: 5 },
    'database-stateful-serialization': { moduleId: moduleAsyncApex.id, sortOrder: 6 },
    'scheduled-apex-cron-expressions': { moduleId: moduleAsyncApex.id, sortOrder: 7 },
    'flex-queue-async-limits': { moduleId: moduleAsyncApex.id, sortOrder: 8 },
    'callouts-from-async-apex': { moduleId: moduleAsyncApex.id, sortOrder: 9 },
    'batch-error-logging-partial-success': { moduleId: moduleAsyncApex.id, sortOrder: 10 },
    'testing-async-apex': { moduleId: moduleAsyncApex.id, sortOrder: 11 },
    'async-design-anti-patterns': { moduleId: moduleAsyncApex.id, sortOrder: 12 },
    // Course 3 — UI, Automation, Security & Integrations
    'lwc-architecture-shadow-dom': { moduleId: moduleLwc.id, sortOrder: 1 },
    'lwc-reactivity-decorators': { moduleId: moduleLwc.id, sortOrder: 2 },
    'lwc-lifecycle-hooks': { moduleId: moduleLwc.id, sortOrder: 3 },
    'lwc-parent-child-events': { moduleId: moduleLwc.id, sortOrder: 4 },
    'lwc-lightning-message-service': { moduleId: moduleLwc.id, sortOrder: 5 },
    'lwc-lightning-data-service': { moduleId: moduleLwc.id, sortOrder: 6 },
    'lwc-calling-apex-cacheable': { moduleId: moduleLwc.id, sortOrder: 7 },
    'lwc-datatable-inline-edit': { moduleId: moduleLwc.id, sortOrder: 8 },
    'lwc-reusable-components-slots': { moduleId: moduleLwc.id, sortOrder: 9 },
    'lwc-error-handling-toasts': { moduleId: moduleLwc.id, sortOrder: 10 },
    'lwc-jest-testing': { moduleId: moduleLwc.id, sortOrder: 11 },
    'lwc-performance-accessibility': { moduleId: moduleLwc.id, sortOrder: 12 },
    'salesforce-automation-overview': { moduleId: moduleFlows.id, sortOrder: 1 },
    'record-triggered-flow-before-vs-after': { moduleId: moduleFlows.id, sortOrder: 2 },
    'screen-flows-guided-processes': { moduleId: moduleFlows.id, sortOrder: 3 },
    'scheduled-triggered-flows': { moduleId: moduleFlows.id, sortOrder: 4 },
    'autolaunched-flows-subflows': { moduleId: moduleFlows.id, sortOrder: 5 },
    'flow-elements-collection-processing': { moduleId: moduleFlows.id, sortOrder: 6 },
    'flow-invocable-apex-integration': { moduleId: moduleFlows.id, sortOrder: 7 },
    'flow-fault-paths-error-handling': { moduleId: moduleFlows.id, sortOrder: 8 },
    'flow-security-execution-context': { moduleId: moduleFlows.id, sortOrder: 9 },
    'flow-testing-debugging': { moduleId: moduleFlows.id, sortOrder: 10 },
    'record-triggered-flow-vs-apex-trigger': { moduleId: moduleFlows.id, sortOrder: 11 },
    'end-to-end-automation-architecture': { moduleId: moduleFlows.id, sortOrder: 12 },
    'salesforce-security-model': { moduleId: moduleSecurity.id, sortOrder: 1 },
    'profiles-permission-sets-groups': { moduleId: moduleSecurity.id, sortOrder: 2 },
    'organization-wide-defaults-owd': { moduleId: moduleSecurity.id, sortOrder: 3 },
    'role-hierarchy-access': { moduleId: moduleSecurity.id, sortOrder: 4 },
    'sharing-rules-public-groups': { moduleId: moduleSecurity.id, sortOrder: 5 },
    'manual-and-apex-managed-sharing': { moduleId: moduleSecurity.id, sortOrder: 6 },
    'crud-fls-record-sharing-layers': { moduleId: moduleSecurity.id, sortOrder: 7 },
    'crud-fls-enforcement-patterns': { moduleId: moduleSecurity.id, sortOrder: 8 },
    'apex-sharing-execution-context': { moduleId: moduleSecurity.id, sortOrder: 9 },
    'secure-soql-dml-injection': { moduleId: moduleSecurity.id, sortOrder: 10 },
    'salesforce-oauth-external-client-apps': { moduleId: moduleSecurity.id, sortOrder: 11 },
    'enterprise-security-architecture': { moduleId: moduleSecurity.id, sortOrder: 12 },
    'rest-oauth-integration-basics': { moduleId: moduleIntegrations.id, sortOrder: 1 },
    'integration-fundamentals-patterns': { moduleId: moduleIntegrations.id, sortOrder: 2 },
    'rest-api-fundamentals-http': { moduleId: moduleIntegrations.id, sortOrder: 3 },
    'salesforce-rest-composite-apis': { moduleId: moduleIntegrations.id, sortOrder: 4 },
    'soap-api-enterprise-partner-wsdl': { moduleId: moduleIntegrations.id, sortOrder: 5 },
    'apex-rest-services-resource': { moduleId: moduleIntegrations.id, sortOrder: 6 },
    'apex-http-callouts-timeouts': { moduleId: moduleIntegrations.id, sortOrder: 7 },
    'named-external-credentials': { moduleId: moduleIntegrations.id, sortOrder: 8 },
    'platform-events-event-driven': { moduleId: moduleIntegrations.id, sortOrder: 9 },
    'middleware-mulesoft-patterns': { moduleId: moduleIntegrations.id, sortOrder: 10 },
    'bulk-api-2-high-volume': { moduleId: moduleIntegrations.id, sortOrder: 11 },
    'integration-reliability-idempotency': { moduleId: moduleIntegrations.id, sortOrder: 12 },
    'salesforce-data-management-basics': { moduleId: moduleDataManagement.id, sortOrder: 1 },
    'data-loader-import-wizard': { moduleId: moduleDataManagement.id, sortOrder: 2 },
    'data-migration-architecture': { moduleId: moduleDataManagement.id, sortOrder: 3 },
    'external-ids-upsert-keys': { moduleId: moduleDataManagement.id, sortOrder: 4 },
    'soql-query-optimisation-selectivity': { moduleId: moduleDataManagement.id, sortOrder: 5 },
    'large-data-volume-ldv-architecture': { moduleId: moduleDataManagement.id, sortOrder: 6 },
    'salesforce-indexing-query-plans': { moduleId: moduleDataManagement.id, sortOrder: 7 },
    'record-locking-concurrency': { moduleId: moduleDataManagement.id, sortOrder: 8 },
    'data-skew-prevention': { moduleId: moduleDataManagement.id, sortOrder: 9 },
    'data-archiving-retention-big-objects': { moduleId: moduleDataManagement.id, sortOrder: 10 },
    'salesforce-backup-recovery-dr': { moduleId: moduleDataManagement.id, sortOrder: 11 },
    'enterprise-data-architecture': { moduleId: moduleDataManagement.id, sortOrder: 12 },
    // Course 4 — Architecture & DevOps (Modules 9 & 10: 24/24)
    'salesforce-application-architecture': { moduleId: moduleArchitecture.id, sortOrder: 1 },
    'apex-design-patterns': { moduleId: moduleArchitecture.id, sortOrder: 2 },
    'trigger-framework-architecture': { moduleId: moduleArchitecture.id, sortOrder: 3 },
    'separation-of-concerns-modularity': { moduleId: moduleArchitecture.id, sortOrder: 4 },
    'governor-limits-architecture': { moduleId: moduleArchitecture.id, sortOrder: 5 },
    'transaction-boundaries-savepoints': { moduleId: moduleArchitecture.id, sortOrder: 6 },
    'multi-org-strategy-governance': { moduleId: moduleArchitecture.id, sortOrder: 7 },
    'integration-architecture-patterns': { moduleId: moduleArchitecture.id, sortOrder: 8 },
    'event-driven-architecture-cdc': { moduleId: moduleArchitecture.id, sortOrder: 9 },
    'scalability-performance-caching': { moduleId: moduleArchitecture.id, sortOrder: 10 },
    'technical-debt-refactoring': { moduleId: moduleArchitecture.id, sortOrder: 11 },
    'end-to-end-solution-design': { moduleId: moduleArchitecture.id, sortOrder: 12 },
    'salesforce-dx-source-driven': { moduleId: moduleDevOps.id, sortOrder: 1 },
    'salesforce-cli-workflows': { moduleId: moduleDevOps.id, sortOrder: 2 },
    'git-version-control-branching': { moduleId: moduleDevOps.id, sortOrder: 3 },
    'metadata-api-package-xml': { moduleId: moduleDevOps.id, sortOrder: 4 },
    'salesforce-ci-cd-pipelines': { moduleId: moduleDevOps.id, sortOrder: 5 },
    'salesforce-testing-strategy': { moduleId: moduleDevOps.id, sortOrder: 6 },
    'code-quality-pmd-analyzer': { moduleId: moduleDevOps.id, sortOrder: 7 },
    'release-management-hotfixes': { moduleId: moduleDevOps.id, sortOrder: 8 },
    'monitoring-debugging-event-logs': { moduleId: moduleDevOps.id, sortOrder: 9 },
    'advanced-platform-features-cmdt': { moduleId: moduleDevOps.id, sortOrder: 10 },
    'salesforce-ai-agentforce-basics': { moduleId: moduleDevOps.id, sortOrder: 11 },
    'complete-enterprise-delivery-capstone': { moduleId: moduleDevOps.id, sortOrder: 12 },
  };

  for (let idx = 0; idx < ALL_CURRICULUM_LESSONS.length; idx++) {
    const item = ALL_CURRICULUM_LESSONS[idx];
    const target = lessonPlacement[item.slug] ?? {
      moduleId: module2.id,
      sortOrder: idx + 1,
    };
    const lessonRecord = await prisma.lesson.upsert({
      where: { slug: item.slug },
      update: {
        moduleId: target.moduleId,
        title: item.title,
        summary: item.summary,
        level: DifficultyLevel[item.level],
        estimatedMinutes: item.estimatedMinutes,
        status: PublishStatus.PUBLISHED,
        isPublicSample: item.isPublicSample,
        sortOrder: target.sortOrder,
      },
      create: {
        moduleId: target.moduleId,
        slug: item.slug,
        title: item.title,
        summary: item.summary,
        level: DifficultyLevel[item.level],
        estimatedMinutes: item.estimatedMinutes,
        status: PublishStatus.PUBLISHED,
        isPublicSample: item.isPublicSample,
        sortOrder: target.sortOrder,
      },
    });

    await prisma.lessonStep.deleteMany({ where: { lessonId: lessonRecord.id } });
    await prisma.lessonStep.createMany({
      data: item.executionSteps.map((step) => ({
        lessonId: lessonRecord.id,
        stepNumber: step.stepNumber,
        title: step.title,
        explanation: step.explanation,
        highlight: step.highlight,
      })),
    });

    await prisma.contentBlock.deleteMany({ where: { lessonId: lessonRecord.id } });
    const blocks: Array<{
      lessonId: string;
      type: ContentBlockType;
      title: string;
      body: string;
      codeLanguage?: string;
      sortOrder: number;
    }> = [
      {
        lessonId: lessonRecord.id,
        type: ContentBlockType.OVERVIEW,
        title: 'Concept in simple language',
        body: `${item.conceptDefinition}\n\nWhy it is needed: ${item.whyNeeded}`,
        sortOrder: 1,
      },
      {
        lessonId: lessonRecord.id,
        type: ContentBlockType.CALLOUT,
        title: 'Real-world business use case',
        body: `${item.businessUseCase}${item.simulationSceneId ? `\n\nInteractive 2D/3D Simulation ID: ${item.simulationSceneId} (open /simulations).` : ''}`,
        sortOrder: 2,
      },
    ];

    if (item.codeExample) {
      blocks.push({
        lessonId: lessonRecord.id,
        type: ContentBlockType.CODE,
        title: item.codeExample.title,
        codeLanguage: item.codeExample.language,
        body: item.codeExample.source,
        sortOrder: 3,
      });
    }

    blocks.push(
      {
        lessonId: lessonRecord.id,
        type: ContentBlockType.TEXT,
        title: 'Behind the scenes & Governor limits / Security',
        body: `${item.behindTheScenes}\n\nLimits & Security: ${item.limitsAndSecurity}`,
        sortOrder: 4,
      },
      {
        lessonId: lessonRecord.id,
        type: ContentBlockType.KEY_POINTS,
        title: 'Common mistakes & production best practices',
        body: [
          ...item.commonMistakes.map((m) => `Mistake: ${m}`),
          ...item.bestPractices.map((b) => `Best Practice: ${b}`),
        ].join('\n'),
        sortOrder: 5,
      },
      {
        lessonId: lessonRecord.id,
        type: ContentBlockType.INTERVIEW_QA,
        title: 'Interview Questions',
        body: item.interviewQuestions
          .map((q) => `[${q.difficulty}] ${q.question}\nAnswer: ${q.answer}`)
          .join('\n\n'),
        sortOrder: 6,
      },
      {
        lessonId: lessonRecord.id,
        type: ContentBlockType.EXERCISE,
        title: 'Hands-on exercise & Knowledge check',
        body: `${item.handsOnExercise}\n\nKnowledge check: ${item.knowledgeCheck.question}\nExplanation: ${item.knowledgeCheck.explanation}`,
        sortOrder: 7,
      },
    );

    await prisma.contentBlock.createMany({ data: blocks });
  }

  // Safely remove empty legacy modules left over after reorganizing lessons
  await prisma.module.deleteMany({
    where: {
      slug: { in: ['apex-execution-essentials', 'core-patterns-batch-1'] },
      lessons: { none: {} },
    },
  });

  console.log(
    `Seed completed cleanly: 4 courses, 12 ordered modules, ${4 + ALL_CURRICULUM_LESSONS.length} lessons.`,
  );
}

seed()
  .catch((error) => {
    console.error('Seed failed:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
