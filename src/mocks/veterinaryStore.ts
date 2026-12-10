import { BRAND } from '@/app/brand';
import type { VeterinarianSummaryDto } from '@/types/domain';
import {
  AVAILABILITY_LABELS,
  type CareRequestDto,
  type CareUrgencyLevel,
  type LivestockGroupDto,
  type LivestockSpecies,
  type SanitaryReminder,
  type VetAvailabilityStatus,
  type VeterinarianDetailDto,
  type VetSlotDto,
} from '@/types/veterinary';

function createInitialVeterinarians(): VeterinarianDetailDto[] {
  return [
    {
      id: 'vet-demo-001',
      displayName: 'Dr. Nadège H. (Profil démo)',
      title: 'Docteure vétérinaire · Ruminants & prophylaxie',
      specialties: ['Bovins Borgou', 'Ovins & caprins', 'Vaccination'],
      speciesCovered: ['Bovins', 'Ovins', 'Caprins'],
      commune: 'Bohicon',
      department: 'Zou',
      interventionRadiusLabel: 'Bohicon, Abomey et Zogbodomey',
      verified: true,
      verificationLabel: 'Habilitation vérifiée (démo)',
      registrationNote: 'Justificatif professionnel vérifié en mode démonstration.',
      availabilityStatus: 'disponible',
      availabilityLabel: 'Créneaux ouverts',
      nextSlotLabel: 'Demain · 08h30',
      bio: 'Praticienne rurale spécialisée dans le suivi sanitaire des troupeaux bovins et petits ruminants dans le Zou : prophylaxie, vaccinations saisonnières et visites sur exploitation.',
      languagesSpoken: ['Français', 'Fon (oral terrain)'],
      consultationFeeHintXof: 5000,
      slots: [
        {
          id: 'slot-001-a',
          dayLabel: 'Demain',
          timeRange: '08h30 – 11h30',
          commune: 'Bohicon',
          available: true,
        },
        {
          id: 'slot-001-b',
          dayLabel: 'Demain',
          timeRange: '15h00 – 17h30',
          commune: 'Abomey',
          available: true,
        },
        {
          id: 'slot-001-c',
          dayLabel: 'Vendredi',
          timeRange: '08h00 – 12h00',
          commune: 'Zogbodomey',
          available: true,
        },
      ],
      isDemoFixture: true,
    },
    {
      id: 'vet-demo-002',
      displayName: 'Dr. Sènan A. (Profil démo)',
      title: 'Vétérinaire praticien · Aviculture & élevage porcin',
      specialties: ['Aviculture', 'Porcins', 'Suivi sanitaire de lot'],
      speciesCovered: ['Volailles', 'Porcins'],
      commune: 'Abomey-Calavi',
      department: 'Atlantique',
      interventionRadiusLabel: 'Abomey-Calavi, Allada, Ouidah',
      verified: true,
      verificationLabel: 'Habilitation vérifiée (démo)',
      registrationNote: 'Habilitation contrôlée en mode démonstration.',
      availabilityStatus: 'sur_rendez_vous',
      availabilityLabel: 'Sur rendez-vous',
      nextSlotLabel: 'Jeudi · 14h00',
      bio: 'Accompagnement des fermes avicoles et porcines périurbaines dans l’Atlantique : biosécurité, plans de prophylaxie et visites d’élevage programmées.',
      languagesSpoken: ['Français', 'Fon (oral terrain)'],
      consultationFeeHintXof: 6000,
      slots: [
        {
          id: 'slot-002-a',
          dayLabel: 'Jeudi',
          timeRange: '14h00 – 17h00',
          commune: 'Abomey-Calavi',
          available: true,
        },
        {
          id: 'slot-002-b',
          dayLabel: 'Samedi',
          timeRange: '09h00 – 12h00',
          commune: 'Allada',
          available: true,
        },
      ],
      isDemoFixture: true,
    },
    {
      id: 'vet-demo-003',
      displayName: 'Koffi D. (Profil démo)',
      title: 'Technicien supérieur en santé animale',
      specialties: ['Déparasitage', 'Petits ruminants', 'Conseil élevage'],
      speciesCovered: ['Ovins', 'Caprins', 'Bovins'],
      commune: 'Dassa-Zoumè',
      department: 'Collines',
      interventionRadiusLabel: 'Dassa-Zoumè, Glazoué, Savalou',
      verified: true,
      verificationLabel: 'Dossier vérifié (démo)',
      registrationNote:
        'Actes techniques dans le cadre habilité ; orientation vers docteur vétérinaire si nécessaire.',
      availabilityStatus: 'disponible',
      availabilityLabel: 'Créneaux ouverts',
      nextSlotLabel: 'Demain · 10h00',
      bio: 'Interventions de proximité dans les Collines pour le déparasitage, le suivi nutritionnel et la prévention sur petits ruminants.',
      languagesSpoken: ['Français', 'Idaasha / Yoruba (oral terrain)'],
      consultationFeeHintXof: 3500,
      slots: [
        {
          id: 'slot-003-a',
          dayLabel: 'Demain',
          timeRange: '10h00 – 13h00',
          commune: 'Dassa-Zoumè',
          available: true,
        },
        {
          id: 'slot-003-b',
          dayLabel: 'Vendredi',
          timeRange: '09h00 – 12h30',
          commune: 'Savalou',
          available: true,
        },
      ],
      isDemoFixture: true,
    },
    {
      id: 'vet-demo-004',
      displayName: 'Dr. Mireille T. (Profil démo)',
      title: 'Docteure vétérinaire · Reproduction & santé bovine',
      specialties: ['Bovins Borgou', 'Suivi gestation', 'Vaccination'],
      speciesCovered: ['Bovins', 'Ovins'],
      commune: 'Allada',
      department: 'Atlantique',
      interventionRadiusLabel: 'Allada, Ouidah, Abomey-Calavi',
      verified: true,
      verificationLabel: 'Habilitation vérifiée (démo)',
      registrationNote: 'Justificatif professionnel vérifié en mode démonstration.',
      availabilityStatus: 'disponible',
      availabilityLabel: 'Créneaux ouverts',
      nextSlotLabel: 'Demain · 09h00',
      bio: 'Suivi sanitaire des élevages bovins et petits ruminants du plateau d’Allada, appui à la gestion des vêlages et prévention parasitaire.',
      languagesSpoken: ['Français', 'Fon (oral terrain)'],
      consultationFeeHintXof: 5500,
      slots: [
        {
          id: 'slot-004-a',
          dayLabel: 'Demain',
          timeRange: '09h00 – 12h00',
          commune: 'Allada',
          available: true,
        },
        {
          id: 'slot-004-b',
          dayLabel: 'Jeudi',
          timeRange: '08h30 – 11h30',
          commune: 'Ouidah',
          available: true,
        },
      ],
      isDemoFixture: true,
    },
    {
      id: 'vet-demo-005',
      displayName: 'Ismaël G. (Profil démo)',
      title: 'Technicien élevage & prophylaxie avicole',
      specialties: ['Aviculture', 'Déparasitage'],
      speciesCovered: ['Volailles', 'Caprins'],
      commune: 'Glazoué',
      department: 'Collines',
      interventionRadiusLabel: 'Glazoué et Savalou',
      verified: false,
      verificationLabel: 'Vérification en attente',
      registrationNote:
        'Dossier professionnel en cours de revue administrative (non encore vérifié).',
      availabilityStatus: 'sur_rendez_vous',
      availabilityLabel: 'Sur rendez-vous',
      nextSlotLabel: 'Sur demande',
      bio: 'Appui terrain aux petits élevages avicoles et caprins de Glazoué. Profil en attente de validation documentaire.',
      languagesSpoken: ['Français'],
      consultationFeeHintXof: 3000,
      slots: [
        {
          id: 'slot-005-a',
          dayLabel: 'Lundi prochain',
          timeRange: '09h00 – 12h00',
          commune: 'Glazoué',
          available: true,
        },
      ],
      isDemoFixture: true,
    },
  ];
}

