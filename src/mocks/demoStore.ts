import { BRAND } from '@/app/brand';
import { calculateOrderBreakdown } from '@/features/marketplace/utils/pricing';
import { formatQuantity } from '@/lib/format';
import {
  MOCK_PRODUCTS,
  type StoredProductFixture,
} from '@/mocks/fixtures/productsFixtures';
import type { ListingCategory, ProductUnit } from '@/types/common';
import type { ProductImageKey } from '@/types/domain';
import type {
  DemoPaymentChannel,
  DeliveryMethod,
  FinanceMovement,
  FinanceSummaryDto,
  ListingLifecycleStatus,
  OrderDto,
  SellerListingDto,
} from '@/types/orders';

const CATEGORY_META: Record<
  ListingCategory,
  {
    label: string;
    pillar: 'fourrage' | 'fumier';
    manureType?: 'composte' | 'brut';
    defaultImage: ProductImageKey;
  }
> = {
  fourrage_legumineuses: {
    label: 'Fourrage · Légumineuses',
    pillar: 'fourrage',
    defaultImage: 'fanes_arachide',
  },
  tiges_cereales: {
    label: 'Fourrage · Céréales',
    pillar: 'fourrage',
    defaultImage: 'tiges_mais',
  },
  sous_produits: {
    label: 'Sous-produits agricoles',
    pillar: 'fourrage',
    defaultImage: 'sous_produits',
  },
  fumier_composte: {
    label: 'Fumier composté',
    pillar: 'fumier',
    manureType: 'composte',
    defaultImage: 'compost_vrac',
  },
  fumier_brut: {
    label: 'Fumier brut',
    pillar: 'fumier',
    manureType: 'brut',
    defaultImage: 'fumier_brut_parc',
  },
};

function createInitialProducts(): StoredProductFixture[] {
  return MOCK_PRODUCTS.map((item) => ({
    ...item,
    gallery: item.gallery.map((g) => ({ ...g })),
  }));
}

