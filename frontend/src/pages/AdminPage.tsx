import { useCallback, useEffect, useState } from 'react';
import {
  Eye,
  FilePlus2,
  History,
  RotateCcw,
  Shield,
} from 'lucide-react';
import { useAuth } from '../app/AuthContext';
import {
  Alert,
  Badge,
  Button,
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
  Skeleton,
} from '../components/ui';
import {
  adminCmsApi,
  type AdminAuditLogItem,
  type AdminDashboardOverview,
  type CmsContentType,
  type CmsItemDetail,
  type CmsItemSummary,
  type CmsVersionItem,
  type CmsWorkflowStatus,
} from '../services/admin';
import { ApiError } from '../services/auth';

const CONTENT_TYPES: ReadonlyArray<CmsContentType> = [
  'COURSE',
  'MODULE',
  'LESSON',
  'PROJECT',
  'QUESTION',
  'QUIZ',
  'DIAGRAM',
];

const WORKFLOW_STATUSES: ReadonlyArray<CmsWorkflowStatus> = [
  'DRAFT',
  'IN_REVIEW',
  'PUBLISHED',
  'ARCHIVED',
];

type AdminTab = 'overview' | 'cms' | 'audit';

export function AdminPage() {
  const { accessToken } = useAuth();
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [overview, setOverview] = useState<AdminDashboardOverview | null>(null);
  const [items, setItems] = useState<CmsItemSummary[]>([]);
  const [auditLogs, setAuditLogs] = useState<AdminAuditLogItem[]>([]);
  const [typeFilter, setTypeFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  // Create form
  const [newType, setNewType] = useState<CmsContentType>('LESSON');
  const [newSlug, setNewSlug] = useState('');
  const [newTitle, setNewTitle] = useState('');
  const [newSummary, setNewSummary] = useState('');

  // Preview & versions
  const [selectedItem, setSelectedItem] = useState<CmsItemDetail | null>(null);
  const [versions, setVersions] = useState<CmsVersionItem[]>([]);

  const loadOverview = useCallback(async () => {
    if (!accessToken) return;
    setLoading(true);
    setError(null);
    try {
      const result = await adminCmsApi.getOverview(accessToken);
      setOverview(result);
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : 'Unable to load admin overview.',
      );
    } finally {
      setLoading(false);
    }
  }, [accessToken]);

  const loadCmsItems = useCallback(async () => {
    if (!accessToken) return;
    try {
      const list = await adminCmsApi.listItems(accessToken, {
        type: typeFilter || undefined,
        status: statusFilter || undefined,
      });
      setItems(list);
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : 'Unable to load CMS items.',
      );
    }
  }, [accessToken, statusFilter, typeFilter]);

  const loadAuditLogs = useCallback(async () => {
    if (!accessToken) return;
    try {
      const res = await adminCmsApi.listAuditLogs(accessToken, 1, 25);
      setAuditLogs(res.items);
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : 'Unable to load audit logs.',
      );
    }
  }, [accessToken]);

  useEffect(() => {
    void loadOverview();
  }, [loadOverview]);

  useEffect(() => {
    if (activeTab === 'cms') {
      void loadCmsItems();
    } else if (activeTab === 'audit') {
      void loadAuditLogs();
    }
  }, [activeTab, loadAuditLogs, loadCmsItems]);

  const handleCreate = async () => {
    if (!accessToken) return;
    setError(null);
    setNotice(null);
    try {
      const created = await adminCmsApi.createItem(accessToken, {
        type: newType,
        slug: newSlug.trim(),
        title: newTitle.trim(),
        summary: newSummary.trim(),
        body: { markdown: `# ${newTitle.trim()}\n\nDraft content.` },
      });
      setNotice(`Created ${created.type} '${created.slug}' (v1 DRAFT).`);
      setNewSlug('');
      setNewTitle('');
      setNewSummary('');
      await Promise.all([loadCmsItems(), loadOverview()]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not create item.');
    }
  };

  const handleInspect = async (id: string) => {
    if (!accessToken) return;
    setError(null);
    try {
      const [detail, verList] = await Promise.all([
        adminCmsApi.getItem(accessToken, id),
        adminCmsApi.listVersions(accessToken, id),
      ]);
      setSelectedItem(detail);
      setVersions(verList);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load item.');
    }
  };

  const handleTransition = async (id: string, status: CmsWorkflowStatus) => {
    if (!accessToken) return;
    setError(null);
    setNotice(null);
    try {
      const updated = await adminCmsApi.transitionStatus(accessToken, id, status);
      setNotice(`Transitioned '${updated.slug}' to ${updated.status} (v${updated.currentVersion}).`);
      await Promise.all([loadCmsItems(), loadOverview(), handleInspect(id)]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Transition failed.');
    }
  };

  const handleRollback = async (id: string, version: number) => {
    if (!accessToken) return;
    setError(null);
    setNotice(null);
    try {
      const restored = await adminCmsApi.rollback(accessToken, id, version);
      setNotice(
        `Rolled back '${restored.slug}' to v${version} (created new v${restored.currentVersion} DRAFT).`,
      );
      await Promise.all([loadCmsItems(), loadOverview(), handleInspect(id)]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Rollback failed.');
    }
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="m-0 text-xs font-bold uppercase tracking-wider text-nabha-blue dark:text-nabha-cyan">
            Server-Protected Admin CMS
          </p>
          <h1 className="m-0 mt-1 flex items-center gap-2 text-2xl font-bold tracking-tight text-fg sm:text-3xl">
            <Shield className="h-6 w-6 text-nabha-blue dark:text-nabha-cyan" aria-hidden="true" />
            Admin &amp; Content Management
          </h1>
          <p className="m-0 mt-1 text-sm text-fg-secondary">
            Manage courses, modules, lessons, projects, questions, quizzes, and
            diagrams with draft/review/publish workflow and immutable version
            history.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="info">ROLE: ADMIN</Badge>
          <div
            role="tablist"
            aria-label="Admin sections"
            className="flex gap-1 rounded-[var(--radius-control)] border border-border bg-surface-subtle p-1"
          >
            {(
              [
                ['overview', 'Overview'],
                ['cms', 'CMS Content'],
                ['audit', 'Audit Logs'],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={activeTab === id}
                onClick={() => setActiveTab(id)}
                className={`rounded-[var(--radius-control)] px-3 py-1 text-xs font-medium transition-colors ${
                  activeTab === id
                    ? 'bg-surface text-fg shadow-sm'
                    : 'text-fg-secondary hover:text-fg'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {error && <Alert variant="error">{error}</Alert>}
      {notice && <Alert variant="ok">{notice}</Alert>}

      {activeTab === 'overview' && (
        <>
          {loading ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <Skeleton className="h-24 w-full" />
              <Skeleton className="h-24 w-full" />
              <Skeleton className="h-24 w-full" />
              <Skeleton className="h-24 w-full" />
            </div>
          ) : (
            overview && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  <Card>
                    <CardHeader className="border-b-0 pb-1">
                      <CardDescription>Total Users</CardDescription>
                      <CardTitle className="text-3xl font-extrabold">
                        {overview.totalUsers}
                      </CardTitle>
                    </CardHeader>
                  </Card>
                  <Card>
                    <CardHeader className="border-b-0 pb-1">
                      <CardDescription>Students</CardDescription>
                      <CardTitle className="text-3xl font-extrabold">
                        {overview.studentCount}
                      </CardTitle>
                    </CardHeader>
                  </Card>
                  <Card>
                    <CardHeader className="border-b-0 pb-1">
                      <CardDescription>Admins</CardDescription>
                      <CardTitle className="text-3xl font-extrabold">
                        {overview.adminCount}
                      </CardTitle>
                    </CardHeader>
                  </Card>
                  <Card>
                    <CardHeader className="border-b-0 pb-1">
                      <CardDescription>Active Sessions</CardDescription>
                      <CardTitle className="text-3xl font-extrabold">
                        {overview.activeSessions}
                      </CardTitle>
                    </CardHeader>
                  </Card>
                </div>

                {overview.cmsCounts && (
                  <Card className="p-5">
                    <h2 className="m-0 mb-3 text-base font-semibold text-fg">
                      CMS Workflow Summary ({overview.cmsCounts.total} items)
                    </h2>
                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                      <div className="rounded-[var(--radius-control)] border border-border bg-surface-subtle p-3">
                        <p className="m-0 text-xs text-fg-muted">Draft</p>
                        <p className="mb-0 mt-1 text-xl font-bold text-fg">
                          {overview.cmsCounts.draft}
                        </p>
                      </div>
                      <div className="rounded-[var(--radius-control)] border border-border bg-surface-subtle p-3">
                        <p className="m-0 text-xs text-fg-muted">In Review</p>
                        <p className="mb-0 mt-1 text-xl font-bold text-fg">
                          {overview.cmsCounts.inReview}
                        </p>
                      </div>
                      <div className="rounded-[var(--radius-control)] border border-border bg-surface-subtle p-3">
                        <p className="m-0 text-xs text-fg-muted">Published</p>
                        <p className="mb-0 mt-1 text-xl font-bold text-fg">
                          {overview.cmsCounts.published}
                        </p>
                      </div>
                      <div className="rounded-[var(--radius-control)] border border-border bg-surface-subtle p-3">
                        <p className="m-0 text-xs text-fg-muted">Archived</p>
                        <p className="mb-0 mt-1 text-xl font-bold text-fg">
                          {overview.cmsCounts.archived}
                        </p>
                      </div>
                    </div>
                  </Card>
                )}
              </div>
            )
          )}
        </>
      )}

      {activeTab === 'cms' && (
        <div className="space-y-6">
          <Card className="space-y-3 p-5">
            <h2 className="m-0 flex items-center gap-2 text-base font-semibold text-fg">
              <FilePlus2 className="h-4 w-4 text-nabha-blue dark:text-nabha-cyan" />
              Create Draft Content Item
            </h2>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <select
                value={newType}
                onChange={(e) => setNewType(e.target.value as CmsContentType)}
                aria-label="Content type"
                className="rounded-[var(--radius-control)] border border-border bg-surface px-3 py-1.5 text-sm text-fg"
              >
                {CONTENT_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
              <input
                type="text"
                value={newSlug}
                onChange={(e) => setNewSlug(e.target.value)}
                placeholder="kebab-case-slug"
                aria-label="Content slug"
                className="rounded-[var(--radius-control)] border border-border bg-surface px-3 py-1.5 text-sm text-fg"
              />
              <input
                type="text"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="Title"
                aria-label="Content title"
                className="rounded-[var(--radius-control)] border border-border bg-surface px-3 py-1.5 text-sm text-fg"
              />
              <Button size="sm" onClick={() => void handleCreate()}>
                Create Draft
              </Button>
            </div>
            <input
              type="text"
              value={newSummary}
              onChange={(e) => setNewSummary(e.target.value)}
              placeholder="Concise summary…"
              aria-label="Content summary"
              className="w-full rounded-[var(--radius-control)] border border-border bg-surface px-3 py-1.5 text-sm text-fg"
            />
          </Card>

          <div className="grid gap-6 lg:grid-cols-5">
            <Card className="space-y-3 p-5 lg:col-span-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="m-0 text-base font-semibold text-fg">
                  Content Items ({items.length})
                </h2>
                <div className="flex gap-2">
                  <select
                    value={typeFilter}
                    onChange={(e) => setTypeFilter(e.target.value)}
                    aria-label="Filter CMS by type"
                    className="rounded-[var(--radius-control)] border border-border bg-surface px-2 py-1 text-xs text-fg"
                  >
                    <option value="">All Types</option>
                    {CONTENT_TYPES.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    aria-label="Filter CMS by status"
                    className="rounded-[var(--radius-control)] border border-border bg-surface px-2 py-1 text-xs text-fg"
                  >
                    <option value="">All Statuses</option>
                    {WORKFLOW_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {items.length === 0 ? (
                <p className="m-0 text-sm text-fg-secondary">
                  No CMS items yet. Create your first draft above.
                </p>
              ) : (
                <div className="space-y-2">
                  {items.map((item) => (
                    <div
                      key={item.id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-control)] border border-border p-3"
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <Badge variant="info">{item.type}</Badge>
                          <Badge
                            variant={
                              item.status === 'PUBLISHED'
                                ? 'success'
                                : item.status === 'IN_REVIEW'
                                  ? 'warning'
                                  : 'neutral'
                            }
                          >
                            {item.status}
                          </Badge>
                          <span className="text-xs text-fg-muted">
                            v{item.currentVersion}
                          </span>
                        </div>
                        <p className="mb-0 mt-1 text-sm font-semibold text-fg">
                          {item.title}
                        </p>
                        <p className="m-0 font-mono text-xs text-fg-muted">
                          {item.slug}
                        </p>
                      </div>
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => void handleInspect(item.id)}
                      >
                        <Eye className="h-3.5 w-3.5" />
                        Preview / History
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </Card>

            <Card className="space-y-4 p-5 lg:col-span-2">
              <h2 className="m-0 text-base font-semibold text-fg">
                Preview &amp; Version History
              </h2>
              {!selectedItem ? (
                <p className="m-0 text-sm text-fg-secondary">
                  Select an item to preview its content, transition workflow
                  status, or roll back to an earlier version.
                </p>
              ) : (
                <div className="space-y-4 text-sm">
                  <div className="rounded-[var(--radius-control)] border border-border bg-surface-subtle p-3">
                    <p className="m-0 font-semibold text-fg">
                      {selectedItem.title}
                    </p>
                    <p className="mb-0 mt-1 text-xs text-fg-secondary">
                      {selectedItem.summary}
                    </p>
                    <pre className="mt-2 max-h-36 overflow-auto rounded bg-surface p-2 font-mono text-[11px] text-fg">
                      {JSON.stringify(selectedItem.body, null, 2)}
                    </pre>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {selectedItem.status === 'DRAFT' && (
                      <Button
                        size="sm"
                        onClick={() =>
                          void handleTransition(selectedItem.id, 'IN_REVIEW')
                        }
                      >
                        Submit for Review
                      </Button>
                    )}
                    {selectedItem.status === 'IN_REVIEW' && (
                      <>
                        <Button
                          size="sm"
                          onClick={() =>
                            void handleTransition(selectedItem.id, 'PUBLISHED')
                          }
                        >
                          Publish
                        </Button>
                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={() =>
                            void handleTransition(selectedItem.id, 'DRAFT')
                          }
                        >
                          Return to Draft
                        </Button>
                      </>
                    )}
                    {selectedItem.status === 'PUBLISHED' && (
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() =>
                          void handleTransition(selectedItem.id, 'ARCHIVED')
                        }
                      >
                        Archive
                      </Button>
                    )}
                  </div>

                  <div className="space-y-2 border-t border-border pt-3">
                    <p className="m-0 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-fg-muted">
                      <History className="h-3.5 w-3.5" />
                      Immutable Versions ({versions.length})
                    </p>
                    {versions.map((v) => (
                      <div
                        key={v.id}
                        className="flex items-center justify-between gap-2 rounded-[var(--radius-control)] border border-border p-2 text-xs"
                      >
                        <div>
                          <span className="font-semibold text-fg">
                            v{v.version}
                          </span>{' '}
                          · {v.status}
                          <p className="m-0 text-fg-muted">
                            {v.changeNote || 'Snapshot'}
                          </p>
                        </div>
                        {v.version !== selectedItem.currentVersion && (
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() =>
                              void handleRollback(selectedItem.id, v.version)
                            }
                          >
                            <RotateCcw className="h-3.5 w-3.5" />
                            Rollback
                          </Button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </Card>
          </div>
        </div>
      )}

      {activeTab === 'audit' && (
        <Card className="space-y-3 p-5">
          <h2 className="m-0 text-base font-semibold text-fg">
            Admin Audit Trail
          </h2>
          {auditLogs.length === 0 ? (
            <p className="m-0 text-sm text-fg-secondary">
              No administrative actions recorded yet.
            </p>
          ) : (
            <div className="overflow-x-auto rounded-[var(--radius-control)] border border-border">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-border bg-surface-subtle text-fg-secondary">
                  <tr>
                    <th className="px-3 py-2 font-medium">Action</th>
                    <th className="px-3 py-2 font-medium">Type</th>
                    <th className="px-3 py-2 font-medium">Actor</th>
                    <th className="px-3 py-2 font-medium">Timestamp</th>
                  </tr>
                </thead>
                <tbody>
                  {auditLogs.map((log) => (
                    <tr key={log.id} className="border-b border-border last:border-0">
                      <td className="px-3 py-2 font-mono text-fg">{log.action}</td>
                      <td className="px-3 py-2">{log.entityType}</td>
                      <td className="px-3 py-2 text-fg-secondary">
                        {log.actor.fullName}
                      </td>
                      <td className="px-3 py-2 text-fg-secondary">
                        {new Date(log.createdAt).toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      )}
    </div>
  );
}
