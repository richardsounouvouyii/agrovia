import { z } from 'zod';

export const productUnitSchema = z.enum(['kg', 'sac', 'botte', 'tonne']);

export const listingCategorySchema = z.enum([
  'fourrage_legumineuses',
  'tiges_cereales',
  'sous_produits',
  'fumier_composte',
  'fumier_brut',
]);

export const validationStatusSchema = z.enum(['verifie', 'non_verifie', 'en_attente']);

export const productImageKeySchema = z.enum([
  'fanes_arachide',
  'tiges_mais',
  'fumier_sacs',
  'compost_vrac',
  'sous_produits',
  'fumier_brut_parc',
]);

export const productListingDtoSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  category: listingCategorySchema,
  categoryLabel: z.string().min(1),
  pillar: z.enum(['fourrage', 'fumier']),
  manureType: z.enum(['composte', 'brut']).optional(),
  priceXof: z.number().int().nonnegative(),
  unit: productUnitSchema,
  unitWeightHint: z.string().min(1).optional(),
  availableQuantity: z.number().int().nonnegative(),
  commune: z.string().min(1),
  department: z.enum(['Atlantique', 'Zou', 'Collines']),
  villageHint: z.string().min(1).optional(),
  sellerDisplayName: z.string().min(1),
  sellerRoleLabel: z.string().min(1),
  validationStatus: validationStatusSchema,
  validationNote: z.string().min(1),
  deliveryAvailable: z.boolean(),
  imageKey: productImageKeySchema,
  imageAlt: z.string().min(1),
  publishedAt: z.string().min(1),
  isDemoFixture: z.literal(true),
});

export type ProductListingDto = z.infer<typeof productListingDtoSchema>;
export type ProductImageKey = z.infer<typeof productImageKeySchema>;

export const productGalleryItemSchema = z.object({
  imageKey: productImageKeySchema,
  alt: z.string().min(1),
  caption: z.string().min(1),
});

export type ProductGalleryItem = z.infer<typeof productGalleryItemSchema>;

export const productDetailDtoSchema = productListingDtoSchema.extend({
  description: z.string().min(1),
  storageCondition: z.string().min(1),
  harvestOrPrepPeriod: z.string().min(1),
  recommendedUsage: z.string().min(1),
  validationProofSummary: z.string().min(1).nullable(),
  pickupInstructions: z.string().min(1),
  deliveryNotes: z.string().min(1),
  sellerVerifiedDemo: z.boolean(),
  sellerMemberSince: z.string().min(1),
  sellerResponseWindow: z.string().min(1),
  gallery: z.array(productGalleryItemSchema).min(1),
  similarListings: z.array(productListingDtoSchema),
});

export type ProductDetailDto = z.infer<typeof productDetailDtoSchema>;

export const paginatedProductsResponseSchema = z.object({
  items: z.array(productListingDtoSchema),
  total: z.number().int().nonnegative(),
  page: z.number().int().positive(),
  pageSize: z.number().int().positive(),
  totalPages: z.number().int().positive(),
});

export type PaginatedProductsResponse = z.infer<typeof paginatedProductsResponseSchema>;

export const demoActionReceiptSchema = z.object({
  referenceId: z.string().min(1),
  status: z.enum(['enregistre_demo', 'envoye_demo']),
  receivedAt: z.string().min(1),
});

export type DemoActionReceipt = z.infer<typeof demoActionReceiptSchema>;

export const veterinarianSummaryDtoSchema = z.object({
  id: z.string().min(1),
  displayName: z.string().min(1),
  title: z.string().min(1),
  specialties: z.array(z.string().min(1)).min(1),
  commune: z.string().min(1),
  department: z.enum(['Atlantique', 'Zou', 'Collines']),
  interventionRadiusLabel: z.string().min(1),
  verified: z.boolean(),
  verificationLabel: z.string().min(1),
  availabilityStatus: z.enum(['disponible', 'sur_rendez_vous', 'indisponible']),
  availabilityLabel: z.string().min(1),
  nextSlotLabel: z.string().min(1),
  isDemoFixture: z.literal(true),
});

export type VeterinarianSummaryDto = z.infer<typeof veterinarianSummaryDtoSchema>;
