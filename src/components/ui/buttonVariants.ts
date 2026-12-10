import { cva } from 'class-variance-authority';

export const buttonVariants = cva(
  [
    'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg',
    'font-medium transition-colors duration-150',
    'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-primary)]',
    'disabled:pointer-events-none disabled:opacity-50',
    'cursor-pointer select-none',
  ].join(' '),
  {
    variants: {
      variant: {
        primary:
          'bg-[var(--color-primary)] text-white hover:bg-[var(--color-primary-hover)] active:bg-[var(--color-primary-hover)]',
        secondary:
          'border border-[var(--color-border-strong)] bg-white text-[var(--color-text)] hover:border-[var(--color-primary)] hover:bg-[var(--color-surface-green)] hover:text-[var(--color-primary)]',
        subtle:
          'bg-[var(--color-surface-green)] text-[var(--color-primary)] hover:bg-[#DCEBE1]',
        ghost:
          'bg-transparent text-[var(--color-text)] hover:bg-[var(--color-surface-green)] hover:text-[var(--color-primary)]',
        inverse:
          'bg-white text-[var(--color-primary)] hover:bg-[var(--color-surface-green)]',
        inverseOutline:
          'border border-white/60 bg-transparent text-white hover:border-white hover:bg-white/10',
        danger: 'bg-[var(--color-error)] text-white hover:bg-[#912018]',
      },
      size: {
        sm: 'min-h-[40px] px-3.5 text-sm',
        md: 'min-h-[44px] px-5 text-sm sm:text-base',
        lg: 'min-h-[48px] px-6 text-base',
        icon: 'h-11 w-11 p-0',
      },
    },
    defaultVariants: {
      variant: 'primary',
      size: 'md',
    },
  },
);