function createInitialLivestock(): LivestockGroupDto[] {
  return [
    {
      id: 'lot-anim-001',
      name: 'Troupeau bovins Borgou (Parc Sud)',
      species: 'bovins',
      headCount: 14,
      commune: 'Bohicon',
      department: 'Zou',
      notes: 'Élevage mixte en parc nocturne ; complémentation en fanes d’arachide en saison sèche.',
      lastCheckupDate: '2026-10-18',
      reminders: [
        {
          id: 'rem-001',
          title: 'Rappel vaccination péripneumonie (selon campagne locale)',
          dueDate: '2026-12-20',
          category: 'vaccination',
          done: false,
        },
        {
          id: 'rem-002',
          title: 'Déparasitage interne fin de saison des pluies',
          dueDate: '2026-11-10',
          category: 'deparasitage',
          done: true,
        },
      ],
      isPrivateDemoRecord: true,
    },
    {
      id: 'lot-anim-002',
      name: 'Lot ovins Djallonké #02',
      species: 'ovins',
      headCount: 22,
      commune: 'Bohicon',
      department: 'Zou',
      notes: 'Brebis et agneaux logés sous abri sec ; suivi préventif trimestriel.',
      lastCheckupDate: '2026-11-22',
      reminders: [
        {
          id: 'rem-003',
          title: 'Déparasitage préventif avant la période sèche',
          dueDate: '2026-12-15',
          category: 'deparasitage',
          done: false,
        },
      ],
      isPrivateDemoRecord: true,
    },
  ];
}

