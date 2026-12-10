import { BRAND } from '@/app/brand';
import type { AmountXof } from '@/types/common';

export interface OrderPriceBreakdown {
  quantity: number;
  unitPriceXof: AmountXof;
  subtotalXof: AmountXof;
  commissionRatePercent: number;
  serviceFeeXof: AmountXof;
  totalEstimatedXof: AmountXof;
}

/**
 * Calcule le récapitulatif entier en FCFA (XOF).
 * La commission est une fixture configurable (5 % par défaut selon FRONTEND_SPEC.md).
 */
export function calculateOrderBreakdown(
  unitPriceXof: AmountXof,
  quantity: number,
  commissionRatePercent: number = BRAND.projectObjectives.commissionRateFixturePercent,
): OrderPriceBreakdown {
  const safeQuantity = Number.isFinite(quantity) && quantity > 0 ? Math.floor(quantity) : 0;
  const safeUnitPrice = Math.max(0, Math.round(unitPriceXof));
  const subtotalXof = safeUnitPrice * safeQuantity;
  const serviceFeeXof = Math.round((subtotalXof * commissionRatePercent) / 100);
  const totalEstimatedXof = subtotalXof + serviceFeeXof;

  return {
    quantity: safeQuantity,
    unitPriceXof: safeUnitPrice,
    subtotalXof,
    commissionRatePercent,
    serviceFeeXof,
    totalEstimatedXof,
  };
}

