import { z } from 'zod';
import {
  listingCategorySchema,
  productImageKeySchema,
  productUnitSchema,
  validationStatusSchema,
} from '@/types/domain';

export const listingLifecycleStatusSchema = z.enum([
  'brouillon',
  'disponible',
  'en_pause',
  'epuise',
  'archive',
]);

export type ListingLifecycleStatus = z.infer<typeof listingLifecycleStatusSchema>;

export const sellerListingDtoSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  category: listingCategorySchema,
  categoryLabel: z.string().min(1),
  pillar: z.enum(['fourrage', 'fumier']),
  manureType: z.enum(['composte', 'brut']).optional(),
  priceXof: z.number().int().nonnegative(),
  unit: productUnitSchema,
  unitWeightHint: z.string().optional(),
  availableQuantity: z.number().int().nonnegative(),
  commune: z.string().min(1),
  department: z.enum(['Atlantique', 'Zou', 'Collines']),
  description: z.string().min(1),
  deliveryAvailable: z.boolean(),
  lifecycleStatus: listingLifecycleStatusSchema,
  validationStatus: validationStatusSchema,
  validationNote: z.string().min(1),
  validationProofSummary: z.string().nullable(),
  hasOptionalAudioNoteDemo: z.boolean(),
  imageKey: productImageKeySchema,
  imageAlt: z.string().min(1),
  publishedAt: z.string().min(1),
  ownerDisplayName: z.string().min(1),
  isDemoFixture: z.literal(true),
});

export type SellerListingDto = z.infer<typeof sellerListingDtoSchema>;

/** États STRICTEMENT distincts : commande, paiement simulé et livraison */
export const orderStatusSchema = z.enum([
  'creee',
  'confirmee_vendeur',
  'en_preparation',
  'prete_ou_en_livraison',
  'recue',
  'cloturee',
  'annulee',
  'litige',
]);

export type OrderStatus = z.infer<typeof orderStatusSchema>;

export const paymentStatusSchema = z.enum([
  'en_attente_simulation',
  'paiement_simule_valide',
  'reversement_simule',
  'remboursement_simule',
]);

export type PaymentStatus = z.infer<typeof paymentStatusSchema>;

export const deliveryStatusSchema = z.enum([
  'non_demarree',
  'pret_retrait',
  'en_livraison',
  'remise_confirmee',
  'annulee',
]);

export type DeliveryStatus = z.infer<typeof deliveryStatusSchema>;

export const deliveryMethodSchema = z.enum(['retrait', 'livraison']);
export type DeliveryMethod = z.infer<typeof deliveryMethodSchema>;

export const demoPaymentChannelSchema = z.enum([
  'mobile_money_mtn_demo',
  'mobile_money_moov_demo',
  'reglement_remise_demo',
]);

export type DemoPaymentChannel = z.infer<typeof demoPaymentChannelSchema>;

export const orderReviewSchema = z.object({
  rating: z.number().int().min(1).max(5),
  comment: z.string().min(1),
  createdAt: z.string().min(1),
});

export type OrderReview = z.infer<typeof orderReviewSchema>;

export const orderDtoSchema = z.object({
  id: z.string().min(1),
  productId: z.string().min(1),
  productTitle: z.string().min(1),
  productImageKey: productImageKeySchema,
  categoryLabel: z.string().min(1),
  commune: z.string().min(1),
  department: z.enum(['Atlantique', 'Zou', 'Collines']),
  quantity: z.number().int().positive(),
  unit: productUnitSchema,
  unitPriceXof: z.number().int().nonnegative(),
  subtotalXof: z.number().int().nonnegative(),
  commissionRatePercent: z.number().int().min(0).max(20),
  serviceFeeXof: z.number().int().nonnegative(),
  totalXof: z.number().int().nonnegative(),
  sellerNetPayoutXof: z.number().int().nonnegative(),
  deliveryMethod: deliveryMethodSchema,
  deliveryAddressNote: z.string().min(1),
  buyerDisplayName: z.string().min(1),
  sellerDisplayName: z.string().min(1),
  perspective: z.enum(['achat', 'vente']),
  orderStatus: orderStatusSchema,
  paymentStatus: paymentStatusSchema,
  deliveryStatus: deliveryStatusSchema,
  paymentChannel: demoPaymentChannelSchema.nullable(),
  claimNote: z.string().nullable(),
  review: orderReviewSchema.nullable(),
  createdAt: z.string().min(1),
  updatedAt: z.string().min(1),
  isDemoSimulation: z.literal(true),
});

export type OrderDto = z.infer<typeof orderDtoSchema>;

export const financeMovementSchema = z.object({
  id: z.string().min(1),
  orderId: z.string().min(1),
  date: z.string().min(1),
  label: z.string().min(1),
  type: z.enum([
    'paiement_simule',
    'commission_simulee',
    'reversement_simule',
    'remboursement_simule',
  ]),
  amountXof: z.number().int(),
  statusLabel: z.string().min(1),
});

export type FinanceMovement = z.infer<typeof financeMovementSchema>;

export const financeSummaryDtoSchema = z.object({
  commissionRateFixturePercent: z.number().int().min(0).max(20),
  grossVolumeXof: z.number().int().nonnegative(),
  totalCommissionsXof: z.number().int().nonnegative(),
  totalPayoutsXof: z.number().int().nonnegative(),
  totalRefundsXof: z.number().int().nonnegative(),
  movements: z.array(financeMovementSchema),
  isDemoSimulation: z.literal(true),
});

export type FinanceSummaryDto = z.infer<typeof financeSummaryDtoSchema>;

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  creee: 'Commande créée',
  confirmee_vendeur: 'Confirmée vendeur',
  en_preparation: 'En préparation',
  prete_ou_en_livraison: 'Prête / En livraison',
  recue: 'Réception confirmée',
  cloturee: 'Clôturée',
  annulee: 'Annulée',
  litige: 'Réclamation ouverte',
};

export const PAYMENT_STATUS_LABELS: Record<PaymentStatus, string> = {
  en_attente_simulation: 'Paiement simulé en attente',
  paiement_simule_valide: 'Paiement simulé validé',
  reversement_simule: 'Reversement simulé',
  remboursement_simule: 'Remboursement simulé',
};

export const DELIVERY_STATUS_LABELS: Record<DeliveryStatus, string> = {
  non_demarree: 'Non démarrée',
  pret_retrait: 'Prête au retrait',
  en_livraison: 'En cours de livraison',
  remise_confirmee: 'Remise confirmée',
  annulee: 'Annulée',
};

export const LISTING_LIFECYCLE_LABELS: Record<ListingLifecycleStatus, string> = {
  brouillon: 'Brouillon',
  disponible: 'Disponible',
  en_pause: 'En pause',
  epuise: 'Épuisé',
  archive: 'Archivé',
};
