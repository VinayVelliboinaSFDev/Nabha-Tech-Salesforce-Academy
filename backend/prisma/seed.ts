import * as path from 'node:path';
import dotenv from 'dotenv';
import {
  ContentBlockType,
  DifficultyLevel,
  PrismaClient,
  PublishStatus,
} from '@prisma/client';
import {
  ACADEMY_TRACKS,
  computeEstimatedHours,
} from '../src/curriculum/tracks';

dotenv.config({ path: path.resolve(process.cwd(), '..', '.env') });
dotenv.config({ path: path.resolve(process.cwd(), '.env') });

const prisma = new PrismaClient();

const LEGACY_COURSE_SLUGS = [
  'salesforce-architecture-core-path',
  'ui-automation-security-integrations',
  'enterprise-architecture-devops',
];

const REMOVED_LESSON_SLUGS = [
  'appexchange-managed-packages',
  'declarative-vs-code-framework',
  'case-management-service-cloud',
];

async function seed() {
  const activeCourseSlugs = new Set(ACADEMY_TRACKS.map((c) => c.slug));
  const activeModuleKeys = new Set<string>();
  const activeLessonSlugs = new Set<string>();

  let totalModules = 0;
  let totalPublishedLessons = 0;
  let coreApexTriggersModuleId: string | null = null;

  for (const course of ACADEMY_TRACKS) {
    const estimatedHours = computeEstimatedHours(course);
    const courseRecord = await prisma.course.upsert({
      where: { slug: course.slug },
      update: {
        title: course.title,
        summary: course.summary,
        description: course.description,
        level: DifficultyLevel[course.level],
        estimatedHours,
        status: PublishStatus.PUBLISHED,
        isPublicSample: course.isPublicSample,
        sortOrder: course.sortOrder,
      },
      create: {
        slug: course.slug,
        title: course.title,
        summary: course.summary,
        description: course.description,
        level: DifficultyLevel[course.level],
        estimatedHours,
        status: PublishStatus.PUBLISHED,
        isPublicSample: course.isPublicSample,
        sortOrder: course.sortOrder,
      },
    });

    for (let mIdx = 0; mIdx < course.modules.length; mIdx++) {
      const mod = course.modules[mIdx];
      totalModules++;
      activeModuleKeys.add(`${courseRecord.id}:${mod.slug}`);

      const moduleRecord = await prisma.module.upsert({
        where: {
          courseId_slug: { courseId: courseRecord.id, slug: mod.slug },
        },
        update: {
          title: mod.title,
          summary: mod.summary,
          status: PublishStatus.PUBLISHED,
          sortOrder: mIdx + 1,
        },
        create: {
          courseId: courseRecord.id,
          slug: mod.slug,
          title: mod.title,
          summary: mod.summary,
          status: PublishStatus.PUBLISHED,
          sortOrder: mIdx + 1,
        },
      });

      if (mod.slug === 'core-apex-triggers') {
        coreApexTriggersModuleId = moduleRecord.id;
      }

      for (let lIdx = 0; lIdx < mod.lessons.length; lIdx++) {
        const item = mod.lessons[lIdx];
        totalPublishedLessons++;
        activeLessonSlugs.add(item.slug);

        const lessonRecord = await prisma.lesson.upsert({
          where: { slug: item.slug },
          update: {
            moduleId: moduleRecord.id,
            title: item.title,
            summary: item.summary,
            level: DifficultyLevel[item.level],
            estimatedMinutes: item.estimatedMinutes,
            status: PublishStatus.PUBLISHED,
            isPublicSample: item.isPublicSample,
            sortOrder: lIdx + 1,
          },
          create: {
            moduleId: moduleRecord.id,
            slug: item.slug,
            title: item.title,
            summary: item.summary,
            level: DifficultyLevel[item.level],
            estimatedMinutes: item.estimatedMinutes,
            status: PublishStatus.PUBLISHED,
            isPublicSample: item.isPublicSample,
            sortOrder: lIdx + 1,
          },
        });

        // Step-by-step execution card removed per product spec
        await prisma.lessonStep.deleteMany({
          where: { lessonId: lessonRecord.id },
        });

        await prisma.contentBlock.deleteMany({
          where: { lessonId: lessonRecord.id },
        });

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
            title: 'Definition',
            body: item.definition,
            sortOrder: 1,
          },
          {
            lessonId: lessonRecord.id,
            type: ContentBlockType.TEXT,
            title: 'Concept in simple language',
            body: item.simpleConcept,
            sortOrder: 2,
          },
          {
            lessonId: lessonRecord.id,
            type: ContentBlockType.CALLOUT,
            title: 'Real-world business use case',
            body: item.businessUseCase,
            sortOrder: 3,
          },
        ];

        let order = 4;
        if (item.codeExample) {
          blocks.push({
            lessonId: lessonRecord.id,
            type: ContentBlockType.CODE,
            title: item.codeExample.title,
            codeLanguage: item.codeExample.language,
            body: item.codeExample.source,
            sortOrder: order++,
          });
        }

        blocks.push(
          {
            lessonId: lessonRecord.id,
            type: ContentBlockType.TEXT,
            title: 'Behind the scenes & Governor limits / Security',
            body: `${item.behindTheScenes}\n\nLimits & Security: ${item.limitsAndSecurity}`,
            sortOrder: order++,
          },
          {
            lessonId: lessonRecord.id,
            type: ContentBlockType.KEY_POINTS,
            title: 'Common mistakes & production best practices',
            body: [
              ...item.commonMistakes.map((m) => `Mistake: ${m}`),
              ...item.bestPractices.map((b) => `Best Practice: ${b}`),
            ].join('\n'),
            sortOrder: order++,
          },
          {
            lessonId: lessonRecord.id,
            type: ContentBlockType.INTERVIEW_QA,
            title: 'Interview Questions',
            body: item.interviewQuestions
              .map((q) => `${q.question}\nAnswer: ${q.answer}`)
              .join('\n\n'),
            sortOrder: order++,
          },
          {
            lessonId: lessonRecord.id,
            type: ContentBlockType.EXERCISE,
            title: 'Hands-on exercise',
            body: item.handsOnExercise,
            sortOrder: order++,
          },
        );

        await prisma.contentBlock.createMany({ data: blocks });
      }
    }
  }

  // Keep draft test lesson cleanly placed at sortOrder 99 (zero collision)
  if (coreApexTriggersModuleId) {
    await prisma.lesson.upsert({
      where: { slug: 'draft-trigger-recursion-control' },
      update: {
        moduleId: coreApexTriggersModuleId,
        title: 'Draft: Trigger Recursion Control',
        summary: 'Unpublished draft lesson used to verify access control.',
        level: DifficultyLevel.ADVANCED,
        estimatedMinutes: 20,
        status: PublishStatus.DRAFT,
        isPublicSample: false,
        sortOrder: 99,
      },
      create: {
        moduleId: coreApexTriggersModuleId,
        slug: 'draft-trigger-recursion-control',
        title: 'Draft: Trigger Recursion Control',
        summary: 'Unpublished draft lesson used to verify access control.',
        level: DifficultyLevel.ADVANCED,
        estimatedMinutes: 20,
        status: PublishStatus.DRAFT,
        isPublicSample: false,
        sortOrder: 99,
      },
    });
    activeLessonSlugs.add('draft-trigger-recursion-control');
  }

  // Clean up removed Fundamentals lessons and any superseded lessons no longer in the 3-course catalog
  await prisma.lesson.deleteMany({
    where: {
      OR: [
        { slug: { in: REMOVED_LESSON_SLUGS } },
        { slug: { notIn: Array.from(activeLessonSlugs) } },
      ],
    },
  });

  // Clean up empty/obsolete modules belonging to active or legacy courses
  const allModules = await prisma.module.findMany({
    select: { id: true, courseId: true, slug: true },
  });
  const obsoleteModuleIds = allModules
    .filter((m) => !activeModuleKeys.has(`${m.courseId}:${m.slug}`))
    .map((m) => m.id);
  if (obsoleteModuleIds.length > 0) {
    await prisma.module.deleteMany({
      where: { id: { in: obsoleteModuleIds } },
    });
  }

  // Remove legacy courses so /academy lists strictly the 3 approved courses
  await prisma.course.deleteMany({
    where: {
      OR: [
        { slug: { in: LEGACY_COURSE_SLUGS } },
        { slug: { notIn: Array.from(activeCourseSlugs) } },
      ],
    },
  });

  console.log(
    `Seed completed cleanly: ${ACADEMY_TRACKS.length} courses, ${totalModules} modules, ${totalPublishedLessons} published lessons (+1 draft test lesson).`,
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
