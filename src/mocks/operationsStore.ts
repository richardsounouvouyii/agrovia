import { BRAND } from '@/app/brand';
import type {
  AttachmentKind,
  ConversationDto,
  NotificationItemDto,
  NotificationPreferencesDto,
  RelayActionLogDto,
  RelayMandateDto,
  RelayMandateScope,
  SupportTicketCategory,
  SupportTicketDto,
  TransportMissionDto,
  TransportVehicleDto,
} from '@/types/operations';

function createInitialVehicles(): TransportVehicleDto[] {
  return [
    {
      id: 'veh-demo-01',
      label: 'Tricycle bâché utilitaire (Démo)',
      vehicleType: 'tricycle',
      capacityLabel: 'Jusqu’à 800 kg / 30 bottes ou 15 sacs',
      plateHint: 'BZ-0421 (fictif)',
      coveredCommunes: ['Bohicon', 'Abomey', 'Zogbodomey'],
      verifiedDemo: true,
    },
    {
      id: 'veh-demo-02',
      label: 'Camionnette plateau 2 tonnes (Démo)',
      vehicleType: 'camionnette',
      capacityLabel: 'Jusqu’à 2 tonnes / 40 sacs 50 kg',
      plateHint: 'AT-1890 (fictif)',
      coveredCommunes: ['Bohicon', 'Allada', 'Abomey-Calavi', 'Dassa-Zoumè'],
      verifiedDemo: true,
    },
  ];
}

function createInitialMissions(): TransportMissionDto[] {
  return [
    {
      id: 'TR-DEMO-601',
      orderReference: 'CMD-DEMO-401',
      cargoSummary: '15 sacs de fumier bovin composté (50 kg) — env. 750 kg',
      requesterName: 'Kossi & Aminata (Démo)',
      transporterName: 'Séro K. (Transporteur démo)',
      pickupCommune: 'Allada',
      pickupAddressText: 'Village Houédo, piste latérite à 300 m du magasin communal',
      dropoffCommune: 'Bohicon',
      dropoffAddressText: 'Quartier Agbanto, parcelle maraîchère près du puits Nord',
      requestedDateLabel: 'Demain matin (07h30 – 10h00)',
      quotedAmountXof: 12500,
      quoteNote: 'Tarif forfaitaire camionnette plateau avec chargement aidé (démo).',
      deliveryProofNote: null,
      status: 'devis_propose',
      timeline: [
        {
          status: 'demande',
          label: 'Demande de transport créée',
          timestampLabel: '10 déc. · 09h15',
          actorLabel: 'Kossi & Aminata (Démo)',
        },
        {
          status: 'devis_propose',
          label: 'Devis tarifaire transmis : 12 500 FCFA',
          timestampLabel: '10 déc. · 10h05',
          actorLabel: 'Séro K. (Transporteur démo)',
        },
      ],
      createdAt: '2026-12-10',
      isDemoFixture: true,
    },
    {
      id: 'TR-DEMO-602',
      orderReference: 'CMD-DEMO-402',
      cargoSummary: '25 bottes de fanes d’arachide séchées au soleil',
      requesterName: 'Moussa B. (Démo)',
      transporterName: 'Séro K. (Transporteur démo)',
      pickupCommune: 'Bohicon',
      pickupAddressText: 'Aire de séchage coopérative, route d’Abomey (repère château d’eau)',
      dropoffCommune: 'Dassa-Zoumè',
      dropoffAddressText: 'Parc bovin Kèrè, entrée Sud après la bifurcation',
      requestedDateLabel: 'Aujourd’hui · 14h00',
      quotedAmountXof: 9500,
      quoteNote: 'Tricycle bâché pour protection contre la poussière et la pluie.',
      deliveryProofNote: null,
      status: 'enlevement',
      timeline: [
        {
          status: 'demande',
          label: 'Demande de transport créée',
          timestampLabel: '09 déc. · 16h20',
          actorLabel: 'Moussa B. (Démo)',
        },
        {
          status: 'devis_propose',
          label: 'Devis tarifaire transmis : 9 500 FCFA',
          timestampLabel: '09 déc. · 17h00',
          actorLabel: 'Séro K. (Transporteur démo)',
        },
        {
          status: 'acceptee',
          label: 'Devis accepté par l’acheteur',
          timestampLabel: '09 déc. · 17h40',
          actorLabel: 'Moussa B. (Démo)',
        },
        {
          status: 'enlevement',
          label: 'Chargement confirmé au point de départ (déclaratif)',
          timestampLabel: '10 déc. · 11h10',
          actorLabel: 'Séro K. (Transporteur démo)',
        },
      ],
      createdAt: '2026-12-09',
      isDemoFixture: true,
    },
    {
      id: 'TR-DEMO-603',
      orderReference: null,
      cargoSummary: '18 fagots de tiges de maïs broyées (env. 500 kg)',
      requesterName: 'Sèna D. (Démo)',
      transporterName: 'Séro K. (Transporteur démo)',
      pickupCommune: 'Abomey',
      pickupAddressText: 'Ferme Djimè, hangar à 200 m du carrefour marché',
      dropoffCommune: 'Bohicon',
      dropoffAddressText: 'Ferme avicole et ovine, quartier Saclo',
      requestedDateLabel: 'Jeudi · 08h00',
      quotedAmountXof: null,
      quoteNote: null,
      deliveryProofNote: null,
      status: 'demande',
      timeline: [
        {
          status: 'demande',
          label: 'Demande de transport publiée (en attente de devis)',
          timestampLabel: '10 déc. · 13h45',
          actorLabel: 'Sèna D. (Démo)',
        },
      ],
      createdAt: '2026-12-10',
      isDemoFixture: true,
    },
  ];
}

