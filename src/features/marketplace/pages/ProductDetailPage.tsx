import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  Calendar,
  MapPin,
  ShieldCheck,
  Store,
  Truck,
} from 'lucide-react';
import { Breadcrumb } from '@/components/shared/navigation/Breadcrumb';
import { EmptyState, ErrorState } from '@/components/shared/StateBlocks';
import { Badge } from '@/components/ui/Badge';
import { buttonVariants } from '@/components/ui/buttonVariants';
import { Container } from '@/components/ui/Container';
import { Skeleton } from '@/components/ui/Skeleton';
import { OrderSimulationPanel } from '@/features/marketplace/components/OrderSimulationPanel';
import { ProductCard } from '@/features/marketplace/components/ProductCard';
import { ProductGallery } from '@/features/marketplace/components/ProductGallery';
import { ReportListingModal } from '@/features/marketplace/components/ReportListingModal';
import { SellerContactModal } from '@/features/marketplace/components/SellerContactModal';
import { ValidationBadge } from '@/features/marketplace/components/ValidationBadge';
import { useProductDetail } from '@/features/marketplace/hooks/useMarketplace';
import { ApiError } from '@/lib/httpClient';
import { formatDateFr } from '@/lib/format';

export function ProductDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [contactOpen, setContactOpen] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);

  const { data: product, isLoading, isError, error, refetch } = useProductDetail(id);

  if (isLoading) {
    return (
      <section className="py-10 sm:py-12" aria-busy="true" aria-label="Chargement de la fiche">
        <Container>
          <Skeleton className="h-5 w-64" />
          <div className="mt-6 grid gap-8 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-7">
              <Skeleton className="aspect-[4/3] w-full rounded-2xl" />
              <Skeleton className="h-8 w-3/4" />
              <Skeleton className="h-24 w-full" />
            </div>
            <div className="lg:col-span-5">
              <Skeleton className="h-[420px] w-full rounded-2xl" />
            </div>
          </div>
        </Container>
      </section>
    );
  }

  if (isError && error instanceof ApiError && error.status === 404) {
    return (
      <section className="py-14 sm:py-20">
        <Container>
          <EmptyState
            title="Annonce introuvable"
            description="Ce lot n'existe pas ou n'est plus disponible dans le catalogue de démonstration."
            action={
              <Link
                to="/marketplace"
                className={buttonVariants({ variant: 'primary', size: 'md' })}
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                Retour au catalogue
              </Link>
            }
          />
        </Container>
      </section>
    );
  }

  if (isError || !product) {
    return (
      <section className="py-14 sm:py-20">
        <Container>
          <ErrorState
            title="Impossible de charger cette fiche produit"
            description="Une erreur est survenue lors de la récupération du lot."
            onRetry={() => {
              void refetch();
            }}
            action={
              <Link
                to="/marketplace"
                className={buttonVariants({ variant: 'ghost', size: 'sm' })}
              >
                Retour au marché
              </Link>
            }
          />
        </Container>
      </section>
    );
  }

  return (
    <>
      <section className="py-8 sm:py-10 lg:py-12">
        <Container>
          <Breadcrumb
            items={[
              { label: 'Accueil', to: '/' },
              { label: 'Marché', to: '/marketplace' },
              { label: product.title },
            ]}
          />

          <div className="mt-6 grid gap-8 lg:grid-cols-12 lg:items-start">
            {/* Colonne principale gauche : galerie, caractéristiques, validation & vendeur */}
            <div className="space-y-6 lg:col-span-7">
              <ProductGallery
                items={product.gallery}
                isOutOfStock={product.availableQuantity === 0}
              />

              <div className="rounded-2xl border border-[var(--color-border)] bg-white p-6 shadow-subtle sm:p-7">
                <div className="flex flex-wrap items-center gap-2">
                  {product.manureType ? (
                    <Badge variant={product.manureType === 'composte' ? 'solidGreen' : 'ochre'}>
                      {product.manureType === 'composte' ? 'Fumier composté' : 'Fumier brut'}
                    </Badge>
                  ) : (
                    <Badge variant="outline">{product.categoryLabel}</Badge>
                  )}
                  <ValidationBadge
                    status={product.validationStatus}
                    note={product.validationNote}
                  />
                </div>

                <h1 className="mt-4 font-heading text-2xl leading-tight font-extrabold tracking-tight text-[var(--color-text)] sm:text-3xl">
                  {product.title}
                </h1>

                <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-[var(--color-text-secondary)]">
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="h-4 w-4 text-[var(--color-primary)]" aria-hidden="true" />
                    <strong className="font-medium text-[var(--color-text)]">
                      {product.commune}
                    </strong>{' '}
                    ({product.department})
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="h-4 w-4 text-[var(--color-primary)]" aria-hidden="true" />
                    Publié le {formatDateFr(product.publishedAt)}
                  </span>
                </div>

                <p className="mt-5 text-base leading-relaxed text-[var(--color-text)]">
                  {product.description}
                </p>

                {/* Caractéristiques agronomiques et logistiques */}
                <dl className="mt-6 grid gap-4 border-t border-[var(--color-border)] pt-6 sm:grid-cols-2">
                  <div className="rounded-xl bg-[var(--color-bg)] p-3.5">
                    <dt className="text-xs font-semibold tracking-wide text-[var(--color-text-secondary)] uppercase">
                      Période / préparation
                    </dt>
                    <dd className="mt-1 text-sm font-medium text-[var(--color-text)]">
                      {product.harvestOrPrepPeriod}
                    </dd>
                  </div>
                  <div className="rounded-xl bg-[var(--color-bg)] p-3.5">
                    <dt className="text-xs font-semibold tracking-wide text-[var(--color-text-secondary)] uppercase">
                      Stockage actuel
                    </dt>
                    <dd className="mt-1 text-sm font-medium text-[var(--color-text)]">
                      {product.storageCondition}
                    </dd>
                  </div>
                  <div className="rounded-xl bg-[var(--color-bg)] p-3.5">
                    <dt className="text-xs font-semibold tracking-wide text-[var(--color-text-secondary)] uppercase">
                      Usage recommandé
                    </dt>
                    <dd className="mt-1 text-sm font-medium text-[var(--color-text)]">
                      {product.recommendedUsage}
                    </dd>
                  </div>
                  <div className="rounded-xl bg-[var(--color-bg)] p-3.5">
                    <dt className="text-xs font-semibold tracking-wide text-[var(--color-text-secondary)] uppercase">
                      Point de retrait
                    </dt>
                    <dd className="mt-1 text-sm font-medium text-[var(--color-text)]">
                      {product.villageHint ?? product.commune}
                    </dd>
                  </div>
                </dl>

                {/* Bloc explicite d'état de validation sanitaire (sans garantie inventée) */}
                <div
                  className={
                    product.validationStatus === 'verifie'
                      ? 'mt-6 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-green)] p-4'
                      : 'mt-6 rounded-xl border border-[var(--color-ochre)]/45 bg-[#FAF4EA] p-4'
                  }
                >
                  <p className="flex items-center gap-2 text-sm font-bold text-[var(--color-text)]">
                    {product.validationStatus === 'verifie' ? (
                      <ShieldCheck
                        className="h-4 w-4 shrink-0 text-[var(--color-primary)]"
                        aria-hidden="true"
                      />
                    ) : (
                      <AlertTriangle
                        className="h-4 w-4 shrink-0 text-[var(--color-ochre)]"
                        aria-hidden="true"
                      />
                    )}
                    <span>État de validation : {product.validationNote}</span>
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-[var(--color-text-secondary)] sm:text-sm">
                    {product.validationProofSummary ??
                      "Aucune preuve sanitaire ou de compostage n'a été rattachée à ce lot. Vérifiez la qualité sur place avant enlèvement ; Agrovia ne formule aucune garantie sanitaire implicite."}
                  </p>
                </div>

                {/* Conditions de retrait et transport */}
                <div className="mt-6 space-y-3 border-t border-[var(--color-border)] pt-6 text-sm">
                  <h2 className="font-heading text-base font-bold text-[var(--color-text)]">
                    Retrait et livraison
                  </h2>
                  <p className="leading-relaxed text-[var(--color-text-secondary)]">
                    <strong className="font-semibold text-[var(--color-text)]">Retrait : </strong>
                    {product.pickupInstructions}
                  </p>
                  <p className="flex items-start gap-2 leading-relaxed text-[var(--color-text-secondary)]">
                    <Truck
                      className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-primary)]"
                      aria-hidden="true"
                    />
                    <span>{product.deliveryNotes}</span>
                  </p>
                </div>
              </div>

              {/* Carte vendeur (profil démo) */}
              <div className="flex flex-col gap-4 rounded-2xl border border-[var(--color-border)] bg-white p-6 shadow-subtle sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-start gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[var(--color-surface-green)] text-[var(--color-primary)]">
                    <Store className="h-6 w-6" aria-hidden="true" />
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="font-heading text-base font-bold text-[var(--color-text)]">
                        {product.sellerDisplayName}
                      </h2>
                      {product.sellerVerifiedDemo ? (
                        <Badge variant="green">Compte vérifié (démo)</Badge>
                      ) : (
                        <Badge variant="neutral">Compte non vérifié</Badge>
                      )}
                    </div>
                    <p className="mt-1 text-xs text-[var(--color-text-secondary)]">
                      {product.sellerRoleLabel} · {product.sellerMemberSince} ·{' '}
                      {product.sellerResponseWindow}
                    </p>
                  </div>
                </div>
                <Link
                  to="/marketplace"
                  className={buttonVariants({ variant: 'secondary', size: 'sm' })}
                >
                  Autres annonces
                </Link>
              </div>
            </div>

            {/* Colonne droite sticky : simulateur commande / stock / contact / signalement */}
            <div className="lg:col-span-5">
              <OrderSimulationPanel
                product={product}
                onOpenContact={() => setContactOpen(true)}
                onOpenReport={() => setReportOpen(true)}
              />
            </div>
          </div>

          {/* Lots similaires */}
          {product.similarListings.length > 0 ? (
            <div className="mt-14 border-t border-[var(--color-border)] pt-10">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-heading text-xl font-bold text-[var(--color-text)] sm:text-2xl">
                  Autres lots dans la même filière
                </h2>
                <Link
                  to={`/marketplace?categorie=${product.pillar}`}
                  className="text-sm font-semibold text-[var(--color-primary)] hover:underline"
                >
                  Voir toute la filière
                </Link>
              </div>

              <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {product.similarListings.map((similar) => (
                  <ProductCard key={similar.id} listing={similar} />
                ))}
              </div>
            </div>
          ) : null}
        </Container>
      </section>

      <SellerContactModal
        open={contactOpen}
        productId={product.id}
        productTitle={product.title}
        sellerDisplayName={product.sellerDisplayName}
        onClose={() => setContactOpen(false)}
      />

      <ReportListingModal
        open={reportOpen}
        productId={product.id}
        productTitle={product.title}
        onClose={() => setReportOpen(false)}
      />
    </>
  );
}

