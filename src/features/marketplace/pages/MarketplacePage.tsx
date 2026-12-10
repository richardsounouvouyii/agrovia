import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Info, Search, X } from 'lucide-react';
import { Breadcrumb } from '@/components/shared/navigation/Breadcrumb';
import { EmptyState, ErrorState } from '@/components/shared/StateBlocks';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Container } from '@/components/ui/Container';
import { Skeleton } from '@/components/ui/Skeleton';
import { CatalogFiltersPanel } from '@/features/marketplace/components/CatalogFiltersPanel';
import { CatalogToolbar } from '@/features/marketplace/components/CatalogToolbar';
import { Pagination } from '@/features/marketplace/components/Pagination';
import { ProductCard } from '@/features/marketplace/components/ProductCard';
import { useMarketplaceCatalog } from '@/features/marketplace/hooks/useMarketplace';
import {
  CATEGORY_OPTIONS,
  SORT_OPTIONS,
  type MarketplaceCategoryFilter,
  type MarketplaceFilters,
  type MarketplaceSortOption,
} from '@/features/marketplace/schemas/marketplaceSchemas';
import { cn } from '@/lib/cn';

const PAGE_SIZE = 6;

const QUICK_PILLARS: { value: MarketplaceCategoryFilter; label: string }[] = [
  { value: 'tout', label: 'Tout le marché' },
  { value: 'fourrage', label: 'Fourrages & résidus' },
  { value: 'fumier_composte', label: 'Fumier composté' },
  { value: 'fumier_brut', label: 'Fumier brut' },
];

const VALID_CATEGORIES = new Set(CATEGORY_OPTIONS.map((item) => item.value));
const VALID_SORTS = new Set(SORT_OPTIONS.map((item) => item.value));

function parseFiltersFromParams(searchParams: URLSearchParams): MarketplaceFilters {
  const rawCategory = searchParams.get('categorie') ?? 'tout';
  const categorie: MarketplaceCategoryFilter = VALID_CATEGORIES.has(
    rawCategory as MarketplaceCategoryFilter,
  )
    ? (rawCategory as MarketplaceCategoryFilter)
    : 'tout';

  const rawSort = searchParams.get('sort') ?? 'recent';
  const sort: MarketplaceSortOption = VALID_SORTS.has(rawSort as MarketplaceSortOption)
    ? (rawSort as MarketplaceSortOption)
    : 'recent';

  const parsedPage = Number(searchParams.get('page') ?? '1');
  const page = Number.isFinite(parsedPage) && parsedPage >= 1 ? Math.floor(parsedPage) : 1;

  return {
    q: searchParams.get('q') ?? '',
    categorie,
    commune: searchParams.get('commune') ?? '',
    department: searchParams.get('department') ?? '',
    minPrice: searchParams.get('minPrice') ?? '',
    maxPrice: searchParams.get('maxPrice') ?? '',
    minQty: searchParams.get('minQty') ?? '',
    deliveryOnly: searchParams.get('deliveryOnly') === 'true',
    verifiedOnly: searchParams.get('verifiedOnly') === 'true',
    inStockOnly: searchParams.get('inStockOnly') === 'true',
    sort,
    page,
    pageSize: PAGE_SIZE,
    simulateError: searchParams.get('simulateError') === '1',
  };
}

function serializeFiltersToParams(filters: MarketplaceFilters): URLSearchParams {
  const next = new URLSearchParams();
  if (filters.q.trim()) next.set('q', filters.q.trim());
  if (filters.categorie !== 'tout') next.set('categorie', filters.categorie);
  if (filters.department) next.set('department', filters.department);
  if (filters.commune) next.set('commune', filters.commune);
  if (filters.minPrice) next.set('minPrice', filters.minPrice);
  if (filters.maxPrice) next.set('maxPrice', filters.maxPrice);
  if (filters.minQty) next.set('minQty', filters.minQty);
  if (filters.deliveryOnly) next.set('deliveryOnly', 'true');
  if (filters.verifiedOnly) next.set('verifiedOnly', 'true');
  if (filters.inStockOnly) next.set('inStockOnly', 'true');
  if (filters.sort !== 'recent') next.set('sort', filters.sort);
  if (filters.page > 1) next.set('page', String(filters.page));
  if (filters.simulateError) next.set('simulateError', '1');
  return next;
}

