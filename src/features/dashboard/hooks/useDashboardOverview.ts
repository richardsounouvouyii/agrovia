import { useQuery } from '@tanstack/react-query';
import { fetchDashboardOverview } from '@/features/dashboard/api/dashboardApi';
import type { UserRole } from '@/types/auth';

export function useDashboardOverview(role: UserRole) {
  return useQuery({
    queryKey: ['dashboard', 'overview', role],
    queryFn: ({ signal }) => fetchDashboardOverview(role, signal),
  });
}
