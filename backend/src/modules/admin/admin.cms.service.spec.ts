import { BadRequestException, NotFoundException } from '@nestjs/common';
import { CmsContentType, CmsWorkflowStatus, Role } from '@prisma/client';
import type { PrismaService } from '../../prisma/prisma.service';
import { ROLES_KEY } from '../auth/decorators/roles.decorator';
import { AdminCmsService } from './admin.cms.service';
import { AdminController } from './admin.controller';

describe('AdminCmsService (workflow, versioning, rollback & RBAC)', () => {
  const mockPrisma = {
    cmsContentItem: {
      findUnique: jest.fn(),
      findMany: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      count: jest.fn(),
    },
    cmsContentVersion: {
      findUnique: jest.fn(),
      findMany: jest.fn(),
    },
    adminAuditLog: {
      create: jest.fn(),
      findMany: jest.fn(),
      count: jest.fn(),
    },
    user: { count: jest.fn() },
    refreshToken: { count: jest.fn() },
  };

  let service: AdminCmsService;

  beforeEach(() => {
    jest.clearAllMocks();
    service = new AdminCmsService(mockPrisma as unknown as PrismaService);
  });

  it('enforces ADMIN role metadata on AdminController (RBAC)', () => {
    const roles = Reflect.getMetadata(ROLES_KEY, AdminController);
    expect(roles).toEqual([Role.ADMIN]);
  });

  it('rejects direct DRAFT -> PUBLISHED skipping review', async () => {
    mockPrisma.cmsContentItem.findUnique.mockResolvedValue({
      id: 'item-1',
      type: CmsContentType.LESSON,
      slug: 'bulk-apex',
      title: 'Bulk Apex',
      summary: 'Summary',
      body: {},
      status: CmsWorkflowStatus.DRAFT,
      currentVersion: 1,
    });

    await expect(
      service.transitionStatus('admin-1', 'item-1', {
        status: CmsWorkflowStatus.PUBLISHED,
      }),
    ).rejects.toThrow(BadRequestException);
    expect(mockPrisma.cmsContentItem.update).not.toHaveBeenCalled();
  });

  it('transitions IN_REVIEW -> PUBLISHED, increments version, sets publishedAt, and writes audit log', async () => {
    mockPrisma.cmsContentItem.findUnique.mockResolvedValue({
      id: 'item-1',
      type: CmsContentType.QUIZ,
      slug: 'security-quiz',
      title: 'Security Quiz',
      summary: 'Summary',
      body: { questions: [] },
      status: CmsWorkflowStatus.IN_REVIEW,
      currentVersion: 2,
      reviewedById: null,
      publishedAt: null,
    });
    mockPrisma.cmsContentItem.update.mockImplementation(async ({ data }) => ({
      id: 'item-1',
      type: CmsContentType.QUIZ,
      slug: 'security-quiz',
      ...data,
    }));

    const res = await service.transitionStatus('admin-1', 'item-1', {
      status: CmsWorkflowStatus.PUBLISHED,
      note: 'Reviewed and approved',
    });
    expect(res.status).toBe(CmsWorkflowStatus.PUBLISHED);
    expect(res.currentVersion).toBe(3);
    expect(res.publishedAt).toBeInstanceOf(Date);
    expect(mockPrisma.adminAuditLog.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          action: 'CMS_STATUS_PUBLISHED',
          actorId: 'admin-1',
        }),
      }),
    );
  });

  it('rolls back non-destructively to an earlier version snapshot as a new DRAFT version', async () => {
    mockPrisma.cmsContentItem.findUnique.mockResolvedValue({
      id: 'item-1',
      type: CmsContentType.DIAGRAM,
      slug: 'order-of-execution',
      title: 'Order of Execution v3',
      summary: 'New broken summary',
      body: { nodes: [] },
      status: CmsWorkflowStatus.PUBLISHED,
      currentVersion: 3,
    });
    mockPrisma.cmsContentVersion.findUnique.mockResolvedValue({
      version: 1,
      title: 'Order of Execution v1',
      summary: 'Original clean summary',
      body: { nodes: ['before', 'after'] },
    });
    mockPrisma.cmsContentItem.update.mockImplementation(async ({ data }) => ({
      id: 'item-1',
      type: CmsContentType.DIAGRAM,
      slug: 'order-of-execution',
      ...data,
    }));

    const restored = await service.rollbackToVersion('admin-1', 'item-1', 1);
    expect(restored.title).toBe('Order of Execution v1');
    expect(restored.status).toBe(CmsWorkflowStatus.DRAFT);
    expect(restored.currentVersion).toBe(4);
    expect(mockPrisma.adminAuditLog.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ action: 'CMS_ROLLBACK' }),
      }),
    );
  });

  it('throws NotFoundException when rolling back to missing version', async () => {
    mockPrisma.cmsContentItem.findUnique.mockResolvedValue({
      id: 'item-1',
      currentVersion: 2,
    });
    mockPrisma.cmsContentVersion.findUnique.mockResolvedValue(null);

    await expect(
      service.rollbackToVersion('admin-1', 'item-1', 99),
    ).rejects.toThrow(NotFoundException);
  });
});
