import { forwardRef, type InputHTMLAttributes } from 'react';
import { cn } from '../../utils/cn';

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  hasError?: boolean;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { className, hasError = false, ...props },
  ref,
) {
  return (
    <input
      ref={ref}
      aria-invalid={hasError || undefined}
      className={cn(
        'w-full rounded-[var(--radius-control)] border bg-surface px-3 py-2 text-sm text-fg placeholder:text-fg-muted transition-colors disabled:opacity-60 disabled:cursor-not-allowed',
        hasError
          ? 'border-red-500 dark:border-red-400'
          : 'border-border-strong hover:border-nabha-blue dark:hover:border-nabha-cyan',
        className,
      )}
      {...props}
    />
  );
});