function createInitialCareRequests(): CareRequestDto[] {
  return [
    {
      id: 'SOIN-DEMO-501',
      veterinarianId: 'vet-demo-001',
      veterinarianName: 'Dr. Nadège H. (Profil démo)',
      veterinarianCommune: 'Bohicon',
      ownerDisplayName: 'Kossi & Aminata (Démo)',
      ownerCommune: 'Bohicon',
      livestockGroupId: 'lot-anim-002',
      livestockLabel: 'Lot ovins Djallonké #02',
      species: 'ovins',
      affectedCount: 3,
      urgency: 'prioritaire',
      symptoms:
        'Baisse d’appétit et légère toux observées depuis 48 heures chez trois brebis du lot #02.',
      preferredSlotLabel: 'Demain · 08h30 – 11h30 (Bohicon)',
      hasAttachmentDemo: true,
      shareHealthRecordAuthorized: true,
      status: 'en_attente',
      vetDecisionNote: null,
      report: null,
      createdAt: '2026-12-10',
      updatedAt: '2026-12-10',
      isDemoFixture: true,
    },
    {
      id: 'SOIN-DEMO-502',
      veterinarianId: 'vet-demo-001',
      veterinarianName: 'Dr. Nadège H. (Profil démo)',
      veterinarianCommune: 'Bohicon',
      ownerDisplayName: 'Kossi & Aminata (Démo)',
      ownerCommune: 'Bohicon',
      livestockGroupId: 'lot-anim-001',
      livestockLabel: 'Troupeau bovins Borgou (Parc Sud)',
      species: 'bovins',
      affectedCount: 14,
      urgency: 'normale',
      symptoms: 'Visite préventive de contrôle général et point sur le calendrier vaccinal.',
      preferredSlotLabel: '22 nov. 2026 · 09h00 (Bohicon)',
      hasAttachmentDemo: false,
      shareHealthRecordAuthorized: true,
      status: 'cloturee',
      vetDecisionNote: 'Visite réalisée sur exploitation.',
      report: {
        summary:
          'État corporel satisfaisant sur l’ensemble du troupeau. Aucun signe infectieux aigu constaté lors de la visite de démonstration.',
        recommendations:
          'Maintenir une complémentation fourragère progressive (fanes de légumineuses) et préparer la campagne vaccinale de fin d’année.',
        followUpDate: '2027-01-15',
        createdAt: '2026-11-22',
        isDemoReport: true,
      },
      createdAt: '2026-11-20',
      updatedAt: '2026-11-22',
      isDemoFixture: true,
    },
  ];
}

let veterinariansStore: VeterinarianDetailDto[] = createInitialVeterinarians();
let livestockStore: LivestockGroupDto[] = createInitialLivestock();
let careRequestsStore: CareRequestDto[] = createInitialCareRequests();

