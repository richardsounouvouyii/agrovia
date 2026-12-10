import { z } from 'zod';
import { apiRequest } from '@/lib/httpClient';
import type { UpsertSellerListingPayload } from '@/mocks/demoStore';
import {
  sellerListingDtoSchema,
  type ListingLifecycleStatus,
  type SellerListingDto,
} from '@/types/orders';

const sellerListingsResponseSchema = z.object({
  items: z.array(sellerListingDtoSchema),
  total: z.number().int().nonnegative(),
});

export interface SellerListingsResponse {
  items: SellerListingDto[];
  total: number;
}

export async function fetchSellerListings(
  status: ListingLifecycleStatus | 'tout',
  signal?: AbortSignal,
): Promise<SellerListingsResponse> {
  return apiRequest({
    path: '/seller/listings',
    query: { status },
    schema: sellerListingsResponseSchema,
    signal,
  });
}

export async function saveSellerListing(
  payload: UpsertSellerListingPayload,
): Promise<SellerListingDto> {
  return apiRequest({
    path: '/seller/listings',
    method: 'POST',
    body: payload,
    schema: sellerListingDtoSchema,
  });
}

export async function updateSellerListingPatch(
  id: string,
  patch: {
    lifecycleStatus?: ListingLifecycleStatus;
    availableQuantity?: number;
    priceXof?: number;
  },
): Promise<SellerListingDto> {
  return apiRequest({
    path: `/seller/listings/${encodeURIComponent(id)}`,
    method: 'PATCH',
    body: patch,
    schema: sellerListingDtoSchema,
  });
}
