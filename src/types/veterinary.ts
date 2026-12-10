import { z } from 'zod';

export const vetAvailabilityStatusSchema = z.enum([
  'disponible',
  'sur_rendez_vous',
  'indisponible',
]);

export type VetAvailabilityStatus = z.infer<typeof vetAvailabilityStatusSchema>;

export const vetSlotDtoSchema = z.object({
  id: z.string().min(1),
  dayLabel: z.string().min(1),
  timeRange: z.string().min(1),
  commune: z.string().min(1),
  available: z.boolean(),
});

export type VetSlotDto = z.infer<typeof vetSlotDtoSchema>;

export const veterinarianDetailDtoSchema = z.object({
  id: z.string().min(1),
  displayName: z.string().min(1),
  title: z.string().min(1),
  specialties: z.array(z.string().min(1)).min(1),
  speciesCovered: z.array(z.string().min(1)).min(1),
  commune: z.string().min(1),
  department: z.enum(['Atlantique', 'Zou', 'Collines']),
  interventionRadiusLabel: z.string().min(1),
  verified: z.boolean(),
  verificationLabel: z.string().min(1),
  registrationNote: z.string().min(1),
  availabilityStatus: vetAvailabilityStatusSchema,
  availabilityLabel: z.string().min(1),
  nextSlotLabel: z.string().min(1),
  bio: z.string().min(1),
  languagesSpoken: z.array(z.string().min(1)).min(1),
  consultationFeeHintXof: z.number().int().nonnegative(),
  slots: z.array(vetSlotDtoSchema),
  isDemoFixture: z.literal(true),
});

export type VeterinarianDetailDto = z.infer<typeof veterinarianDetailDtoSchema>;

export const livestockSpeciesSchema = z.enum([
  'bovins',
  'ovins',
  'caprins',
  'volailles',
  'porcins',
]);

export type LivestockSpecies = z.infer<typeof livestockSpeciesSchema>;

export const sanitaryReminderSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  dueDate: z.string().min(1),
  category: z.enum(['vaccination', 'deparasitage', 'visite_preventive']),
  done: z.boolean(),
});

export type SanitaryReminder = z.infer<typeof sanitaryReminderSchema>;

export const livestockGroupDtoSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  species: livestockSpeciesSchema,
  headCount: z.number().int().positive(),
  commune: z.string().min(1),
  department: z.enum(['Atlantique', 'Zou', 'Collines']),
  notes: z.string(),
  lastCheckupDate: z.string().nullable(),
  reminders: z.array(sanitaryReminderSchema),
  isPrivateDemoRecord: z.literal(true),
});

export type LivestockGroupDto = z.infer<typeof livestockGroupDtoSchema>;

export const careRequestStatusSchema = z.enum([
  'en_attente',
  'acceptee',
  'orientee',
  'refusee',
  'cloturee',
]);

export type CareRequestStatus = z.infer<typeof careRequestStatusSchema>;

export const careUrgencyLevelSchema = z.enum(['normale', 'prioritaire', 'urgente']);
export type CareUrgencyLevel = z.infer<typeof careUrgencyLevelSchema>;

export const vetConsultationReportSchema = z.object({
  summary: z.string().min(1),
  recommendations: z.string().min(1),
  followUpDate: z.string().nullable(),
  createdAt: z.string().min(1),
  isDemoReport: z.literal(true),
});

export type VetConsultationReport = z.infer<typeof vetConsultationReportSchema>;

export const careRequestDtoSchema = z.object({
  id: z.string().min(1),
  veterinarianId: z.string().min(1),
  veterinarianName: z.string().min(1),
  veterinarianCommune: z.string().min(1),
  ownerDisplayName: z.string().min(1),
  ownerCommune: z.string().min(1),
  livestockGroupId: z.string().nullable(),
  livestockLabel: z.string().min(1),
  species: livestockSpeciesSchema,
  affectedCount: z.number().int().positive(),
  urgency: careUrgencyLevelSchema,
  symptoms: z.string().min(1),
  preferredSlotLabel: z.string().min(1),
  hasAttachmentDemo: z.boolean(),
  shareHealthRecordAuthorized: z.boolean(),
  status: careRequestStatusSchema,
  vetDecisionNote: z.string().nullable(),
  report: vetConsultationReportSchema.nullable(),
  createdAt: z.string().min(1),
  updatedAt: z.string().min(1),
  isDemoFixture: z.literal(true),
});

export type CareRequestDto = z.infer<typeof careRequestDtoSchema>;

export const SPECIES_LABELS: Record<LivestockSpecies, string> = {
  bovins: 'Bovins',
  ovins: 'Ovins (moutons)',
  caprins: 'Caprins (chèvres)',
  volailles: 'Volailles',
  porcins: 'Porcins',
};

export const CARE_STATUS_LABELS: Record<CareRequestStatus, string> = {
  en_attente: 'En attente de réponse',
  acceptee: 'Rendez-vous accepté',
  orientee: 'Orientée vers un confrère',
  refusee: 'Indisponible / Refusée',
  cloturee: 'Clôturée (compte rendu)',
};

export const AVAILABILITY_LABELS: Record<VetAvailabilityStatus, string> = {
  disponible: 'Créneaux ouverts',
  sur_rendez_vous: 'Sur rendez-vous',
  indisponible: 'Temporairement indisponible',
};
