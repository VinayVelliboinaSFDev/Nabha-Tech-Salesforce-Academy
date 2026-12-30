import { apiRequest } from './auth';

export type CmsContentType =
  | 'COURSE'
  | 'MODULE'
  | 'LESSON'
  | 'PROJECT'
  | 'QUESTION'
  | 'QUIZ'
  | 'DIAGRAM';

export type CmsWorkflowStatus =
  | 'DRAFT'
  | 'IN_REVIEW'
  | 'PUBLISHED'
  | 'ARCHIVED';

export interface AdminDashboardOverview {
  totalUsers: number;
  studentCount: number;
  adminCount: number;
  activeSessions: number;
  cmsCounts: {
    draft: number;
    inReview: number;
    published: number;
    archived: number;
    total: number;
  };
}

export interface CmsItemSummary {
  id: string;
  type: CmsContentType;
  slug: string;
  title: string;
  summary: string;
  status: CmsWorkflowStatus;
  currentVersion: number;
  publishedAt: string | null;
  updatedAt: string;
  createdAt: string;
}

export interface CmsItemDetail extends CmsItemSummary {
  body: Record<string, unknown>;
}

export interface CmsVersionItem {
  id: string;
  version: number;
  title: string;
  summary: string;
  body: Record<string, unknown>;
  status: CmsWorkflowStatus;
  changeNote: string | null;
  createdAt: string;
  createdBy: { id: string; fullName: string; email: string };
}

export interface AdminAuditLogItem {
  id: string;
  action: string;
  entityType: string;
  entityId: string | null;
  details: Record<string, unknown> | null;
  createdAt: string;
  actor: { id: string; fullName: string; email: string };
}

export const adminCmsApi = {
  getOverview(accessToken: string) {
    return apiRequest<AdminDashboardOverview>('/admin/overview', {
      accessToken,
    });
  },
  listItems(
    accessToken: string,
    params: { type?: string; status?: string; search?: string },
  ) {
    const query = new URLSearchParams();
    if (params.type) query.set('type', params.type);
    if (params.status) query.set('status', params.status);
    if (params.search?.trim()) query.set('search', params.search.trim());
    const qs = query.toString();
    return apiRequest<CmsItemSummary[]>(
      `/admin/cms/items${qs ? `?${qs}` : ''}`,
      { accessToken },
    );
  },
  getItem(accessToken: string, id: string) {
    return apiRequest<CmsItemDetail>(`/admin/cms/items/${id}`, { accessToken });
  },
  createItem(
    accessToken: string,
    payload: {
      type: CmsContentType;
      slug: string;
      title: string;
      summary: string;
      body?: Record<string, unknown>;
      changeNote?: string;
    },
  ) {
    return apiRequest<CmsItemDetail>('/admin/cms/items', {
      method: 'POST',
      accessToken,
      body: JSON.stringify(payload),
    });
  },
  updateItem(
    accessToken: string,
    id: string,
    payload: {
      title: string;
      summary: string;
      body?: Record<string, unknown>;
      changeNote?: string;
    },
  ) {
    return apiRequest<CmsItemDetail>(`/admin/cms/items/${id}`, {
      method: 'PUT',
      accessToken,
      body: JSON.stringify(payload),
    });
  },
  transitionStatus(
    accessToken: string,
    id: string,
    status: CmsWorkflowStatus,
    note?: string,
  ) {
    return apiRequest<CmsItemDetail>(`/admin/cms/items/${id}/transition`, {
      method: 'POST',
      accessToken,
      body: JSON.stringify({ status, note }),
    });
  },
  listVersions(accessToken: string, id: string) {
    return apiRequest<CmsVersionItem[]>(`/admin/cms/items/${id}/versions`, {
      accessToken,
    });
  },
  rollback(accessToken: string, id: string, version: number) {
    return apiRequest<CmsItemDetail>(
      `/admin/cms/items/${id}/rollback/${version}`,
      { method: 'POST', accessToken },
    );
  },
  listAuditLogs(accessToken: string, page = 1, limit = 20) {
    return apiRequest<{
      items: AdminAuditLogItem[];
      pagination: {
        page: number;
        limit: number;
        total: number;
        totalPages: number;
      };
    }>(`/admin/audit-logs?page=${page}&limit=${limit}`, { accessToken });
  },
};
