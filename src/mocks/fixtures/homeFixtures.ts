import {
  MOCK_PRODUCTS,
  toProductListingSummary,
} from '@/mocks/fixtures/productsFixtures';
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

export const MOCK_FEATURED_VETS: VeterinarianSummaryDto[] = [
  {
    id: 'vet-demo-001',
    displayName: 'Dr. Nadège H. (Profil démo)',
    title: 'Docteure vétérinaire · Ruminants & prophylaxie',
    specialties: ['Bovins Borgou', 'Ovins & caprins', 'Vaccination'],
    commune: 'Bohicon',
    department: 'Zou',
    interventionRadiusLabel: 'Bohicon, Abomey et communes voisines',
    verified: true,
    verificationLabel: 'Habilitation vérifiée (démo)',
    availabilityStatus: 'disponible',
    availabilityLabel: 'Créneaux ouverts',
    nextSlotLabel: 'Demain · 08h30',
    isDemoFixture: true,
  },
  {
    id: 'vet-demo-002',
    displayName: 'Dr. Sènan A. (Profil démo)',
    title: 'Vétérinaire praticien · Aviculture & élevage porcin',
    specialties: ['Aviculture', 'Porcins', 'Suivi sanitaire de lot'],
    commune: 'Abomey-Calavi',
    department: 'Atlantique',
    interventionRadiusLabel: 'Abomey-Calavi, Allada, Ouidah',
    verified: true,
    verificationLabel: 'Habilitation vérifiée (démo)',
    availabilityStatus: 'sur_rendez_vous',
    availabilityLabel: 'Sur rendez-vous',
    nextSlotLabel: 'Jeudi · 14h00',
    isDemoFixture: true,
  },
  {
    id: 'vet-demo-003',
    displayName: 'Koffi D. (Profil démo)',
    title: 'Technicien supérieur en santé animale',
    specialties: ['Déparasitage', 'Petits ruminants', 'Conseil élevage'],
    commune: 'Dassa-Zoumè',
    department: 'Collines',
    interventionRadiusLabel: 'Dassa-Zoumè, Glazoué, Savalou',
    verified: true,
    verificationLabel: 'Dossier vérifié (démo)',
    availabilityStatus: 'disponible',
    availabilityLabel: 'Créneaux ouverts',
    nextSlotLabel: 'Demain · 10h00',
    isDemoFixture: true,
  },
];
