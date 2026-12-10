import { BRAND } from '@/app/brand';
import { cn } from '@/lib/cn';

export interface AgroviaLogoProps {
  tone?: 'default' | 'inverse';
  showTagline?: boolean;
  className?: string;
}

export function AgroviaLogo({
  tone = 'default',
  showTagline = false,
  className,
}: AgroviaLogoProps) {
  const isInverse = tone === 'inverse';

  return (
    <span className={cn('inline-flex items-center gap-2.5', className)}>
      <span
        className={cn(
          'flex h-9 w-9 shrink-0 items-center justify-center rounded-lg',
          isInverse ? 'bg-[#EAF3ED]' : 'bg-[var(--color-primary)]',
        )}
        aria-hidden="true"
      >
        <svg viewBox="0 0 32 32" className="h-6 w-6" fill="none">
          <path
            d="M16 5.5C11 5.5 7.5 9.6 7.5 14.8C7.5 20.1 11.1 24 16 25.5C20.9 24 24.5 20.1 24.5 14.8C24.5 9.6 21 5.5 16 5.5Z"
            fill={isInverse ? '#216447' : '#EAF3ED'}
          />
          <path
            d="M16 10.5V25.5"
            stroke={isInverse ? '#EAF3ED' : '#216447'}
            strokeWidth="2.1"
            strokeLinecap="round"
          />
          <path
            d="M16 15.8L20.2 12.6"
            stroke={isInverse ? '#EAF3ED' : '#216447'}
            strokeWidth="1.9"
            strokeLinecap="round"
          />
          <path
            d="M16 19.2L12.1 16.4"
            stroke={isInverse ? '#EAF3ED' : '#216447'}
            strokeWidth="1.9"
            strokeLinecap="round"
          />
        </svg>
      </span>
      <span className="flex flex-col leading-none">
        <span
          className={cn(
            'font-heading text-xl font-extrabold tracking-tight',
            isInverse ? 'text-white' : 'text-[var(--color-text)]',
          )}
        >
          {BRAND.name}
        </span>
        {showTagline ? (
          <span
            className={cn(
              'mt-0.5 text-[11px] font-medium',
              isInverse ? 'text-[#C8DBD0]' : 'text-[var(--color-text-secondary)]',
            )}
          >
            Bénin · Pilote
          </span>
        ) : null}
      </span>
    </span>
  );
}

