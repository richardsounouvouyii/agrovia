import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Archive,
  CheckCircle2,
  Edit3,
  ExternalLink,
  Minus,
  PauseCircle,
  PlayCircle,
  Plus,
  PlusCircle,
} from 'lucide-react';
import { ImageWithFallback } from '@/components/shared/ImageWithFallback';
import { EmptyState, ErrorState } from '@/components/shared/StateBlocks';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { buttonVariants } from '@/components/ui/buttonVariants';
import { Skeleton } from '@/components/ui/Skeleton';
import {
  usePatchSellerListing,
  useSellerListings,
} from '@/features/listings/hooks/useSellerListings';
import { ValidationBadge } from '@/features/marketplace/components/ValidationBadge';
import {
  getProductImagePositionClass,
  getProductImageSrc,
} from '@/features/marketplace/utils/productImages';
import { cn } from '@/lib/cn';
import { formatQuantity, formatUnitPrice } from '@/lib/format';
import {
  LISTING_LIFECYCLE_LABELS,
  type ListingLifecycleStatus,
  type SellerListingDto,
} from '@/types/orders';

const STATUS_TABS: readonly { value: ListingLifecycleStatus | 'tout'; label: string }[] = [
  { value: 'tout', label: 'Toutes' },
  { value: 'disponible', label: 'Disponibles' },
  { value: 'brouillon', label: 'Brouillons' },
  { value: 'en_pause', label: 'En pause' },
  { value: 'epuise', label: 'Épuisées' },
  { value: 'archive', label: 'Archivées' },
];

function LifecycleBadge({ status }: { status: ListingLifecycleStatus }) {
  if (status === 'disponible') return <Badge variant="solidGreen">Disponible</Badge>;
  if (status === 'brouillon') return <Badge variant="neutral">Brouillon</Badge>;
  if (status === 'en_pause') return <Badge variant="ochre">En pause</Badge>;
  if (status === 'epuise') return <Badge variant="error">Épuisé</Badge>;
  return <Badge variant="outline">{LISTING_LIFECYCLE_LABELS[status]}</Badge>;
}

