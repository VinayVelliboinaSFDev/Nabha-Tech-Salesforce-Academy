import type { ReactNode } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { useAuth } from '../app/AuthContext';
import type { UserRole } from '../services/auth';
import { Button, EmptyState, Skeleton } from './ui';

export function ProtectedRoute({
  children,
  requiredRole,
}: {
  children: ReactNode;
  requiredRole?: UserRole;
}) {
  const { user, isInitializing } = useAuth();
  const location = useLocation();

  if (isInitializing) {
    return (
      <div className="mx-auto max-w-4xl space-y-4 px-4 py-12 sm:px-6">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-32 w-full" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  if (requiredRole && user.role !== requiredRole) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
        <EmptyState
          icon={<ShieldAlert className="h-6 w-6" aria-hidden="true" />}
          title="Access restricted"
          description="Your account does not have permission to view this page. Admin endpoints are also enforced server-side."
          action={
            <Link to="/dashboard" className="no-underline">
              <Button variant="secondary" size="sm">
                Return to Dashboard
              </Button>
            </Link>
          }
        />
      </div>
    );
  }

  return <>{children}</>;
}
