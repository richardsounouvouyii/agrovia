import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  fetchSellerListings,
  saveSellerListing,
  updateSellerListingPatch,
} from '@/features/listings/api/listingsApi';
import type { UpsertSellerListingPayload } from '@/mocks/demoStore';
import type { ListingLifecycleStatus } from '@/types/orders';

export function useSellerListings(status: ListingLifecycleStatus | 'tout') {
  return useQuery({
    queryKey: ['seller', 'listings', status],
    queryFn: ({ signal }) => fetchSellerListings(status, signal),
  });
}

export function useSaveSellerListing() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: UpsertSellerListingPayload) => saveSellerListing(payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['seller', 'listings'] });
      void queryClient.invalidateQueries({ queryKey: ['marketplace'] });
      void queryClient.invalidateQueries({ queryKey: ['home'] });
    },
  });
}

export function usePatchSellerListing() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (args: {
      id: string;
      patch: {
        lifecycleStatus?: ListingLifecycleStatus;
        availableQuantity?: number;
        priceXof?: number;
      };
    }) => updateSellerListingPatch(args.id, args.patch),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['seller', 'listings'] });
      void queryClient.invalidateQueries({ queryKey: ['marketplace'] });
      void queryClient.invalidateQueries({ queryKey: ['home'] });
    },
  });
}
