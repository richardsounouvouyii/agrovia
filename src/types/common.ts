export type OpaqueId = string;

/** Montant entier exprimé en francs CFA (XOF). Aucun nombre flottant pour les prix. */
export type AmountXof = number;

export type ProductUnit = 'kg' | 'sac' | 'botte' | 'tonne';

export type ListingCategory =
  | 'fourrage_legumineuses'
  | 'tiges_cereales'
  | 'sous_produits'
  | 'fumier_composte'
  | 'fumier_brut';

export type ValidationStatus = 'verifie' | 'non_verifie' | 'en_attente';

export type AvailabilityStatus = 'disponible' | 'sur_rendez_vous' | 'indisponible';

export interface ApiEnvelope<T> {
  data: T;
  meta: {
    source: 'mock' | 'api';
    timestamp: string;
  };
}

