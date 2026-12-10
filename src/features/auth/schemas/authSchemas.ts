import { z } from 'zod';

/**
 * Validation téléphone béninois souple autour de +229 (ne fige pas un ancien format à 8 chiffres).
 */
const beninPhoneSchema = z
  .string()
  .trim()
  .refine(
    (value) => {
      const digits = value.replace(/\D/g, '');
      return digits.length >= 8 && digits.length <= 15;
    },
    {
      message:
        'Veuillez saisir un numéro de téléphone valide au format +229 (sans caractères spéciaux).',
    },
  );

export const loginSchema = z.object({
  phone: beninPhoneSchema,
});

export type LoginFormValues = z.infer<typeof loginSchema>;

export const registerRoleChoiceSchema = z.enum([
  'agriculteur',
  'eleveur',
  'agriculteur_eleveur',
  'veterinaire',
  'transporteur',
]);

export type RegisterRoleChoice = z.infer<typeof registerRoleChoiceSchema>;

export const registerSchema = z.object({
  displayName: z
    .string()
    .trim()
    .min(2, 'Veuillez saisir votre nom ou prénom (au moins 2 caractères).')
    .max(80, 'Maximum 80 caractères.'),
  farmOrOrgName: z
    .string()
    .trim()
    .max(100, 'Maximum 100 caractères.')
    .optional(),
  phone: beninPhoneSchema,
  commune: z.string().min(1, 'Veuillez choisir votre commune dans la zone pilote.'),
  roleChoice: registerRoleChoiceSchema,
  acceptTerms: z.boolean().refine((value) => value === true, {
    message: 'Vous devez accepter les conditions d’utilisation de démonstration.',
  }),
  acceptPrivacy: z.boolean().refine((value) => value === true, {
    message:
      'Vous devez confirmer votre consentement sur le traitement des données de démonstration.',
  }),
});

export type RegisterFormValues = z.infer<typeof registerSchema>;

export const otpVerifySchema = z.object({
  code: z
    .string()
    .trim()
    .regex(/^\d{6}$/, 'Le code OTP comporte exactement 6 chiffres.'),
});

export type OtpVerifyFormValues = z.infer<typeof otpVerifySchema>;

export const profileEditSchema = z.object({
  displayName: z
    .string()
    .trim()
    .min(2, 'Nom trop court (minimum 2 caractères).')
    .max(80, 'Maximum 80 caractères.'),
  farmOrOrgName: z
    .string()
    .trim()
    .min(2, 'Veuillez indiquer le nom de votre exploitation ou structure.')
    .max(100, 'Maximum 100 caractères.'),
  commune: z.string().min(1, 'Veuillez sélectionner une commune.'),
  privacySharePhoneOnOrder: z.boolean(),
  privacyMarketingOptIn: z.boolean(),
});

export type ProfileEditFormValues = z.infer<typeof profileEditSchema>;