export function resetVeterinaryStore(): void {
  veterinariansStore = createInitialVeterinarians();
  livestockStore = createInitialLivestock();
  careRequestsStore = createInitialCareRequests();
}

export function getVeterinarians(): VeterinarianDetailDto[] {
  return veterinariansStore;
}

export function toVeterinarianSummary(vet: VeterinarianDetailDto): VeterinarianSummaryDto {
  return {
    id: vet.id,
    displayName: vet.displayName,
    title: vet.title,
    specialties: vet.specialties,
    commune: vet.commune,
    department: vet.department,
    interventionRadiusLabel: vet.interventionRadiusLabel,
    verified: vet.verified,
    verificationLabel: vet.verificationLabel,
    availabilityStatus: vet.availabilityStatus,
    availabilityLabel: vet.availabilityLabel,
    nextSlotLabel: vet.nextSlotLabel,
    isDemoFixture: true,
  };
}

export function getLivestockGroups(): LivestockGroupDto[] {
  return livestockStore;
}

export function addLivestockGroup(payload: {
  name: string;
  species: LivestockSpecies;
  headCount: number;
  commune: string;
  notes?: string;
}): LivestockGroupDto {
  const communeEntry =
    BRAND.pilotCommunes.find((c) => c.name === payload.commune) ?? BRAND.pilotCommunes[0];
  const group: LivestockGroupDto = {
    id: `lot-anim-${Date.now()}`,
    name: payload.name.trim(),
    species: payload.species,
    headCount: Math.max(1, Math.floor(payload.headCount)),
    commune: communeEntry.name,
    department: communeEntry.department,
    notes: payload.notes?.trim() || '',
    lastCheckupDate: null,
    reminders: [],
    isPrivateDemoRecord: true,
  };
  livestockStore = [group, ...livestockStore];
  return group;
}

export function addLivestockReminder(
  groupId: string,
  payload: { title: string; dueDate: string; category: SanitaryReminder['category'] },
): LivestockGroupDto | null {
  const existing = livestockStore.find((g) => g.id === groupId);
  if (!existing) return null;
  const reminder: SanitaryReminder = {
    id: `rem-${Date.now()}`,
    title: payload.title.trim(),
    dueDate: payload.dueDate,
    category: payload.category,
    done: false,
  };
  const updated: LivestockGroupDto = {
    ...existing,
    reminders: [reminder, ...existing.reminders],
  };
  livestockStore = livestockStore.map((g) => (g.id === groupId ? updated : g));
  return updated;
}

export function toggleLivestockReminder(
  groupId: string,
  reminderId: string,
): LivestockGroupDto | null {
  const existing = livestockStore.find((g) => g.id === groupId);
  if (!existing) return null;
  const updated: LivestockGroupDto = {
    ...existing,
    reminders: existing.reminders.map((r) =>
      r.id === reminderId ? { ...r, done: !r.done } : r,
    ),
  };
  livestockStore = livestockStore.map((g) => (g.id === groupId ? updated : g));
  return updated;
}

export function getCareRequests(): CareRequestDto[] {
  return careRequestsStore;
}

export interface CreateCareRequestPayload {
  veterinarianId: string;
  ownerDisplayName?: string;
  ownerCommune?: string;
  livestockGroupId?: string | null;
  livestockLabel: string;
  species: LivestockSpecies;
  affectedCount: number;
  urgency: CareUrgencyLevel;
  symptoms: string;
  preferredSlotLabel: string;
  hasAttachmentDemo?: boolean;
  shareHealthRecordAuthorized: boolean;
}

