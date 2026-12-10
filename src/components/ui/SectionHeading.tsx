import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

export interface SectionHeadingProps {
  eyebrow?: string;
  title: string;
  description?: string;
  action?: ReactNode;
  align?: 'left' | 'center';
  className?: string;
  id?: string;
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  action,
  align = 'left',
  className,
  id,
}: SectionHeadingProps) {
  const isCentered = align === 'center';

  return (
    <div
      className={cn(
        'flex flex-col gap-4',
        !isCentered && action && 'md:flex-row md:items-end md:justify-between',
        isCentered && 'mx-auto max-w-2xl text-center',
        className,
      )}
    >
      <div className={cn('space-y-3', !isCentered && 'max-w-2xl')}>
        {eyebrow ? (
          <p className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider text-[var(--color-primary)] uppercase">
            <span
              className="h-2 w-2 rounded-full bg-[var(--color-ochre)]"
              aria-hidden="true"
            />
            {eyebrow}
          </p>
        ) : null}
        <h2
          id={id}
          className="font-heading text-2xl font-bold tracking-tight text-[var(--color-text)] sm:text-3xl lg:text-[2.125rem] lg:leading-[1.2]"
        >
          {title}
        </h2>
        {description ? (
          <p className="text-base leading-relaxed text-[var(--color-text-secondary)]">
            {description}
          </p>
        ) : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}

