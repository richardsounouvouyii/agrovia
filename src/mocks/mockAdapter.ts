import {
  MOCK_FEATURED_VETS,
  MOCK_RECENT_LISTINGS,
} from '@/mocks/fixtures/homeFixtures';
import {
  MOCK_PRODUCTS,
  toProductListingSummary,
} from '@/mocks/fixtures/productsFixtures';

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
    const isHomePreview = context.query?.view === 'home';
    if (isHomePreview) {
      const pillar = context.query?.pillar;
      const limit = Number(context.query?.limit ?? 6);
      const filtered =
        pillar === 'fourrage' || pillar === 'fumier'
          ? MOCK_RECENT_LISTINGS.filter((item) => item.pillar === pillar)
          : MOCK_RECENT_LISTINGS;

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

    let results = MOCK_PRODUCTS.map(toProductListingSummary);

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
    const productId = detailMatch[1];
    const found = MOCK_PRODUCTS.find((item) => item.id === productId);
    if (!found) {
      throw new MockHttpError('Cette annonce est introuvable ou a été retirée.', 404, 'NOT_FOUND');
    }

    const similarListings = MOCK_PRODUCTS.filter(
      (item) => item.id !== found.id && item.pillar === found.pillar && item.availableQuantity > 0,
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
    const exists = MOCK_PRODUCTS.some((item) => item.id === productId);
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
    const exists = MOCK_PRODUCTS.some((item) => item.id === productId);
    if (!exists) {
      throw new MockHttpError('Annonce introuvable pour prise de contact.', 404, 'NOT_FOUND');
    }
    return {
      referenceId: `MSG-DEMO-${Math.floor(1000 + Math.random() * 9000)}`,
      status: 'envoye_demo',
      receivedAt: new Date().toISOString(),
    };
  }

  if (context.method === 'GET' && context.path === '/veterinarians') {
    const limit = Number(context.query?.limit ?? 3);
    return {
      items: MOCK_FEATURED_VETS.slice(
        0,
        Number.isFinite(limit) && limit > 0 ? limit : 3,
      ),
      total: MOCK_FEATURED_VETS.length,
    };
  }

  throw new MockHttpError(
    `Endpoint mock non implémenté : ${context.method} ${context.path}`,
    501,
    'NOT_IMPLEMENTED',
  );
}