export function createCareRequest(
  payload: CreateCareRequestPayload,
): { ok: true; request: CareRequestDto } | { ok: false; status: number; message: string } {
  const vet = veterinariansStore.find((v) => v.id === payload.veterinarianId);
  if (!vet) {
    return { ok: false, status: 404, message: 'Professionnel vétérinaire introuvable.' };
  }
  const today = new Date().toISOString().slice(0, 10);
  const request: CareRequestDto = {
    id: `SOIN-DEMO-${Math.floor(600 + Math.random() * 399)}`,
    veterinarianId: vet.id,
    veterinarianName: vet.displayName,
    veterinarianCommune: vet.commune,
    ownerDisplayName: payload.ownerDisplayName?.trim() || 'Kossi & Aminata (Démo)',
    ownerCommune: payload.ownerCommune?.trim() || vet.commune,
    livestockGroupId: payload.livestockGroupId ?? null,
    livestockLabel: payload.livestockLabel.trim(),
    species: payload.species,
    affectedCount: Math.max(1, Math.floor(payload.affectedCount)),
    urgency: payload.urgency,
    symptoms: payload.symptoms.trim(),
    preferredSlotLabel: payload.preferredSlotLabel.trim(),
    hasAttachmentDemo: Boolean(payload.hasAttachmentDemo),
    shareHealthRecordAuthorized: payload.shareHealthRecordAuthorized,
    status: 'en_attente',
    vetDecisionNote: null,
    report: null,
    createdAt: today,
    updatedAt: today,
    isDemoFixture: true,
  };
  careRequestsStore = [request, ...careRequestsStore];
  return { ok: true, request };
}

export type VetDecisionPayload =
  | { action: 'accept'; note?: string }
  | { action: 'refer'; note: string }
  | { action: 'decline'; note: string }
  | { action: 'complete_report'; summary: string; recommendations: string; followUpDate?: string };

export function applyVetDecision(
  requestId: string,
  payload: VetDecisionPayload,
): { ok: true; request: CareRequestDto } | { ok: false; status: number; message: string } {
  const existing = careRequestsStore.find((r) => r.id === requestId);
  if (!existing) {
    return { ok: false, status: 404, message: 'Demande de soin introuvable.' };
  }
  const today = new Date().toISOString().slice(0, 10);
  let next: CareRequestDto = { ...existing, updatedAt: today };

  if (payload.action === 'accept') {
    next = {
      ...next,
      status: 'acceptee',
      vetDecisionNote: payload.note?.trim() || 'Rendez-vous confirmé par le professionnel (démo).',
    };
  } else if (payload.action === 'refer') {
    next = {
      ...next,
      status: 'orientee',
      vetDecisionNote: payload.note.trim(),
    };
  } else if (payload.action === 'decline') {
    next = {
      ...next,
      status: 'refusee',
      vetDecisionNote: payload.note.trim(),
    };
  } else if (payload.action === 'complete_report') {
    next = {
      ...next,
      status: 'cloturee',
      report: {
        summary: payload.summary.trim(),
        recommendations: payload.recommendations.trim(),
        followUpDate: payload.followUpDate?.trim() || null,
        createdAt: today,
        isDemoReport: true,
      },
    };
  }

  careRequestsStore = careRequestsStore.map((r) => (r.id === requestId ? next : r));
  return { ok: true, request: next };
}

export function updateVetAgenda(
  vetId: string,
  patch: {
    availabilityStatus?: VetAvailabilityStatus;
    addSlot?: Omit<VetSlotDto, 'id'>;
    removeSlotId?: string;
  },
): VeterinarianDetailDto | null {
  const existing = veterinariansStore.find((v) => v.id === vetId);
  if (!existing) return null;

  let nextSlots = [...existing.slots];
  if (patch.addSlot) {
    nextSlots = [
      {
        ...patch.addSlot,
        id: `slot-${Date.now()}`,
      },
      ...nextSlots,
    ];
  }
  if (patch.removeSlotId) {
    nextSlots = nextSlots.filter((s) => s.id !== patch.removeSlotId);
  }

  const nextStatus = patch.availabilityStatus ?? existing.availabilityStatus;
  const firstOpen = nextSlots.find((s) => s.available);

  const updated: VeterinarianDetailDto = {
    ...existing,
    availabilityStatus: nextStatus,
    availabilityLabel: AVAILABILITY_LABELS[nextStatus],
    nextSlotLabel: firstOpen ? `${firstOpen.dayLabel} · ${firstOpen.timeRange}` : 'Sur demande',
    slots: nextSlots,
  };

  veterinariansStore = veterinariansStore.map((v) => (v.id === vetId ? updated : v));
  return updated;
}
