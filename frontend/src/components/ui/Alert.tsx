import type { HTMLAttributes } from 'react';
import { cn } from '../../utils/cn';

export type AlertVariant = 'ok' | 'warn' | 'error' | 'info';

const variantClass: Record<AlertVariant, string> = {
  ok: 'status-banner-ok',
  warn: 'status-banner-warn',
  error: 'status-banner-error',
  info: 'bg-accent-soft border border-sky-300 dark:border-sky-800 text-nabha-navy dark:text-sky-100',
};

export interface AlertProps extends HTMLAttributes<HTMLDivElement> {
  variant: AlertVariant;
}

export function Alert({ className, variant, role, ...props }: AlertProps) {
  const computedRole = role ?? (variant === 'error' ? 'alert' : 'status');
  return (
    <div
      role={computedRole}
      className={cn(
        'rounded-[var(--radius-control)] px-4 py-3 text-sm',
        variantClass[variant],
        className,
      )}
      {...props}
    />
  );
}