function createInitialConversations(): ConversationDto[] {
  return [
    {
      id: 'conv-demo-01',
      contextType: 'commande',
      referenceCode: 'CMD-DEMO-401',
      subject: 'Commande · Fumier bovin composté (15 sacs)',
      partnerName: 'Ferme Compost Allada (Démo)',
      partnerRoleLabel: 'Vendeur · Éleveur',
      partnerCommune: 'Allada',
      authorizationNote: 'Conversation autorisée dans le cadre de la commande CMD-DEMO-401.',
      reported: false,
      reportReason: null,
      updatedAtLabel: 'Aujourd’hui · 11h20',
      messages: [
        {
          id: 'msg-01',
          senderRole: 'partenaire',
          senderName: 'Ferme Compost Allada (Démo)',
          body: 'Bonjour, les 15 sacs tamisés de 50 kg sont prêts sous abri sec pour l’enlèvement demain matin.',
          attachmentDemo: {
            kind: 'photo',
            label: 'Photo du lot emballé (simulée démo)',
          },
          sentAtLabel: 'Aujourd’hui · 10h15',
        },
        {
          id: 'msg-02',
          senderRole: 'moi',
          senderName: 'Vous (Démo)',
          body: 'Merci beaucoup ! Nous validons le devis du transporteur Séro K. pour un départ à 07h30.',
          attachmentDemo: null,
          sentAtLabel: 'Aujourd’hui · 11h20',
        },
      ],
      isDemoFixture: true,
    },
    {
      id: 'conv-demo-02',
      contextType: 'transport',
      referenceCode: 'TR-DEMO-601',
      subject: 'Mission transport · Allada → Bohicon',
      partnerName: 'Séro K. (Transporteur démo)',
      partnerRoleLabel: 'Transporteur vérifié (démo)',
      partnerCommune: 'Bohicon',
      authorizationNote: 'Conversation autorisée pour la mission TR-DEMO-601 (aucun partage de données de santé).',
      reported: false,
      reportReason: null,
      updatedAtLabel: 'Aujourd’hui · 10h08',
      messages: [
        {
          id: 'msg-03',
          senderRole: 'partenaire',
          senderName: 'Séro K. (Transporteur démo)',
          body: 'Bonjour, je viens d’envoyer mon devis de 12 500 FCFA avec la camionnette plateau. La piste de Houédo est bien praticable ce matin.',
          attachmentDemo: null,
          sentAtLabel: 'Aujourd’hui · 10h08',
        },
      ],
      isDemoFixture: true,
    },
    {
      id: 'conv-demo-03',
      contextType: 'soin',
      referenceCode: 'SOIN-DEMO-501',
      subject: 'Suivi rendez-vous vétérinaire · Lot ovins #02',
      partnerName: 'Dr. Nadège H. (Profil démo)',
      partnerRoleLabel: 'Docteure vétérinaire (démo)',
      partnerCommune: 'Bohicon',
      authorizationNote:
        'Fil privé autorisé uniquement entre votre compte et Dr. Nadège H. — aucun diagnostic automatique.',
      reported: false,
      reportReason: null,
      updatedAtLabel: 'Hier · 17h45',
      messages: [
        {
          id: 'msg-04',
          senderRole: 'partenaire',
          senderName: 'Dr. Nadège H. (Profil démo)',
          body: 'Bonjour, j’ai bien reçu votre demande pour les 3 brebis. Merci d’isoler les animaux dans un abri sec en attendant la visite demain matin (en cas d’aggravation, appelez directement).',
          attachmentDemo: null,
          sentAtLabel: 'Hier · 17h45',
        },
      ],
      isDemoFixture: true,
    },
  ];
}