function createInitialSellerListings(): SellerListingDto[] {
  return [
    {
      id: 'lot-fane-001',
      title: "Fanes d'arachide séchées au soleil",
      category: 'fourrage_legumineuses',
      categoryLabel: 'Fourrage · Légumineuses',
      pillar: 'fourrage',
      priceXof: 1200,
      unit: 'botte',
      unitWeightHint: 'Environ 7 à 8 kg par botte liée',
      availableQuantity: 85,
      commune: 'Bohicon',
      department: 'Zou',
      description:
        "Fanes d'arachide récoltées en fin de cycle et séchées à plat sur nattes tressées.",
      deliveryAvailable: true,
      lifecycleStatus: 'disponible',
      validationStatus: 'verifie',
      validationNote: 'Lot contrôlé visuellement (démo)',
      validationProofSummary: 'Contrôle visuel de séchage (démo).',
      hasOptionalAudioNoteDemo: false,
      imageKey: 'fanes_arachide',
      imageAlt: "Bottes de fanes d'arachide séchées",
      publishedAt: '2026-12-06',
      ownerDisplayName: 'Kossi & Aminata (Démo)',
      isDemoFixture: true,
    },
    {
      id: 'lot-comp-002',
      title: 'Fumier bovin composté et tamisé (sacs 50 kg)',
      category: 'fumier_composte',
      categoryLabel: 'Fumier composté',
      pillar: 'fumier',
      manureType: 'composte',
      priceXof: 3500,
      unit: 'sac',
      unitWeightHint: 'Sac tissé d’environ 50 kg',
      availableQuantity: 42,
      commune: 'Allada',
      department: 'Atlantique',
      description:
        'Fumier bovin composté durant trois mois avec retournements réguliers et tamisage grossier.',
      deliveryAvailable: true,
      lifecycleStatus: 'disponible',
      validationStatus: 'verifie',
      validationNote: 'Compostage déclaré et vérifié (démo)',
      validationProofSummary: 'Fiche de suivi de retournement 90 jours (démo).',
      hasOptionalAudioNoteDemo: true,
      imageKey: 'compost_vrac',
      imageAlt: 'Compost organique mûr',
      publishedAt: '2026-12-05',
      ownerDisplayName: 'Kossi & Aminata (Démo)',
      isDemoFixture: true,
    },
    {
      id: 'lot-draft-401',
      title: 'Brouillon · Tiges de sorgho liées après battage',
      category: 'tiges_cereales',
      categoryLabel: 'Fourrage · Céréales',
      pillar: 'fourrage',
      priceXof: 1000,
      unit: 'botte',
      unitWeightHint: 'Botte de 8 kg',
      availableQuantity: 30,
      commune: 'Bohicon',
      department: 'Zou',
      description: 'Lot en préparation avant publication sur le marché public.',
      deliveryAvailable: false,
      lifecycleStatus: 'brouillon',
      validationStatus: 'non_verifie',
      validationNote: 'Non vérifié — brouillon local',
      validationProofSummary: null,
      hasOptionalAudioNoteDemo: false,
      imageKey: 'tiges_mais',
      imageAlt: 'Fagots de tiges céréalières',
      publishedAt: '2026-12-09',
      ownerDisplayName: 'Kossi & Aminata (Démo)',
      isDemoFixture: true,
    },
    {
      id: 'lot-pause-402',
      title: 'Fumier brut de caprins (en pause temporaire)',
      category: 'fumier_brut',
      categoryLabel: 'Fumier brut',
      pillar: 'fumier',
      manureType: 'brut',
      priceXof: 1700,
      unit: 'sac',
      unitWeightHint: 'Sac de 40 kg non composté',
      availableQuantity: 18,
      commune: 'Abomey',
      department: 'Zou',
      description:
        'Fumier brut issu d’un parc caprin, mis en pause le temps de la mise en sacs.',
      deliveryAvailable: true,
      lifecycleStatus: 'en_pause',
      validationStatus: 'non_verifie',
      validationNote: 'Fumier brut non vérifié — compostage conseillé avant usage',
      validationProofSummary: null,
      hasOptionalAudioNoteDemo: false,
      imageKey: 'fumier_brut_parc',
      imageAlt: 'Fumier brut en sacs',
      publishedAt: '2026-12-02',
      ownerDisplayName: 'Kossi & Aminata (Démo)',
      isDemoFixture: true,
    },
  ];
}

