import { keepPreviousData, useMutation, useQuery } from '@tanstack/react-query';
import {
  fetchMarketplaceCatalog,
  fetchProductDetail,
  submitListingReport,
  submitSellerInquiry,
} from '@/features/marketplace/api/marketplaceApi';
import type {
  ContactSellerValues,
  MarketplaceFilters,
  ReportListingValues,
} from '@/features/marketplace/schemas/marketplaceSchemas';

export function useMarketplaceCatalog(filters: MarketplaceFilters) {
  return useQuery({
    queryKey: ['marketplace', 'catalog', filters],
    queryFn: ({ signal }) => fetchMarketplaceCatalog(filters, signal),
    placeholderData: keepPreviousData,
  });
}

export function useProductDetail(productId: string | undefined) {
  return useQuery({
    queryKey: ['marketplace', 'detail', productId],
    queryFn: ({ signal }) => fetchProductDetail(productId ?? '', signal),
    enabled: Boolean(productId),
  });
}

export function useReportListing(productId: string) {
  return useMutation({
    mutationFn: (payload: ReportListingValues) => submitListingReport(productId, payload),
  });
}

export function useContactSeller(productId: string) {
  return useMutation({
    mutationFn: (payload: ContactSellerValues) => submitSellerInquiry(productId, payload),
  });
}