function createInitialNotifications(): NotificationItemDto[] {
  return [
    {
      id: 'notif-01',
      category: 'transport',
      title: 'Devis de transport reçu (TR-DEMO-601)',
      body: 'Séro K. propose 12 500 FCFA pour le trajet Allada → Bohicon (camionnette plateau 2 t).',
      createdAtLabel: 'Il y a 25 min',
      read: false,
      actionTo: '/app/transport',
      actionLabel: 'Voir le devis',
    },
    {
      id: 'notif-02',
      category: 'sante',
      title: 'Rappel sanitaire à venir — Lot ovins #02',
      body: 'Déparasitage préventif avant la période sèche prévu le 15 déc. 2026 (carnet privé).',
      createdAtLabel: 'Il y a 2 h',
      read: false,
      actionTo: '/app/cheptel',
      actionLabel: 'Ouvrir mon cheptel',
    },
    {
      id: 'notif-03',
      category: 'message',
      title: 'Nouveau message sur CMD-DEMO-401',
      body: 'Ferme Compost Allada a confirmé la préparation des 15 sacs sous abri sec.',
      createdAtLabel: 'Aujourd’hui · 10h15',
      read: false,
      actionTo: '/app/messages',
      actionLabel: 'Lire la conversation',
    },
    {
      id: 'notif-04',
      category: 'commande',
      title: 'Paiement simulé validé sur CMD-DEMO-401',
      body: 'Simulation enregistrée sans débit réel. En attente de confirmation d’enlèvement.',
      createdAtLabel: 'Hier · 16h00',
      read: true,
      actionTo: '/app/achats',
      actionLabel: 'Suivre mes achats',
    },
    {
      id: 'notif-05',
      category: 'securite',
      title: 'Connexion démo vérifiée',
      body: 'Votre session de démonstration est stockée uniquement dans sessionStorage.',
      createdAtLabel: 'Hier · 09h10',
      read: true,
      actionTo: '/app/profil',
      actionLabel: 'Voir la sécurité',
    },
  ];
}

function createInitialPreferences(): NotificationPreferencesDto {
  return {
    ordersAlerts: true,
    transportAlerts: true,
    animalHealthReminders: true,
    messagesAlerts: true,
    securityAlerts: true,
  };
}