function createInitialOrders(): OrderDto[] {
  const b1 = calculateOrderBreakdown(3500, 10);
  const b2 = calculateOrderBreakdown(1200, 20);
  const b3 = calculateOrderBreakdown(160, 100);
  const b4 = calculateOrderBreakdown(1800, 8);

  return [
    {
      id: 'CMD-DEMO-401',
      productId: 'lot-comp-002',
      productTitle: 'Fumier bovin composté et tamisé (sacs 50 kg)',
      productImageKey: 'compost_vrac',
      categoryLabel: 'Fumier composté',
      commune: 'Allada',
      department: 'Atlantique',
      quantity: 10,
      unit: 'sac',
      unitPriceXof: b1.unitPriceXof,
      subtotalXof: b1.subtotalXof,
      commissionRatePercent: b1.commissionRatePercent,
      serviceFeeXof: b1.serviceFeeXof,
      totalXof: b1.totalEstimatedXof,
      sellerNetPayoutXof: b1.subtotalXof,
      deliveryMethod: 'livraison',
      deliveryAddressNote: 'Parcelle maraîchère axe Allada — Attogon (texte démo)',
      buyerDisplayName: 'Kossi & Aminata (Démo)',
      sellerDisplayName: 'Ferme fictive Houédo (Démo)',
      perspective: 'achat',
      orderStatus: 'prete_ou_en_livraison',
      paymentStatus: 'paiement_simule_valide',
      deliveryStatus: 'en_livraison',
      paymentChannel: 'mobile_money_mtn_demo',
      claimNote: null,
      review: null,
      createdAt: '2026-12-08',
      updatedAt: '2026-12-09',
      isDemoSimulation: true,
    },
    {
      id: 'CMD-DEMO-402',
      productId: 'lot-fane-001',
      productTitle: "Fanes d'arachide séchées au soleil",
      productImageKey: 'fanes_arachide',
      categoryLabel: 'Fourrage · Légumineuses',
      commune: 'Bohicon',
      department: 'Zou',
      quantity: 20,
      unit: 'botte',
      unitPriceXof: b2.unitPriceXof,
      subtotalXof: b2.subtotalXof,
      commissionRatePercent: b2.commissionRatePercent,
      serviceFeeXof: b2.serviceFeeXof,
      totalXof: b2.totalEstimatedXof,
      sellerNetPayoutXof: b2.subtotalXof,
      deliveryMethod: 'retrait',
      deliveryAddressNote: 'Retrait sur exploitation · Saclo (Bohicon)',
      buyerDisplayName: 'Parc fictif Abomey (Démo)',
      sellerDisplayName: 'Kossi & Aminata (Démo)',
      perspective: 'vente',
      orderStatus: 'creee',
      paymentStatus: 'paiement_simule_valide',
      deliveryStatus: 'non_demarree',
      paymentChannel: 'mobile_money_moov_demo',
      claimNote: null,
      review: null,
      createdAt: '2026-12-09',
      updatedAt: '2026-12-09',
      isDemoSimulation: true,
    },
    {
      id: 'CMD-DEMO-403',
      productId: 'lot-son-007',
      productTitle: 'Son de maïs sec issu de moulin villageois',
      productImageKey: 'sous_produits',
      categoryLabel: 'Sous-produits agricoles',
      commune: 'Ouidah',
      department: 'Atlantique',
      quantity: 100,
      unit: 'kg',
      unitPriceXof: b3.unitPriceXof,
      subtotalXof: b3.subtotalXof,
      commissionRatePercent: b3.commissionRatePercent,
      serviceFeeXof: b3.serviceFeeXof,
      totalXof: b3.totalEstimatedXof,
      sellerNetPayoutXof: b3.subtotalXof,
      deliveryMethod: 'retrait',
      deliveryAddressNote: 'Moulin villageois Pahou (Ouidah)',
      buyerDisplayName: 'Kossi & Aminata (Démo)',
      sellerDisplayName: 'Moulin fictif Pahou (Démo)',
      perspective: 'achat',
      orderStatus: 'cloturee',
      paymentStatus: 'reversement_simule',
      deliveryStatus: 'remise_confirmee',
      paymentChannel: 'mobile_money_mtn_demo',
      claimNote: null,
      review: {
        rating: 5,
        comment: 'Son propre et bien pesé au retrait (avis démo).',
        createdAt: '2026-12-07',
      },
      createdAt: '2026-12-05',
      updatedAt: '2026-12-07',
      isDemoSimulation: true,
    },
    {
      id: 'CMD-DEMO-404',
      productId: 'lot-brut-004',
      productTitle: 'Fumier brut de petits ruminants en sacs',
      productImageKey: 'fumier_brut_parc',
      categoryLabel: 'Fumier brut',
      commune: 'Abomey-Calavi',
      department: 'Atlantique',
      quantity: 8,
      unit: 'sac',
      unitPriceXof: b4.unitPriceXof,
      subtotalXof: b4.subtotalXof,
      commissionRatePercent: b4.commissionRatePercent,
      serviceFeeXof: b4.serviceFeeXof,
      totalXof: b4.totalEstimatedXof,
      sellerNetPayoutXof: b4.subtotalXof,
      deliveryMethod: 'retrait',
      deliveryAddressNote: 'Retrait annulé avant enlèvement (Zinvié)',
      buyerDisplayName: 'Groupement fictif Calavi (Démo)',
      sellerDisplayName: 'Kossi & Aminata (Démo)',
      perspective: 'vente',
      orderStatus: 'annulee',
      paymentStatus: 'remboursement_simule',
      deliveryStatus: 'annulee',
      paymentChannel: 'mobile_money_mtn_demo',
      claimNote: null,
      review: null,
      createdAt: '2026-12-03',
      updatedAt: '2026-12-04',
      isDemoSimulation: true,
    },
  ];
}

