import { z } from 'zod';
import { apiRequest } from '@/lib/httpClient';
import {
  conversationDtoSchema,
  type AttachmentKind,
  type ConversationDto,
} from '@/types/operations';

const conversationsResponseSchema = z.object({
  items: z.array(conversationDtoSchema),
  total: z.number().int().nonnegative(),
});

export async function fetchConversations(signal?: AbortSignal) {
  return apiRequest({
    method: 'GET',
    path: '/messages/conversations',
    schema: conversationsResponseSchema,
    signal,
  });
}

export async function sendMessageApi(
  conversationId: string,
  payload: { body: string; attachmentKind?: AttachmentKind | null; senderName?: string },
): Promise<ConversationDto> {
  return apiRequest({
    method: 'POST',
    path: `/messages/conversations/${encodeURIComponent(conversationId)}/messages`,
    body: payload,
    schema: conversationDtoSchema,
  });
}

export async function reportConversationApi(
  conversationId: string,
  reason: string,
): Promise<ConversationDto> {
  return apiRequest({
    method: 'POST',
    path: `/messages/conversations/${encodeURIComponent(conversationId)}/report`,
    body: { reason },
    schema: conversationDtoSchema,
  });
}
