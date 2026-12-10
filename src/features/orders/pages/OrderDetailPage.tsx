import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  AlertCircle,
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  CreditCard,
  Info,
  MapPin,
  PackageCheck,
  Star,
  Truck,
  XCircle,
} from 'lucide-react';
import { Breadcrumb } from '@/components/shared/navigation/Breadcrumb';
import { ImageWithFallback } from '@/components/shared/ImageWithFallback';
import { EmptyState, ErrorState } from '@/components/shared/StateBlocks';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { buttonVariants } from '@/components/ui/buttonVariants';
import { Skeleton } from '@/components/ui/Skeleton';
import {
  getProductImagePositionClass,
  getProductImageSrc,
} from '@/features/marketplace/utils/productImages';
import {
  DeliveryStatusBadge,
  OrderStatusBadge,
  PaymentStatusBadge,
} from '@/features/orders/components/OrderStatusBadges';
import { useOrderAction, useOrderDetail } from '@/features/orders/hooks/useOrders';
import { ApiError } from '@/lib/httpClient';
import { cn } from '@/lib/cn';
import { formatDateFr, formatQuantity, formatUnitPrice, formatXof } from '@/lib/format';
import type { DemoPaymentChannel } from '@/types/orders';

const PAYMENT_CHANNELS: readonly {
  value: DemoPaymentChannel;
  label: string;
  helper: string;
}[] = [
  {
    value: 'mobile_money_mtn_demo',
    label: 'MTN MoMo (simulation démo)',
    helper: 'Aucun appel opérateur ni débit réel.',
  },
  {
    value: 'mobile_money_moov_demo',
    label: 'Moov Money (simulation démo)',
    helper: 'Aucun appel opérateur ni débit réel.',
  },
  {
    value: 'reglement_remise_demo',
    label: 'Règlement convenu à la remise (démo)',
    helper: 'Enregistré à titre indicatif pour le suivi.',
  },
];