export function MarketplacePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const closeDrawerButtonRef = useRef<HTMLButtonElement>(null);

  const filters = useMemo(() => parseFiltersFromParams(searchParams), [searchParams]);
  const [searchInput, setSearchInput] = useState(filters.q);

  useEffect(() => {
    setSearchInput(filters.q);
  }, [filters.q]);

  useEffect(() => {
    if (!mobileFiltersOpen) return;
    closeDrawerButtonRef.current?.focus();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMobileFiltersOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [mobileFiltersOpen]);

  const updateFilters = useCallback(
    (patch: Partial<MarketplaceFilters>) => {
      const merged: MarketplaceFilters = {
        ...filters,
        ...patch,
      };
      setSearchParams(serializeFiltersToParams(merged), { replace: false });
    },
    [filters, setSearchParams],
  );

  const handleResetFilters = useCallback(() => {
    setSearchInput('');
    setSearchParams(new URLSearchParams(), { replace: false });
  }, [setSearchParams]);

  const handleSearchSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    updateFilters({ q: searchInput.trim(), page: 1 });
  };

  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (filters.q) count += 1;
    if (filters.categorie !== 'tout') count += 1;
    if (filters.department) count += 1;
    if (filters.commune) count += 1;
    if (filters.minPrice) count += 1;
    if (filters.maxPrice) count += 1;
    if (filters.minQty) count += 1;
    if (filters.deliveryOnly) count += 1;
    if (filters.verifiedOnly) count += 1;
    if (filters.inStockOnly) count += 1;
    return count;
  }, [filters]);

  const { data, isLoading, isFetching, isError, refetch } = useMarketplaceCatalog(filters);

  return (
    <>
      {/* En-tête éditorial du catalogue */}
      <section className="border-b border-[var(--color-border)] bg-white py-8 sm:py-10">
        <Container>
          <Breadcrumb
            items={[
              { label: 'Accueil', to: '/' },
              { label: 'Marché fourrage & fumier' },
            ]}
          />

          <div className="mt-4 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="green">Catalogue commun · Zone pilote</Badge>
                <Badge variant="outline">Jeu de données fictif (démo)</Badge>
              </div>
              <h1 className="mt-3 font-heading text-[28px] leading-tight font-extrabold tracking-tight text-[var(--color-text)] sm:text-4xl">
                Marché des fourrages, résidus et fumiers
              </h1>
              <p className="mt-2.5 text-sm leading-relaxed text-[var(--color-text-secondary)] sm:text-base">
                Comparez les lots par commune, unité explicite et état de validation. Le
                fumier brut et le fumier composté sont clairement distingués.
              </p>
            </div>

            {/* Barre de recherche plein texte */}
            <form
              onSubmit={handleSearchSubmit}
              role="search"
              aria-label="Rechercher dans le catalogue"
              className="flex w-full flex-col gap-2 sm:flex-row lg:max-w-md"
            >
              <div className="relative flex-1">
                <label htmlFor="catalog-search-input" className="sr-only">
                  Rechercher un fourrage, du fumier ou une commune
                </label>
                <Search
                  className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--color-text-secondary)]"
                  aria-hidden="true"
                />
                <input
                  id="catalog-search-input"
                  type="search"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder="Ex. fanes d'arachide, compost, Allada..."
                  className="min-h-[44px] w-full rounded-lg border border-[var(--color-border-strong)] bg-[var(--color-bg)] py-2.5 pr-3 pl-10 text-sm text-[var(--color-text)] placeholder:text-[var(--color-text-secondary)] focus:border-[var(--color-primary)] focus:bg-white"
                />
              </div>
              <Button type="submit" size="md" className="shrink-0">
                Rechercher
              </Button>
            </form>
          </div>

          {/* Accès rapide par filière (distinction explicite fumier brut vs composté) */}
          <div
            role="group"
            aria-label="Raccourcis de catégories"
            className="mt-6 flex flex-wrap gap-2"
          >
            {QUICK_PILLARS.map((item) => {
              const isSelected = filters.categorie === item.value;
              return (
                <button
                  key={item.value}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => updateFilters({ categorie: item.value, page: 1 })}
                  className={cn(
                    'inline-flex min-h-[40px] cursor-pointer items-center rounded-lg px-3.5 text-sm font-medium transition-colors',
                    isSelected
                      ? 'bg-[var(--color-primary)] text-white'
                      : 'border border-[var(--color-border)] bg-[var(--color-bg)] text-[var(--color-text)] hover:border-[var(--color-primary)] hover:bg-[var(--color-surface-green)] hover:text-[var(--color-primary)]',
                  )}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </Container>
      </section>

      {/* Corps du catalogue : sidebar filtres desktop + grille résultats */}
      <section className="py-8 sm:py-10 lg:py-12">
        <Container>
          <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
            {/* Sidebar filtres desktop */}
            <aside
              aria-label="Filtres du catalogue"
              className="hidden rounded-2xl border border-[var(--color-border)] bg-white p-5 shadow-subtle lg:sticky lg:top-24 lg:col-span-3 lg:block"
            >
              <CatalogFiltersPanel
                filters={filters}
                onChange={updateFilters}
                onReset={handleResetFilters}
                activeFilterCount={activeFilterCount}
                idPrefix="desktop-filter"
              />
            </aside>

            {/* Zone résultats */}
            <div className="space-y-6 lg:col-span-9">
              <CatalogToolbar
                total={data?.total ?? 0}
                isFetching={isFetching && !isLoading}
                filters={filters}
                activeFilterCount={activeFilterCount}
                onChange={updateFilters}
                onReset={handleResetFilters}
                onOpenMobileFilters={() => setMobileFiltersOpen(true)}
              />

              {/* Notice transparente fumier & validation */}
              <div className="flex items-start gap-2.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-green)] px-4 py-3 text-xs leading-relaxed text-[var(--color-text-on-green-surface)] sm:text-sm">
                <Info
                  className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-primary)]"
                  aria-hidden="true"
                />
                <p>
                  <strong className="font-semibold text-[var(--color-text)]">
                    Transparence sanitaire :
                  </strong>{' '}
                  les lots sans preuve documentaire affichent la mention « Non vérifié ». Le
                  fumier brut est destiné au compostage préalable avant usage maraîcher.
                </p>
              </div>

              {isLoading ? (
                <div
                  aria-busy="true"
                  aria-label="Chargement du catalogue"
                  className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3"
                >
                  {Array.from({ length: 6 }).map((_, index) => (
                    <div
                      key={index}
                      className="overflow-hidden rounded-2xl border border-[var(--color-border)] bg-white p-4"
                    >
                      <Skeleton className="aspect-[4/3] w-full rounded-xl" />
                      <Skeleton className="mt-4 h-5 w-3/4" />
                      <Skeleton className="mt-2 h-4 w-1/2" />
                      <Skeleton className="mt-5 h-10 w-full" />
                    </div>
                  ))}
                </div>
              ) : isError ? (
                <ErrorState
                  title="Impossible de charger le catalogue"
                  description="Une erreur réseau s'est produite lors de la récupération des annonces. Vérifiez votre connexion ou réessayez."
                  onRetry={() => {
                    if (filters.simulateError) {
                      updateFilters({ simulateError: false });
                      return;
                    }
                    void refetch();
                  }}
                />
              ) : !data || data.items.length === 0 ? (
                <EmptyState
                  title="Aucune annonce ne correspond à vos critères"
                  description="Essayez d'élargir votre commune, d'ajuster la fourchette de prix en FCFA ou de réinitialiser les filtres actifs."
                  action={
                    <Button variant="primary" size="sm" onClick={handleResetFilters}>
                      Réinitialiser tous les filtres
                    </Button>
                  }
                />
              ) : (
                <>
                  <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
                    {data.items.map((listing) => (
                      <ProductCard key={listing.id} listing={listing} />
                    ))}
                  </div>

                  <Pagination
                    page={data.page}
                    totalPages={data.totalPages}
                    onPageChange={(nextPage) => {
                      updateFilters({ page: nextPage });
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                  />
                </>
              )}
            </div>
          </div>
        </Container>
      </section>

      {/* Tiroir filtres mobile accessible */}
      {mobileFiltersOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Filtres du catalogue"
          className="fixed inset-0 z-50 flex lg:hidden"
        >
          <div
            className="fixed inset-0 bg-[#18251E]/45"
            aria-hidden="true"
            onClick={() => setMobileFiltersOpen(false)}
          />
          <div className="relative ml-auto flex h-full w-full max-w-sm flex-col border-l border-[var(--color-border)] bg-white">
            <div className="flex items-center justify-between border-b border-[var(--color-border)] px-5 py-4">
              <span className="font-heading text-base font-bold text-[var(--color-text)]">
                Filtres ({activeFilterCount})
              </span>
              <button
                ref={closeDrawerButtonRef}
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                aria-label="Fermer les filtres"
                className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-[var(--color-border)] text-[var(--color-text)] hover:bg-[var(--color-surface-green)]"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-5 py-5">
              <CatalogFiltersPanel
                filters={filters}
                onChange={updateFilters}
                onReset={handleResetFilters}
                activeFilterCount={activeFilterCount}
                idPrefix="mobile-filter"
                hideTitle
              />
            </div>

            <div className="border-t border-[var(--color-border)] bg-[var(--color-bg)] px-5 py-4">
              <Button
                variant="primary"
                size="md"
                className="w-full"
                onClick={() => setMobileFiltersOpen(false)}
              >
                Afficher les résultats ({data?.total ?? 0})
              </Button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}

