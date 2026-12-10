import { apiRequest } from '@/lib/httpClient';
import type {
  ContactSellerValues,
  MarketplaceFilters,
  ReportListingValues,
} from '@/features/marketplace/schemas/marketplaceSchemas';
import {
  demoActionReceiptSchema,
  paginatedProductsResponseSchema,
  productDetailDtoSchema,
  type DemoActionReceipt,
  type PaginatedProductsResponse,
  type ProductDetailDto,
} from '@/types/domain';

export async function fetchMarketplaceCatalog(
  filters: MarketplaceFilters,
  signal?: AbortSignal,
): Promise<PaginatedProductsResponse> {
  return apiRequest({
    path: '/products',
    query: {
      q: filters.q || undefined,
      categorie: filters.categorie !== 'tout' ? filters.categorie : undefined,
      commune: filters.commune || undefined,
      department: filters.department || undefined,
      minPrice: filters.minPrice || undefined,
      maxPrice: filters.maxPrice || undefined,
      minQty: filters.minQty || undefined,
      deliveryOnly: filters.deliveryOnly ? true : undefined,
      verifiedOnly: filters.verifiedOnly ? true : undefined,
      inStockOnly: filters.inStockOnly ? true : undefined,
      sort: filters.sort,
      page: filters.page,
      pageSize: filters.pageSize,
      simulateError: filters.simulateError ? '1' : undefined,
    },
    schema: paginatedProductsResponseSchema,
    signal,
  });
}

export async function fetchProductDetail(
  productId: string,
  signal?: AbortSignal,
): Promise<ProductDetailDto> {
  return apiRequest({
    path: `/products/${encodeURIComponent(productId)}`,
    schema: productDetailDtoSchema,
    signal,
  });
}

export async function submitListingReport(
  productId: string,
  payload: ReportListingValues,
): Promise<DemoActionReceipt> {
  return apiRequest({
    path: `/products/${encodeURIComponent(productId)}/report`,
    method: 'POST',
    body: payload,
    schema: demoActionReceiptSchema,
  });
}

export async function submitSellerInquiry(
  productId: string,
  payload: ContactSellerValues,
): Promise<DemoActionReceipt> {
  return apiRequest({
    path: `/products/${encodeURIComponent(productId)}/contact`,
    method: 'POST',
    body: payload,
    schema: demoActionReceiptSchema,
  });
}

