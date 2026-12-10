import { SlidersHorizontal, X } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import {
  CATEGORY_OPTIONS,
  SORT_OPTIONS,
  type MarketplaceFilters,
  type MarketplaceSortOption,
} from '@/features/marketplace/schemas/marketplaceSchemas';
import { formatXof } from '@/lib/format';

export interface CatalogToolbarProps {
  total: number;
  isFetching: boolean;
  filters: MarketplaceFilters;
  activeFilterCount: number;
  onChange: (patch: Partial<MarketplaceFilters>) => void;
  onReset: () => void;
  onOpenMobileFilters: () => void;
}

export function CatalogToolbar({
  total,
  isFetching,
  filters,
  activeFilterCount,
  onChange,
  onReset,
  onOpenMobileFilters,
}: CatalogToolbarProps) {
  const activeChips: { key: string; label: string; onRemove: () => void }[] = [];

  if (filters.q) {
    activeChips.push({
      key: 'q',
      label: `Recherche : « ${filters.q} »`,
      onRemove: () => onChange({ q: '', page: 1 }),
    });
  }
  if (filters.categorie !== 'tout') {
    const catLabel =
      CATEGORY_OPTIONS.find((opt) => opt.value === filters.categorie)?.label ??
      filters.categorie;
    activeChips.push({
      key: 'categorie',
      label: catLabel,
      onRemove: () => onChange({ categorie: 'tout', page: 1 }),
    });
  }
  if (filters.department) {
    activeChips.push({
      key: 'department',
      label: `Département : ${filters.department}`,
      onRemove: () => onChange({ department: '', page: 1 }),
    });
  }
  if (filters.commune) {
    activeChips.push({
      key: 'commune',
      label: `Commune : ${filters.commune}`,
      onRemove: () => onChange({ commune: '', page: 1 }),
    });
  }
  if (filters.minPrice) {
    activeChips.push({
      key: 'minPrice',
      label: `Min : ${formatXof(Number(filters.minPrice))}`,
      onRemove: () => onChange({ minPrice: '', page: 1 }),
    });
  }
  if (filters.maxPrice) {
    activeChips.push({
      key: 'maxPrice',
      label: `Max : ${formatXof(Number(filters.maxPrice))}`,
      onRemove: () => onChange({ maxPrice: '', page: 1 }),
    });
  }
  if (filters.minQty) {
    activeChips.push({
      key: 'minQty',
      label: `Quantité ≥ ${filters.minQty}`,
      onRemove: () => onChange({ minQty: '', page: 1 }),
    });
  }
  if (filters.inStockOnly) {
    activeChips.push({
      key: 'inStockOnly',
      label: 'En stock uniquement',
      onRemove: () => onChange({ inStockOnly: false, page: 1 }),
    });
  }
  if (filters.deliveryOnly) {
    activeChips.push({
      key: 'deliveryOnly',
      label: 'Livraison possible',
      onRemove: () => onChange({ deliveryOnly: false, page: 1 }),
    });
  }
  if (filters.verifiedOnly) {
    activeChips.push({
      key: 'verifiedOnly',
      label: 'Vérifiés uniquement',
      onRemove: () => onChange({ verifiedOnly: false, page: 1 }),
    });
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-col gap-3 rounded-xl border border-[var(--color-border)] bg-white px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center justify-between gap-3">
          <p className="text-sm font-medium text-[var(--color-text)]" aria-live="polite">
            <span className="font-heading font-bold tabular-nums">{total}</span>{' '}
            {total > 1 ? 'annonces trouvées' : 'annonce trouvée'}
            {isFetching ? (
              <span className="ml-2 text-xs text-[var(--color-text-secondary)]">
                (mise à jour...)
              </span>
            ) : null}
          </p>

          <Button
            variant="secondary"
            size="sm"
            onClick={onOpenMobileFilters}
            className="lg:hidden"
          >
            <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
            Filtres
            {activeFilterCount > 0 ? (
              <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[var(--color-primary)] px-1.5 text-xs font-semibold text-white tabular-nums">
                {activeFilterCount}
              </span>
            ) : null}
          </Button>
        </div>

        <div className="flex min-w-0 items-center gap-2.5">
          <label
            htmlFor="marketplace-sort"
            className="shrink-0 text-sm font-medium text-[var(--color-text-secondary)]"
          >
            Trier par
          </label>
          <select
            id="marketplace-sort"
            value={filters.sort}
            onChange={(e) =>
              onChange({
                sort: e.target.value as MarketplaceSortOption,
                page: 1,
              })
            }
            className="min-h-[44px] min-w-0 w-full flex-1 rounded-lg border border-[var(--color-border-strong)] bg-white px-3 py-2 text-sm text-[var(--color-text)] focus:border-[var(--color-primary)] sm:w-56 sm:flex-none"
          >
            {SORT_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {activeChips.length > 0 ? (
        <div className="flex flex-wrap items-center gap-2">
          {activeChips.map((chip) => (
            <button
              key={chip.key}
              type="button"
              onClick={chip.onRemove}
              className="inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 rounded-full border border-[var(--color-primary)]/30 bg-[var(--color-surface-green)] px-3 py-1 text-xs font-medium text-[var(--color-primary-hover)] transition-colors hover:bg-[#DCEBE1]"
            >
              <span>{chip.label}</span>
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          ))}
          <button
            type="button"
            onClick={onReset}
            className="min-h-[34px] cursor-pointer px-2 text-xs font-semibold text-[var(--color-text-secondary)] hover:text-[var(--color-primary)] hover:underline"
          >
            Tout effacer
          </button>
        </div>
      ) : null}
    </div>
  );
}

