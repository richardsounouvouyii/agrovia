import { z } from 'zod';
import {
  careUrgencyLevelSchema,
  livestockSpeciesSchema,
} from '@/types/veterinary';

export const careRequestFormSchema = z.object({
  livestockGroupId: z.string(),
  livestockLabel: z
    .string()
    .trim()
    .min(2, 'Précisez le lot ou l’animal concerné.')
    .max(100, 'Maximum 100 caractères.'),
  species: livestockSpeciesSchema,
  affectedCount: z.coerce
    .number({ invalid_type_error: 'Indiquez un nombre entier.' })
    .int('Nombre entier attendu.')
    .min(1, 'Au moins 1 animal concerné.')
    .max(50000, 'Effectif trop élevé.'),
  urgency: careUrgencyLevelSchema,
  preferredSlotLabel: z.string().min(1, 'Veuillez choisir un créneau ou une préférence.'),
  symptoms: z
    .string()
    .trim()
    .min(15, 'Décrivez les symptômes ou le besoin de visite (min. 15 caractères).')
    .max(600, 'Maximum 600 caractères.'),
  hasAttachmentDemo: z.boolean(),
  shareHealthRecordAuthorized: z.boolean().refine((v) => v === true, {
    message:
      'Vous devez autoriser explicitement le partage du dossier avec ce professionnel pour cette demande.',
  }),
});

export type CareRequestFormValues = z.infer<typeof careRequestFormSchema>;

export const livestockFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(3, 'Indiquez un nom de lot ou d’animal (min. 3 caractères).')
    .max(90, 'Maximum 90 caractères.'),
  species: livestockSpeciesSchema,
  headCount: z.coerce
    .number({ invalid_type_error: 'Indiquez un effectif entier.' })
    .int('Effectif entier attendu.')
    .min(1, 'L’effectif doit être d’au moins 1.')
    .max(50000, 'Effectif trop élevé.'),
  commune: z.string().min(1, 'Choisissez une commune.'),
  notes: z.string().trim().max(300, 'Maximum 300 caractères.').optional(),
});

export type LivestockFormValues = z.infer<typeof livestockFormSchema>;

export const reminderFormSchema = z.object({
  title: z
    .string()
    .trim()
    .min(5, 'Intitulé trop court (min. 5 caractères).')
    .max(120, 'Maximum 120 caractères.'),
  dueDate: z.string().min(1, 'Sélectionnez une date d’échéance.'),
  category: z.enum(['vaccination', 'deparasitage', 'visite_preventive']),
});

export type ReminderFormValues = z.infer<typeof reminderFormSchema>;

export const vetSlotFormSchema = z.object({
  dayLabel: z.string().trim().min(2, 'Indiquez un jour (ex. Lundi, Demain).').max(40),
  timeRange: z.string().trim().min(4, 'Indiquez une plage horaire (ex. 08h30 – 12h00).').max(40),
  commune: z.string().min(1, 'Sélectionnez une commune.'),
});

export type VetSlotFormValues = z.infer<typeof vetSlotFormSchema>;

export const vetReportFormSchema = z.object({
  summary: z
    .string()
    .trim()
    .min(15, 'Rédigez un résumé clinique simulé (min. 15 caractères).')
    .max(600, 'Maximum 600 caractères.'),
  recommendations: z
    .string()
    .trim()
    .min(10, 'Indiquez vos recommandations de suivi (min. 10 caractères).')
    .max(500, 'Maximum 500 caractères.'),
  followUpDate: z.string().optional(),
});

export type VetReportFormValues = z.infer<typeof vetReportFormSchema>;
