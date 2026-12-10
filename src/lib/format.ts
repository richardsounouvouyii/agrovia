import type { AmountXof, ProductUnit } from '@/types/common';

const numberFormatterFr = new Intl.NumberFormat('fr-BJ', {
  maximumFractionDigits: 0,
});

const dateFormatterFr = new Intl.DateTimeFormat('fr-BJ', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
});

const UNIT_LABELS: Record<ProductUnit, { singular: string; plural: string }> = {
  kg: { singular: 'kg', plural: 'kg' },
  sac: { singular: 'sac', plural: 'sacs' },
  botte: { singular: 'botte', plural: 'bottes' },
  tonne: { singular: 'tonne', plural: 'tonnes' },
};

/**
 * Formate un montant entier en FCFA (XOF) selon les conventions françaises.
 */
export function formatXof(amount: AmountXof): string {
  const safeInteger = Math.round(amount);
  return `${numberFormatterFr.format(safeInteger)} FCFA`;
}

/**
 * Formate un prix unitaire lisible : ex. « 4 500 FCFA / sac ».
 */
export function formatUnitPrice(amount: AmountXof, unit: ProductUnit): string {
  return `${formatXof(amount)} / ${UNIT_LABELS[unit].singular}`;
}

/**
 * Formate une quantité avec son unité accordée : ex. « 45 bottes ».
 */
export function formatQuantity(quantity: number, unit: ProductUnit): string {
  const label = quantity > 1 ? UNIT_LABELS[unit].plural : UNIT_LABELS[unit].singular;
  return `${numberFormatterFr.format(quantity)} ${label}`;
}

/**
 * Formate un entier simple selon les séparateurs français.
 */
export function formatInteger(value: number): string {
  return numberFormatterFr.format(value);
}

/**
 * Formate une date ISO en date lisible en français.
 */
export function formatDateFr(isoDate: string): string {
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) {
    return isoDate;
  }
  return dateFormatterFr.format(parsed);
}

/**
 * Nettoie un numéro saisi autour de l'indicatif +229 sans imposer une longueur ancienne figée.
 */
export function normalizeBeninPhoneInput(raw: string): string {
  const cleaned = raw.replace(/[^\d+\s-]/g, '').trim();
  if (!cleaned) return '';
  if (cleaned.startsWith('+229') || cleaned.startsWith('00229')) {
    return cleaned;
  }
  return `+229 ${cleaned}`;
}

