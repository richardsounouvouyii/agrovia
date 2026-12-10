import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  fetchConversations,
  reportConversationApi,
  sendMessageApi,
} from '@/features/messaging/api/messagingApi';
import type { AttachmentKind } from '@/types/operations';

export function useConversations() {
  return useQuery({
    queryKey: ['messaging', 'conversations'],
    queryFn: ({ signal }) => fetchConversations(signal),
  });
}

export function useSendMessage() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      conversationId,
      body,
      attachmentKind,
      senderName,
    }: {
      conversationId: string;
      body: string;
      attachmentKind?: AttachmentKind | null;
      senderName?: string;
    }) => sendMessageApi(conversationId, { body, attachmentKind, senderName }),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['messaging', 'conversations'] });
    },
  });
}

export function useReportConversation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ conversationId, reason }: { conversationId: string; reason: string }) =>
      reportConversationApi(conversationId, reason),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['messaging', 'conversations'] });
    },
  });
}
