import { z } from 'zod';

export type MarketplaceSortOption = 'recent' | 'price_asc' | 'price_desc' | 'stock_desc';

export type MarketplaceCategoryFilter =
  | 'tout'
  | 'fourrage'
  | 'fumier'
  | 'fourrage_legumineuses'
  | 'tiges_cereales'
  | 'sous_produits'
  | 'fumier_composte'
  | 'fumier_brut';

export interface MarketplaceFilters {
  q: string;
  categorie: MarketplaceCategoryFilter;
  commune: string;
  department: string;
  minPrice: string;
  maxPrice: string;
  minQty: string;
  deliveryOnly: boolean;
  verifiedOnly: boolean;
  inStockOnly: boolean;
  sort: MarketplaceSortOption;
  page: number;
  pageSize: number;
  simulateError?: boolean;
}

export const CATEGORY_OPTIONS: readonly {
  value: MarketplaceCategoryFilter;
  label: string;
  group?: string;
}[] = [
  { value: 'tout', label: 'Toutes catégories' },
  { value: 'fourrage', label: 'Tous les fourrages & résidus' },
  { value: 'fourrage_legumineuses', label: 'Fanes de légumineuses (arachide, niébé)' },
  { value: 'tiges_cereales', label: 'Tiges & pailles céréalières (maïs, sorgho)' },
  { value: 'sous_produits', label: 'Sous-produits agricoles (son, drêches)' },
  { value: 'fumier', label: 'Tout le fumier & compost' },
  { value: 'fumier_composte', label: 'Fumier composté uniquement' },
  { value: 'fumier_brut', label: 'Fumier brut uniquement' },
] as const;

export const SORT_OPTIONS: readonly { value: MarketplaceSortOption; label: string }[] = [
  { value: 'recent', label: 'Plus récents' },
  { value: 'price_asc', label: 'Prix unitaire croissant' },
  { value: 'price_desc', label: 'Prix unitaire décroissant' },
  { value: 'stock_desc', label: 'Quantité disponible décroissante' },
] as const;

export const reportListingSchema = z.object({
  reason: z.enum(
    [
      'stock_inexact',
      'prix_trompeur',
      'etat_fumier_non_conforme',
      'annonce_doublon',
      'autre',
    ],
    {
      errorMap: () => ({ message: 'Veuillez sélectionner un motif de signalement.' }),
    },
  ),
  details: z
    .string()
    .trim()
    .min(10, 'Veuillez préciser votre signalement (au moins 10 caractères).')
    .max(400, 'Maximum 400 caractères.'),
});

export type ReportListingValues = z.infer<typeof reportListingSchema>;

export const contactSellerSchema = z.object({
  senderName: z
    .string()
    .trim()
    .min(2, 'Veuillez indiquer votre nom ou exploitation.')
    .max(80, 'Maximum 80 caractères.'),
  phone: z
    .string()
    .trim()
    .min(8, 'Indiquez un numéro joignable (+229...).')
    .max(24, 'Format de numéro trop long.'),
  message: z
    .string()
    .trim()
    .min(10, 'Précisez votre besoin (quantité, date souhaitée, commune).')
    .max(500, 'Maximum 500 caractères.'),
});

export type ContactSellerValues = z.infer<typeof contactSellerSchema>;

