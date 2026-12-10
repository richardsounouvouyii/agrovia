import { useState, type ImgHTMLAttributes } from 'react';
import { Sprout } from 'lucide-react';
import { cn } from '@/lib/cn';

export interface ImageWithFallbackProps
  extends Omit<ImgHTMLAttributes<HTMLImageElement>, 'src'> {
  src: string;
  alt: string;
  fallbackLabel?: string;
  wrapperClassName?: string;
}

export function ImageWithFallback({
  src,
  alt,
  fallbackLabel,
  className,
  wrapperClassName,
  loading = 'lazy',
  decoding = 'async',
  ...props
}: ImageWithFallbackProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError || !src) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={cn(
          'flex h-full w-full flex-col items-center justify-center gap-2 bg-[var(--color-surface-green)] p-4 text-center text-[var(--color-primary)]',
          wrapperClassName,
          className,
        )}
      >
        <Sprout className="h-7 w-7" aria-hidden="true" />
        <span className="text-xs font-medium text-[var(--color-text-secondary)]">
          {fallbackLabel ?? 'Visuel agricole indisponible'}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={loading}
      decoding={decoding}
      onError={() => setHasError(true)}
      className={cn('h-full w-full object-cover', className)}
      {...props}
    />
  );
}

