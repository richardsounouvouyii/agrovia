import { z } from 'zod';
import { apiRequest } from '@/lib/httpClient';
import {
  productListingDtoSchema,
  veterinarianSummaryDtoSchema,
  type ProductListingDto,
  type VeterinarianSummaryDto,
} from '@/types/domain';

const productsResponseSchema = z.object({
  items: z.array(productListingDtoSchema),
  total: z.number().int().nonnegative(),
});

const veterinariansResponseSchema = z.object({
  items: z.array(veterinarianSummaryDtoSchema),
  total: z.number().int().nonnegative(),
});

export type ListingPillarFilter = 'all' | 'fourrage' | 'fumier';

export interface ProductsListResponse {
  items: ProductListingDto[];
  total: number;
}

export interface VeterinariansListResponse {
  items: VeterinarianSummaryDto[];
  total: number;
}

export async function fetchRecentListings(
  pillar: ListingPillarFilter,
  signal?: AbortSignal,
): Promise<ProductsListResponse> {
  return apiRequest({
    path: '/products',
    query: {
      view: 'home',
      pillar: pillar === 'all' ? undefined : pillar,
      limit: 6,
    },
    schema: productsResponseSchema,
    signal,
  });
}

export async function fetchFeaturedVeterinarians(
  signal?: AbortSignal,
): Promise<VeterinariansListResponse> {
  return apiRequest({
    path: '/veterinarians',
    query: { limit: 3 },
    schema: veterinariansResponseSchema,
    signal,
  });
}

