import { Injectable, NotFoundException } from '@nestjs/common';
import { ProgressStatus, PublishStatus, Role } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import type { AuthenticatedUser } from '../auth/auth.types';
import type { UpsertNoteDto, UpsertProgressDto } from './progress.dto';

@Injectable()
export class ProgressService {
  constructor(private readonly prisma: PrismaService) {}

  private async ensureAccessibleLesson(
    lessonId: string,
    user: AuthenticatedUser,
  ): Promise<void> {
    const lesson = await this.prisma.lesson.findUnique({
      where: { id: lessonId },
      select: {
        id: true,
        status: true,
        module: { select: { status: true, course: { select: { status: true } } } },
      },
    });

    const isPublished =
      lesson &&
      lesson.status === PublishStatus.PUBLISHED &&
      lesson.module.status === PublishStatus.PUBLISHED &&
      lesson.module.course.status === PublishStatus.PUBLISHED;

    if (!lesson || (!isPublished && user.role !== Role.ADMIN)) {
      throw new NotFoundException('Lesson not found');
    }
  }

  async getMyDashboard(userId: string) {
    const [progress, bookmarks, notes] = await Promise.all([
      this.prisma.lessonProgress.findMany({
        where: { userId },
        orderBy: { updatedAt: 'desc' },
        select: {
          status: true,
          lastStep: true,
          completedAt: true,
          updatedAt: true,
          lesson: {
            select: {
              id: true,
              slug: true,
              title: true,
              estimatedMinutes: true,
              module: {
                select: {
                  title: true,
                  course: { select: { slug: true, title: true } },
                },
              },
            },
          },
        },
      }),
      this.prisma.bookmark.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' },
        select: {
          createdAt: true,
          lesson: {
            select: {
              id: true,
              slug: true,
              title: true,
              estimatedMinutes: true,
              module: {
                select: {
                  title: true,
                  course: { select: { slug: true, title: true } },
                },
              },
            },
          },
        },
      }),
      this.prisma.lessonNote.findMany({
        where: { userId },
        orderBy: { updatedAt: 'desc' },
        select: {
          content: true,
          updatedAt: true,
          lesson: {
            select: {
              id: true,
              slug: true,
              title: true,
            },
          },
        },
      }),
    ]);

    return {
      summary: {
        completedLessons: progress.filter((p) => p.status === ProgressStatus.COMPLETED).length,
        inProgressLessons: progress.filter((p) => p.status === ProgressStatus.IN_PROGRESS).length,
        bookmarkCount: bookmarks.length,
        noteCount: notes.length,
      },
      progress,
      bookmarks,
      notes,
    };
  }

  async upsertProgress(
    lessonId: string,
    user: AuthenticatedUser,
    dto: UpsertProgressDto,
  ) {
    await this.ensureAccessibleLesson(lessonId, user);

    return this.prisma.lessonProgress.upsert({
      where: { userId_lessonId: { userId: user.id, lessonId } },
      update: {
        status: dto.status,
        ...(dto.lastStep ? { lastStep: dto.lastStep } : {}),
        completedAt: dto.status === ProgressStatus.COMPLETED ? new Date() : null,
      },
      create: {
        userId: user.id,
        lessonId,
        status: dto.status,
        lastStep: dto.lastStep ?? 1,
        completedAt: dto.status === ProgressStatus.COMPLETED ? new Date() : null,
      },
      select: {
        lessonId: true,
        status: true,
        lastStep: true,
        completedAt: true,
        updatedAt: true,
      },
    });
  }

  async addBookmark(lessonId: string, user: AuthenticatedUser) {
    await this.ensureAccessibleLesson(lessonId, user);

    await this.prisma.bookmark.upsert({
      where: { userId_lessonId: { userId: user.id, lessonId } },
      update: {},
      create: { userId: user.id, lessonId },
    });

    return { lessonId, isBookmarked: true };
  }

  async removeBookmark(lessonId: string, userId: string) {
    await this.prisma.bookmark.deleteMany({
      where: { userId, lessonId },
    });

    return { lessonId, isBookmarked: false };
  }

  async upsertNote(
    lessonId: string,
    user: AuthenticatedUser,
    dto: UpsertNoteDto,
  ) {
    await this.ensureAccessibleLesson(lessonId, user);

    return this.prisma.lessonNote.upsert({
      where: { userId_lessonId: { userId: user.id, lessonId } },
      update: { content: dto.content },
      create: { userId: user.id, lessonId, content: dto.content },
      select: {
        lessonId: true,
        content: true,
        updatedAt: true,
      },
    });
  }

  async deleteNote(lessonId: string, userId: string) {
    await this.prisma.lessonNote.deleteMany({
      where: { userId, lessonId },
    });

    return { lessonId, deleted: true };
  }
}
