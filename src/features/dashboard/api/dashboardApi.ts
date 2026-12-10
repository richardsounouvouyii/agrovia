import { apiRequest } from '@/lib/httpClient';
import {
  dashboardOverviewDtoSchema,
  type DashboardOverviewDto,
  type UserRole,
} from '@/types/auth';

export async function fetchDashboardOverview(
  role: UserRole,
  signal?: AbortSignal,
): Promise<DashboardOverviewDto> {
  return apiRequest({
    path: '/dashboard/overview',
    query: { role },
    schema: dashboardOverviewDtoSchema,
    signal,
  });
}
