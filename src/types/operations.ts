import { z } from 'zod';

/* ─── TRANSPORT ─────────────────────────────────────────────────────────── */

export const transportMissionStatusSchema = z.enum([
  'demande',
  'devis_propose',
  'acceptee',
  'enlevement',
  'livree',
  'confirmee',
  'annulee',
]);

export type TransportMissionStatus = z.infer<typeof transportMissionStatusSchema>;

export const TRANSPORT_STATUS_LABELS: Record<TransportMissionStatus, string> = {
  demande: 'Demande en attente de devis',
  devis_propose: 'Devis proposé',
  acceptee: 'Devis accepté',
  enlevement: 'Enlèvement effectué',
  livree: 'Livrée (à confirmer)',
  confirmee: 'Livraison confirmée',
  annulee: 'Annulée',
};

export const transportVehicleDtoSchema = z.object({
  id: z.string(),
  label: z.string(),
  vehicleType: z.enum(['tricycle', 'camionnette', 'camion']),
  capacityLabel: z.string(),
  plateHint: z.string(),
  coveredCommunes: z.array(z.string()),
  verifiedDemo: z.boolean(),
});

export type TransportVehicleDto = z.infer<typeof transportVehicleDtoSchema>;

export const transportTimelineStepSchema = z.object({
  status: transportMissionStatusSchema,
  label: z.string(),
  timestampLabel: z.string(),
  actorLabel: z.string(),
});

export const transportMissionDtoSchema = z.object({
  id: z.string(),
  orderReference: z.string().nullable(),
  cargoSummary: z.string(),
  requesterName: z.string(),
  transporterName: z.string(),
  pickupCommune: z.string(),
  pickupAddressText: z.string(),
  dropoffCommune: z.string(),
  dropoffAddressText: z.string(),
  requestedDateLabel: z.string(),
  quotedAmountXof: z.number().int().nonnegative().nullable(),
  quoteNote: z.string().nullable(),
  deliveryProofNote: z.string().nullable(),
  status: transportMissionStatusSchema,
  timeline: z.array(transportTimelineStepSchema),
  createdAt: z.string(),
  isDemoFixture: z.literal(true),
});

export type TransportMissionDto = z.infer<typeof transportMissionDtoSchema>;

/* ─── MESSAGERIE INTERNE AUTORISÉE ──────────────────────────────────────── */

export const conversationContextTypeSchema = z.enum(['commande', 'transport', 'soin']);
export type ConversationContextType = z.infer<typeof conversationContextTypeSchema>;

export const attachmentKindSchema = z.enum(['photo', 'bon_livraison', 'note_vocale']);
export type AttachmentKind = z.infer<typeof attachmentKindSchema>;

export const chatMessageDtoSchema = z.object({
  id: z.string(),
  senderRole: z.enum(['moi', 'partenaire']),
  senderName: z.string(),
  body: z.string(),
  attachmentDemo: z
    .object({
      kind: attachmentKindSchema,
      label: z.string(),
    })
    .nullable(),
  sentAtLabel: z.string(),
});

export type ChatMessageDto = z.infer<typeof chatMessageDtoSchema>;

export const conversationDtoSchema = z.object({
  id: z.string(),
  contextType: conversationContextTypeSchema,
  referenceCode: z.string(),
  subject: z.string(),
  partnerName: z.string(),
  partnerRoleLabel: z.string(),
  partnerCommune: z.string(),
  authorizationNote: z.string(),
  reported: z.boolean(),
  reportReason: z.string().nullable(),
  messages: z.array(chatMessageDtoSchema),
  updatedAtLabel: z.string(),
  isDemoFixture: z.literal(true),
});

export type ConversationDto = z.infer<typeof conversationDtoSchema>;

/* ─── NOTIFICATIONS & PRÉFÉRENCES ───────────────────────────────────────── */

export const notificationCategorySchema = z.enum([
  'commande',
  'transport',
  'sante',
  'message',
  'securite',
]);

export type NotificationCategory = z.infer<typeof notificationCategorySchema>;

export const notificationItemDtoSchema = z.object({
  id: z.string(),
  category: notificationCategorySchema,
  title: z.string(),
  body: z.string(),
  createdAtLabel: z.string(),
  read: z.boolean(),
  actionTo: z.string().nullable(),
  actionLabel: z.string().nullable(),
});

export type NotificationItemDto = z.infer<typeof notificationItemDtoSchema>;

export const notificationPreferencesDtoSchema = z.object({
  ordersAlerts: z.boolean(),
  transportAlerts: z.boolean(),
  animalHealthReminders: z.boolean(),
  messagesAlerts: z.boolean(),
  securityAlerts: z.boolean(),
});

export type NotificationPreferencesDto = z.infer<typeof notificationPreferencesDtoSchema>;

/* ─── ASSISTANCE & LITIGES ──────────────────────────────────────────────── */

export const supportTicketCategorySchema = z.enum([
  'litige_commande',
  'litige_transport',
  'compte_verification',
  'aide_generale',
]);

export type SupportTicketCategory = z.infer<typeof supportTicketCategorySchema>;

export const supportTicketStatusSchema = z.enum(['ouvert', 'en_analyse', 'resolu']);
export type SupportTicketStatus = z.infer<typeof supportTicketStatusSchema>;

export const supportTicketDtoSchema = z.object({
  id: z.string(),
  category: supportTicketCategorySchema,
  referenceCode: z.string().nullable(),
  subject: z.string(),
  description: z.string(),
  hasSimulatedProof: z.boolean(),
  status: supportTicketStatusSchema,
  resolutionNote: z.string().nullable(),
  createdAt: z.string(),
  isDemoFixture: z.literal(true),
});

export type SupportTicketDto = z.infer<typeof supportTicketDtoSchema>;

/* ─── AGENTS RELAIS & MANDATS EXPLICITES ────────────────────────────────── */

export const relayMandateScopeSchema = z.enum([
  'annonces',
  'commandes',
  'transport',
  'assistance',
]);
export type RelayMandateScope = z.infer<typeof relayMandateScopeSchema>;

export const RELAY_SCOPE_LABELS: Record<RelayMandateScope, string> = {
  annonces: 'Publication d’annonces',
  commandes: 'Suivi commandes & achats',
  transport: 'Demandes de transport',
  assistance: 'Aide & signalements',
};

export const relayMandateDtoSchema = z.object({
  id: z.string(),
  producerName: z.string(),
  producerPhoneMasked: z.string(),
  commune: z.string(),
  department: z.string(),
  scopes: z.array(relayMandateScopeSchema),
  consentMethodLabel: z.string(),
  status: z.enum(['actif', 'revoque']),
  grantedAt: z.string(),
  revokedAt: z.string().nullable(),
  isDemoFixture: z.literal(true),
});

export type RelayMandateDto = z.infer<typeof relayMandateDtoSchema>;

export const relayActionLogDtoSchema = z.object({
  id: z.string(),
  mandateId: z.string(),
  producerName: z.string(),
  relayAgentName: z.string(),
  scope: relayMandateScopeSchema,
  actionSummary: z.string(),
  timestampLabel: z.string(),
});

export type RelayActionLogDto = z.infer<typeof relayActionLogDtoSchema>;
