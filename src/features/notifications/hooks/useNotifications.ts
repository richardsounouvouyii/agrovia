import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  fetchNotificationsState,
  markAllNotificationsReadApi,
  markNotificationReadApi,
  updateNotificationPreferencesApi,
} from '@/features/notifications/api/notificationsApi';
import type { NotificationPreferencesDto } from '@/types/operations';

export function useNotificationsState() {
  return useQuery({
    queryKey: ['notifications'],
    queryFn: ({ signal }) => fetchNotificationsState(signal),
  });
}

export function useMarkNotificationRead() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: markNotificationReadApi,
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['notifications'] });
    },
  });
}

export function useMarkAllNotificationsRead() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: markAllNotificationsReadApi,
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['notifications'] });
    },
  });
}

export function useUpdateNotificationPreferences() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (patch: Partial<NotificationPreferencesDto>) =>
      updateNotificationPreferencesApi(patch),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['notifications'] });
    },
  });
}
