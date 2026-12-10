import { BRAND } from '@/app/brand';
import {
  applyOrderAction,
  buildFinanceSummary,
  createDemoOrder,
  getCatalogProducts,
  getDemoOrders,
  getSellerListings,
  patchSellerListing,
  upsertSellerListing,
  type CreateDemoOrderPayload,
  type OrderActionPayload,
  type UpsertSellerListingPayload,
} from '@/mocks/demoStore';
import {
  DEMO_ACCOUNTS,
  DEMO_OTP_CODE,
  MOCK_DASHBOARD_OVERVIEWS,
} from '@/mocks/fixtures/authFixtures';
import {
  addLivestockGroup,
  addLivestockReminder,
  applyVetDecision,
  createCareRequest,
  getCareRequests,
  getLivestockGroups,
  getVeterinarians,
  toggleLivestockReminder,
  toVeterinarianSummary,
  updateVetAgenda,
  type CreateCareRequestPayload,
  type VetDecisionPayload,
} from '@/mocks/veterinaryStore';
import {
  addTransportVehicle,
  applyTransportAction,
  createRelayMandate,
  createSupportTicket,
  createTransportMission,
  getConversations,
  getNotificationsState,
  getRelayWorkspace,
  getSupportTickets,
  getTransportMissions,
  getTransportVehicles,
  logRelayAction,
  markAllNotificationsRead,
  markNotificationRead,
  reportConversation,
  revokeRelayMandate,
  sendConversationMessage,
  updateNotificationPreferences,
  type TransportActionPayload,
} from '@/mocks/operationsStore';
import { toProductListingSummary } from '@/mocks/fixtures/productsFixtures';
import type { DemoUser, UserRole } from '@/types/auth';
import type {
  AttachmentKind,
  NotificationPreferencesDto,
  RelayMandateScope,
  SupportTicketCategory,
  TransportVehicleDto,
} from '@/types/operations';
import type { ListingLifecycleStatus } from '@/types/orders';
import type {
  LivestockSpecies,
  SanitaryReminder,
  VetAvailabilityStatus,
  VetSlotDto,
} from '@/types/veterinary';

export interface MockRequestContext {
  method: string;
  path: string;
  query?: Record<string, string | number | boolean | undefined>;
  body?: unknown;
  signal?: AbortSignal;
}

export class MockHttpError extends Error {
  public readonly status: number;
  public readonly code: string;

  constructor(message: string, status: number, code: string) {
    super(message);
    this.name = 'MockHttpError';
    this.status = status;
    this.code = code;
  }
}

function normalizeText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

function waitWithAbort(ms: number, signal?: AbortSignal): Promise<void> {
  if (ms <= 0) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      signal?.removeEventListener('abort', onAbort);
      resolve();
    }, ms);

    const onAbort = () => {
      clearTimeout(timer);
      reject(new DOMException('Requête annulée', 'AbortError'));
    };

    if (signal) {
      if (signal.aborted) {
        onAbort();
        return;
      }
      signal.addEventListener('abort', onAbort, { once: true });
    }
  });
}

/**
 * Adaptateur mock typé centralisé.
 * Simule les endpoints provisoires (/api/v1/products, /api/v1/products/:id, /api/v1/veterinarians)
 * sans disperser de données fictives dans les composants JSX.
 */
