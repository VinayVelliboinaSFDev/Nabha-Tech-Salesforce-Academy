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

dotenv.config({ path: path.resolve(process.cwd(), '..', '.env') });
dotenv.config({ path: path.resolve(process.cwd(), '.env') });

const prisma = new PrismaClient();

async function seed() {
  const course = await prisma.course.upsert({
    where: { slug: 'salesforce-fundamentals-apex-essentials' },
    update: {
      title: 'Salesforce Fundamentals & Apex Essentials',
      summary:
        'Understand multi-tenant architecture, core data modeling, and bulk-safe Apex triggers.',
      description:
        'A foundational course combining clear platform concepts, real-world business scenarios, governor-limit awareness, and clean Apex code examples.',
      level: DifficultyLevel.BEGINNER,
      estimatedHours: 4,
      status: PublishStatus.PUBLISHED,
      isPublicSample: true,
      sortOrder: 1,
    },
    create: {
      slug: 'salesforce-fundamentals-apex-essentials',
      title: 'Salesforce Fundamentals & Apex Essentials',
      summary:
        'Understand multi-tenant architecture, core data modeling, and bulk-safe Apex triggers.',
      description:
        'A foundational course combining clear platform concepts, real-world business scenarios, governor-limit awareness, and clean Apex code examples.',
      level: DifficultyLevel.BEGINNER,
      estimatedHours: 4,
      status: PublishStatus.PUBLISHED,
      isPublicSample: true,
      sortOrder: 1,
    },
  });

  const module1 = await prisma.module.upsert({
    where: { courseId_slug: { courseId: course.id, slug: 'platform-foundations' } },
    update: {
      title: 'Platform Foundations',
      summary: 'Multi-tenancy, metadata-driven architecture, and core data modeling.',
      status: PublishStatus.PUBLISHED,
      sortOrder: 1,
    },
    create: {
      courseId: course.id,
      slug: 'platform-foundations',
      title: 'Platform Foundations',
      summary: 'Multi-tenancy, metadata-driven architecture, and core data modeling.',
      status: PublishStatus.PUBLISHED,
      sortOrder: 1,
    },
  });

  const module2 = await prisma.module.upsert({
    where: { courseId_slug: { courseId: course.id, slug: 'apex-execution-essentials' } },
    update: {
      title: 'Apex Execution Essentials',
      summary: 'Bulk-safe triggers, transaction boundaries, and governor limits.',
      status: PublishStatus.PUBLISHED,
      sortOrder: 2,
    },
    create: {
      courseId: course.id,
      slug: 'apex-execution-essentials',
      title: 'Apex Execution Essentials',
      summary: 'Bulk-safe triggers, transaction boundaries, and governor limits.',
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

  // V1.5 Batch 1: Core Architecture Path (Batch Apex, Security CRUD/FLS/Sharing, REST/OAuth)
  const coreCourse = await prisma.course.upsert({
    where: { slug: 'salesforce-architecture-core-path' },
    update: {
      title: 'Salesforce Core Architecture Path (V1.5 Batch 1)',
      summary:
        'Deep dives into Async Batch Apex, separated CRUD/FLS/Sharing security, and OAuth 2.0 REST integrations.',
      description:
        'Quality-reviewed lessons mapped to interactive 2D/3D simulations, governor-limit rules, interview Q&A, and hands-on exercises.',
      level: DifficultyLevel.INTERMEDIATE,
      estimatedHours: 6,
      status: PublishStatus.PUBLISHED,
      isPublicSample: true,
      sortOrder: 2,
    },
    create: {
      slug: 'salesforce-architecture-core-path',
      title: 'Salesforce Core Architecture Path (V1.5 Batch 1)',
      summary:
        'Deep dives into Async Batch Apex, separated CRUD/FLS/Sharing security, and OAuth 2.0 REST integrations.',
      description:
        'Quality-reviewed lessons mapped to interactive 2D/3D simulations, governor-limit rules, interview Q&A, and hands-on exercises.',
      level: DifficultyLevel.INTERMEDIATE,
      estimatedHours: 6,
      status: PublishStatus.PUBLISHED,
      isPublicSample: true,
      sortOrder: 2,
    },
  });

  const coreModule = await prisma.module.upsert({
    where: { courseId_slug: { courseId: coreCourse.id, slug: 'core-patterns-batch-1' } },
    update: {
      title: 'Core Patterns — Batch 1',
      summary: 'Reviewed lessons across Async Apex, Security, and Integrations.',
      status: PublishStatus.PUBLISHED,
      sortOrder: 1,
    },
    create: {
      courseId: coreCourse.id,
      slug: 'core-patterns-batch-1',
      title: 'Core Patterns — Batch 1',
      summary: 'Reviewed lessons across Async Apex, Security, and Integrations.',
      status: PublishStatus.PUBLISHED,
      sortOrder: 1,
    },
  });

  const ALL_CURRICULUM_LESSONS = [...BATCH_1_NEW_LESSONS, ...BATCH_2_LESSONS];
  for (let idx = 0; idx < ALL_CURRICULUM_LESSONS.length; idx++) {
    const item = ALL_CURRICULUM_LESSONS[idx];
    const lessonRecord = await prisma.lesson.upsert({
      where: { slug: item.slug },
      update: {
        moduleId: coreModule.id,
        title: item.title,
        summary: item.summary,
        level: DifficultyLevel[item.level],
        estimatedMinutes: item.estimatedMinutes,
        status: PublishStatus.PUBLISHED,
        isPublicSample: item.isPublicSample,
        sortOrder: idx + 1,
      },
      create: {
        moduleId: coreModule.id,
        slug: item.slug,
        title: item.title,
        summary: item.summary,
        level: DifficultyLevel[item.level],
        estimatedMinutes: item.estimatedMinutes,
        status: PublishStatus.PUBLISHED,
        isPublicSample: item.isPublicSample,
        sortOrder: idx + 1,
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

  console.log(
    `Seed completed cleanly: 2 courses, 3 modules, ${4 + ALL_CURRICULUM_LESSONS.length} lessons.`,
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
