import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  HelpCircle,
  MapPin,
  Truck,
} from 'lucide-react';
import { ImageWithFallback } from '@/components/shared/ImageWithFallback';
import { EmptyState, ErrorState } from '@/components/shared/StateBlocks';
import { Badge } from '@/components/ui/Badge';
import { buttonVariants } from '@/components/ui/buttonVariants';
import { Container } from '@/components/ui/Container';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { Skeleton } from '@/components/ui/Skeleton';
import type { ListingPillarFilter } from '@/features/home/api/homeApi';
import { useRecentListings } from '@/features/home/hooks/useHomeData';
import {
  getProductImagePositionClass,
  getProductImageSrc,
} from '@/features/marketplace/utils/productImages';
import { cn } from '@/lib/cn';
import { formatDateFr, formatQuantity, formatUnitPrice } from '@/lib/format';
import type { ProductListingDto } from '@/types/domain';

const FILTER_TABS: { value: ListingPillarFilter; label: string }[] = [
  { value: 'all', label: 'Toutes les offres' },
  { value: 'fourrage', label: 'Fourrages & résidus' },
  { value: 'fumier', label: 'Fumier & compost' },
];

function ValidationBadge({ listing }: { listing: ProductListingDto }) {
  if (listing.validationStatus === 'verifie') {
    return (
      <Badge variant="green" title={listing.validationNote}>
        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
        Vérifié (démo)
      </Badge>
    );
  }
  if (listing.validationStatus === 'en_attente') {
    return (
      <Badge variant="ochre" title={listing.validationNote}>
        <Clock className="h-3.5 w-3.5" aria-hidden="true" />
        En attente
      </Badge>
    );
  }
  return (
    <Badge variant="neutral" title={listing.validationNote}>
      <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />
      Non vérifié
    </Badge>
  );
}

export function RecentListingsSection() {
  const [pillar, setPillar] = useState<ListingPillarFilter>('all');
  const { data, isLoading, isError, refetch } = useRecentListings(pillar);

  return (
    <section
      aria-labelledby="annonces-recentes-titre"
      className="py-12 sm:py-16 lg:py-20"
    >
      <Container>
        <SectionHeading
          id="annonces-recentes-titre"
          eyebrow="Annonces récentes · Mode démonstration"
          title="Aperçu des lots disponibles dans la zone pilote"
          description="Exemples fictifs illustrant le format des annonces : unités explicites, prix en FCFA (XOF), stock disponible et statut de validation sans garantie inventée."
          action={
            <Link
              to="/marketplace"
              className={buttonVariants({ variant: 'secondary', size: 'sm' })}
            >
              Ouvrir le catalogue complet
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          }
        />

        {/* Barre de filtres interactifs */}
        <div
          role="group"
          aria-label="Filtrer les annonces récentes par filière"
          className="mt-7 flex flex-wrap items-center justify-between gap-3"
        >
          <div className="flex flex-wrap gap-2">
            {FILTER_TABS.map((tab) => {
              const isSelected = pillar === tab.value;
              return (
                <button
                  key={tab.value}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => setPillar(tab.value)}
                  className={cn(
                    'inline-flex min-h-[44px] cursor-pointer items-center rounded-lg px-4 text-sm font-medium transition-colors',
                    isSelected
                      ? 'bg-[var(--color-primary)] text-white'
                      : 'border border-[var(--color-border)] bg-white text-[var(--color-text)] hover:border-[var(--color-primary)] hover:bg-[var(--color-surface-green)] hover:text-[var(--color-primary)]',
                  )}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
          <Badge variant="outline">Jeu de données fictif · Aucun paiement réel</Badge>
        </div>

        {/* États loading / erreur / vide / données */}
        {isLoading ? (
          <div
            aria-busy="true"
            aria-label="Chargement des annonces de démonstration"
            className="mt-7 grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
          >
            {Array.from({ length: 3 }).map((_, index) => (
              <div
                key={index}
                className="overflow-hidden rounded-2xl border border-[var(--color-border)] bg-white p-4"
              >
                <Skeleton className="aspect-[4/3] w-full rounded-xl" />
                <Skeleton className="mt-4 h-5 w-3/4" />
                <Skeleton className="mt-2 h-4 w-1/2" />
                <Skeleton className="mt-5 h-9 w-full" />
              </div>
            ))}
          </div>
        ) : isError ? (
          <ErrorState
            className="mt-7"
            title="Impossible de charger les annonces"
            description="La récupération des lots de démonstration a échoué. Vérifiez la configuration locale ou réessayez."
            onRetry={() => {
              void refetch();
            }}
          />
        ) : !data || data.items.length === 0 ? (
          <EmptyState
            className="mt-7"
            title="Aucune annonce dans cette catégorie"
            description="Aucun lot de démonstration ne correspond à ce filtre pour le moment."
            action={
              <button
                type="button"
                onClick={() => setPillar('all')}
                className={buttonVariants({ variant: 'secondary', size: 'sm' })}
              >
                Afficher toutes les offres
              </button>
            }
          />
        ) : (
          <div className="mt-7 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {data.items.map((listing) => (
              <article
                key={listing.id}
                className="flex flex-col overflow-hidden rounded-2xl border border-[var(--color-border)] bg-white shadow-subtle transition-colors hover:border-[var(--color-primary)]/50"
              >
                <div className="aspect-[4/3] w-full overflow-hidden bg-[var(--color-surface-green)]">
                  <ImageWithFallback
                    src={getProductImageSrc(listing.imageKey)}
                    alt={listing.imageAlt}
                    fallbackLabel={listing.categoryLabel}
                    className={getProductImagePositionClass(listing.imageKey)}
                  />
                </div>

                <div className="flex flex-1 flex-col p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[var(--color-primary)]">
                      {listing.categoryLabel}
                    </span>
                    <ValidationBadge listing={listing} />
                  </div>

                  <h3 className="mt-2.5 font-heading text-lg leading-snug font-bold text-[var(--color-text)]">
                    <Link
                      to={`/marketplace/${listing.id}`}
                      className="hover:text-[var(--color-primary)] hover:underline"
                    >
                      {listing.title}
                    </Link>
                  </h3>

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
                    {listing.sellerDisplayName} · Publié le {formatDateFr(listing.publishedAt)}
                  </p>

                  <div className="mt-4 rounded-xl bg-[var(--color-bg)] px-3.5 py-3">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="font-heading text-lg font-extrabold text-[var(--color-text)] tabular-nums">
                        {formatUnitPrice(listing.priceXof, listing.unit)}
                      </span>
                      <span className="text-xs font-semibold text-[var(--color-primary)] tabular-nums">
                        Stock : {formatQuantity(listing.availableQuantity, listing.unit)}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-[var(--color-text-secondary)]">
                      {listing.validationNote}
                    </p>
                  </div>

                  <div className="mt-4 flex items-center justify-between gap-3 border-t border-[var(--color-border)] pt-4">
                    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--color-text-secondary)]">
                      <Truck className="h-3.5 w-3.5 text-[var(--color-primary)]" aria-hidden="true" />
                      {listing.deliveryAvailable ? 'Livraison possible' : 'Retrait sur place'}
                    </span>

                    <Link
                      to={`/marketplace/${listing.id}`}
                      className="inline-flex min-h-[40px] items-center gap-1 text-sm font-semibold text-[var(--color-primary)] hover:text-[var(--color-primary-hover)] hover:underline"
                    >
                      Voir le lot
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </Container>
    </section>
  );
}