function createInitialTickets(): SupportTicketDto[] {
  return [
    {
      id: 'LIT-DEMO-101',
      category: 'litige_commande',
      referenceCode: 'CMD-DEMO-402',
      subject: 'Écart de poids constaté sur 2 bottes à la remise',
      description:
        'Sur un lot de 25 bottes commandées, deux bottes étaient partiellement humides. Demande de médiation amiable avec le vendeur.',
      hasSimulatedProof: true,
      status: 'en_analyse',
      resolutionNote:
        'Dossier pris en charge par la médiation pilote (démo) : prise de contact programmée avec les deux parties.',
      createdAt: '2026-12-09',
      isDemoFixture: true,
    },
    {
      id: 'AID-DEMO-102',
      category: 'compte_verification',
      referenceCode: null,
      subject: 'Question sur la validation d’un lot de fumier composté',
      description:
        'Quels critères permettent de distinguer le fumier brut du fumier composté avant publication ?',
      hasSimulatedProof: false,
      status: 'resolu',
      resolutionNote:
        'Réponse envoyée : le fumier composté doit avoir subi un compostage complet et peut afficher une attestation démo ; à défaut il est affiché « non vérifié ».',
      createdAt: '2026-12-05',
      isDemoFixture: true,
    },
  ];
}

function createInitialMandates(): RelayMandateDto[] {
  return [
    {
      id: 'MND-DEMO-01',
      producerName: 'Coopérative maraîchère Agbangnizoun (Démo)',
      producerPhoneMasked: '+229 01 61 ** ** 14',
      commune: 'Abomey',
      department: 'Zou',
      scopes: ['annonces', 'commandes', 'transport'],
      consentMethodLabel: 'Mandat papier signé + confirmation vocale en présence du producteur (démo)',
      status: 'actif',
      grantedAt: '2026-11-28',
      revokedAt: null,
      isDemoFixture: true,
    },
    {
      id: 'MND-DEMO-02',
      producerName: 'Élevage familial Dossou (Démo)',
      producerPhoneMasked: '+229 01 62 ** ** 88',
      commune: 'Dassa-Zoumè',
      department: 'Collines',
      scopes: ['commandes', 'assistance'],
      consentMethodLabel: 'Mandat explicite recueilli lors de la permanence locale (démo)',
      status: 'actif',
      grantedAt: '2026-12-03',
      revokedAt: null,
      isDemoFixture: true,
    },
  ];
}

function createInitialRelayLogs(): RelayActionLogDto[] {
  return [
    {
      id: 'log-rel-01',
      mandateId: 'MND-DEMO-01',
      producerName: 'Coopérative maraîchère Agbangnizoun (Démo)',
      relayAgentName: 'Adjowa M. (Agent relais démo)',
      scope: 'annonces',
      actionSummary: 'Aide à la mise en ligne d’un lot de 40 bottes de fanes d’arachide (prix validé par le producteur).',
      timestampLabel: '10 déc. · 09h40',
    },
    {
      id: 'log-rel-02',
      mandateId: 'MND-DEMO-02',
      producerName: 'Élevage familial Dossou (Démo)',
      relayAgentName: 'Adjowa M. (Agent relais démo)',
      scope: 'assistance',
      actionSummary: 'Ouverture d’une demande d’aide pour vérifier la livraison d’une commande de fourrage.',
      timestampLabel: '09 déc. · 15h15',
    },
  ];
}

let vehiclesStore: TransportVehicleDto[] = createInitialVehicles();
let missionsStore: TransportMissionDto[] = createInitialMissions();
let conversationsStore: ConversationDto[] = createInitialConversations();
let notificationsStore: NotificationItemDto[] = createInitialNotifications();
let preferencesStore: NotificationPreferencesDto = createInitialPreferences();
let ticketsStore: SupportTicketDto[] = createInitialTickets();
let mandatesStore: RelayMandateDto[] = createInitialMandates();
let relayLogsStore: RelayActionLogDto[] = createInitialRelayLogs();

