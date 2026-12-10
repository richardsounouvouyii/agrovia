import { z } from 'zod';

export const userRoleSchema = z.enum([
  'agriculteur',
  'eleveur',
  'veterinaire',
  'transporteur',
  'relais',
  'admin',
]);

export type UserRole = z.infer<typeof userRoleSchema>;

export const proVerificationStatusSchema = z.enum([
  'non_applicable',
  'en_attente',
  'verifie_demo',
]);

export type ProVerificationStatus = z.infer<typeof proVerificationStatusSchema>;

export const demoUserSchema = z.object({
  id: z.string().min(1),
  displayName: z.string().min(1),
  farmOrOrgName: z.string().min(1),
  phone: z.string().min(1),
  commune: z.string().min(1),
  department: z.enum(['Atlantique', 'Zou', 'Collines']),
  roles: z.array(userRoleSchema).min(1),
  activeRole: userRoleSchema,
  proVerificationStatus: proVerificationStatusSchema,
  preferredLanguage: z.literal('fr'),
  privacySharePhoneOnOrder: z.boolean(),
  privacyMarketingOptIn: z.boolean(),
  isDemoAccount: z.literal(true),
});

export type DemoUser = z.infer<typeof demoUserSchema>;

export const otpChallengeResponseSchema = z.object({
  challengeId: z.string().min(1),
  phone: z.string().min(1),
  demoHintCode: z.string().min(6).max(6),
  expiresInSeconds: z.number().int().positive(),
  mode: z.enum(['login', 'register']),
  pendingUser: demoUserSchema,
});

export type OtpChallengeResponse = z.infer<typeof otpChallengeResponseSchema>;

export const verifyOtpResponseSchema = z.object({
  user: demoUserSchema,
  sessionLabel: z.string().min(1),
});

export type VerifyOtpResponse = z.infer<typeof verifyOtpResponseSchema>;

export const dashboardTaskSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  description: z.string().min(1),
  statusLabel: z.string().min(1),
  priority: z.enum(['haute', 'normale']),
  to: z.string().min(1),
  actionLabel: z.string().min(1),
});

export type DashboardTask = z.infer<typeof dashboardTaskSchema>;

export const dashboardMetricSchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1),
  valueText: z.string().min(1),
  helperText: z.string().min(1),
  tone: z.enum(['primary', 'neutral', 'ochre']),
});

export type DashboardMetric = z.infer<typeof dashboardMetricSchema>;

export const dashboardActivitySchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  meta: z.string().min(1),
  amountXof: z.number().int().nonnegative().optional(),
  statusLabel: z.string().min(1),
  to: z.string().min(1),
});

export type DashboardActivity = z.infer<typeof dashboardActivitySchema>;

export const dashboardOverviewDtoSchema = z.object({
  role: userRoleSchema,
  roleLabel: z.string().min(1),
  headline: z.string().min(1),
  summary: z.string().min(1),
  metrics: z.array(dashboardMetricSchema),
  priorityTasks: z.array(dashboardTaskSchema),
  recentActivities: z.array(dashboardActivitySchema),
  isDemoFixture: z.literal(true),
});

export type DashboardOverviewDto = z.infer<typeof dashboardOverviewDtoSchema>;

export const ROLE_LABELS: Record<UserRole, string> = {
  agriculteur: 'Agriculteur',
  eleveur: 'Éleveur',
  veterinaire: 'Vétérinaire',
  transporteur: 'Transporteur',
  relais: 'Agent relais',
  admin: 'Administrateur',
};