let catalogProducts: StoredProductFixture[] = createInitialProducts();
let sellerListings: SellerListingDto[] = createInitialSellerListings();
let demoOrders: OrderDto[] = createInitialOrders();

export function resetDemoStore(): void {
  catalogProducts = createInitialProducts();
  sellerListings = createInitialSellerListings();
  demoOrders = createInitialOrders();
}

export function getCatalogProducts(): StoredProductFixture[] {
  return catalogProducts;
}

export function getSellerListings(): SellerListingDto[] {
  return sellerListings;
}

export function getDemoOrders(): OrderDto[] {
  return demoOrders;
}

export interface UpsertSellerListingPayload {
  id?: string;
  title: string;
  category: ListingCategory;
  priceXof: number;
  unit: ProductUnit;
  unitWeightHint?: string;
  availableQuantity: number;
  commune: string;
  description: string;
  deliveryAvailable: boolean;
  lifecycleStatus: ListingLifecycleStatus;
  validationProofSummary?: string;
  hasOptionalAudioNoteDemo?: boolean;
  imageKey?: ProductImageKey;
  ownerDisplayName?: string;
}

export function upsertSellerListing(payload: UpsertSellerListingPayload): SellerListingDto {
  const meta = CATEGORY_META[payload.category];
  const communeEntry =
    BRAND.pilotCommunes.find((c) => c.name === payload.commune) ?? BRAND.pilotCommunes[0];
  const safeQty = Math.max(0, Math.floor(payload.availableQuantity));
  const safePrice = Math.max(0, Math.round(payload.priceXof));
  const resolvedLifecycle: ListingLifecycleStatus =
    payload.lifecycleStatus === 'disponible' && safeQty === 0
      ? 'epuise'
      : payload.lifecycleStatus;

  const hasProof = Boolean(payload.validationProofSummary?.trim());
  const validationStatus =
    payload.category === 'fumier_composte' && hasProof ? 'en_attente' : 'non_verifie';
  const validationNote =
    payload.category === 'fumier_brut'
      ? 'Fumier brut non vérifié — compostage conseillé avant usage'
      : validationStatus === 'en_attente'
        ? 'Preuve déclarée · validation documentaire en attente'
        : 'Non vérifié — inspection sur place recommandée';

  const id = payload.id ?? `lot-user-${Date.now()}`;
  const imageKey = payload.imageKey ?? meta.defaultImage;
  const today = new Date().toISOString().slice(0, 10);

  const listing: SellerListingDto = {
    id,
    title: payload.title.trim(),
    category: payload.category,
    categoryLabel: meta.label,
    pillar: meta.pillar,
    manureType: meta.manureType,
    priceXof: safePrice,
    unit: payload.unit,
    unitWeightHint: payload.unitWeightHint?.trim() || undefined,
    availableQuantity: safeQty,
    commune: communeEntry.name,
    department: communeEntry.department,
    description: payload.description.trim(),
    deliveryAvailable: payload.deliveryAvailable,
    lifecycleStatus: resolvedLifecycle,
    validationStatus,
    validationNote,
    validationProofSummary: hasProof ? payload.validationProofSummary!.trim() : null,
    hasOptionalAudioNoteDemo: Boolean(payload.hasOptionalAudioNoteDemo),
    imageKey,
    imageAlt: payload.title.trim(),
    publishedAt: today,
    ownerDisplayName: payload.ownerDisplayName?.trim() || 'Kossi & Aminata (Démo)',
    isDemoFixture: true,
  };

  const existingIdx = sellerListings.findIndex((item) => item.id === id);
  if (existingIdx >= 0) {
    sellerListings = sellerListings.map((item) => (item.id === id ? listing : item));
  } else {
    sellerListings = [listing, ...sellerListings];
  }

  // Synchronise avec le catalogue public si l'annonce est disponible ou épuisée
  syncListingToPublicCatalog(listing);

  return listing;
}

