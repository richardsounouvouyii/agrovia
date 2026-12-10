import { RotateCcw } from 'lucide-react';
import { BRAND } from '@/app/brand';
import { Button } from '@/components/ui/Button';
import {
  CATEGORY_OPTIONS,
  type MarketplaceCategoryFilter,
  type MarketplaceFilters,
} from '@/features/marketplace/schemas/marketplaceSchemas';

export interface CatalogFiltersPanelProps {
  filters: MarketplaceFilters;
  onChange: (patch: Partial<MarketplaceFilters>) => void;
  onReset: () => void;
  activeFilterCount: number;
  idPrefix: string;
  hideTitle?: boolean;
}

export function CatalogFiltersPanel({
  filters,
  onChange,
  onReset,
  activeFilterCount,
  idPrefix,
  hideTitle = false,
}: CatalogFiltersPanelProps) {
  const filteredCommunes = filters.department
    ? BRAND.pilotCommunes.filter((c) => c.department === filters.department)
    : BRAND.pilotCommunes;

  return (
    <div className="space-y-5">
      {!hideTitle ? (
        <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-3">
          <h2 className="font-heading text-base font-bold text-[var(--color-text)]">
            Filtrer les lots
          </h2>
          {activeFilterCount > 0 ? (
            <Button
              variant="ghost"
              size="sm"
              onClick={onReset}
              className="min-h-[36px] px-2.5 text-xs"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Réinitialiser
            </Button>
          ) : null}
        </div>
      ) : activeFilterCount > 0 ? (
        <div className="flex justify-end">
          <Button
            variant="ghost"
            size="sm"
            onClick={onReset}
            className="min-h-[36px] px-2.5 text-xs"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Réinitialiser les filtres
          </Button>
        </div>
      ) : null}

      {/* Catégorie (distinction fourrage / fumier brut / fumier composté) */}
      <div>
        <label
          htmlFor={`${idPrefix}-categorie`}
          className="mb-1.5 block text-sm font-medium text-[var(--color-text)]"
        >
          Catégorie
        </label>
        <select
          id={`${idPrefix}-categorie`}
          value={filters.categorie}
          onChange={(e) =>
            onChange({
              categorie: e.target.value as MarketplaceCategoryFilter,
              page: 1,
            })
          }
          className="min-h-[44px] w-full rounded-lg border border-[var(--color-border-strong)] bg-white px-3 py-2 text-sm text-[var(--color-text)] focus:border-[var(--color-primary)]"
        >
          {CATEGORY_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      {/* Département pilote */}
      <div>
        <label
          htmlFor={`${idPrefix}-department`}
          className="mb-1.5 block text-sm font-medium text-[var(--color-text)]"
        >
          Département pilote
        </label>
        <select
          id={`${idPrefix}-department`}
          value={filters.department}
          onChange={(e) =>
            onChange({
              department: e.target.value,
              commune: '',
              page: 1,
            })
          }
          className="min-h-[44px] w-full rounded-lg border border-[var(--color-border-strong)] bg-white px-3 py-2 text-sm text-[var(--color-text)] focus:border-[var(--color-primary)]"
        >
          <option value="">Tous départements</option>
          {BRAND.pilotDepartments.map((dept) => (
            <option key={dept} value={dept}>
              {dept}
            </option>
          ))}
        </select>
      </div>

      {/* Commune */}
      <div>
        <label
          htmlFor={`${idPrefix}-commune`}
          className="mb-1.5 block text-sm font-medium text-[var(--color-text)]"
        >
          Commune
        </label>
        <select
          id={`${idPrefix}-commune`}
          value={filters.commune}
          onChange={(e) => onChange({ commune: e.target.value, page: 1 })}
          className="min-h-[44px] w-full rounded-lg border border-[var(--color-border-strong)] bg-white px-3 py-2 text-sm text-[var(--color-text)] focus:border-[var(--color-primary)]"
        >
          <option value="">Toutes communes</option>
          {filteredCommunes.map((commune) => (
            <option key={commune.id} value={commune.name}>
              {commune.name} ({commune.department})
            </option>
          ))}
        </select>
      </div>

      {/* Fourchette de prix unitaire en FCFA */}
      <fieldset className="space-y-2">
        <legend className="text-sm font-medium text-[var(--color-text)]">
          Prix unitaire (FCFA)
        </legend>
        <div className="grid grid-cols-2 gap-2.5">
          <div>
            <label
              htmlFor={`${idPrefix}-minPrice`}
              className="mb-1 block text-xs text-[var(--color-text-secondary)]"
            >
              Minimum
            </label>
            <input
              id={`${idPrefix}-minPrice`}
              type="number"
              min={0}
              step={100}
              inputMode="numeric"
              placeholder="0"
              value={filters.minPrice}
              onChange={(e) => {
                const raw = e.target.value;
                if (raw !== '' && Number(raw) < 0) return;
                onChange({ minPrice: raw, page: 1 });
              }}
              className="min-h-[44px] w-full rounded-lg border border-[var(--color-border-strong)] bg-white px-3 py-2 text-sm text-[var(--color-text)] tabular-nums focus:border-[var(--color-primary)]"
            />
          </div>
          <div>
            <label
              htmlFor={`${idPrefix}-maxPrice`}
              className="mb-1 block text-xs text-[var(--color-text-secondary)]"
            >
              Maximum
            </label>
            <input
              id={`${idPrefix}-maxPrice`}
              type="number"
              min={0}
              step={100}
              inputMode="numeric"
              placeholder="50 000"
              value={filters.maxPrice}
              onChange={(e) => {
                const raw = e.target.value;
                if (raw !== '' && Number(raw) < 0) return;
                onChange({ maxPrice: raw, page: 1 });
              }}
              className="min-h-[44px] w-full rounded-lg border border-[var(--color-border-strong)] bg-white px-3 py-2 text-sm text-[var(--color-text)] tabular-nums focus:border-[var(--color-primary)]"
            />
          </div>
        </div>
      </fieldset>

      {/* Quantité minimale disponible */}
      <div>
        <label
          htmlFor={`${idPrefix}-minQty`}
          className="mb-1.5 block text-sm font-medium text-[var(--color-text)]"
        >
          Quantité minimale disponible
        </label>
        <input
          id={`${idPrefix}-minQty`}
          type="number"
          min={0}
          step={1}
          inputMode="numeric"
          placeholder="Ex. 10 (bottes, sacs, kg ou tonnes)"
          value={filters.minQty}
          onChange={(e) => {
            const raw = e.target.value;
            if (raw !== '' && Number(raw) < 0) return;
            onChange({ minQty: raw, page: 1 });
          }}
          className="min-h-[44px] w-full rounded-lg border border-[var(--color-border-strong)] bg-white px-3 py-2 text-sm text-[var(--color-text)] tabular-nums focus:border-[var(--color-primary)]"
        />
      </div>

      {/* Options booléennes accessibles */}
      <div className="border-t border-[var(--color-border)] pt-4">
        <fieldset className="space-y-3">
          <legend className="mb-1 text-sm font-medium text-[var(--color-text)]">
            Critères complémentaires
          </legend>

          <label className="flex min-h-[36px] cursor-pointer items-center gap-2.5 text-sm text-[var(--color-text)]">
            <input
              type="checkbox"
              checked={filters.inStockOnly}
              onChange={(e) => onChange({ inStockOnly: e.target.checked, page: 1 })}
              className="h-4 w-4 rounded border-[var(--color-border-strong)] accent-[var(--color-primary)]"
            />
            <span>En stock uniquement</span>
          </label>

          <label className="flex min-h-[36px] cursor-pointer items-center gap-2.5 text-sm text-[var(--color-text)]">
            <input
              type="checkbox"
              checked={filters.deliveryOnly}
              onChange={(e) => onChange({ deliveryOnly: e.target.checked, page: 1 })}
              className="h-4 w-4 rounded border-[var(--color-border-strong)] accent-[var(--color-primary)]"
            />
            <span>Livraison locale possible</span>
          </label>

          <label className="flex min-h-[36px] cursor-pointer items-center gap-2.5 text-sm text-[var(--color-text)]">
            <input
              type="checkbox"
              checked={filters.verifiedOnly}
              onChange={(e) => onChange({ verifiedOnly: e.target.checked, page: 1 })}
              className="h-4 w-4 rounded border-[var(--color-border-strong)] accent-[var(--color-primary)]"
            />
            <span>Lots vérifiés uniquement (démo)</span>
          </label>
        </fieldset>
      </div>
    </div>
  );
}

