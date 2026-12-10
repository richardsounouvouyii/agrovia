import type { HTMLAttributes } from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/cn';

const badgeVariants = cva(
  'inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium leading-tight',
  {
    variants: {
      variant: {
        green: 'bg-[var(--color-surface-green)] text-[var(--color-primary-hover)]',
        solidGreen: 'bg-[var(--color-primary)] text-white',
        neutral: 'bg-[#ECEFED] text-[var(--color-text)]',
        outline:
          'border border-[var(--color-border)] bg-white text-[var(--color-text-secondary)]',
        /** Accent ocre sécurisé WCAG AA : texte brun foncé sur fond sable très clair, bordure ocre #B78135 */
        ochre: 'border border-[var(--color-ochre)]/45 bg-[#FAF4EA] text-[#6E4B15]',
        error: 'bg-[#FEF3F2] text-[var(--color-error)]',
      },
    },
    defaultVariants: {
      variant: 'green',
    },
  },
);

export interface BadgeProps
  extends HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}

