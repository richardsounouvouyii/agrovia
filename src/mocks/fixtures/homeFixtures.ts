import {
  MOCK_PRODUCTS,
  toProductListingSummary,
} from '@/mocks/fixtures/productsFixtures';
import {
  getVeterinarians,
  toVeterinarianSummary,
} from '@/mocks/veterinaryStore';
import type { ProductListingDto, VeterinarianSummaryDto } from '@/types/domain';

/**
 * Annonces récentes affichées sur la page d'accueil : dérivées de la source unique MOCK_PRODUCTS
 * (exclusion des lots épuisés pour la vitrine d'accueil).
 */
export const MOCK_RECENT_LISTINGS: ProductListingDto[] = MOCK_PRODUCTS.filter(
  (item) => item.availableQuantity > 0,
)
  .slice(0, 6)
  .map(toProductListingSummary);

export const MOCK_FEATURED_VETS: VeterinarianSummaryDto[] = getVeterinarians()
  .filter((vet) => vet.verified)
  .slice(0, 3)
  .map(toVeterinarianSummary);
