import { cn } from '../../utils/cn';

export function BrandMark({ className }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'inline-flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-white p-0.5 shadow-sm ring-1 ring-border/60',
        className,
      )}
    >
      <img
        src="/nabha-tech-mark.png"
        alt=""
        className="h-full w-full object-contain"
        decoding="async"
      />
    </span>
  );
}
