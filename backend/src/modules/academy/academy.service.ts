import {
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { PublishStatus, Role } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import type { AuthenticatedUser } from '../auth/auth.types';
import type { ListCoursesQueryDto } from './academy.dto';

@Injectable()
export class AcademyService {
  constructor(private readonly prisma: PrismaService) {}

  async listCourses(query: ListCoursesQueryDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;
    const skip = (page - 1) * limit;

    const where = {
      status: PublishStatus.PUBLISHED,
      ...(query.level ? { level: query.level } : {}),
    };

    const [total, courses] = await Promise.all([
      this.prisma.course.count({ where }),
      this.prisma.course.findMany({
        where,
        orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
        skip,
        take: limit,
        select: {
          id: true,
          slug: true,
          title: true,
          summary: true,
          level: true,
          estimatedHours: true,
          isPublicSample: true,
          modules: {
            where: { status: PublishStatus.PUBLISHED },
            select: {
              id: true,
              lessons: {
                where: { status: PublishStatus.PUBLISHED },
                select: { id: true, isPublicSample: true },
              },
            },
          },
        },
      }),
    ]);

    return {
      items: courses.map((course) => {
        const allLessons = course.modules.flatMap((m) => m.lessons);
        return {
          id: course.id,
          slug: course.slug,
          title: course.title,
          summary: course.summary,
          level: course.level,
          estimatedHours: course.estimatedHours,
          isPublicSample: course.isPublicSample,
          moduleCount: course.modules.length,
          lessonCount: allLessons.length,
          publicSampleLessonCount: allLessons.filter((l) => l.isPublicSample).length,
        };
      }),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    };
  }

  async getCourseBySlug(slug: string, user?: AuthenticatedUser) {
    const isAdmin = user?.role === Role.ADMIN;

    const course = await this.prisma.course.findFirst({
      where: {
        slug,
        ...(isAdmin ? {} : { status: PublishStatus.PUBLISHED }),
      },
      select: {
        id: true,
        slug: true,
        title: true,
        summary: true,
        description: true,
        level: true,
        estimatedHours: true,
        status: true,
        isPublicSample: true,
        modules: {
          where: isAdmin ? {} : { status: PublishStatus.PUBLISHED },
          orderBy: { sortOrder: 'asc' },
          select: {
            id: true,
            slug: true,
            title: true,
            summary: true,
            sortOrder: true,
            lessons: {
              where: isAdmin ? {} : { status: PublishStatus.PUBLISHED },
              orderBy: { sortOrder: 'asc' },
              select: {
                id: true,
                slug: true,
                title: true,
                summary: true,
                level: true,
                estimatedMinutes: true,
                status: true,
                isPublicSample: true,
                sortOrder: true,
              },
            },
          },
        },
      },
    });

    if (!course) {
      throw new NotFoundException('Course not found');
    }

    let progressByLesson = new Map<string, string>();
    let bookmarkedIds = new Set<string>();
    if (user) {
      const lessonIds = course.modules.flatMap((m) => m.lessons.map((l) => l.id));
      const [progress, bookmarks] = await Promise.all([
        this.prisma.lessonProgress.findMany({
          where: { userId: user.id, lessonId: { in: lessonIds } },
          select: { lessonId: true, status: true },
        }),
        this.prisma.bookmark.findMany({
          where: { userId: user.id, lessonId: { in: lessonIds } },
          select: { lessonId: true },
        }),
      ]);
      progressByLesson = new Map(progress.map((p) => [p.lessonId, p.status]));
      bookmarkedIds = new Set(bookmarks.map((b) => b.lessonId));
    }

    return {
      ...course,
      modules: course.modules.map((mod) => ({
        ...mod,
        lessons: mod.lessons.map((lesson) => ({
          ...lesson,
          progressStatus: progressByLesson.get(lesson.id) ?? 'NOT_STARTED',
          isBookmarked: bookmarkedIds.has(lesson.id),
        })),
      })),
    };
  }

  async getLessonBySlug(slug: string, user?: AuthenticatedUser) {
    const isAdmin = user?.role === Role.ADMIN;

    const lesson = await this.prisma.lesson.findUnique({
      where: { slug },
      select: {
        id: true,
        slug: true,
        title: true,
        summary: true,
        level: true,
        estimatedMinutes: true,
        status: true,
        isPublicSample: true,
        sortOrder: true,
        module: {
          select: {
            id: true,
            slug: true,
            title: true,
            status: true,
            course: {
              select: {
                id: true,
                slug: true,
                title: true,
                status: true,
                modules: {
                  where: isAdmin ? {} : { status: PublishStatus.PUBLISHED },
                  orderBy: { sortOrder: 'asc' },
                  select: {
                    id: true,
                    slug: true,
                    title: true,
                    lessons: {
                      where: isAdmin ? {} : { status: PublishStatus.PUBLISHED },
                      orderBy: { sortOrder: 'asc' },
                      select: {
                        id: true,
                        slug: true,
                        title: true,
                        isPublicSample: true,
                        estimatedMinutes: true,
                      },
                    },
                  },
                },
              },
            },
          },
        },
        steps: {
          orderBy: { stepNumber: 'asc' },
          select: {
            id: true,
            stepNumber: true,
            title: true,
            explanation: true,
            highlight: true,
          },
        },
        contentBlocks: {
          orderBy: { sortOrder: 'asc' },
          select: {
            id: true,
            type: true,
            title: true,
            body: true,
            codeLanguage: true,
            sortOrder: true,
            metadata: true,
          },
        },
      },
    });

    if (!lesson) {
      throw new NotFoundException('Lesson not found');
    }

    const isPublishedTree =
      lesson.status === PublishStatus.PUBLISHED &&
      lesson.module.status === PublishStatus.PUBLISHED &&
      lesson.module.course.status === PublishStatus.PUBLISHED;

    if (!isPublishedTree && !isAdmin) {
      // Never reveal existence of unpublished drafts to guests or students.
      throw new NotFoundException('Lesson not found');
    }

    if (!lesson.isPublicSample && !user) {
      throw new UnauthorizedException(
        'Please sign in to access this lesson',
      );
    }

    const flatLessons = lesson.module.course.modules.flatMap((m) => m.lessons);
    const currentIndex = flatLessons.findIndex((item) => item.id === lesson.id);
    const previousLesson = currentIndex > 0 ? flatLessons[currentIndex - 1] : null;
    const nextLesson =
      currentIndex >= 0 && currentIndex < flatLessons.length - 1
        ? flatLessons[currentIndex + 1]
        : null;

    let userState: {
      progressStatus: string;
      lastStep: number;
      completedAt: Date | null;
      isBookmarked: boolean;
      note: string;
    } | null = null;

    if (user) {
      const [progress, bookmark, note] = await Promise.all([
        this.prisma.lessonProgress.findUnique({
          where: { userId_lessonId: { userId: user.id, lessonId: lesson.id } },
          select: { status: true, lastStep: true, completedAt: true },
        }),
        this.prisma.bookmark.findUnique({
          where: { userId_lessonId: { userId: user.id, lessonId: lesson.id } },
          select: { id: true },
        }),
        this.prisma.lessonNote.findUnique({
          where: { userId_lessonId: { userId: user.id, lessonId: lesson.id } },
          select: { content: true },
        }),
      ]);

      userState = {
        progressStatus: progress?.status ?? 'NOT_STARTED',
        lastStep: progress?.lastStep ?? 1,
        completedAt: progress?.completedAt ?? null,
        isBookmarked: Boolean(bookmark),
        note: note?.content ?? '',
      };
    }

    return {
      id: lesson.id,
      slug: lesson.slug,
      title: lesson.title,
      summary: lesson.summary,
      level: lesson.level,
      estimatedMinutes: lesson.estimatedMinutes,
      status: lesson.status,
      isPublicSample: lesson.isPublicSample,
      course: {
        id: lesson.module.course.id,
        slug: lesson.module.course.slug,
        title: lesson.module.course.title,
        modules: lesson.module.course.modules,
      },
      module: {
        id: lesson.module.id,
        slug: lesson.module.slug,
        title: lesson.module.title,
      },
      steps: lesson.steps,
      contentBlocks: lesson.contentBlocks,
      navigation: {
        previous: previousLesson,
        next: nextLesson,
      },
      userState,
    };
  }
}
