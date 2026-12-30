import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CmsWorkflowStatus, Prisma, Role } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import type {
  CreateCmsItemDto,
  ListCmsItemsQueryDto,
  TransitionCmsStatusDto,
  UpdateCmsItemDto,
} from './admin.dto';

/**
 * Explicit Draft -> Review -> Publish -> Archive workflow state machine.
 */
export const ALLOWED_WORKFLOW_TRANSITIONS: Record<
  CmsWorkflowStatus,
  ReadonlyArray<CmsWorkflowStatus>
> = {
  [CmsWorkflowStatus.DRAFT]: [CmsWorkflowStatus.IN_REVIEW, CmsWorkflowStatus.ARCHIVED],
  [CmsWorkflowStatus.IN_REVIEW]: [CmsWorkflowStatus.DRAFT, CmsWorkflowStatus.PUBLISHED],
  [CmsWorkflowStatus.PUBLISHED]: [CmsWorkflowStatus.DRAFT, CmsWorkflowStatus.ARCHIVED],
  [CmsWorkflowStatus.ARCHIVED]: [CmsWorkflowStatus.DRAFT],
};

@Injectable()
export class AdminCmsService {
  constructor(private readonly prisma: PrismaService) {}

  private async logAudit(entry: {
    actorId: string;
    action: string;
    entityType: string;
    entityId?: string | null;
    details?: Record<string, unknown>;
  }) {
    await this.prisma.adminAuditLog.create({
      data: {
        actorId: entry.actorId,
        action: entry.action,
        entityType: entry.entityType,
        entityId: entry.entityId ?? null,
        details: entry.details as Prisma.InputJsonValue | undefined,
      },
    });
  }

  async getOverview() {
    const [
      totalUsers,
      studentCount,
      adminCount,
      activeSessions,
      draftCount,
      inReviewCount,
      publishedCount,
      archivedCount,
    ] = await Promise.all([
      this.prisma.user.count(),
      this.prisma.user.count({ where: { role: Role.STUDENT } }),
      this.prisma.user.count({ where: { role: Role.ADMIN } }),
      this.prisma.refreshToken.count({
        where: { revokedAt: null, expiresAt: { gt: new Date() } },
      }),
      this.prisma.cmsContentItem.count({ where: { status: CmsWorkflowStatus.DRAFT } }),
      this.prisma.cmsContentItem.count({ where: { status: CmsWorkflowStatus.IN_REVIEW } }),
      this.prisma.cmsContentItem.count({ where: { status: CmsWorkflowStatus.PUBLISHED } }),
      this.prisma.cmsContentItem.count({ where: { status: CmsWorkflowStatus.ARCHIVED } }),
    ]);

    return {
      totalUsers,
      studentCount,
      adminCount,
      activeSessions,
      cmsCounts: {
        draft: draftCount,
        inReview: inReviewCount,
        published: publishedCount,
        archived: archivedCount,
        total: draftCount + inReviewCount + publishedCount + archivedCount,
      },
    };
  }

  async listItems(query: ListCmsItemsQueryDto) {
    const where: Prisma.CmsContentItemWhereInput = {};
    if (query.type) where.type = query.type;
    if (query.status) where.status = query.status;
    if (query.search?.trim()) {
      const q = query.search.trim();
      where.OR = [
        { title: { contains: q, mode: 'insensitive' } },
        { slug: { contains: q, mode: 'insensitive' } },
        { summary: { contains: q, mode: 'insensitive' } },
      ];
    }

    return this.prisma.cmsContentItem.findMany({
      where,
      orderBy: { updatedAt: 'desc' },
      take: 100,
      select: {
        id: true,
        type: true,
        slug: true,
        title: true,
        summary: true,
        status: true,
        currentVersion: true,
        publishedAt: true,
        updatedAt: true,
        createdAt: true,
      },
    });
  }

  async getItem(id: string) {
    const item = await this.prisma.cmsContentItem.findUnique({
      where: { id },
    });
    if (!item) {
      throw new NotFoundException('CMS content item not found.');
    }
    return item;
  }

  async createItem(actorId: string, dto: CreateCmsItemDto) {
    const existing = await this.prisma.cmsContentItem.findUnique({
      where: { slug: dto.slug },
    });
    if (existing) {
      throw new ConflictException(`Slug '${dto.slug}' is already in use.`);
    }

    const body = (dto.body ?? {}) as Prisma.InputJsonValue;
    const item = await this.prisma.cmsContentItem.create({
      data: {
        type: dto.type,
        slug: dto.slug,
        title: dto.title.trim(),
        summary: dto.summary.trim(),
        body,
        status: CmsWorkflowStatus.DRAFT,
        currentVersion: 1,
        authorId: actorId,
        versions: {
          create: {
            version: 1,
            title: dto.title.trim(),
            summary: dto.summary.trim(),
            body,
            status: CmsWorkflowStatus.DRAFT,
            changeNote: dto.changeNote?.trim() || 'Initial draft created',
            createdById: actorId,
          },
        },
      },
    });

    await this.logAudit({
      actorId,
      action: 'CMS_CREATE',
      entityType: item.type,
      entityId: item.id,
      details: { slug: item.slug, version: 1 },
    });

    return item;
  }

