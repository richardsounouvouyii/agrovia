import { Badge } from '@/components/ui/Badge';
import {
  DELIVERY_STATUS_LABELS,
  ORDER_STATUS_LABELS,
  PAYMENT_STATUS_LABELS,
  type DeliveryStatus,
  type OrderStatus,
  type PaymentStatus,
} from '@/types/orders';

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  if (status === 'cloturee' || status === 'recue') {
    return <Badge variant="solidGreen">{ORDER_STATUS_LABELS[status]}</Badge>;
  }
  if (status === 'annulee' || status === 'litige') {
    return <Badge variant="error">{ORDER_STATUS_LABELS[status]}</Badge>;
  }
  if (status === 'creee') {
    return <Badge variant="ochre">{ORDER_STATUS_LABELS[status]}</Badge>;
  }
  return <Badge variant="green">{ORDER_STATUS_LABELS[status]}</Badge>;
}

export function PaymentStatusBadge({ status }: { status: PaymentStatus }) {
  if (status === 'reversement_simule' || status === 'paiement_simule_valide') {
    return <Badge variant="green">{PAYMENT_STATUS_LABELS[status]}</Badge>;
  }
  if (status === 'remboursement_simule') {
    return <Badge variant="neutral">{PAYMENT_STATUS_LABELS[status]}</Badge>;
  }
  return <Badge variant="ochre">{PAYMENT_STATUS_LABELS[status]}</Badge>;
}

export function DeliveryStatusBadge({ status }: { status: DeliveryStatus }) {
  if (status === 'remise_confirmee') {
    return <Badge variant="green">{DELIVERY_STATUS_LABELS[status]}</Badge>;
  }
  if (status === 'annulee') {
    return <Badge variant="neutral">{DELIVERY_STATUS_LABELS[status]}</Badge>;
  }
  return <Badge variant="outline">{DELIVERY_STATUS_LABELS[status]}</Badge>;
}
