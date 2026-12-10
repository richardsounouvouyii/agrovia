import { Link } from 'react-router-dom';
import { ArrowRight, MapPin, Truck } from 'lucide-react';
import { ImageWithFallback } from '@/components/shared/ImageWithFallback';
import { buttonVariants } from '@/components/ui/buttonVariants';
import {
  getProductImagePositionClass,
  getProductImageSrc,
} from '@/features/marketplace/utils/productImages';
import {
  DeliveryStatusBadge,
  OrderStatusBadge,
  PaymentStatusBadge,
} from '@/features/orders/components/OrderStatusBadges';
import { formatDateFr, formatQuantity, formatXof } from '@/lib/format';
import type { OrderDto } from '@/types/orders';

export interface OrderCardProps {
  order: OrderDto;
}

export function OrderCard({ order }: OrderCardProps) {
  return (
    <article className="rounded-2xl border border-[var(--color-border)] bg-white p-4 shadow-subtle sm:p-5">
      <div className="flex flex-col gap-4 md:flex-row md:items-center">
        <div className="aspect-[4/3] w-full shrink-0 overflow-hidden rounded-xl bg-[var(--color-surface-green)] md:w-36">
          <ImageWithFallback
            src={getProductImageSrc(order.productImageKey)}
            alt={order.productTitle}
            className={getProductImagePositionClass(order.productImageKey)}
          />
        </div>

        <div className="min-w-0 flex-1 space-y-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-xs font-bold text-[var(--color-primary)]">
              {order.id}
            </span>
            <OrderStatusBadge status={order.orderStatus} />
            <PaymentStatusBadge status={order.paymentStatus} />
            <DeliveryStatusBadge status={order.deliveryStatus} />
          </div>

          <div>
            <h2 className="font-heading text-base font-bold text-[var(--color-text)] sm:text-lg">
              <Link
                to={`/app/commande/${order.id}`}
                className="hover:text-[var(--color-primary)] hover:underline"
              >
                {order.productTitle}
              </Link>
            </h2>
            <p className="mt-0.5 text-xs text-[var(--color-text-secondary)] sm:text-sm">
              {order.perspective === 'achat'
                ? `Vendeur : ${order.sellerDisplayName}`
                : `Acheteur : ${order.buyerDisplayName}`}{' '}
              · Créée le {formatDateFr(order.createdAt)}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-[var(--color-text-secondary)]">
            <span className="inline-flex items-center gap-1.5 font-medium text-[var(--color-text)] tabular-nums">
              Quantité : {formatQuantity(order.quantity, order.unit)}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 text-[var(--color-primary)]" aria-hidden="true" />
              {order.commune} ({order.department})
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Truck className="h-3.5 w-3.5 text-[var(--color-primary)]" aria-hidden="true" />
              {order.deliveryMethod === 'livraison' ? 'Livraison locale' : 'Retrait sur place'}
            </span>
          </div>
        </div>

        <div className="flex flex-row items-center justify-between gap-4 border-t border-[var(--color-border)] pt-3 md:flex-col md:items-end md:border-t-0 md:pt-0">
          <div className="md:text-right">
            <p className="text-[11px] font-medium text-[var(--color-text-secondary)]">
              Total simulé (frais inclus)
            </p>
            <p className="font-heading text-lg font-extrabold text-[var(--color-text)] tabular-nums">
              {formatXof(order.totalXof)}
            </p>
          </div>

          <Link
            to={`/app/commande/${order.id}`}
            className={buttonVariants({ variant: 'secondary', size: 'sm' })}
          >
            Ouvrir le suivi
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </article>
  );
}