function syncListingToPublicCatalog(listing: SellerListingDto): void {
  const shouldAppearPublicly =
    listing.lifecycleStatus === 'disponible' || listing.lifecycleStatus === 'epuise';

  if (!shouldAppearPublicly) {
    catalogProducts = catalogProducts.filter((item) => item.id !== listing.id);
    return;
  }

  const publicEntry: StoredProductFixture = {
    id: listing.id,
    title: listing.title,
    category: listing.category,
    categoryLabel: listing.categoryLabel,
    pillar: listing.pillar,
    manureType: listing.manureType,
    priceXof: listing.priceXof,
    unit: listing.unit,
    unitWeightHint: listing.unitWeightHint,
    availableQuantity: listing.availableQuantity,
    commune: listing.commune,
    department: listing.department,
    villageHint: `${listing.commune} (adresse textuelle communiquée après confirmation)`,
    sellerDisplayName: listing.ownerDisplayName,
    sellerRoleLabel: 'Compte démo',
    validationStatus: listing.validationStatus,
    validationNote: listing.validationNote,
    validationProofSummary: listing.validationProofSummary,
    deliveryAvailable: listing.deliveryAvailable,
    imageKey: listing.imageKey,
    imageAlt: listing.imageAlt,
    publishedAt: listing.publishedAt,
    description: listing.description,
    storageCondition: 'Déclaré par le vendeur en mode démonstration.',
    harvestOrPrepPeriod: `Mis à jour le ${listing.publishedAt}`,
    recommendedUsage:
      listing.category === 'fumier_brut'
        ? 'À composter avant épandage sur cultures sensibles.'
        : 'Selon les pratiques agricoles locales de la zone pilote.',
    pickupInstructions: 'Retrait sur exploitation selon rendez-vous convenu.',
    deliveryNotes: listing.deliveryAvailable
      ? 'Livraison locale possible sur devis transporteur.'
      : 'Retrait direct sur exploitation uniquement.',
    sellerVerifiedDemo: true,
    sellerMemberSince: 'Pilote 2026 (démo)',
    sellerResponseWindow: 'Répond sous 24 h (démo)',
    gallery: [
      {
        imageKey: listing.imageKey,
        alt: listing.imageAlt,
        caption: listing.title,
      },
    ],
    isDemoFixture: true,
  };

  const exists = catalogProducts.some((item) => item.id === listing.id);
  if (exists) {
    catalogProducts = catalogProducts.map((item) =>
      item.id === listing.id ? { ...item, ...publicEntry } : item,
    );
  } else {
    catalogProducts = [publicEntry, ...catalogProducts];
  }
}

export function patchSellerListing(
  id: string,
  patch: { lifecycleStatus?: ListingLifecycleStatus; availableQuantity?: number; priceXof?: number },
): SellerListingDto | null {
  const existing = sellerListings.find((item) => item.id === id);
  if (!existing) return null;

  const nextQty =
    patch.availableQuantity !== undefined
      ? Math.max(0, Math.floor(patch.availableQuantity))
      : existing.availableQuantity;
  const nextPrice =
    patch.priceXof !== undefined ? Math.max(0, Math.round(patch.priceXof)) : existing.priceXof;

  let nextStatus = patch.lifecycleStatus ?? existing.lifecycleStatus;
  if (nextQty === 0 && nextStatus === 'disponible') {
    nextStatus = 'epuise';
  } else if (nextQty > 0 && nextStatus === 'epuise' && patch.lifecycleStatus === undefined) {
    nextStatus = 'disponible';
  }

  const updated: SellerListingDto = {
    ...existing,
    availableQuantity: nextQty,
    priceXof: nextPrice,
    lifecycleStatus: nextStatus,
  };

  sellerListings = sellerListings.map((item) => (item.id === id ? updated : item));
  syncListingToPublicCatalog(updated);
  return updated;
}

