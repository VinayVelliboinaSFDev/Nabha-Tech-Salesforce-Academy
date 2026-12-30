import { useEffect, useState } from 'react';
import { Shield } from 'lucide-react';
import { useAuth } from '../app/AuthContext';
import { ApiError, authApi, type AdminOverview } from '../services/auth';
import {
  Alert,
  Badge,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Skeleton,
} from '../components/ui';

export function AdminPage() {
  const { accessToken } = useAuth();
  const [data, setData] = useState<AdminOverview | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!accessToken) return;
    let active = true;
    setLoading(true);
    setError(null);
    authApi
      .getAdminOverview(accessToken)
      .then((result) => {
        if (!active) return;
        setData(result);
      })
      .catch((err) => {
        if (!active) return;
        setError(
          err instanceof ApiError
            ? err.message
            : 'Unable to load admin overview.',
        );
      })
      .finally(() => {
        if (!active) return;
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [accessToken]);

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="m-0 text-xs font-bold uppercase tracking-wider text-nabha-blue dark:text-nabha-cyan">
            Server-Protected Admin Area
          </p>
          <h1 className="m-0 mt-1 flex items-center gap-2 text-2xl font-bold tracking-tight text-fg sm:text-3xl">
            <Shield className="h-6 w-6 text-nabha-blue dark:text-nabha-cyan" aria-hidden="true" />
            Admin Overview
          </h1>
          <p className="m-0 mt-1 text-sm text-fg-secondary">
            Data loaded from <code>GET /api/v1/admin/overview</code> (enforced
            by <code>JwtAuthGuard</code> and <code>RolesGuard</code>).
          </p>
        </div>
        <Badge variant="info">ROLE: ADMIN</Badge>
      </div>

      {loading && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-24 w-full" />
        </div>
      )}

      {error && <Alert variant="error">{error}</Alert>}

      {!loading && data && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="border-b-0 pb-1">
              <CardDescription>Total Users</CardDescription>
              <CardTitle className="text-3xl font-extrabold">
                {data.totalUsers}
              </CardTitle>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader className="border-b-0 pb-1">
              <CardDescription>Students</CardDescription>
              <CardTitle className="text-3xl font-extrabold">
                {data.studentCount}
              </CardTitle>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader className="border-b-0 pb-1">
              <CardDescription>Admins</CardDescription>
              <CardTitle className="text-3xl font-extrabold">
                {data.adminCount}
              </CardTitle>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader className="border-b-0 pb-1">
              <CardDescription>Active Sessions</CardDescription>
              <CardTitle className="text-3xl font-extrabold">
                {data.activeSessions}
              </CardTitle>
            </CardHeader>
          </Card>
        </div>
      )}

      <Card>
        <CardContent className="p-5 text-sm text-fg-secondary">
          Full content authoring CMS, diagram versioning, and audit logs arrive
          in <strong>V2.1 — Admin CMS</strong>.
        </CardContent>
      </Card>
    </div>
  );
}