  async updateItem(actorId: string, id: string, dto: UpdateCmsItemDto) {
    const existing = await this.getItem(id);
    const nextVersion = existing.currentVersion + 1;
    const nextBody = (dto.body ?? existing.body ?? {}) as Prisma.InputJsonValue;

    const updated = await this.prisma.cmsContentItem.update({
      where: { id },
      data: {
        title: dto.title.trim(),
        summary: dto.summary.trim(),
        body: nextBody,
        currentVersion: nextVersion,
        versions: {
          create: {
            version: nextVersion,
            title: dto.title.trim(),
            summary: dto.summary.trim(),
            body: nextBody,
            status: existing.status,
            changeNote: dto.changeNote?.trim() || `Updated to v${nextVersion}`,
            createdById: actorId,
          },
        },
      },
    });

    await this.logAudit({
      actorId,
      action: 'CMS_UPDATE',
      entityType: updated.type,
      entityId: updated.id,
      details: { slug: updated.slug, version: nextVersion },
    });

    return updated;
  }

  async transitionStatus(
    actorId: string,
    id: string,
    dto: TransitionCmsStatusDto,
  ) {
    const existing = await this.getItem(id);
    const allowed = ALLOWED_WORKFLOW_TRANSITIONS[existing.status];
    if (!allowed.includes(dto.status)) {
      throw new BadRequestException(
        `Invalid workflow transition from ${existing.status} to ${dto.status}. Allowed: ${allowed.join(', ')}.`,
      );
    }

    const nextVersion = existing.currentVersion + 1;
    const isPublishing = dto.status === CmsWorkflowStatus.PUBLISHED;

    const updated = await this.prisma.cmsContentItem.update({
      where: { id },
      data: {
        status: dto.status,
        currentVersion: nextVersion,
        reviewedById: isPublishing ? actorId : existing.reviewedById,
        publishedAt: isPublishing ? new Date() : existing.publishedAt,
        versions: {
          create: {
            version: nextVersion,
            title: existing.title,
            summary: existing.summary,
            body: existing.body as Prisma.InputJsonValue,
            status: dto.status,
            changeNote:
              dto.note?.trim() ||
              `Status changed: ${existing.status} → ${dto.status}`,
            createdById: actorId,
          },
        },
      },
    });

    await this.logAudit({
      actorId,
      action: `CMS_STATUS_${dto.status}`,
      entityType: updated.type,
      entityId: updated.id,
      details: {
        slug: updated.slug,
        from: existing.status,
        to: dto.status,
        version: nextVersion,
      },
    });

    return updated;
  }

  async listVersions(id: string) {
    await this.getItem(id);
    return this.prisma.cmsContentVersion.findMany({
      where: { itemId: id },
      orderBy: { version: 'desc' },
      select: {
        id: true,
        version: true,
        title: true,
        summary: true,
        body: true,
        status: true,
        changeNote: true,
        createdAt: true,
        createdBy: {
          select: { id: true, fullName: true, email: true },
        },
      },
    });
  }

  /**
   * Non-destructive rollback: creates a NEW version restoring the selected snapshot.
   */
  async rollbackToVersion(actorId: string, id: string, targetVersion: number) {
    const existing = await this.getItem(id);
    const snapshot = await this.prisma.cmsContentVersion.findUnique({
      where: { itemId_version: { itemId: id, version: targetVersion } },
    });
    if (!snapshot) {
      throw new NotFoundException(
        `Version ${targetVersion} not found for this content item.`,
      );
    }

    const nextVersion = existing.currentVersion + 1;
    const restored = await this.prisma.cmsContentItem.update({
      where: { id },
      data: {
        title: snapshot.title,
        summary: snapshot.summary,
        body: snapshot.body as Prisma.InputJsonValue,
        status: CmsWorkflowStatus.DRAFT,
        currentVersion: nextVersion,
        versions: {
          create: {
            version: nextVersion,
            title: snapshot.title,
            summary: snapshot.summary,
            body: snapshot.body as Prisma.InputJsonValue,
            status: CmsWorkflowStatus.DRAFT,
            changeNote: `Rolled back to version ${targetVersion}`,
            createdById: actorId,
          },
        },
      },
    });

    await this.logAudit({
      actorId,
      action: 'CMS_ROLLBACK',
      entityType: restored.type,
      entityId: restored.id,
      details: {
        slug: restored.slug,
        restoredFromVersion: targetVersion,
        newVersion: nextVersion,
      },
    });

    return restored;
  }

  async listAuditLogs(page = 1, limit = 20) {
    const safePage = Math.max(1, page);
    const safeLimit = Math.min(50, Math.max(1, limit));
    const skip = (safePage - 1) * safeLimit;

    const [items, total] = await Promise.all([
      this.prisma.adminAuditLog.findMany({
        orderBy: { createdAt: 'desc' },
        skip,
        take: safeLimit,
        select: {
          id: true,
          action: true,
          entityType: true,
          entityId: true,
          details: true,
          createdAt: true,
          actor: {
            select: { id: true, fullName: true, email: true },
          },
        },
      }),
      this.prisma.adminAuditLog.count(),
    ]);

    return {
      items,
      pagination: {
        page: safePage,
        limit: safeLimit,
        total,
        totalPages: Math.max(1, Math.ceil(total / safeLimit)),
      },
    };
  }
}