export function MyListingsPage() {
  const [statusFilter, setStatusFilter] = useState<ListingLifecycleStatus | 'tout'>('tout');
  const [confirmArchiveId, setConfirmArchiveId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const { data, isLoading, isError, refetch } = useSellerListings(statusFilter);
  const patchMutation = usePatchSellerListing();

  const handlePatch = (
    listing: SellerListingDto,
    patch: { lifecycleStatus?: ListingLifecycleStatus; availableQuantity?: number },
    message: string,
  ) => {
    setFeedback(null);
    patchMutation.mutate(
      { id: listing.id, patch },
      {
        onSuccess: () => {
          setConfirmArchiveId(null);
          setFeedback(message);
        },
      },
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-heading text-2xl font-extrabold tracking-tight text-[var(--color-text)] sm:text-3xl">
            Mes annonces
          </h1>
          <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
            Gérez vos brouillons, vos stocks et la publication de vos fourrages et fumiers
            (mode démonstration).
          </p>
        </div>

        <Link
          to="/app/annonces/nouvelle"
          className={buttonVariants({ variant: 'primary', size: 'md' })}
        >
          <PlusCircle className="h-4 w-4" aria-hidden="true" />
          Publier un lot
        </Link>
      </div>

      {/* Filtres de statut */}
      <div
        role="group"
        aria-label="Filtrer mes annonces par statut"
        className="flex flex-wrap gap-2"
      >
        {STATUS_TABS.map((tab) => {
          const isSelected = statusFilter === tab.value;
          return (
            <button
              key={tab.value}
              type="button"
              aria-pressed={isSelected}
              onClick={() => setStatusFilter(tab.value)}
              className={cn(
                'inline-flex min-h-[40px] cursor-pointer items-center rounded-lg px-3.5 text-sm font-medium transition-colors',
                isSelected
                  ? 'bg-[var(--color-primary)] text-white'
                  : 'border border-[var(--color-border)] bg-white text-[var(--color-text)] hover:border-[var(--color-primary)] hover:bg-[var(--color-surface-green)]',
              )}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {feedback ? (
        <div
          role="status"
          className="flex items-center gap-2 rounded-xl border border-[var(--color-primary)] bg-[var(--color-surface-green)] px-4 py-3 text-sm font-medium text-[var(--color-primary-hover)]"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{feedback}</span>
        </div>
      ) : null}

      {isLoading ? (
        <div aria-busy="true" className="space-y-4">
          {Array.from({ length: 3 }).map((_, idx) => (
            <Skeleton key={idx} className="h-40 rounded-2xl" />
          ))}
        </div>
      ) : isError ? (
        <ErrorState
          title="Impossible de charger vos annonces"
          description="Une erreur est survenue lors de la récupération de vos lots."
          onRetry={() => {
            void refetch();
          }}
        />
      ) : !data || data.items.length === 0 ? (
        <EmptyState
          title="Aucune annonce dans cet onglet"
          description="Publiez un nouveau lot de fourrage ou de fumier, ou changez de filtre pour voir vos autres annonces."
          action={
            <Link
              to="/app/annonces/nouvelle"
              className={buttonVariants({ variant: 'primary', size: 'sm' })}
            >
              Créer une annonce
            </Link>
          }
        />
      ) : (
        <ul className="space-y-4">
          {data.items.map((listing) => {
            const isArchived = listing.lifecycleStatus === 'archive';
            const isPublic =
              listing.lifecycleStatus === 'disponible' ||
              listing.lifecycleStatus === 'epuise';

            return (
              <li
                key={listing.id}
                className="overflow-hidden rounded-2xl border border-[var(--color-border)] bg-white p-4 shadow-subtle sm:p-5"
              >
                <div className="flex flex-col gap-5 md:flex-row">
                  <div className="aspect-[4/3] w-full shrink-0 overflow-hidden rounded-xl bg-[var(--color-surface-green)] md:w-48">
                    <ImageWithFallback
                      src={getProductImageSrc(listing.imageKey)}
                      alt={listing.imageAlt}
                      className={getProductImagePositionClass(listing.imageKey)}
                    />
                  </div>

                  <div className="flex min-w-0 flex-1 flex-col justify-between gap-4">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <LifecycleBadge status={listing.lifecycleStatus} />
                        {listing.manureType ? (
                          <Badge
                            variant={listing.manureType === 'composte' ? 'green' : 'ochre'}
                          >
                            {listing.manureType === 'composte'
                              ? 'Fumier composté'
                              : 'Fumier brut'}
                          </Badge>
                        ) : (
                          <Badge variant="outline">{listing.categoryLabel}</Badge>
                        )}
                        <ValidationBadge
                          status={listing.validationStatus}
                          note={listing.validationNote}
                        />
                      </div>

                      <h2 className="mt-2.5 font-heading text-lg font-bold text-[var(--color-text)]">
                        {listing.title}
                      </h2>

                      <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
                        {listing.commune} ({listing.department}) ·{' '}
                        <strong className="font-semibold text-[var(--color-text)] tabular-nums">
                          {formatUnitPrice(listing.priceXof, listing.unit)}
                        </strong>
                        {' · '}
                        {listing.deliveryAvailable ? 'Livraison possible' : 'Retrait sur place'}
                      </p>
                    </div>

                    {/* Contrôle rapide du stock + actions d'état */}
                    <div className="flex flex-col gap-3 border-t border-[var(--color-border)] pt-4 sm:flex-row sm:items-center sm:justify-between">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-semibold text-[var(--color-text-secondary)] uppercase">
                          Stock :
                        </span>
                        <Button
                          variant="secondary"
                          size="sm"
                          disabled={
                            isArchived ||
                            listing.availableQuantity <= 0 ||
                            patchMutation.isPending
                          }
                          aria-label={`Diminuer le stock de ${listing.title}`}
                          onClick={() =>
                            handlePatch(
                              listing,
                              { availableQuantity: Math.max(0, listing.availableQuantity - 5) },
                              `Stock mis à jour pour « ${listing.title} ».`,
                            )
                          }
                          className="min-h-[36px] px-2.5"
                        >
                          <Minus className="h-3.5 w-3.5" aria-hidden="true" />5
                        </Button>
                        <span className="min-w-[84px] text-center font-heading text-sm font-bold text-[var(--color-text)] tabular-nums">
                          {formatQuantity(listing.availableQuantity, listing.unit)}
                        </span>
                        <Button
                          variant="secondary"
                          size="sm"
                          disabled={isArchived || patchMutation.isPending}
                          aria-label={`Augmenter le stock de ${listing.title}`}
                          onClick={() =>
                            handlePatch(
                              listing,
                              { availableQuantity: listing.availableQuantity + 5 },
                              `Stock augmenté pour « ${listing.title} ».`,
                            )
                          }
                          className="min-h-[36px] px-2.5"
                        >
                          <Plus className="h-3.5 w-3.5" aria-hidden="true" />5
                        </Button>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        {listing.lifecycleStatus === 'brouillon' ? (
                          <Button
                            variant="primary"
                            size="sm"
                            disabled={patchMutation.isPending}
                            onClick={() =>
                              handlePatch(
                                listing,
                                { lifecycleStatus: 'disponible' },
                                `« ${listing.title} » a été publié dans le catalogue démo.`,
                              )
                            }
                          >
                            <PlayCircle className="h-4 w-4" aria-hidden="true" />
                            Publier
                          </Button>
                        ) : listing.lifecycleStatus === 'disponible' ? (
                          <Button
                            variant="secondary"
                            size="sm"
                            disabled={patchMutation.isPending}
                            onClick={() =>
                              handlePatch(
                                listing,
                                { lifecycleStatus: 'en_pause' },
                                `« ${listing.title} » a été mis en pause.`,
                              )
                            }
                          >
                            <PauseCircle className="h-4 w-4" aria-hidden="true" />
                            Mettre en pause
                          </Button>
                        ) : listing.lifecycleStatus === 'en_pause' ? (
                          <Button
                            variant="primary"
                            size="sm"
                            disabled={patchMutation.isPending}
                            onClick={() =>
                              handlePatch(
                                listing,
                                { lifecycleStatus: 'disponible' },
                                `« ${listing.title} » est à nouveau visible sur le marché.`,
                              )
                            }
                          >
                            <PlayCircle className="h-4 w-4" aria-hidden="true" />
                            Reprendre
                          </Button>
                        ) : null}

                        <Link
                          to={`/app/annonces/${listing.id}/modifier`}
                          className={buttonVariants({ variant: 'secondary', size: 'sm' })}
                        >
                          <Edit3 className="h-4 w-4" aria-hidden="true" />
                          Modifier
                        </Link>

                        {isPublic ? (
                          <Link
                            to={`/marketplace/${listing.id}`}
                            className={buttonVariants({ variant: 'ghost', size: 'sm' })}
                          >
                            <ExternalLink className="h-4 w-4" aria-hidden="true" />
                            Fiche publique
                          </Link>
                        ) : null}

                        {!isArchived ? (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setConfirmArchiveId(listing.id)}
                          >
                            <Archive className="h-4 w-4" aria-hidden="true" />
                            Archiver
                          </Button>
                        ) : null}
                      </div>
                    </div>

                    {confirmArchiveId === listing.id ? (
                      <div className="rounded-xl border border-[#FECDCA] bg-[#FEF3F2] p-3.5">
                        <p className="text-xs font-semibold text-[var(--color-error)]">
                          Confirmer l&apos;archivage de « {listing.title} » ? Le lot sera retiré
                          du catalogue public.
                        </p>
                        <div className="mt-2.5 flex flex-wrap gap-2">
                          <Button
                            variant="danger"
                            size="sm"
                            disabled={patchMutation.isPending}
                            onClick={() =>
                              handlePatch(
                                listing,
                                { lifecycleStatus: 'archive' },
                                `« ${listing.title} » a été archivé.`,
                              )
                            }
                          >
                            Confirmer l&apos;archivage
                          </Button>
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => setConfirmArchiveId(null)}
                          >
                            Annuler
                          </Button>
                        </div>
                      </div>
                    ) : null}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