export interface CreateDemoOrderPayload {
  productId: string;
  quantity: number;
  deliveryMethod: DeliveryMethod;
  deliveryAddressNote?: string;
  buyerDisplayName?: string;
}

export function createDemoOrder(
  payload: CreateDemoOrderPayload,
): { ok: true; order: OrderDto } | { ok: false; status: number; code: string; message: string } {
  const product = catalogProducts.find((item) => item.id === payload.productId);
  if (!product) {
    return { ok: false, status: 404, code: 'PRODUCT_NOT_FOUND', message: 'Annonce introuvable.' };
  }

  const qty = Math.floor(payload.quantity);
  if (!Number.isInteger(qty) || qty < 1) {
    return {
      ok: false,
      status: 400,
      code: 'INVALID_QUANTITY',
      message: 'La quantité doit être un entier supérieur ou égal à 1.',
    };
  }

  if (product.availableQuantity === 0 || qty > product.availableQuantity) {
    return {
      ok: false,
      status: 409,
      code: 'INSUFFICIENT_STOCK',
      message: `Stock insuffisant : maximum disponible ${product.availableQuantity}.`,
    };
  }

  if (payload.deliveryMethod === 'livraison' && !product.deliveryAvailable) {
    return {
      ok: false,
      status: 400,
      code: 'DELIVERY_UNAVAILABLE',
      message: 'La livraison locale n’est pas proposée sur ce lot.',
    };
  }

  const breakdown = calculateOrderBreakdown(product.priceXof, qty);
  const today = new Date().toISOString().slice(0, 10);
  const orderId = `CMD-DEMO-${Math.floor(500 + Math.random() * 499)}`;

  const order: OrderDto = {
    id: orderId,
    productId: product.id,
    productTitle: product.title,
    productImageKey: product.imageKey,
    categoryLabel: product.categoryLabel,
    commune: product.commune,
    department: product.department,
    quantity: qty,
    unit: product.unit,
    unitPriceXof: breakdown.unitPriceXof,
    subtotalXof: breakdown.subtotalXof,
    commissionRatePercent: breakdown.commissionRatePercent,
    serviceFeeXof: breakdown.serviceFeeXof,
    totalXof: breakdown.totalEstimatedXof,
    sellerNetPayoutXof: breakdown.subtotalXof,
    deliveryMethod: payload.deliveryMethod,
    deliveryAddressNote:
      payload.deliveryAddressNote?.trim() ||
      (payload.deliveryMethod === 'retrait'
        ? `Retrait sur exploitation · ${product.commune}`
        : `Livraison demandée · ${product.commune} (devis transport séparé)`),
    buyerDisplayName: payload.buyerDisplayName?.trim() || 'Kossi & Aminata (Démo)',
    sellerDisplayName: product.sellerDisplayName,
    perspective: 'achat',
    orderStatus: 'creee',
    paymentStatus: 'en_attente_simulation',
    deliveryStatus: 'non_demarree',
    paymentChannel: null,
    claimNote: null,
    review: null,
    createdAt: today,
    updatedAt: today,
    isDemoSimulation: true,
  };

  // Décrémentation atomique du stock dans le store démo
  const remainingStock = product.availableQuantity - qty;
  catalogProducts = catalogProducts.map((item) =>
    item.id === product.id ? { ...item, availableQuantity: remainingStock } : item,
  );
  sellerListings = sellerListings.map((item) =>
    item.id === product.id
      ? {
          ...item,
          availableQuantity: remainingStock,
          lifecycleStatus: remainingStock === 0 ? 'epuise' : item.lifecycleStatus,
        }
      : item,
  );

  demoOrders = [order, ...demoOrders];
  return { ok: true, order };
}

