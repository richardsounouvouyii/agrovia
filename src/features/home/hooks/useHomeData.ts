import { useQuery } from '@tanstack/react-query';
import {
  fetchFeaturedVeterinarians,
  fetchRecentListings,
  type ListingPillarFilter,
} from '@/features/home/api/homeApi';

export function useRecentListings(pillar: ListingPillarFilter) {
  return useQuery({
    queryKey: ['home', 'recent-listings', pillar],
    queryFn: ({ signal }) => fetchRecentListings(pillar, signal),
  });
}

export function useFeaturedVeterinarians() {
  return useQuery({
    queryKey: ['home', 'featured-veterinarians'],
    queryFn: ({ signal }) => fetchFeaturedVeterinarians(signal),
  });
}