export function resetOperationsStore(): void {
  vehiclesStore = createInitialVehicles();
  missionsStore = createInitialMissions();
  conversationsStore = createInitialConversations();
  notificationsStore = createInitialNotifications();
  preferencesStore = createInitialPreferences();
  ticketsStore = createInitialTickets();
  mandatesStore = createInitialMandates();
  relayLogsStore = createInitialRelayLogs();
}

/* ─── TRANSPORT MUTATORS ────────────────────────────────────────────────── */

export function getTransportVehicles(): TransportVehicleDto[] {
  return vehiclesStore;
}

export function addTransportVehicle(payload: {
  label: string;
  vehicleType: TransportVehicleDto['vehicleType'];
  capacityLabel: string;
  plateHint: string;
  coveredCommunes: string[];
}): TransportVehicleDto {
  const vehicle: TransportVehicleDto = {
    id: `veh-${Date.now()}`,
    label: payload.label.trim(),
    vehicleType: payload.vehicleType,
    capacityLabel: payload.capacityLabel.trim(),
    plateHint: payload.plateHint.trim() || 'Immatriculation démo',
    coveredCommunes: payload.coveredCommunes.length > 0 ? payload.coveredCommunes : ['Bohicon'],
    verifiedDemo: false,
  };
  vehiclesStore = [vehicle, ...vehiclesStore];
  return vehicle;
}

export function getTransportMissions(): TransportMissionDto[] {
  return missionsStore;
}

export function createTransportMission(payload: {
  orderReference?: string;
  cargoSummary: string;
  requesterName?: string;
  pickupCommune: string;
  pickupAddressText: string;
  dropoffCommune: string;
  dropoffAddressText: string;
  requestedDateLabel: string;
}): TransportMissionDto {
  const today = new Date().toISOString().slice(0, 10);
  const requester = payload.requesterName?.trim() || 'Kossi & Aminata (Démo)';
  const mission: TransportMissionDto = {
    id: `TR-DEMO-${Math.floor(700 + Math.random() * 299)}`,
    orderReference: payload.orderReference?.trim() || null,
    cargoSummary: payload.cargoSummary.trim(),
    requesterName: requester,
    transporterName: 'Séro K. (Transporteur démo)',
    pickupCommune: payload.pickupCommune,
    pickupAddressText: payload.pickupAddressText.trim(),
    dropoffCommune: payload.dropoffCommune,
    dropoffAddressText: payload.dropoffAddressText.trim(),
    requestedDateLabel: payload.requestedDateLabel.trim(),
    quotedAmountXof: null,
    quoteNote: null,
    deliveryProofNote: null,
    status: 'demande',
    timeline: [
      {
        status: 'demande',
        label: 'Demande de transport publiée (en attente de devis)',
        timestampLabel: 'À l’instant',
        actorLabel: requester,
      },
    ],
    createdAt: today,
    isDemoFixture: true,
  };
  missionsStore = [mission, ...missionsStore];
  return mission;
}

export type TransportActionPayload =
  | { action: 'submit_quote'; amountXof: number; note?: string; actorName?: string }
  | { action: 'accept_quote'; actorName?: string }
  | { action: 'mark_picked_up'; actorName?: string }
  | { action: 'mark_delivered'; proofNote: string; actorName?: string }
  | { action: 'confirm_delivery'; actorName?: string }
  | { action: 'cancel'; actorName?: string };

