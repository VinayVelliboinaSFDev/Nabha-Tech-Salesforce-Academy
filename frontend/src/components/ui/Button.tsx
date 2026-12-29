import type { ButtonHTMLAttributes } from 'react';
import { cn } from '../../utils/cn';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost';
export type ButtonSize = 'sm' | 'md' | 'lg';

const variantStyles: Record<ButtonVariant, string> = {
  primary:
    'bg-nabha-blue text-white border border-nabha-blue hover:bg-nabha-blue-hover hover:border-nabha-blue-hover dark:bg-nabha-cyan dark:text-nabha-navy dark:border-nabha-cyan dark:hover:bg-sky-300',
  secondary:
    'bg-surface text-fg border border-border-strong hover:bg-surface-subtle',
  ghost:
    'bg-transparent text-fg-secondary border border-transparent hover:bg-surface-subtle hover:text-fg',
};

const sizeStyles: Record<ButtonSize, string> = {
  sm: 'px-3 py-1.5 text-sm gap-1.5',
  md: 'px-4 py-2 text-sm gap-2',
  lg: 'px-5 py-2.5 text-base gap-2',
};

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
}

export function Button({
  className,
  variant = 'primary',
  size = 'md',
  type = 'button',
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={cn(
        'inline-flex items-center justify-center rounded-[var(--radius-control)] font-semibold transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed',
        variantStyles[variant],
        sizeStyles[size],
        className,
      )}
      {...props}
    />
  );
}
