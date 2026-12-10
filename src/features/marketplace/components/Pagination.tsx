import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/cn';

export interface PaginationProps {
  page: number;
  totalPages: number;
  onPageChange: (nextPage: number) => void;
}

export function Pagination({ page, totalPages, onPageChange }: PaginationProps) {
  if (totalPages <= 1) return null;

  const pages = Array.from({ length: totalPages }, (_, index) => index + 1);

  return (
    <nav
      aria-label="Pagination du catalogue"
      className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--color-border)] pt-6"
    >
      <p className="text-sm text-[var(--color-text-secondary)] tabular-nums">
        Page <strong className="font-semibold text-[var(--color-text)]">{page}</strong> sur{' '}
        <strong className="font-semibold text-[var(--color-text)]">{totalPages}</strong>
      </p>

      <div className="flex items-center gap-1.5">
        <Button
          variant="secondary"
          size="sm"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
          aria-label="Page précédente"
        >
          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          <span className="hidden sm:inline">Précédent</span>
        </Button>

        {pages.map((pageNumber) => {
          const isCurrent = pageNumber === page;
          return (
            <button
              key={pageNumber}
              type="button"
              aria-current={isCurrent ? 'page' : undefined}
              onClick={() => onPageChange(pageNumber)}
              className={cn(
                'inline-flex h-10 min-w-10 cursor-pointer items-center justify-center rounded-lg px-3 text-sm font-semibold tabular-nums transition-colors',
                isCurrent
                  ? 'bg-[var(--color-primary)] text-white'
                  : 'border border-[var(--color-border)] bg-white text-[var(--color-text)] hover:border-[var(--color-primary)] hover:bg-[var(--color-surface-green)] hover:text-[var(--color-primary)]',
              )}
            >
              {pageNumber}
            </button>
          );
        })}

        <Button
          variant="secondary"
          size="sm"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
          aria-label="Page suivante"
        >
          <span className="hidden sm:inline">Suivant</span>
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
        </Button>
      </div>
    </nav>
  );
}