export function applyTransportAction(
  missionId: string,
  payload: TransportActionPayload,
): { ok: true; mission: TransportMissionDto } | { ok: false; status: number; message: string } {
  const existing = missionsStore.find((m) => m.id === missionId);
  if (!existing) {
    return { ok: false, status: 404, message: 'Mission de transport introuvable.' };
  }

  let next: TransportMissionDto | null = null;

  if (payload.action === 'submit_quote') {
    if (existing.status !== 'demande') {
      return {
        ok: false,
        status: 409,
        message: 'Un devis ne peut être soumis que sur une demande en attente.',
      };
    }
    const cleanAmount = Math.max(500, Math.round(payload.amountXof));
    next = {
      ...existing,
      status: 'devis_propose',
      quotedAmountXof: cleanAmount,
      quoteNote: payload.note?.trim() || 'Devis forfaitaire (mode démonstration).',
      timeline: [
        ...existing.timeline,
        {
          status: 'devis_propose',
          label: `Devis tarifaire transmis : ${cleanAmount.toLocaleString('fr-FR')} FCFA`,
          timestampLabel: 'À l’instant',
          actorLabel: payload.actorName || existing.transporterName,
        },
      ],
    };
  } else if (payload.action === 'accept_quote') {
    if (existing.status !== 'devis_propose') {
      return { ok: false, status: 409, message: 'Aucun devis actif à accepter.' };
    }
    next = {
      ...existing,
      status: 'acceptee',
      timeline: [
        ...existing.timeline,
        {
          status: 'acceptee',
          label: 'Devis accepté par le demandeur',
          timestampLabel: 'À l’instant',
          actorLabel: payload.actorName || existing.requesterName,
        },
      ],
    };
  } else if (payload.action === 'mark_picked_up') {
    if (existing.status !== 'acceptee') {
      return {
        ok: false,
        status: 409,
        message: 'Le devis doit être accepté avant d’enregistrer l’enlèvement.',
      };
    }
    next = {
      ...existing,
      status: 'enlevement',
      timeline: [
        ...existing.timeline,
        {
          status: 'enlevement',
          label: 'Enlèvement déclaré au point de départ (sans suivi GPS temps réel)',
          timestampLabel: 'À l’instant',
          actorLabel: payload.actorName || existing.transporterName,
        },
      ],
    };
  } else if (payload.action === 'mark_delivered') {
    if (existing.status !== 'enlevement') {
      return {
        ok: false,
        status: 409,
        message: 'L’enlèvement doit être enregistré avant la livraison.',
      };
    }
    next = {
      ...existing,
      status: 'livree',
      deliveryProofNote: payload.proofNote.trim(),
      timeline: [
        ...existing.timeline,
        {
          status: 'livree',
          label: `Livraison déclarée : ${payload.proofNote.trim()}`,
          timestampLabel: 'À l’instant',
          actorLabel: payload.actorName || existing.transporterName,
        },
      ],
    };
  } else if (payload.action === 'confirm_delivery') {
    if (existing.status !== 'livree') {
      return {
        ok: false,
        status: 409,
        message: 'La livraison doit d’abord être déclarée par le transporteur.',
      };
    }
    next = {
      ...existing,
      status: 'confirmee',
      timeline: [
        ...existing.timeline,
        {
          status: 'confirmee',
          label: 'Réception et livraison confirmées par le destinataire',
          timestampLabel: 'À l’instant',
          actorLabel: payload.actorName || existing.requesterName,
        },
      ],
    };
  } else if (payload.action === 'cancel') {
    if (!['demande', 'devis_propose', 'acceptee'].includes(existing.status)) {
      return {
        ok: false,
        status: 409,
        message: 'Impossible d’annuler une mission déjà enlevée ou livrée.',
      };
    }
    next = {
      ...existing,
      status: 'annulee',
      timeline: [
        ...existing.timeline,
        {
          status: 'annulee',
          label: 'Mission annulée avant enlèvement',
          timestampLabel: 'À l’instant',
          actorLabel: payload.actorName || existing.requesterName,
        },
      ],
    };
  }

  if (!next) {
    return { ok: false, status: 400, message: 'Action de transport non reconnue.' };
  }

  missionsStore = missionsStore.map((m) => (m.id === missionId ? next : m));
  return { ok: true, mission: next };
}

/* ─── MESSAGING MUTATORS ────────────────────────────────────────────────── */

export function getConversations(): ConversationDto[] {
  return conversationsStore;
}

const ATTACHMENT_LABELS: Record<AttachmentKind, string> = {
  photo: 'Photo terrain jointe (simulée démo)',
  bon_livraison: 'Bon de remise / pesée (simulé démo)',
  note_vocale: 'Note vocale courte (simulée démo)',
};