export type OrderActionPayload =
  | { action: 'simulate_payment'; channel: DemoPaymentChannel }
  | { action: 'seller_confirm' }
  | { action: 'seller_prepare' }
  | { action: 'seller_ready_or_dispatch' }
  | { action: 'buyer_confirm_receipt' }
  | { action: 'cancel_order' }
  | { action: 'open_claim'; claimNote: string }
  | { action: 'submit_review'; rating: number; comment: string };

export function applyOrderAction(
  orderId: string,
  payload: OrderActionPayload,
): { ok: true; order: OrderDto } | { ok: false; status: number; code: string; message: string } {
  const existing = demoOrders.find((item) => item.id === orderId);
  if (!existing) {
    return { ok: false, status: 404, code: 'ORDER_NOT_FOUND', message: 'Commande introuvable.' };
  }

  const today = new Date().toISOString().slice(0, 10);
  let next: OrderDto = { ...existing, updatedAt: today };

  switch (payload.action) {
    case 'simulate_payment': {
      if (
        existing.paymentStatus !== 'en_attente_simulation' ||
        existing.orderStatus === 'annulee'
      ) {
        return {
          ok: false,
          status: 409,
          code: 'INVALID_TRANSITION',
          message: 'Le paiement simulé ne peut plus être déclenché pour ce statut.',
        };
      }
      next = {
        ...next,
        paymentStatus: 'paiement_simule_valide',
        paymentChannel: payload.channel,
      };
      break;
    }
    case 'seller_confirm': {
      if (existing.orderStatus !== 'creee') {
        return {
          ok: false,
          status: 409,
          code: 'INVALID_TRANSITION',
          message: 'Seule une commande nouvellement créée peut être confirmée.',
        };
      }
      next = { ...next, orderStatus: 'confirmee_vendeur' };
      break;
    }
    case 'seller_prepare': {
      if (existing.orderStatus !== 'confirmee_vendeur') {
        return {
          ok: false,
          status: 409,
          code: 'INVALID_TRANSITION',
          message: 'La commande doit d’abord être confirmée par le vendeur.',
        };
      }
      next = { ...next, orderStatus: 'en_preparation' };
      break;
    }
    case 'seller_ready_or_dispatch': {
      if (
        existing.orderStatus !== 'en_preparation' &&
        existing.orderStatus !== 'confirmee_vendeur'
      ) {
        return {
          ok: false,
          status: 409,
          code: 'INVALID_TRANSITION',
          message: 'La commande doit être confirmée ou en préparation.',
        };
      }
      next = {
        ...next,
        orderStatus: 'prete_ou_en_livraison',
        deliveryStatus: existing.deliveryMethod === 'livraison' ? 'en_livraison' : 'pret_retrait',
      };
      break;
    }
    case 'buyer_confirm_receipt': {
      if (existing.orderStatus !== 'prete_ou_en_livraison') {
        return {
          ok: false,
          status: 409,
          code: 'INVALID_TRANSITION',
          message: 'La réception ne peut être confirmée qu’une fois le lot prêt ou en livraison.',
        };
      }
      next = {
        ...next,
        orderStatus: 'recue',
        deliveryStatus: 'remise_confirmee',
        paymentStatus:
          existing.paymentStatus === 'paiement_simule_valide'
            ? 'reversement_simule'
            : existing.paymentStatus,
      };
      break;
    }
    case 'cancel_order': {
      if (existing.orderStatus !== 'creee' && existing.orderStatus !== 'confirmee_vendeur') {
        return {
          ok: false,
          status: 409,
          code: 'INVALID_TRANSITION',
          message: 'L’annulation directe n’est plus autorisée à cette étape.',
        };
      }
      // Restaure le stock démo lors d'une annulation
      catalogProducts = catalogProducts.map((item) =>
        item.id === existing.productId
          ? { ...item, availableQuantity: item.availableQuantity + existing.quantity }
          : item,
      );
      sellerListings = sellerListings.map((item) =>
        item.id === existing.productId
          ? {
              ...item,
              availableQuantity: item.availableQuantity + existing.quantity,
              lifecycleStatus: item.lifecycleStatus === 'epuise' ? 'disponible' : item.lifecycleStatus,
            }
          : item,
      );
      next = {
        ...next,
        orderStatus: 'annulee',
        deliveryStatus: 'annulee',
        paymentStatus:
          existing.paymentStatus === 'paiement_simule_valide'
            ? 'remboursement_simule'
            : existing.paymentStatus,
      };
      break;
    }
    case 'open_claim': {
      if (existing.orderStatus === 'annulee' || existing.orderStatus === 'cloturee') {
        return {
          ok: false,
          status: 409,
          code: 'INVALID_TRANSITION',
          message: 'Impossible d’ouvrir une réclamation sur une commande clôturée ou annulée.',
        };
      }
      next = {
        ...next,
        orderStatus: 'litige',
        claimNote: payload.claimNote.trim(),
      };
      break;
    }
    case 'submit_review': {
      if (existing.orderStatus !== 'recue' && existing.orderStatus !== 'cloturee') {
        return {
          ok: false,
          status: 409,
          code: 'INVALID_TRANSITION',
          message: 'Un avis peut uniquement être déposé après confirmation de réception.',
        };
      }
      next = {
        ...next,
        orderStatus: 'cloturee',
        review: {
          rating: payload.rating,
          comment: payload.comment.trim(),
          createdAt: today,
        },
      };
      break;
    }
  }

  demoOrders = demoOrders.map((item) => (item.id === orderId ? next : item));
  return { ok: true, order: next };
}

