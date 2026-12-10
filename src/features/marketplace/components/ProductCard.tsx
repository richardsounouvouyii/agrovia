import { Link } from 'react-router-dom';
import { ArrowRight, MapPin, PackageX, Truck } from 'lucide-react';
import { ImageWithFallback } from '@/components/shared/ImageWithFallback';
import { Badge } from '@/components/ui/Badge';
import { ValidationBadge } from '@/features/marketplace/components/ValidationBadge';
import {
  getProductImagePositionClass,
  getProductImageSrc,
} from '@/features/marketplace/utils/productImages';
import { cn } from '@/lib/cn';
import { formatDateFr, formatQuantity, formatUnitPrice } from '@/lib/format';
import type { ProductListingDto } from '@/types/domain';

export interface ProductCardProps {
  listing: ProductListingDto;
}

export function ProductCard({ listing }: ProductCardProps) {
  const isOutOfStock = listing.availableQuantity === 0;
  const isLowStock = listing.availableQuantity > 0 && listing.availableQuantity <= 10;

  return (
    <article
      className={cn(
        'flex flex-col overflow-hidden rounded-2xl border bg-white shadow-subtle transition-colors',
        isOutOfStock
          ? 'border-[var(--color-border)] bg-[#FAFBFB]'
          : 'border-[var(--color-border)] hover:border-[var(--color-primary)]/50',
      )}
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[var(--color-surface-green)]">
        <ImageWithFallback
          src={getProductImageSrc(listing.imageKey)}
          alt={listing.imageAlt}
          fallbackLabel={listing.categoryLabel}
          className={cn(
            getProductImagePositionClass(listing.imageKey),
            isOutOfStock && 'opacity-70 grayscale-[35%]',
          )}
        />
        {isOutOfStock ? (
          <div className="absolute top-3 left-3">
            <Badge variant="error">
              <PackageX className="h-3.5 w-3.5" aria-hidden="true" />
              Épuisé
            </Badge>
          </div>
        ) : null}
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          {listing.manureType ? (
            <Badge variant={listing.manureType === 'composte' ? 'solidGreen' : 'ochre'}>
              {listing.manureType === 'composte' ? 'Fumier composté' : 'Fumier brut'}
            </Badge>
          ) : (
            <span className="text-xs font-semibold text-[var(--color-primary)]">
              {listing.categoryLabel}
            </span>
          )}
          <ValidationBadge
            status={listing.validationStatus}
            note={listing.validationNote}
          />
        </div>

        <h2 className="mt-2.5 font-heading text-lg leading-snug font-bold text-[var(--color-text)]">
          <Link
            to={`/marketplace/${listing.id}`}
            className="hover:text-[var(--color-primary)] hover:underline"
          >
            {listing.title}
          </Link>
        </h2>

        <p className="mt-2 flex items-center gap-1.5 text-sm text-[var(--color-text-secondary)]">
          <MapPin
            className="h-4 w-4 shrink-0 text-[var(--color-primary)]"
            aria-hidden="true"
          />
          <span>
            {listing.commune}, {listing.department}
          </span>
        </p>

        <p className="mt-1 text-xs text-[var(--color-text-secondary)]">
          {listing.sellerDisplayName} · {formatDateFr(listing.publishedAt)}
        </p>

        <div className="mt-4 rounded-xl bg-[var(--color-bg)] px-3.5 py-3">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <span className="font-heading text-lg font-extrabold text-[var(--color-text)] tabular-nums">
              {formatUnitPrice(listing.priceXof, listing.unit)}
            </span>
            <span
              className={cn(
                'text-xs font-semibold tabular-nums',
                isOutOfStock
                  ? 'text-[var(--color-error)]'
                  : isLowStock
                    ? 'text-[#6E4B15]'
                    : 'text-[var(--color-primary)]',
              )}
            >
              {isOutOfStock
                ? 'Stock épuisé (0)'
                : `Stock : ${formatQuantity(listing.availableQuantity, listing.unit)}`}
            </span>
          </div>
          {listing.unitWeightHint ? (
            <p className="mt-1 text-xs text-[var(--color-text-secondary)]">
              {listing.unitWeightHint}
            </p>
          ) : null}
        </div>

        <div className="mt-auto flex items-center justify-between gap-3 border-t border-[var(--color-border)] pt-4 mt-4">
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--color-text-secondary)]">
            <Truck className="h-3.5 w-3.5 text-[var(--color-primary)]" aria-hidden="true" />
            {listing.deliveryAvailable ? 'Livraison possible' : 'Retrait sur place'}
          </span>

          <Link
            to={`/marketplace/${listing.id}`}
            className="inline-flex min-h-[40px] items-center gap-1 text-sm font-semibold text-[var(--color-primary)] hover:text-[var(--color-primary-hover)] hover:underline"
          >
            {isOutOfStock ? 'Consulter' : 'Voir le lot'}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </article>
  );
}