export function sendConversationMessage(
  conversationId: string,
  payload: { body: string; attachmentKind?: AttachmentKind | null; senderName?: string },
): { ok: true; conversation: ConversationDto } | { ok: false; status: number; message: string } {
  const existing = conversationsStore.find((c) => c.id === conversationId);
  if (!existing) {
    return { ok: false, status: 404, message: 'Conversation introuvable.' };
  }
  const msg = {
    id: `msg-${Date.now()}`,
    senderRole: 'moi' as const,
    senderName: payload.senderName || 'Vous (Démo)',
    body: payload.body.trim(),
    attachmentDemo: payload.attachmentKind
      ? { kind: payload.attachmentKind, label: ATTACHMENT_LABELS[payload.attachmentKind] }
      : null,
    sentAtLabel: 'À l’instant',
  };
  const updated: ConversationDto = {
    ...existing,
    messages: [...existing.messages, msg],
    updatedAtLabel: 'À l’instant',
  };
  conversationsStore = conversationsStore.map((c) => (c.id === conversationId ? updated : c));
  return { ok: true, conversation: updated };
}

export function reportConversation(
  conversationId: string,
  reason: string,
): { ok: true; conversation: ConversationDto } | { ok: false; status: number; message: string } {
  const existing = conversationsStore.find((c) => c.id === conversationId);
  if (!existing) {
    return { ok: false, status: 404, message: 'Conversation introuvable.' };
  }
  const updated: ConversationDto = {
    ...existing,
    reported: true,
    reportReason: reason.trim(),
  };
  conversationsStore = conversationsStore.map((c) => (c.id === conversationId ? updated : c));
  return { ok: true, conversation: updated };
}

/* ─── NOTIFICATIONS MUTATORS ────────────────────────────────────────────── */

export function getNotificationsState(): {
  items: NotificationItemDto[];
  unreadCount: number;
  preferences: NotificationPreferencesDto;
} {
  return {
    items: notificationsStore,
    unreadCount: notificationsStore.filter((n) => !n.read).length,
    preferences: preferencesStore,
  };
}

export function markNotificationRead(id: string): NotificationItemDto | null {
  const existing = notificationsStore.find((n) => n.id === id);
  if (!existing) return null;
  const updated = { ...existing, read: true };
  notificationsStore = notificationsStore.map((n) => (n.id === id ? updated : n));
  return updated;
}

export function markAllNotificationsRead(): void {
  notificationsStore = notificationsStore.map((n) => ({ ...n, read: true }));
}

export function updateNotificationPreferences(
  patch: Partial<NotificationPreferencesDto>,
): NotificationPreferencesDto {
  preferencesStore = { ...preferencesStore, ...patch };
  return preferencesStore;
}

/* ─── SUPPORT & LITIGES MUTATORS ────────────────────────────────────────── */

export function getSupportTickets(): SupportTicketDto[] {
  return ticketsStore;
}

export function createSupportTicket(payload: {
  category: SupportTicketCategory;
  referenceCode?: string;
  subject: string;
  description: string;
  hasSimulatedProof?: boolean;
}): SupportTicketDto {
  const today = new Date().toISOString().slice(0, 10);
  const prefix = payload.category.startsWith('litige') ? 'LIT-DEMO' : 'AID-DEMO';
  const ticket: SupportTicketDto = {
    id: `${prefix}-${Math.floor(200 + Math.random() * 799)}`,
    category: payload.category,
    referenceCode: payload.referenceCode?.trim() || null,
    subject: payload.subject.trim(),
    description: payload.description.trim(),
    hasSimulatedProof: Boolean(payload.hasSimulatedProof),
    status: 'ouvert',
    resolutionNote: null,
    createdAt: today,
    isDemoFixture: true,
  };
  ticketsStore = [ticket, ...ticketsStore];
  return ticket;
}

/* ─── RELAY MANDATES & TRACED LOGS MUTATORS ─────────────────────────────── */

