import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  createRelayMandateApi,
  createSupportTicketApi,
  fetchRelayWorkspace,
  fetchSupportTickets,
  logRelayActionApi,
  revokeRelayMandateApi,
} from '@/features/support/api/supportApi';

export function useSupportTickets() {
  return useQuery({
    queryKey: ['support', 'tickets'],
    queryFn: ({ signal }) => fetchSupportTickets(signal),
  });
}

export function useCreateSupportTicket() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: createSupportTicketApi,
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['support', 'tickets'] });
    },
  });
}

export function useRelayWorkspace() {
  return useQuery({
    queryKey: ['relay', 'workspace'],
    queryFn: ({ signal }) => fetchRelayWorkspace(signal),
  });
}

export function useCreateRelayMandate() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: createRelayMandateApi,
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['relay', 'workspace'] });
    },
  });
}

export function useRevokeRelayMandate() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ mandateId, relayAgentName }: { mandateId: string; relayAgentName?: string }) =>
      revokeRelayMandateApi(mandateId, relayAgentName),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['relay', 'workspace'] });
    },
  });
}

export function useLogRelayAction() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: logRelayActionApi,
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['relay', 'workspace'] });
    },
  });
}