export function OrderDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { data: order, isLoading, isError, error, refetch } = useOrderDetail(id);
  const actionMutation = useOrderAction(id ?? '');

  const [paymentChannel, setPaymentChannel] =
    useState<DemoPaymentChannel>('mobile_money_mtn_demo');
  const [acknowledgeSimulation, setAcknowledgeSimulation] = useState(false);
  const [confirmAction, setConfirmAction] = useState<'receipt' | 'cancel' | null>(null);
  const [claimOpen, setClaimOpen] = useState(false);
  const [claimText, setClaimText] = useState('');
  const [claimError, setClaimError] = useState<string | null>(null);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [reviewError, setReviewError] = useState<string | null>(null);
  const [statusFeedback, setStatusFeedback] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  if (isLoading) {
    return (
      <div aria-busy="true" className="space-y-4">
        <Skeleton className="h-6 w-64" />
        <Skeleton className="h-64 rounded-2xl" />
      </div>
    );
  }

  if (isError && error instanceof ApiError && error.status === 404) {
    return (
      <EmptyState
        title="Commande introuvable"
        description="Cette référence de commande n'existe pas dans la session de démonstration."
        action={
          <Link to="/app/achats" className={buttonVariants({ variant: 'primary', size: 'sm' })}>
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Retour à mes achats
          </Link>
        }
      />
    );
  }

  if (isError || !order) {
    return (
      <ErrorState
        title="Impossible de charger cette commande"
        description="Une erreur est survenue lors du chargement du détail de commande."
        onRetry={() => {
          void refetch();
        }}
      />
    );
  }

  const runAction = (
    payload: Parameters<typeof actionMutation.mutate>[0],
    successMessage: string,
  ) => {
    setActionError(null);
    setStatusFeedback(null);
    actionMutation.mutate(payload, {
      onSuccess: () => {
        setConfirmAction(null);
        setClaimOpen(false);
        setStatusFeedback(successMessage);
      },
      onError: (err) => {
        setActionError(
          err instanceof ApiError
            ? err.message
            : 'Impossible de mettre à jour le statut de cette commande.',
        );
      },
    });
  };

  const canPayDemo =
    order.paymentStatus === 'en_attente_simulation' &&
    order.orderStatus !== 'annulee' &&
    order.orderStatus !== 'litige';
  const canCancel =
    order.orderStatus === 'creee' || order.orderStatus === 'confirmee_vendeur';
  const canConfirmReceipt = order.orderStatus === 'prete_ou_en_livraison';
  const canSubmitReview =
    (order.orderStatus === 'recue' || order.orderStatus === 'cloturee') && !order.review;
  const canOpenClaim =
    order.orderStatus !== 'annulee' &&
    order.orderStatus !== 'cloturee' &&
    order.orderStatus !== 'litige';

  return (
    <div className="space-y-6">
      <Breadcrumb
        items={[
          { label: 'Tableau de bord', to: '/app' },
          {
            label: order.perspective === 'achat' ? 'Mes achats' : 'Mes ventes',
            to: order.perspective === 'achat' ? '/app/achats' : '/app/ventes',
          },
          { label: order.id },
        ]}
      />

      {/* Bandeau obligatoire : aucun débit réel ni séquestre bancaire */}
      <div className="flex items-start gap-2.5 rounded-xl border border-[var(--color-ochre)]/45 bg-[#FAF4EA] px-4 py-3 text-xs leading-relaxed text-[#4C3410] sm:text-sm">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-ochre)]" aria-hidden="true" />
        <p>
          <strong className="font-bold text-[#3C280B]">Simulation — aucun débit réel.</strong>{' '}
          Aucun prestataire de paiement ni compte séquestre bancaire n&apos;est connecté à ce
          prototype frontend.
        </p>
      </div>

      {/* En-tête de commande + 3 états strictement distincts */}
      <div className="rounded-2xl border border-[var(--color-border)] bg-white p-5 shadow-subtle sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="font-mono text-xs font-bold text-[var(--color-primary)]">
              {order.id} · {order.perspective === 'achat' ? 'Achat démo' : 'Vente démo'}
            </p>
            <h1 className="mt-1 font-heading text-2xl font-extrabold text-[var(--color-text)]">
              {order.productTitle}
            </h1>
            <p className="mt-1 text-xs text-[var(--color-text-secondary)] sm:text-sm">
              Créée le {formatDateFr(order.createdAt)} · Mise à jour le{' '}
              {formatDateFr(order.updatedAt)}
            </p>
          </div>

          <Link
            to={`/marketplace/${order.productId}`}
            className={buttonVariants({ variant: 'secondary', size: 'sm' })}
          >
            Voir l&apos;annonce d&apos;origine
          </Link>
        </div>

        <dl className="mt-5 grid gap-3 border-t border-[var(--color-border)] pt-5 sm:grid-cols-3">
          <div className="rounded-xl bg-[var(--color-bg)] p-3.5">
            <dt className="text-[11px] font-semibold tracking-wide text-[var(--color-text-secondary)] uppercase">
              1. État commande
            </dt>
            <dd className="mt-2">
              <OrderStatusBadge status={order.orderStatus} />
            </dd>
          </div>
          <div className="rounded-xl bg-[var(--color-bg)] p-3.5">
            <dt className="text-[11px] font-semibold tracking-wide text-[var(--color-text-secondary)] uppercase">
              2. État paiement simulé
            </dt>
            <dd className="mt-2">
              <PaymentStatusBadge status={order.paymentStatus} />
            </dd>
          </div>
          <div className="rounded-xl bg-[var(--color-bg)] p-3.5">
            <dt className="text-[11px] font-semibold tracking-wide text-[var(--color-text-secondary)] uppercase">
              3. État livraison / remise
            </dt>
            <dd className="mt-2">
              <DeliveryStatusBadge status={order.deliveryStatus} />
            </dd>
          </div>
        </dl>
      </div>

      {statusFeedback ? (
        <div
          role="status"
          className="flex items-center gap-2 rounded-xl border border-[var(--color-primary)] bg-[var(--color-surface-green)] px-4 py-3 text-sm font-medium text-[var(--color-primary-hover)]"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{statusFeedback}</span>
        </div>
      ) : null}

      {actionError ? (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-xl border border-[#FECDCA] bg-[#FEF3F2] px-4 py-3 text-sm font-medium text-[var(--color-error)]"
        >
          <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{actionError}</span>
        </div>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
        {/* Colonne gauche : récapitulatif, paiement simulé, transitions et avis */}
        <div className="space-y-6 lg:col-span-7">
          {/* Détails du lot et remise */}
          <section className="rounded-2xl border border-[var(--color-border)] bg-white p-5 shadow-subtle sm:p-6">
            <div className="flex flex-col gap-4 sm:flex-row">
              <div className="aspect-[4/3] w-full shrink-0 overflow-hidden rounded-xl bg-[var(--color-surface-green)] sm:w-40">
                <ImageWithFallback
                  src={getProductImageSrc(order.productImageKey)}
                  alt={order.productTitle}
                  className={getProductImagePositionClass(order.productImageKey)}
                />
              </div>

              <div className="space-y-2 text-sm">
                <Badge variant="outline">{order.categoryLabel}</Badge>
                <p className="text-[var(--color-text)]">
                  <strong>Acheteur :</strong> {order.buyerDisplayName}
                </p>
                <p className="text-[var(--color-text)]">
                  <strong>Vendeur :</strong> {order.sellerDisplayName}
                </p>
                <p className="flex items-center gap-1.5 text-[var(--color-text-secondary)]">
                  <MapPin className="h-4 w-4 text-[var(--color-primary)]" aria-hidden="true" />
                  <span>
                    {order.commune} ({order.department})
                  </span>
                </p>
                <p className="flex items-start gap-1.5 text-[var(--color-text-secondary)]">
                  <Truck className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-primary)]" aria-hidden="true" />
                  <span>
                    {order.deliveryMethod === 'livraison' ? 'Livraison locale' : 'Retrait sur place'}{' '}
                    — {order.deliveryAddressNote}
                  </span>
                </p>
              </div>
            </div>
          </section>

          {/* Module Paiement simulé (uniquement si en attente) */}
          {canPayDemo ? (
            <section
              aria-labelledby="paiement-simule-titre"
              className="rounded-2xl border border-[var(--color-primary)] bg-white p-5 shadow-subtle sm:p-6"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2
                  id="paiement-simule-titre"
                  className="flex items-center gap-2 font-heading text-lg font-bold text-[var(--color-text)]"
                >
                  <CreditCard className="h-5 w-5 text-[var(--color-primary)]" aria-hidden="true" />
                  Paiement de démonstration
                </h2>
                <Badge variant="ochre">Simulation — aucun débit réel</Badge>
              </div>

              <fieldset className="mt-4 space-y-2.5">
                <legend className="text-sm font-medium text-[var(--color-text)]">
                  Canal simulé
                </legend>
                {PAYMENT_CHANNELS.map((channel) => (
                  <label
                    key={channel.value}
                    className={cn(
                      'flex cursor-pointer items-start gap-2.5 rounded-xl border p-3.5 transition-colors',
                      paymentChannel === channel.value
                        ? 'border-[var(--color-primary)] bg-[var(--color-surface-green)]'
                        : 'border-[var(--color-border)] bg-[var(--color-bg)]',
                    )}
                  >
                    <input
                      type="radio"
                      name="demoPaymentChannel"
                      value={channel.value}
                      checked={paymentChannel === channel.value}
                      onChange={() => setPaymentChannel(channel.value)}
                      className="mt-1 accent-[var(--color-primary)]"
                    />
                    <span>
                      <span className="block text-sm font-bold text-[var(--color-text)]">
                        {channel.label}
                      </span>
                      <span className="block text-xs text-[var(--color-text-secondary)]">
                        {channel.helper}
                      </span>
                    </span>
                  </label>
                ))}
              </fieldset>

              <label className="mt-4 flex cursor-pointer items-start gap-2.5 rounded-xl bg-[var(--color-bg)] p-3 text-xs text-[var(--color-text)]">
                <input
                  type="checkbox"
                  checked={acknowledgeSimulation}
                  onChange={(e) => setAcknowledgeSimulation(e.target.checked)}
                  className="mt-0.5 h-4 w-4 accent-[var(--color-primary)]"
                />
                <span>
                  Je confirme lancer une <strong>simulation de paiement</strong> de{' '}
                  <strong className="tabular-nums">{formatXof(order.totalXof)}</strong> (aucun
                  débit réel, aucun séquestre).
                </span>
              </label>

              <div className="mt-4">
                <Button
                  variant="primary"
                  size="lg"
                  disabled={!acknowledgeSimulation || actionMutation.isPending}
                  onClick={() =>
                    runAction(
                      { action: 'simulate_payment', channel: paymentChannel },
                      'Paiement de démonstration simulé (aucun débit réel effectué).',
                    )
                  }
                >
                  {actionMutation.isPending
                    ? 'Traitement simulé...'
                    : 'Valider le paiement simulé (aucun débit réel)'}
                </Button>
              </div>
            </section>
          ) : null}

          {/* Actions de progression du cycle de vie (vendeur & acheteur en mode démo) */}
          <section className="rounded-2xl border border-[var(--color-border)] bg-white p-5 shadow-subtle sm:p-6">
            <h2 className="font-heading text-lg font-bold text-[var(--color-text)]">
              Actions disponibles selon l&apos;état actuel
            </h2>
            <p className="mt-1 text-xs text-[var(--color-text-secondary)]">
              Seules les transitions compatibles avec le statut courant sont activées.
            </p>

            <div className="mt-4 flex flex-wrap gap-2.5">
              {order.orderStatus === 'creee' ? (
                <Button
                  variant="primary"
                  size="sm"
                  disabled={actionMutation.isPending}
                  onClick={() =>
                    runAction(
                      { action: 'seller_confirm' },
                      'Commande confirmée côté vendeur (démo).',
                    )
                  }
                >
                  Confirmer la commande (vendeur)
                </Button>
              ) : null}

              {order.orderStatus === 'confirmee_vendeur' ? (
                <Button
                  variant="primary"
                  size="sm"
                  disabled={actionMutation.isPending}
                  onClick={() =>
                    runAction(
                      { action: 'seller_prepare' },
                      'Commande passée en préparation (démo).',
                    )
                  }
                >
                  Passer en préparation (vendeur)
                </Button>
              ) : null}

              {order.orderStatus === 'confirmee_vendeur' ||
              order.orderStatus === 'en_preparation' ? (
                <Button
                  variant="subtle"
                  size="sm"
                  disabled={actionMutation.isPending}
                  onClick={() =>
                    runAction(
                      { action: 'seller_ready_or_dispatch' },
                      order.deliveryMethod === 'livraison'
                        ? 'Lot marqué en cours de livraison (démo).'
                        : 'Lot marqué prêt pour le retrait sur place (démo).',
                    )
                  }
                >
                  {order.deliveryMethod === 'livraison'
                    ? 'Marquer en livraison (vendeur)'
                    : 'Marquer prêt au retrait (vendeur)'}
                </Button>
              ) : null}

              {canConfirmReceipt ? (
                <Button
                  variant="primary"
                  size="md"
                  disabled={actionMutation.isPending}
                  onClick={() => setConfirmAction('receipt')}
                >
                  <PackageCheck className="h-4 w-4" aria-hidden="true" />
                  Confirmer la réception du lot
                </Button>
              ) : null}

              {canCancel ? (
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={actionMutation.isPending}
                  onClick={() => setConfirmAction('cancel')}
                >
                  <XCircle className="h-4 w-4" aria-hidden="true" />
                  Annuler la commande
                </Button>
              ) : null}

              {canOpenClaim ? (
                <Button
                  variant="ghost"
                  size="sm"
                  disabled={actionMutation.isPending}
                  onClick={() => setClaimOpen((prev) => !prev)}
                >
                  <AlertTriangle className="h-4 w-4" aria-hidden="true" />
                  Ouvrir une réclamation
                </Button>
              ) : null}
            </div>

            {confirmAction === 'receipt' ? (
              <div className="mt-4 rounded-xl border border-[var(--color-primary)] bg-[var(--color-surface-green)] p-4">
                <p className="text-sm font-bold text-[var(--color-text)]">
                  Confirmer la bonne réception de {formatQuantity(order.quantity, order.unit)} ?
                </p>
                <p className="mt-1 text-xs text-[var(--color-text-on-green-surface)]">
                  Cette action marquera la livraison comme confirmée et déclenchera le
                  reversement vendeur simulé ({formatXof(order.sellerNetPayoutXof)} — aucun
                  virement réel).
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <Button
                    variant="primary"
                    size="sm"
                    disabled={actionMutation.isPending}
                    onClick={() =>
                      runAction(
                        { action: 'buyer_confirm_receipt' },
                        'Réception confirmée et reversement vendeur simulé enregistré.',
                      )
                    }
                  >
                    Confirmer la réception
                  </Button>
                  <Button variant="secondary" size="sm" onClick={() => setConfirmAction(null)}>
                    Annuler
                  </Button>
                </div>
              </div>
            ) : null}

            {confirmAction === 'cancel' ? (
              <div className="mt-4 rounded-xl border border-[#FECDCA] bg-[#FEF3F2] p-4">
                <p className="text-sm font-bold text-[var(--color-error)]">
                  Confirmer l&apos;annulation de la commande {order.id} ?
                </p>
                <p className="mt-1 text-xs text-[var(--color-text-secondary)]">
                  Le stock de démonstration sera restitué au lot et un remboursement simulé
                  sera journalisé si un paiement simulé avait été validé.
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <Button
                    variant="danger"
                    size="sm"
                    disabled={actionMutation.isPending}
                    onClick={() =>
                      runAction(
                        { action: 'cancel_order' },
                        'Commande annulée et stock de démonstration restauré.',
                      )
                    }
                  >
                    Confirmer l&apos;annulation
                  </Button>
                  <Button variant="secondary" size="sm" onClick={() => setConfirmAction(null)}>
                    Revenir
                  </Button>
                </div>
              </div>
            ) : null}

            {claimOpen ? (
              <div className="mt-4 space-y-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] p-4">
                <label
                  htmlFor="order-claim-note"
                  className="block text-sm font-semibold text-[var(--color-text)]"
                >
                  Motif de la réclamation (démo)
                </label>
                <textarea
                  id="order-claim-note"
                  rows={3}
                  value={claimText}
                  onChange={(e) => {
                    setClaimText(e.target.value);
                    setClaimError(null);
                  }}
                  placeholder="Expliquez le problème constaté (quantité manquante, qualité non conforme...)"
                  className="w-full rounded-lg border border-[var(--color-border-strong)] bg-white p-3 text-sm text-[var(--color-text)]"
                />
                {claimError ? (
                  <p role="alert" className="text-xs font-medium text-[var(--color-error)]">
                    {claimError}
                  </p>
                ) : null}
                <div className="flex flex-wrap gap-2">
                  <Button
                    variant="danger"
                    size="sm"
                    disabled={actionMutation.isPending}
                    onClick={() => {
                      if (claimText.trim().length < 10) {
                        setClaimError('Précisez le motif en au moins 10 caractères.');
                        return;
                      }
                      runAction(
                        { action: 'open_claim', claimNote: claimText },
                        'Réclamation enregistrée en mode démonstration (traitement admin au Lot 7).',
                      );
                    }}
                  >
                    Enregistrer la réclamation
                  </Button>
                  <Button variant="secondary" size="sm" onClick={() => setClaimOpen(false)}>
                    Annuler
                  </Button>
                </div>
              </div>
            ) : null}

            {order.claimNote ? (
              <div className="mt-4 rounded-xl border border-[#FECDCA] bg-[#FEF3F2] p-4 text-xs text-[var(--color-text)]">
                <p className="font-bold text-[var(--color-error)]">Réclamation enregistrée :</p>
                <p className="mt-1">{order.claimNote}</p>
              </div>
            ) : null}
          </section>

          {/* Avis post-réception */}
          {canSubmitReview ? (
            <section className="rounded-2xl border border-[var(--color-border)] bg-white p-5 shadow-subtle sm:p-6">
              <h2 className="font-heading text-lg font-bold text-[var(--color-text)]">
                Laisser un avis sur la transaction
              </h2>
              <div className="mt-3 flex items-center gap-2">
                <span className="text-sm font-medium text-[var(--color-text)]">Note :</span>
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    aria-label={`${star} étoile${star > 1 ? 's' : ''}`}
                    aria-pressed={reviewRating === star}
                    onClick={() => setReviewRating(star)}
                    className={cn(
                      'inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg border text-sm font-bold',
                      star <= reviewRating
                        ? 'border-[var(--color-primary)] bg-[var(--color-surface-green)] text-[var(--color-primary)]'
                        : 'border-[var(--color-border)] bg-white text-[var(--color-text-secondary)]',
                    )}
                  >
                    <Star className="h-4 w-4" aria-hidden="true" />
                  </button>
                ))}
              </div>
              <div className="mt-3">
                <label
                  htmlFor="order-review-comment"
                  className="mb-1 block text-sm font-medium text-[var(--color-text)]"
                >
                  Commentaire
                </label>
                <textarea
                  id="order-review-comment"
                  rows={2}
                  value={reviewComment}
                  onChange={(e) => {
                    setReviewComment(e.target.value);
                    setReviewError(null);
                  }}
                  placeholder="Ex. Lot conforme au poids annoncé et remise ponctuelle."
                  className="w-full rounded-lg border border-[var(--color-border-strong)] bg-white p-3 text-sm text-[var(--color-text)]"
                />
                {reviewError ? (
                  <p role="alert" className="mt-1 text-xs font-medium text-[var(--color-error)]">
                    {reviewError}
                  </p>
                ) : null}
              </div>
              <Button
                variant="primary"
                size="sm"
                className="mt-3"
                disabled={actionMutation.isPending}
                onClick={() => {
                  if (reviewComment.trim().length < 5) {
                    setReviewError('Merci de saisir un court commentaire (min. 5 caractères).');
                    return;
                  }
                  runAction(
                    { action: 'submit_review', rating: reviewRating, comment: reviewComment },
                    'Avis enregistré et commande clôturée (démo).',
                  );
                }}
              >
                Publier l&apos;avis et clôturer
              </Button>
            </section>
          ) : order.review ? (
            <section className="rounded-2xl border border-[var(--color-border)] bg-white p-5 shadow-subtle sm:p-6">
              <h2 className="font-heading text-base font-bold text-[var(--color-text)]">
                Avis déposé ({order.review.rating}/5)
              </h2>
              <p className="mt-1.5 text-sm text-[var(--color-text-secondary)]">
                « {order.review.comment} » — {formatDateFr(order.review.createdAt)}
              </p>
            </section>
          ) : null}
        </div>

        {/* Colonne droite : décompte financier XOF transparent */}
        <aside className="rounded-2xl border border-[var(--color-border)] bg-white p-5 shadow-subtle sm:p-6 lg:sticky lg:top-24 lg:col-span-5">
          <h2 className="border-b border-[var(--color-border)] pb-3 font-heading text-lg font-bold text-[var(--color-text)]">
            Récapitulatif financier (XOF)
          </h2>

          <dl className="mt-4 space-y-2.5 text-sm">
            <div className="flex items-center justify-between gap-2">
              <dt className="text-[var(--color-text-secondary)]">Prix unitaire</dt>
              <dd className="font-semibold text-[var(--color-text)] tabular-nums">
                {formatUnitPrice(order.unitPriceXof, order.unit)}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-2">
              <dt className="text-[var(--color-text-secondary)]">Quantité commandée</dt>
              <dd className="font-semibold text-[var(--color-text)] tabular-nums">
                {formatQuantity(order.quantity, order.unit)}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-2">
              <dt className="text-[var(--color-text-secondary)]">Sous-total marchandise</dt>
              <dd className="font-semibold text-[var(--color-text)] tabular-nums">
                {formatXof(order.subtotalXof)}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-2">
              <dt className="text-[var(--color-text-secondary)]">
                Commission plateforme ({order.commissionRatePercent} % fixture)
              </dt>
              <dd className="font-semibold text-[var(--color-text)] tabular-nums">
                {formatXof(order.serviceFeeXof)}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-2 border-t border-[var(--color-border)] pt-3 text-base">
              <dt className="font-heading font-bold text-[var(--color-text)]">
                Total acheteur simulé
              </dt>
              <dd className="font-heading font-extrabold text-[var(--color-primary)] tabular-nums">
                {formatXof(order.totalXof)}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-2 rounded-lg bg-[var(--color-bg)] px-3 py-2 text-xs">
              <dt className="text-[var(--color-text-secondary)]">
                Net vendeur simulé à réception
              </dt>
              <dd className="font-bold text-[var(--color-text)] tabular-nums">
                {formatXof(order.sellerNetPayoutXof)}
              </dd>
            </div>
          </dl>

          <p className="mt-4 text-xs leading-relaxed text-[var(--color-text-secondary)]">
            Simulation — aucun débit réel. Les frais de transport éventuels feront l&apos;objet
            d&apos;un devis séparé dans le module Transport (Lot 6).
          </p>
        </aside>
      </div>
    </div>
  );
}