export function getRelayWorkspace(): {
  mandates: RelayMandateDto[];
  logs: RelayActionLogDto[];
} {
  return {
    mandates: mandatesStore,
    logs: relayLogsStore,
  };
}

export function createRelayMandate(payload: {
  producerName: string;
  producerPhoneMasked: string;
  commune: string;
  scopes: RelayMandateScope[];
  consentMethodLabel: string;
  relayAgentName?: string;
}): RelayMandateDto {
  const today = new Date().toISOString().slice(0, 10);
  const communeEntry =
    BRAND.pilotCommunes.find((c) => c.name === payload.commune) ?? BRAND.pilotCommunes[0];
  const mandate: RelayMandateDto = {
    id: `MND-DEMO-${Math.floor(10 + Math.random() * 89)}`,
    producerName: payload.producerName.trim(),
    producerPhoneMasked: payload.producerPhoneMasked.trim(),
    commune: communeEntry.name,
    department: communeEntry.department,
    scopes: payload.scopes,
    consentMethodLabel: payload.consentMethodLabel.trim(),
    status: 'actif',
    grantedAt: today,
    revokedAt: null,
    isDemoFixture: true,
  };
  mandatesStore = [mandate, ...mandatesStore];
  relayLogsStore = [
    {
      id: `log-rel-${Date.now()}`,
      mandateId: mandate.id,
      producerName: mandate.producerName,
      relayAgentName: payload.relayAgentName || 'Adjowa M. (Agent relais démo)',
      scope: mandate.scopes[0] ?? 'assistance',
      actionSummary: `Enregistrement d’un mandat explicite (${mandate.scopes.join(', ')}).`,
      timestampLabel: 'À l’instant',
    },
    ...relayLogsStore,
  ];
  return mandate;
}

export function revokeRelayMandate(
  mandateId: string,
  relayAgentName?: string,
): RelayMandateDto | null {
  const existing = mandatesStore.find((m) => m.id === mandateId);
  if (!existing) return null;
  const today = new Date().toISOString().slice(0, 10);
  const updated: RelayMandateDto = {
    ...existing,
    status: 'revoque',
    revokedAt: today,
  };
  mandatesStore = mandatesStore.map((m) => (m.id === mandateId ? updated : m));
  relayLogsStore = [
    {
      id: `log-rel-${Date.now()}`,
      mandateId: existing.id,
      producerName: existing.producerName,
      relayAgentName: relayAgentName || 'Adjowa M. (Agent relais démo)',
      scope: 'assistance',
      actionSummary: 'Révocation explicite du mandat d’accompagnement.',
      timestampLabel: 'À l’instant',
    },
    ...relayLogsStore,
  ];
  return updated;
}

export function logRelayAction(payload: {
  mandateId: string;
  scope: RelayMandateScope;
  actionSummary: string;
  relayAgentName?: string;
}): { ok: true; log: RelayActionLogDto } | { ok: false; status: number; message: string } {
  const mandate = mandatesStore.find((m) => m.id === payload.mandateId);
  if (!mandate) {
    return { ok: false, status: 404, message: 'Mandat introuvable.' };
  }
  if (mandate.status !== 'actif') {
    return {
      ok: false,
      status: 409,
      message: 'Impossible d’agir sur un mandat révoqué.',
    };
  }
  if (!mandate.scopes.includes(payload.scope)) {
    return {
      ok: false,
      status: 403,
      message: 'Cette action dépasse le périmètre autorisé par le mandat explicite.',
    };
  }
  const entry: RelayActionLogDto = {
    id: `log-rel-${Date.now()}`,
    mandateId: mandate.id,
    producerName: mandate.producerName,
    relayAgentName: payload.relayAgentName || 'Adjowa M. (Agent relais démo)',
    scope: payload.scope,
    actionSummary: payload.actionSummary.trim(),
    timestampLabel: 'À l’instant',
  };
  relayLogsStore = [entry, ...relayLogsStore];
  return { ok: true, log: entry };
}