export function buildFinanceSummary(): FinanceSummaryDto {
  let grossVolumeXof = 0;
  let totalCommissionsXof = 0;
  let totalPayoutsXof = 0;
  let totalRefundsXof = 0;
  const movements: FinanceMovement[] = [];

  for (const order of demoOrders) {
    if (order.paymentStatus === 'en_attente_simulation') {
      continue;
    }

    if (order.paymentStatus === 'remboursement_simule') {
      totalRefundsXof += order.totalXof;
      movements.push({
        id: `mvt-ref-${order.id}`,
        orderId: order.id,
        date: order.updatedAt,
        label: `Remboursement simulé · ${order.productTitle}`,
        type: 'remboursement_simule',
        amountXof: -order.totalXof,
        statusLabel: 'Remboursé (démo)',
      });
      continue;
    }

    grossVolumeXof += order.totalXof;
    totalCommissionsXof += order.serviceFeeXof;

    movements.push({
      id: `mvt-pay-${order.id}`,
      orderId: order.id,
      date: order.createdAt,
      label: `Paiement simulé · ${order.productTitle} (${formatQuantity(order.quantity, order.unit)})`,
      type: 'paiement_simule',
      amountXof: order.totalXof,
      statusLabel: 'Simulation validée',
    });

    movements.push({
      id: `mvt-fee-${order.id}`,
      orderId: order.id,
      date: order.createdAt,
      label: `Commission plateforme (${order.commissionRatePercent} % fixture) · ${order.id}`,
      type: 'commission_simulee',
      amountXof: order.serviceFeeXof,
      statusLabel: 'Fixture 5 %',
    });

    if (order.paymentStatus === 'reversement_simule') {
      totalPayoutsXof += order.sellerNetPayoutXof;
      movements.push({
        id: `mvt-out-${order.id}`,
        orderId: order.id,
        date: order.updatedAt,
        label: `Reversement vendeur simulé · ${order.sellerDisplayName}`,
        type: 'reversement_simule',
        amountXof: order.sellerNetPayoutXof,
        statusLabel: 'Reversé (démo)',
      });
    }
  }

  return {
    commissionRateFixturePercent: BRAND.projectObjectives.commissionRateFixturePercent,
    grossVolumeXof,
    totalCommissionsXof,
    totalPayoutsXof,
    totalRefundsXof,
    movements,
    isDemoSimulation: true,
  };
}
