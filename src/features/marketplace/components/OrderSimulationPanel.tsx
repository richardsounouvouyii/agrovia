import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  CheckCircle2,
  Flag,
  Info,
  LogIn,
  MessageSquare,
  Minus,
  PackageX,
  Plus,
  ShoppingBag,
  Truck,
} from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { buttonVariants } from '@/components/ui/buttonVariants';
import { useAuth } from '@/features/auth/context/authContext';
import { calculateOrderBreakdown } from '@/features/marketplace/utils/pricing';
import { useCreateOrder } from '@/features/orders/hooks/useOrders';
import { ApiError } from '@/lib/httpClient';
import { cn } from '@/lib/cn';
import { formatQuantity, formatUnitPrice, formatXof } from '@/lib/format';
import type { ProductDetailDto } from '@/types/domain';
import type { DeliveryMethod } from '@/types/orders';

type SimulationStage = 'idle' | 'confirming' | 'prepared';

export interface OrderSimulationPanelProps {
  product: ProductDetailDto;
  onOpenContact: () => void;
  onOpenReport: () => void;
}

export function OrderSimulationPanel({
  product,
  onOpenContact,
  onOpenReport,
}: OrderSimulationPanelProps) {
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const createOrderMutation = useCreateOrder();

  const isOutOfStock = product.availableQuantity === 0;
  const [quantityInput, setQuantityInput] = useState<string>(isOutOfStock ? '0' : '1');
  const [quantityError, setQuantityError] = useState<string | null>(null);
  const [deliveryMode, setDeliveryMode] = useState<DeliveryMethod>('retrait');
  const [stage, setStage] = useState<SimulationStage>('idle');
  const [orderError, setOrderError] = useState<string | null>(null);

  const numericQty = Number(quantityInput);
  const isValidQuantity =
    !isOutOfStock &&
    Number.isInteger(numericQty) &&
    numericQty >= 1 &&
    numericQty <= product.availableQuantity;

  const breakdown = calculateOrderBreakdown(
    product.priceXof,
    isValidQuantity ? numericQty : 0,
  );

  const applyQuantity = (nextValue: number) => {
    if (isOutOfStock) return;
    setStage('idle');
    setOrderError(null);
    if (nextValue < 1) {
      setQuantityInput('1');
      setQuantityError('La quantité minimale est de 1.');
      return;
    }
    if (nextValue > product.availableQuantity) {
      setQuantityInput(String(product.availableQuantity));
      setQuantityError(
        `Stock insuffisant : maximum disponible ${formatQuantity(
          product.availableQuantity,
          product.unit,
        )}.`,
      );
      return;
    }
    setQuantityError(null);
    setQuantityInput(String(nextValue));
  };

  const handleManualInput = (raw: string) => {
    setStage('idle');
    setOrderError(null);
    setQuantityInput(raw);

    if (raw.trim() === '') {
      setQuantityError('Veuillez saisir une quantité.');
      return;
    }

    const parsed = Number(raw);
    if (!Number.isInteger(parsed) || parsed < 1) {
      setQuantityError('Saisissez un entier supérieur ou égal à 1.');
      return;
    }

    if (parsed > product.availableQuantity) {
      setQuantityError(
        `Quantité supérieure au stock disponible (${formatQuantity(
          product.availableQuantity,
          product.unit,
        )}).`,
      );
      return;
    }

    setQuantityError(null);
  };

  const handleConfirmPreparation = () => {
    if (!isValidQuantity || createOrderMutation.isPending) return;

    if (!isAuthenticated) {
      setStage('prepared');
      return;
    }

    setOrderError(null);
    createOrderMutation.mutate(
      {
        productId: product.id,
        quantity: numericQty,
        deliveryMethod: deliveryMode,
        buyerDisplayName: user?.displayName,
      },
      {
        onSuccess: (createdOrder) => {
          navigate(`/app/commande/${createdOrder.id}`);
        },
        onError: (err) => {
          setOrderError(
            err instanceof ApiError
              ? err.message
              : 'Impossible de créer la commande de démonstration.',
          );
          setStage('idle');
        },
      },
    );
  };

  return (
    <aside
      aria-label="Récapitulatif et simulation de commande"
      className="rounded-2xl border border-[var(--color-border)] bg-white p-5 shadow-subtle sm:p-6 lg:sticky lg:top-24"
    >
      <div className="flex flex-wrap items-start justify-between gap-2 border-b border-[var(--color-border)] pb-4">
        <div>
          <p className="text-xs font-medium text-[var(--color-text-secondary)]">
            Prix unitaire
          </p>
          <p className="mt-1 font-heading text-2xl font-extrabold text-[var(--color-text)] tabular-nums sm:text-[26px]">
            {formatUnitPrice(product.priceXof, product.unit)}
          </p>
          {product.unitWeightHint ? (
            <p className="mt-1 text-xs text-[var(--color-text-secondary)]">
              {product.unitWeightHint}
            </p>
          ) : null}
        </div>

        {isOutOfStock ? (
          <Badge variant="error">
            <PackageX className="h-3.5 w-3.5" aria-hidden="true" />
            Épuisé
          </Badge>
        ) : (
          <Badge variant="green">
            Disponible · {formatQuantity(product.availableQuantity, product.unit)}
          </Badge>
        )}
      </div>

      {/* Sélecteur de quantité contrôlé contre <= 0 et > stock */}
      <div className="mt-5">
        <label
          htmlFor="product-order-qty"
          className="block text-sm font-medium text-[var(--color-text)]"
        >
          Quantité souhaitée ({product.unit})
        </label>

        <div className="mt-2 flex items-center gap-2">
          <Button
            variant="secondary"
            size="icon"
            disabled={isOutOfStock || !isValidQuantity || numericQty <= 1}
            onClick={() => applyQuantity(numericQty - 1)}
            aria-label="Diminuer la quantité"
          >
            <Minus className="h-4 w-4" aria-hidden="true" />
          </Button>

          <input
            id="product-order-qty"
            type="number"
            min={isOutOfStock ? 0 : 1}
            max={product.availableQuantity}
            step={1}
            inputMode="numeric"
            disabled={isOutOfStock}
            value={quantityInput}
            aria-invalid={quantityError ? 'true' : 'false'}
            aria-describedby={quantityError ? 'product-order-qty-error' : 'product-order-qty-help'}
            onChange={(e) => handleManualInput(e.target.value)}
            className="min-h-[44px] w-full rounded-lg border border-[var(--color-border-strong)] bg-white px-3 text-center text-base font-semibold text-[var(--color-text)] tabular-nums focus:border-[var(--color-primary)] disabled:bg-[#F3F5F4] disabled:text-[var(--color-text-secondary)]"
          />

          <Button
            variant="secondary"
            size="icon"
            disabled={
              isOutOfStock ||
              !isValidQuantity ||
              numericQty >= product.availableQuantity
            }
            onClick={() => applyQuantity(numericQty + 1)}
            aria-label="Augmenter la quantité"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
          </Button>
        </div>

        {quantityError ? (
          <p
            id="product-order-qty-error"
            role="alert"
            className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-[var(--color-error)]"
          >
            <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{quantityError}</span>
          </p>
        ) : (
          <p
            id="product-order-qty-help"
            className="mt-1.5 text-xs text-[var(--color-text-secondary)]"
          >
            {isOutOfStock
              ? 'Ce lot est épuisé ; la commande est désactivée.'
              : `Maximum commandable : ${formatQuantity(
                  product.availableQuantity,
                  product.unit,
                )}.`}
          </p>
        )}
      </div>

      {/* Mode de remise */}
      <fieldset className="mt-5 space-y-2" disabled={isOutOfStock}>
        <legend className="text-sm font-medium text-[var(--color-text)]">
          Mode de remise
        </legend>

        <div className="grid gap-2 sm:grid-cols-2">
          <label
            className={cn(
              'flex min-h-[44px] cursor-pointer items-center gap-2 rounded-lg border px-3 py-2.5 text-sm transition-colors',
              deliveryMode === 'retrait'
                ? 'border-[var(--color-primary)] bg-[var(--color-surface-green)] font-semibold text-[var(--color-primary-hover)]'
                : 'border-[var(--color-border)] bg-white text-[var(--color-text)]',
              isOutOfStock && 'cursor-not-allowed opacity-60',
            )}
          >
            <input
              type="radio"
              name="deliveryMode"
              value="retrait"
              checked={deliveryMode === 'retrait'}
              onChange={() => {
                setDeliveryMode('retrait');
                setStage('idle');
              }}
              className="accent-[var(--color-primary)]"
            />
            <span>Retrait sur place</span>
          </label>

          <label
            className={cn(
              'flex min-h-[44px] items-center gap-2 rounded-lg border px-3 py-2.5 text-sm transition-colors',
              !product.deliveryAvailable || isOutOfStock
                ? 'cursor-not-allowed border-[var(--color-border)] bg-[#F5F7F6] text-[var(--color-text-secondary)] opacity-70'
                : deliveryMode === 'livraison'
                  ? 'cursor-pointer border-[var(--color-primary)] bg-[var(--color-surface-green)] font-semibold text-[var(--color-primary-hover)]'
                  : 'cursor-pointer border-[var(--color-border)] bg-white text-[var(--color-text)]',
            )}
          >
            <input
              type="radio"
              name="deliveryMode"
              value="livraison"
              disabled={!product.deliveryAvailable || isOutOfStock}
              checked={deliveryMode === 'livraison'}
              onChange={() => {
                setDeliveryMode('livraison');
                setStage('idle');
              }}
              className="accent-[var(--color-primary)]"
            />
            <span>Livraison locale</span>
          </label>
        </div>

        {!product.deliveryAvailable ? (
          <p className="text-xs text-[var(--color-text-secondary)]">
            Livraison non proposée directement par ce vendeur : retrait sur exploitation
            uniquement.
          </p>
        ) : deliveryMode === 'livraison' ? (
          <p className="flex items-start gap-1.5 text-xs text-[var(--color-text-secondary)]">
            <Truck
              className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--color-primary)]"
              aria-hidden="true"
            />
            <span>
              Tarif de transport convenu par devis séparé selon votre commune et adresse
              textuelle (module Transport au Lot 6).
            </span>
          </p>
        ) : null}
      </fieldset>

      {/* Détail transparent des prix (FCFA entiers + commission fixture 5%) */}
      <div className="mt-5 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] p-4">
        <dl className="space-y-2 text-sm">
          <div className="flex items-center justify-between gap-2">
            <dt className="text-[var(--color-text-secondary)]">
              Sous-total ({isValidQuantity ? formatQuantity(numericQty, product.unit) : '0'})
            </dt>
            <dd className="font-semibold text-[var(--color-text)] tabular-nums">
              {formatXof(breakdown.subtotalXof)}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-2">
            <dt className="text-[var(--color-text-secondary)]">
              Frais de service démo ({breakdown.commissionRatePercent} % fixture)
            </dt>
            <dd className="font-semibold text-[var(--color-text)] tabular-nums">
              {formatXof(breakdown.serviceFeeXof)}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-2 border-t border-[var(--color-border)] pt-2.5 text-base">
            <dt className="font-heading font-bold text-[var(--color-text)]">
              Total estimé
            </dt>
            <dd className="font-heading font-extrabold text-[var(--color-primary)] tabular-nums">
              {formatXof(breakdown.totalEstimatedXof)}
            </dd>
          </div>
        </dl>

        <p className="mt-3 flex items-center gap-1.5 text-xs font-medium text-[var(--color-text-secondary)]">
          <Info className="h-3.5 w-3.5 shrink-0 text-[var(--color-primary)]" aria-hidden="true" />
          <span>Simulation — aucun débit réel ni séquestre bancaire actif.</span>
        </p>
      </div>

      {orderError ? (
        <p
          role="alert"
          className="mt-3 flex items-center gap-1.5 text-xs font-medium text-[var(--color-error)]"
        >
          <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{orderError}</span>
        </p>
      ) : null}

      {/* Zone d'action avec étape de confirmation explicite (sans faux paiement) */}
      <div className="mt-5 space-y-2.5">
        {stage === 'idle' ? (
          <Button
            variant="primary"
            size="lg"
            className="w-full"
            disabled={!isValidQuantity}
            onClick={() => setStage('confirming')}
          >
            <ShoppingBag className="h-4 w-4" aria-hidden="true" />
            {isOutOfStock ? 'Lot épuisé' : 'Préparer cette commande (démo)'}
          </Button>
        ) : stage === 'confirming' ? (
          <div className="rounded-xl border border-[var(--color-primary)] bg-[var(--color-surface-green)] p-4">
            <p className="text-sm font-semibold text-[var(--color-text)]">
              Confirmer la préparation en mode démonstration ?
            </p>
            <p className="mt-1 text-xs leading-relaxed text-[var(--color-text-on-green-surface)]">
              Quantité : <strong>{formatQuantity(numericQty, product.unit)}</strong> · Total
              estimé : <strong className="tabular-nums">{formatXof(breakdown.totalEstimatedXof)}</strong>.
              Simulation uniquement — aucun débit réel.
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <Button
                variant="primary"
                size="sm"
                disabled={createOrderMutation.isPending}
                onClick={handleConfirmPreparation}
              >
                {createOrderMutation.isPending
                  ? 'Création...'
                  : isAuthenticated
                    ? 'Créer la commande démo'
                    : 'Confirmer la simulation'}
              </Button>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setStage('idle')}
              >
                Annuler
              </Button>
            </div>
          </div>
        ) : (
          <div
            role="status"
            className="rounded-xl border border-[var(--color-primary)] bg-[var(--color-surface-green)] p-4"
          >
            <p className="flex items-center gap-2 text-sm font-bold text-[var(--color-primary-hover)]">
              <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              Simulation de commande enregistrée localement
            </p>
            <p className="mt-1.5 text-xs leading-relaxed text-[var(--color-text-on-green-surface)]">
              Connectez-vous avec un profil de démonstration pour ouvrir le suivi complet et
              le paiement simulé (aucun débit réel).
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <Link
                to="/connexion"
                state={{ from: location.pathname }}
                className={buttonVariants({ variant: 'primary', size: 'sm' })}
              >
                <LogIn className="h-4 w-4" aria-hidden="true" />
                Se connecter (démo)
              </Link>
              <Button variant="ghost" size="sm" onClick={() => setStage('idle')}>
                Modifier
              </Button>
            </div>
          </div>
        )}

        <div className="grid grid-cols-2 gap-2.5 pt-1">
          <Button variant="secondary" size="sm" onClick={onOpenContact}>
            <MessageSquare className="h-4 w-4" aria-hidden="true" />
            Contacter
          </Button>
          <Button variant="ghost" size="sm" onClick={onOpenReport}>
            <Flag className="h-4 w-4" aria-hidden="true" />
            Signaler
          </Button>
        </div>
      </div>
    </aside>
  );
}
