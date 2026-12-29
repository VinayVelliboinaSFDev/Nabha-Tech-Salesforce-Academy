import type { HTMLAttributes } from 'react';
import { cn } from '../../utils/cn';

export type BadgeVariant = 'neutral' | 'info' | 'success' | 'warning' | 'error';

const badgeStyles: Record<BadgeVariant, string> = {
  neutral: 'bg-surface-subtle text-fg-secondary border-border',
  info: 'bg-accent-soft text-nabha-navy dark:text-nabha-cyan border-sky-300 dark:border-sky-800',
  success:
    'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950 dark:text-emerald-300 dark:border-emerald-800',
  warning:
    'bg-amber-50 text-amber-900 border-amber-200 dark:bg-amber-950 dark:text-amber-300 dark:border-amber-800',
  error:
    'bg-red-50 text-red-800 border-red-200 dark:bg-red-950 dark:text-red-300 dark:border-red-800',
};

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
}

export function Badge({
  className,
  variant = 'neutral',
  ...props
}: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold tracking-wide',
        badgeStyles[variant],
        className,
      )}
      {...props}
    />
  );
}