export async function resolveMockEndpoint(
  context: MockRequestContext,
): Promise<unknown> {
  const isTestEnv = import.meta.env.MODE === 'test';
  await waitWithAbort(isTestEnv ? 0 : 120, context.signal);

  if (context.query?.simulateError === true || context.query?.simulateError === '1') {
    throw new MockHttpError(
      'Erreur réseau simulée en mode démonstration.',
      503,
      'SIMULATED_NETWORK_ERROR',
    );
  }

  // GET /products — utilisé par l'accueil (limit) et par le catalogue complet (filtres + tri + pagination)
  if (context.method === 'GET' && context.path === '/products') {
    const liveProducts = getCatalogProducts();
    const isHomePreview = context.query?.view === 'home';
    if (isHomePreview) {
      const pillar = context.query?.pillar;
      const limit = Number(context.query?.limit ?? 6);
      const activeListings = liveProducts
        .filter((item) => item.availableQuantity > 0)
        .map(toProductListingSummary);
      const filtered =
        pillar === 'fourrage' || pillar === 'fumier'
          ? activeListings.filter((item) => item.pillar === pillar)
          : activeListings;

      return {
        items: filtered.slice(0, Number.isFinite(limit) && limit > 0 ? limit : 6),
        total: filtered.length,
      };
    }

    const q = typeof context.query?.q === 'string' ? normalizeText(context.query.q) : '';
    const categorie =
      typeof context.query?.categorie === 'string' ? context.query.categorie : '';
    const pillar = typeof context.query?.pillar === 'string' ? context.query.pillar : '';
    const commune =
      typeof context.query?.commune === 'string' ? normalizeText(context.query.commune) : '';
    const department =
      typeof context.query?.department === 'string'
        ? normalizeText(context.query.department)
        : '';
    const minPrice =
      context.query?.minPrice !== undefined && context.query.minPrice !== ''
        ? Number(context.query.minPrice)
        : undefined;
    const maxPrice =
      context.query?.maxPrice !== undefined && context.query.maxPrice !== ''
        ? Number(context.query.maxPrice)
        : undefined;
    const minQty =
      context.query?.minQty !== undefined && context.query.minQty !== ''
        ? Number(context.query.minQty)
        : undefined;
    const deliveryOnly =
      context.query?.deliveryOnly === true || context.query?.deliveryOnly === 'true';
    const verifiedOnly =
      context.query?.verifiedOnly === true || context.query?.verifiedOnly === 'true';
    const inStockOnly =
      context.query?.inStockOnly === true || context.query?.inStockOnly === 'true';
    const sort = typeof context.query?.sort === 'string' ? context.query.sort : 'recent';

    let results = liveProducts.map(toProductListingSummary);

    if (q) {
      results = results.filter((item) => {
        const haystack = normalizeText(
          `${item.title} ${item.categoryLabel} ${item.commune} ${item.department} ${item.sellerDisplayName}`,
        );
        return haystack.includes(q);
      });
    }

    if (pillar === 'fourrage' || pillar === 'fumier') {
      results = results.filter((item) => item.pillar === pillar);
    }

    if (categorie && categorie !== 'tout') {
      if (categorie === 'fourrage' || categorie === 'fumier') {
        results = results.filter((item) => item.pillar === categorie);
      } else {
        results = results.filter((item) => item.category === categorie);
      }
    }

    if (commune) {
      results = results.filter((item) => normalizeText(item.commune) === commune);
    }

    if (department) {
      results = results.filter((item) => normalizeText(item.department) === department);
    }

    if (minPrice !== undefined && Number.isFinite(minPrice) && minPrice >= 0) {
      results = results.filter((item) => item.priceXof >= minPrice);
    }

    if (maxPrice !== undefined && Number.isFinite(maxPrice) && maxPrice >= 0) {
      results = results.filter((item) => item.priceXof <= maxPrice);
    }

    if (minQty !== undefined && Number.isFinite(minQty) && minQty > 0) {
      results = results.filter((item) => item.availableQuantity >= minQty);
    }

    if (deliveryOnly) {
      results = results.filter((item) => item.deliveryAvailable);
    }

    if (verifiedOnly) {
      results = results.filter((item) => item.validationStatus === 'verifie');
    }

    if (inStockOnly) {
      results = results.filter((item) => item.availableQuantity > 0);
    }

    // Tri stable
    results.sort((a, b) => {
      if (sort === 'price_asc') return a.priceXof - b.priceXof;
      if (sort === 'price_desc') return b.priceXof - a.priceXof;
      if (sort === 'stock_desc') return b.availableQuantity - a.availableQuantity;
      return b.publishedAt.localeCompare(a.publishedAt);
    });

    const pageSizeRaw = Number(context.query?.pageSize ?? 6);
    const pageSize = Number.isFinite(pageSizeRaw) && pageSizeRaw > 0 ? Math.floor(pageSizeRaw) : 6;
    const total = results.length;
    const totalPages = Math.max(1, Math.ceil(total / pageSize));
    const pageRaw = Number(context.query?.page ?? 1);
    const page = Math.min(
      totalPages,
      Number.isFinite(pageRaw) && pageRaw >= 1 ? Math.floor(pageRaw) : 1,
    );

    const startIndex = (page - 1) * pageSize;
    const items = results.slice(startIndex, startIndex + pageSize);

    return {
      items,
      total,
      page,
      pageSize,
      totalPages,
    };
  }

  // GET /products/:id — fiche détaillée produit
  const detailMatch = context.path.match(/^\/products\/([^/]+)$/);
  if (context.method === 'GET' && detailMatch) {
    const liveProducts = getCatalogProducts();
    const productId = detailMatch[1];
    const found = liveProducts.find((item) => item.id === productId);
    if (!found) {
      throw new MockHttpError('Cette annonce est introuvable ou a été retirée.', 404, 'NOT_FOUND');
    }

    const similarListings = liveProducts
      .filter(
        (item) =>
          item.id !== found.id && item.pillar === found.pillar && item.availableQuantity > 0,
      )
      .slice(0, 3)
      .map(toProductListingSummary);

    return {
      ...found,
      similarListings,
    };
  }

  // POST /products/:id/report — signalement d'annonce en mode démo
  const reportMatch = context.path.match(/^\/products\/([^/]+)\/report$/);
  if (context.method === 'POST' && reportMatch) {
    const productId = reportMatch[1];
    const exists = getCatalogProducts().some((item) => item.id === productId);
    if (!exists) {
      throw new MockHttpError('Annonce introuvable pour le signalement.', 404, 'NOT_FOUND');
    }
    return {
      referenceId: `SIG-DEMO-${Math.floor(1000 + Math.random() * 9000)}`,
      status: 'enregistre_demo',
      receivedAt: new Date().toISOString(),
    };
  }

  // POST /products/:id/contact — message de contact vendeur en mode démo
  const contactMatch = context.path.match(/^\/products\/([^/]+)\/contact$/);
  if (context.method === 'POST' && contactMatch) {
    const productId = contactMatch[1];
    const exists = getCatalogProducts().some((item) => item.id === productId);
    if (!exists) {
      throw new MockHttpError('Annonce introuvable pour prise de contact.', 404, 'NOT_FOUND');
    }
    return {
      referenceId: `MSG-DEMO-${Math.floor(1000 + Math.random() * 9000)}`,
      status: 'envoye_demo',
      receivedAt: new Date().toISOString(),
    };
  }

  // GET /veterinarians — accueil (limit) et annuaire complet avec filtres (Lot 5)
  if (context.method === 'GET' && context.path === '/veterinarians') {
    const q = typeof context.query?.q === 'string' ? normalizeText(context.query.q) : '';
    const commune =
      typeof context.query?.commune === 'string' ? normalizeText(context.query.commune) : '';
    const department =
      typeof context.query?.department === 'string'
        ? normalizeText(context.query.department)
        : '';
    const specialite =
      typeof context.query?.specialite === 'string'
        ? normalizeText(context.query.specialite)
        : '';
    const availability =
      typeof context.query?.availability === 'string' ? context.query.availability : '';
    const verifiedOnly =
      context.query?.verifiedOnly === true || context.query?.verifiedOnly === 'true';

    let list = getVeterinarians();

    if (q) {
      list = list.filter((vet) =>
        normalizeText(
          `${vet.displayName} ${vet.title} ${vet.commune} ${vet.department} ${vet.specialties.join(' ')}`,
        ).includes(q),
      );
    }
    if (commune) {
      list = list.filter(
        (vet) =>
          normalizeText(vet.commune) === commune ||
          normalizeText(vet.interventionRadiusLabel).includes(commune),
      );
    }
    if (department) {
      list = list.filter((vet) => normalizeText(vet.department) === department);
    }
    if (specialite) {
      list = list.filter((vet) =>
        normalizeText(
          `${vet.specialties.join(' ')} ${vet.speciesCovered.join(' ')} ${vet.title}`,
        ).includes(specialite),
      );
    }
    if (availability) {
      list = list.filter((vet) => vet.availabilityStatus === availability);
    }
    if (verifiedOnly) {
      list = list.filter((vet) => vet.verified);
    }

    const limitParam = context.query?.limit;
    if (limitParam !== undefined) {
      const limit = Number(limitParam);
      const sliced = list
        .filter((v) => v.verified)
        .slice(0, Number.isFinite(limit) && limit > 0 ? limit : 3)
        .map(toVeterinarianSummary);
      return { items: sliced, total: sliced.length };
    }

    return {
      items: list,
      total: list.length,
    };
  }

  // GET /veterinarians/:id — profil complet vétérinaire (Lot 5)
  const vetDetailMatch = context.path.match(/^\/veterinarians\/([^/]+)$/);
  if (context.method === 'GET' && vetDetailMatch) {
    const vetId = vetDetailMatch[1];
    const found = getVeterinarians().find((v) => v.id === vetId);
    if (!found) {
      throw new MockHttpError('Profil vétérinaire introuvable.', 404, 'NOT_FOUND');
    }
    return found;
  }

  // PATCH /veterinarians/:id/agenda — mise à jour agenda & créneaux pro (Lot 5)
  const vetAgendaMatch = context.path.match(/^\/veterinarians\/([^/]+)\/agenda$/);
  if (context.method === 'PATCH' && vetAgendaMatch) {
    const vetId = vetAgendaMatch[1] ?? '';
    const patch = (context.body ?? {}) as {
      availabilityStatus?: VetAvailabilityStatus;
      addSlot?: Omit<VetSlotDto, 'id'>;
      removeSlotId?: string;
    };
    const updated = updateVetAgenda(vetId, patch);
    if (!updated) {
      throw new MockHttpError('Profil vétérinaire introuvable.', 404, 'NOT_FOUND');
    }
    return updated;
  }

  // GET & POST /livestock — carnet sanitaire privé du cheptel (Lot 5)
  if (context.method === 'GET' && context.path === '/livestock') {
    const items = getLivestockGroups();
    return { items, total: items.length };
  }

  if (context.method === 'POST' && context.path === '/livestock') {
    const payload = context.body as {
      name: string;
      species: LivestockSpecies;
      headCount: number;
      commune: string;
      notes?: string;
    };
    return addLivestockGroup(payload);
  }

  const reminderAddMatch = context.path.match(/^\/livestock\/([^/]+)\/reminders$/);
  if (context.method === 'POST' && reminderAddMatch) {
    const groupId = reminderAddMatch[1] ?? '';
    const payload = context.body as {
      title: string;
      dueDate: string;
      category: SanitaryReminder['category'];
    };
    const updated = addLivestockReminder(groupId, payload);
    if (!updated) {
      throw new MockHttpError('Lot d’animaux introuvable.', 404, 'NOT_FOUND');
    }
    return updated;
  }

  const reminderToggleMatch = context.path.match(
    /^\/livestock\/([^/]+)\/reminders\/([^/]+)\/toggle$/,
  );
  if (context.method === 'POST' && reminderToggleMatch) {
    const groupId = reminderToggleMatch[1] ?? '';
    const reminderId = reminderToggleMatch[2] ?? '';
    const updated = toggleLivestockReminder(groupId, reminderId);
    if (!updated) {
      throw new MockHttpError('Rappel sanitaire introuvable.', 404, 'NOT_FOUND');
    }
    return updated;
  }

  // GET, POST & action /appointments — demandes de soins et consultations (Lot 5)
  if (context.method === 'GET' && context.path === '/appointments') {
    const vetId = typeof context.query?.vetId === 'string' ? context.query.vetId : undefined;
    const all = getCareRequests();
    const filtered = vetId ? all.filter((item) => item.veterinarianId === vetId) : all;
    return { items: filtered, total: filtered.length };
  }

  if (context.method === 'POST' && context.path === '/appointments') {
    const payload = context.body as CreateCareRequestPayload;
    const result = createCareRequest(payload);
    if (!result.ok) {
      throw new MockHttpError(result.message, result.status, 'APPOINTMENT_ERROR');
    }
    return result.request;
  }

  const appointmentDecisionMatch = context.path.match(/^\/appointments\/([^/]+)\/decision$/);
  if (context.method === 'POST' && appointmentDecisionMatch) {
    const requestId = appointmentDecisionMatch[1] ?? '';
    const payload = context.body as VetDecisionPayload;
    const result = applyVetDecision(requestId, payload);
    if (!result.ok) {
      throw new MockHttpError(result.message, result.status, 'DECISION_ERROR');
    }
    return result.request;
  }

  // POST /auth/login — initie un OTP simulé pour un compte démo ou un numéro saisi
  if (context.method === 'POST' && context.path === '/auth/login') {
    const payload = (context.body ?? {}) as { phone?: string };
    const phone = (payload.phone ?? '').trim();
    if (!phone) {
      throw new MockHttpError('Numéro de téléphone requis.', 400, 'INVALID_PHONE');
    }

    const matched =
      DEMO_ACCOUNTS.find(
        (acc) => acc.phone.replace(/\s+/g, '') === phone.replace(/\s+/g, ''),
      ) ?? {
        ...DEMO_ACCOUNTS[0]!,
        id: `usr-demo-${Date.now()}`,
        phone,
      };

    return {
      challengeId: `otp-login-${Date.now()}`,
      phone: matched.phone,
      demoHintCode: DEMO_OTP_CODE,
      expiresInSeconds: 300,
      mode: 'login' as const,
      pendingUser: matched,
    };
  }

  // POST /auth/register — crée un profil démo et déclenche un OTP simulé
  if (context.method === 'POST' && context.path === '/auth/register') {
    const payload = (context.body ?? {}) as {
      displayName?: string;
      farmOrOrgName?: string;
      phone?: string;
      commune?: string;
      roles?: UserRole[];
    };

    const communeEntry =
      BRAND.pilotCommunes.find((c) => c.name === payload.commune) ?? BRAND.pilotCommunes[0];
    const requestedRoles: UserRole[] =
      Array.isArray(payload.roles) && payload.roles.length > 0
        ? payload.roles
        : ['agriculteur'];

    const activeRole = requestedRoles[0] ?? 'agriculteur';
    const needsProValidation =
      requestedRoles.includes('veterinaire') || requestedRoles.includes('transporteur');

    const pendingUser: DemoUser = {
      id: `usr-demo-reg-${Date.now()}`,
      displayName: `${(payload.displayName ?? 'Utilisateur').trim()} (Démo)`,
      farmOrOrgName:
        payload.farmOrOrgName?.trim() || `Exploitation ${communeEntry.name} (Démo)`,
      phone: (payload.phone ?? '+229 01 60 00 09 09').trim(),
      commune: communeEntry.name,
      department: communeEntry.department,
      roles: requestedRoles,
      activeRole,
      proVerificationStatus: needsProValidation ? 'en_attente' : 'non_applicable',
      preferredLanguage: 'fr',
      privacySharePhoneOnOrder: true,
      privacyMarketingOptIn: false,
      isDemoAccount: true,
    };

    return {
      challengeId: `otp-reg-${Date.now()}`,
      phone: pendingUser.phone,
      demoHintCode: DEMO_OTP_CODE,
      expiresInSeconds: 300,
      mode: 'register' as const,
      pendingUser,
    };
  }

  // POST /auth/verify-otp — valide le code OTP simulé (229400)
  if (context.method === 'POST' && context.path === '/auth/verify-otp') {
    const payload = (context.body ?? {}) as { code?: string; pendingUser?: DemoUser };
    if ((payload.code ?? '').trim() !== DEMO_OTP_CODE) {
      throw new MockHttpError(
        `Code OTP invalide. En mode démonstration, utilisez le code ${DEMO_OTP_CODE}.`,
        422,
        'INVALID_OTP',
      );
    }
    const user = payload.pendingUser ?? DEMO_ACCOUNTS[0]!;
    return {
      user,
      sessionLabel: 'Session fictive de démonstration (aucun jeton serveur)',
    };
  }

  // GET /dashboard/overview — synthèses contextuelles selon le rôle actif
  if (context.method === 'GET' && context.path === '/dashboard/overview') {
    const roleParam = (context.query?.role as UserRole | undefined) ?? 'agriculteur';
    const overview =
      MOCK_DASHBOARD_OVERVIEWS[roleParam] ?? MOCK_DASHBOARD_OVERVIEWS.agriculteur;
    return overview;
  }

  // GET /seller/listings — annonces du compte connecté (Lot 4)
  if (context.method === 'GET' && context.path === '/seller/listings') {
    const status = context.query?.status;
    const all = getSellerListings();
    const filtered =
      typeof status === 'string' && status !== 'tout'
        ? all.filter((item) => item.lifecycleStatus === status)
        : all;
    return { items: filtered, total: filtered.length };
  }

  // POST /seller/listings — créer ou modifier une annonce (Lot 4)
  if (context.method === 'POST' && context.path === '/seller/listings') {
    const payload = context.body as UpsertSellerListingPayload;
    return upsertSellerListing(payload);
  }

  // PATCH /seller/listings/:id — statut, stock ou prix
  const patchListingMatch = context.path.match(/^\/seller\/listings\/([^/]+)$/);
  if (context.method === 'PATCH' && patchListingMatch) {
    const id = patchListingMatch[1] ?? '';
    const patch = (context.body ?? {}) as {
      lifecycleStatus?: ListingLifecycleStatus;
      availableQuantity?: number;
      priceXof?: number;
    };
    const updated = patchSellerListing(id, patch);
    if (!updated) {
      throw new MockHttpError('Annonce vendeur introuvable.', 404, 'NOT_FOUND');
    }
    return updated;
  }

  // GET /orders — liste des achats ou ventes (Lot 4)
  if (context.method === 'GET' && context.path === '/orders') {
    const perspective = context.query?.perspective;
    const all = getDemoOrders();
    const filtered =
      perspective === 'achat' || perspective === 'vente'
        ? all.filter((item) => item.perspective === perspective)
        : all;
    return { items: filtered, total: filtered.length };
  }

  // POST /orders — création d'une commande simulée avec contrôle atomique du stock
  if (context.method === 'POST' && context.path === '/orders') {
    const payload = context.body as CreateDemoOrderPayload;
    const result = createDemoOrder(payload);
    if (!result.ok) {
      throw new MockHttpError(result.message, result.status, result.code);
    }
    return result.order;
  }

  // GET /orders/:id — détail d'une commande
  const orderDetailMatch = context.path.match(/^\/orders\/([^/]+)$/);
  if (context.method === 'GET' && orderDetailMatch) {
    const orderId = orderDetailMatch[1];
    const found = getDemoOrders().find((item) => item.id === orderId);
    if (!found) {
      throw new MockHttpError('Commande introuvable.', 404, 'NOT_FOUND');
    }
    return found;
  }

  // POST /orders/:id/action — transitions d'état commande / paiement simulé / livraison / avis
  const orderActionMatch = context.path.match(/^\/orders\/([^/]+)\/action$/);
  if (context.method === 'POST' && orderActionMatch) {
    const orderId = orderActionMatch[1] ?? '';
    const payload = context.body as OrderActionPayload;
    const result = applyOrderAction(orderId, payload);
    if (!result.ok) {
      throw new MockHttpError(result.message, result.status, result.code);
    }
    return result.order;
  }

  // GET /finances — synthèse et journal financiers simulés
  if (context.method === 'GET' && context.path === '/finances') {
    return buildFinanceSummary();
  }

  // ─── LOT 6 : TRANSPORT ────────────────────────────────────────────────
  if (context.method === 'GET' && context.path === '/transport/missions') {
    const items = getTransportMissions();
    return { items, total: items.length };
  }

  if (context.method === 'POST' && context.path === '/transport/missions') {
    const payload = context.body as Parameters<typeof createTransportMission>[0];
    return createTransportMission(payload);
  }

  const transportActionMatch = context.path.match(/^\/transport\/missions\/([^/]+)\/action$/);
  if (context.method === 'POST' && transportActionMatch) {
    const missionId = transportActionMatch[1] ?? '';
    const payload = context.body as TransportActionPayload;
    const result = applyTransportAction(missionId, payload);
    if (!result.ok) {
      throw new MockHttpError(result.message, result.status, 'TRANSPORT_ACTION_ERROR');
    }
    return result.mission;
  }

  if (context.method === 'GET' && context.path === '/transport/vehicles') {
    const items = getTransportVehicles();
    return { items, total: items.length };
  }

  if (context.method === 'POST' && context.path === '/transport/vehicles') {
    const payload = context.body as {
      label: string;
      vehicleType: TransportVehicleDto['vehicleType'];
      capacityLabel: string;
      plateHint: string;
      coveredCommunes: string[];
    };
    return addTransportVehicle(payload);
  }

  // ─── LOT 6 : MESSAGERIE AUTORISÉE ─────────────────────────────────────
  if (context.method === 'GET' && context.path === '/messages/conversations') {
    const items = getConversations();
    return { items, total: items.length };
  }

  const msgSendMatch = context.path.match(/^\/messages\/conversations\/([^/]+)\/messages$/);
  if (context.method === 'POST' && msgSendMatch) {
    const convId = msgSendMatch[1] ?? '';
    const payload = context.body as {
      body: string;
      attachmentKind?: AttachmentKind | null;
      senderName?: string;
    };
    const result = sendConversationMessage(convId, payload);
    if (!result.ok) {
      throw new MockHttpError(result.message, result.status, 'MESSAGE_ERROR');
    }
    return result.conversation;
  }

  const msgReportMatch = context.path.match(/^\/messages\/conversations\/([^/]+)\/report$/);
  if (context.method === 'POST' && msgReportMatch) {
    const convId = msgReportMatch[1] ?? '';
    const payload = (context.body ?? {}) as { reason?: string };
    const result = reportConversation(convId, payload.reason ?? 'Comportement inapproprié');
    if (!result.ok) {
      throw new MockHttpError(result.message, result.status, 'REPORT_ERROR');
    }
    return result.conversation;
  }

  // ─── LOT 6 : NOTIFICATIONS & PRÉFÉRENCES ──────────────────────────────
  if (context.method === 'GET' && context.path === '/notifications') {
    return getNotificationsState();
  }

  const notifReadMatch = context.path.match(/^\/notifications\/([^/]+)\/read$/);
  if (context.method === 'POST' && notifReadMatch) {
    const id = notifReadMatch[1] ?? '';
    const updated = markNotificationRead(id);
    if (!updated) {
      throw new MockHttpError('Notification introuvable.', 404, 'NOT_FOUND');
    }
    return updated;
  }

  if (context.method === 'POST' && context.path === '/notifications/read-all') {
    markAllNotificationsRead();
    return getNotificationsState();
  }

  if (context.method === 'PATCH' && context.path === '/notifications/preferences') {
    const patch = (context.body ?? {}) as Partial<NotificationPreferencesDto>;
    return updateNotificationPreferences(patch);
  }

  // ─── LOT 6 : ASSISTANCE & LITIGES ─────────────────────────────────────
  if (context.method === 'GET' && context.path === '/support/tickets') {
    const items = getSupportTickets();
    return { items, total: items.length };
  }

  if (context.method === 'POST' && context.path === '/support/tickets') {
    const payload = context.body as {
      category: SupportTicketCategory;
      referenceCode?: string;
      subject: string;
      description: string;
      hasSimulatedProof?: boolean;
    };
    return createSupportTicket(payload);
  }

  // ─── LOT 6 : AGENTS RELAIS & MANDATS EXPLICITES ───────────────────────
  if (context.method === 'GET' && context.path === '/relay/mandates') {
    return getRelayWorkspace();
  }

  if (context.method === 'POST' && context.path === '/relay/mandates') {
    const payload = context.body as {
      producerName: string;
      producerPhoneMasked: string;
      commune: string;
      scopes: RelayMandateScope[];
      consentMethodLabel: string;
      relayAgentName?: string;
    };
    return createRelayMandate(payload);
  }

  const revokeMandateMatch = context.path.match(/^\/relay\/mandates\/([^/]+)\/revoke$/);
  if (context.method === 'POST' && revokeMandateMatch) {
    const mandateId = revokeMandateMatch[1] ?? '';
    const payload = (context.body ?? {}) as { relayAgentName?: string };
    const updated = revokeRelayMandate(mandateId, payload.relayAgentName);
    if (!updated) {
      throw new MockHttpError('Mandat introuvable.', 404, 'NOT_FOUND');
    }
    return updated;
  }

  if (context.method === 'POST' && context.path === '/relay/actions') {
    const payload = context.body as {
      mandateId: string;
      scope: RelayMandateScope;
      actionSummary: string;
      relayAgentName?: string;
    };
    const result = logRelayAction(payload);
    if (!result.ok) {
      throw new MockHttpError(result.message, result.status, 'RELAY_ACTION_ERROR');
    }
    return result.log;
  }

  throw new MockHttpError(
    `Endpoint mock non implémenté : ${context.method} ${context.path}`,
    501,
    'NOT_IMPLEMENTED',
  );
}
