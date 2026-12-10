import { useState } from 'react';
import { ImageWithFallback } from '@/components/shared/ImageWithFallback';
import {
  getProductImagePositionClass,
  getProductImageSrc,
} from '@/features/marketplace/utils/productImages';
import { cn } from '@/lib/cn';
import type { ProductGalleryItem } from '@/types/domain';

export interface ProductGalleryProps {
  items: ProductGalleryItem[];
  isOutOfStock: boolean;
}

export function ProductGallery({ items, isOutOfStock }: ProductGalleryProps) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const safeIndex = selectedIndex < items.length ? selectedIndex : 0;
  const activeItem = items[safeIndex];

  if (!activeItem) return null;

  return (
    <div className="space-y-3">
      <figure className="overflow-hidden rounded-2xl border border-[var(--color-border)] bg-white shadow-subtle">
        <div className="aspect-[4/3] w-full overflow-hidden bg-[var(--color-surface-green)]">
          <ImageWithFallback
            src={getProductImageSrc(activeItem.imageKey)}
            alt={activeItem.alt}
            loading="eager"
            className={cn(
              getProductImagePositionClass(activeItem.imageKey),
              isOutOfStock && 'opacity-75 grayscale-[30%]',
            )}
          />
        </div>
        <figcaption className="border-t border-[var(--color-border)] bg-[var(--color-bg)] px-4 py-2.5 text-xs text-[var(--color-text-secondary)]">
          {activeItem.caption}
        </figcaption>
      </figure>

      {items.length > 1 ? (
        <div
          role="group"
          aria-label="Miniatures de la galerie photo"
          className="flex flex-wrap gap-2.5"
        >
          {items.map((item, index) => {
            const isSelected = index === safeIndex;
            return (
              <button
                key={`${item.imageKey}-${index}`}
                type="button"
                aria-pressed={isSelected}
                aria-label={`Afficher la vue ${index + 1} : ${item.caption}`}
                onClick={() => setSelectedIndex(index)}
                className={cn(
                  'h-16 w-22 cursor-pointer overflow-hidden rounded-lg border-2 bg-[var(--color-surface-green)] transition-colors sm:h-18 sm:w-24',
                  isSelected
                    ? 'border-[var(--color-primary)] ring-2 ring-[var(--color-primary)]/20'
                    : 'border-[var(--color-border)] hover:border-[var(--color-primary)]/60',
                )}
              >
                <ImageWithFallback
                  src={getProductImageSrc(item.imageKey)}
                  alt={item.alt}
                  className={getProductImagePositionClass(item.imageKey)}
                />
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}

