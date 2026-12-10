import { z } from 'zod';
import { apiRequest } from '@/lib/httpClient';
import {
  relayActionLogDtoSchema,
  relayMandateDtoSchema,
  supportTicketDtoSchema,
  type RelayMandateScope,
  type SupportTicketCategory,
} from '@/types/operations';

const supportTicketsResponseSchema = z.object({
  items: z.array(supportTicketDtoSchema),
  total: z.number().int().nonnegative(),
});

const relayWorkspaceSchema = z.object({
  mandates: z.array(relayMandateDtoSchema),
  logs: z.array(relayActionLogDtoSchema),
});

export async function fetchSupportTickets(signal?: AbortSignal) {
  return apiRequest({
    method: 'GET',
    path: '/support/tickets',
    schema: supportTicketsResponseSchema,
    signal,
  });
}

export async function createSupportTicketApi(payload: {
  category: SupportTicketCategory;
  referenceCode?: string;
  subject: string;
  description: string;
  hasSimulatedProof?: boolean;
}) {
  return apiRequest({
    method: 'POST',
    path: '/support/tickets',
    body: payload,
    schema: supportTicketDtoSchema,
  });
}

export async function fetchRelayWorkspace(signal?: AbortSignal) {
  return apiRequest({
    method: 'GET',
    path: '/relay/mandates',
    schema: relayWorkspaceSchema,
    signal,
  });
}

export async function createRelayMandateApi(payload: {
  producerName: string;
  producerPhoneMasked: string;
  commune: string;
  scopes: RelayMandateScope[];
  consentMethodLabel: string;
  relayAgentName?: string;
}) {
  return apiRequest({
    method: 'POST',
    path: '/relay/mandates',
    body: payload,
    schema: relayMandateDtoSchema,
  });
}

export async function revokeRelayMandateApi(mandateId: string, relayAgentName?: string) {
  return apiRequest({
    method: 'POST',
    path: `/relay/mandates/${encodeURIComponent(mandateId)}/revoke`,
    body: { relayAgentName },
    schema: relayMandateDtoSchema,
  });
}

export async function logRelayActionApi(payload: {
  mandateId: string;
  scope: RelayMandateScope;
  actionSummary: string;
  relayAgentName?: string;
}) {
  return apiRequest({
    method: 'POST',
    path: '/relay/actions',
    body: payload,
    schema: relayActionLogDtoSchema,
  });
}
