import { z } from 'zod';
import { apiRequest } from '@/lib/httpClient';
import {
  notificationItemDtoSchema,
  notificationPreferencesDtoSchema,
  type NotificationPreferencesDto,
} from '@/types/operations';

const notificationsStateSchema = z.object({
  items: z.array(notificationItemDtoSchema),
  unreadCount: z.number().int().nonnegative(),
  preferences: notificationPreferencesDtoSchema,
});

export async function fetchNotificationsState(signal?: AbortSignal) {
  return apiRequest({
    method: 'GET',
    path: '/notifications',
    schema: notificationsStateSchema,
    signal,
  });
}

export async function markNotificationReadApi(id: string) {
  return apiRequest({
    method: 'POST',
    path: `/notifications/${encodeURIComponent(id)}/read`,
    schema: notificationItemDtoSchema,
  });
}

export async function markAllNotificationsReadApi() {
  return apiRequest({
    method: 'POST',
    path: '/notifications/read-all',
    schema: notificationsStateSchema,
  });
}

export async function updateNotificationPreferencesApi(
  patch: Partial<NotificationPreferencesDto>,
) {
  return apiRequest({
    method: 'PATCH',
    path: '/notifications/preferences',
    body: patch,
    schema: notificationPreferencesDtoSchema,
  });
}
