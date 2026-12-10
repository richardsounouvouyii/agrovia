import { z } from 'zod';
import {
  listingCategorySchema,
  productImageKeySchema,
  productUnitSchema,
} from '@/types/domain';

export const listingFormSchema = z.object({
  title: z
    .string()
    .trim()
    .min(6, 'Le titre doit comporter au moins 6 caractères.')
    .max(110, 'Maximum 110 caractères.'),
  category: listingCategorySchema,
  description: z
    .string()
    .trim()
    .min(15, 'Décrivez le lot (qualité, séchage, conditionnement — min. 15 caractères).')
    .max(800, 'Maximum 800 caractères.'),
  availableQuantity: z.coerce
    .number({ invalid_type_error: 'Indiquez un nombre entier.' })
    .int('La quantité doit être un entier.')
    .min(0, 'La quantité ne peut pas être négative.')
    .max(100000, 'Quantité maximale dépassée.'),
  unit: productUnitSchema,
  unitWeightHint: z.string().trim().max(80, 'Maximum 80 caractères.').optional(),
  priceXof: z.coerce
    .number({ invalid_type_error: 'Indiquez un prix entier en FCFA.' })
    .int('Le prix en FCFA doit être un nombre entier.')
    .min(50, 'Le prix unitaire minimal est de 50 FCFA.')
    .max(5000000, 'Prix unitaire trop élevé.'),
  commune: z.string().min(1, 'Veuillez choisir une commune.'),
  deliveryAvailable: z.boolean(),
  validationProofSummary: z
    .string()
    .trim()
    .max(250, 'Maximum 250 caractères.')
    .optional(),
  hasOptionalAudioNoteDemo: z.boolean(),
  imageKey: productImageKeySchema,
});

export type ListingFormValues = z.infer<typeof listingFormSchema>;
