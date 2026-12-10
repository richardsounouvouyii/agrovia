import { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowRight, Info } from 'lucide-react';
import { BRAND } from '@/app/brand';
import { Button } from '@/components/ui/Button';
import { requestRegisterOtp } from '@/features/auth/api/authApi';
import { AuthShell } from '@/features/auth/components/AuthShell';
import { useAuth } from '@/features/auth/context/authContext';
import {
  registerSchema,
  type RegisterFormValues,
  type RegisterRoleChoice,
} from '@/features/auth/schemas/authSchemas';
import { ApiError } from '@/lib/httpClient';
import { normalizeBeninPhoneInput } from '@/lib/format';
import { cn } from '@/lib/cn';
import type { UserRole } from '@/types/auth';

const ROLE_CHOICES: readonly {
  value: RegisterRoleChoice;
  title: string;
  description: string;
  roles: UserRole[];
  requiresVerification?: boolean;
}[] = [
  {
    value: 'agriculteur_eleveur',
    title: 'Agriculteur + Éleveur (Recommandé)',
    description: 'Cumulez les deux espaces sur un seul compte et basculez à tout moment.',
    roles: ['agriculteur', 'eleveur'],
  },
  {
    value: 'agriculteur',
    title: 'Agriculteur',
    description: 'Publier des fourrages/résidus de récolte et acheter du fumier composté.',
    roles: ['agriculteur'],
  },
  {
    value: 'eleveur',
    title: 'Éleveur',
    description: 'Acheter du fourrage, valoriser le fumier et suivre la santé du cheptel.',
    roles: ['eleveur'],
  },
  {
    value: 'veterinaire',
    title: 'Vétérinaire / Technicien santé',
    description: 'Annuaire, créneaux et soins animaux (soumis à vérification professionnelle).',
    roles: ['veterinaire'],
    requiresVerification: true,
  },
  {
    value: 'transporteur',
    title: 'Transporteur rural',
    description: 'Devis, collecte et livraison entre communes (soumis à vérification).',
    roles: ['transporteur'],
    requiresVerification: true,
  },
] as const;

export function RegisterPage() {
  const navigate = useNavigate();
  const { setPendingChallenge } = useAuth();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    watch,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      displayName: '',
      farmOrOrgName: '',
      phone: '+229 ',
      commune: 'Bohicon',
      roleChoice: 'agriculteur_eleveur',
      acceptTerms: false,
      acceptPrivacy: false,
    },
  });

  const selectedRoleChoice = watch('roleChoice');
  const selectedRoleMeta = ROLE_CHOICES.find((item) => item.value === selectedRoleChoice);

  const registerMutation = useMutation({
    mutationFn: (values: RegisterFormValues) => {
      const roles =
        ROLE_CHOICES.find((item) => item.value === values.roleChoice)?.roles ?? [
          'agriculteur',
        ];
      return requestRegisterOtp({
        displayName: values.displayName,
        farmOrOrgName: values.farmOrOrgName,
        phone: normalizeBeninPhoneInput(values.phone),
        commune: values.commune,
        roles,
      });
    },
    onSuccess: (challenge) => {
      setServerError(null);
      setPendingChallenge(challenge);
      navigate('/verification', { state: { from: '/app' } });
    },
    onError: (error) => {
      setServerError(
        error instanceof ApiError
          ? error.message
          : 'Impossible de créer le compte de démonstration.',
      );
    },
  });

  const onSubmit = (values: RegisterFormValues) => {
    setServerError(null);
    registerMutation.mutate(values);
  };

  return (
    <AuthShell
      badgeLabel="Inscription · Zone pilote"
      sideTitle="Créez un compte unique adapté à votre activité"
      sideDescription="Rejoignez la plateforme pilote Agrovia dans l'Atlantique, le Zou ou les Collines."
      sidePoints={[
        'Cumul Agriculteur + Éleveur possible dès l’inscription ou plus tard',
        'Rôles Vétérinaire et Transporteur validés selon justificatifs dédiés',
        'Consentements explicites avant toute création de session',
        'Aucun frais d’inscription ni débit réel en mode démonstration',
      ]}
    >
      <div>
        <h2 className="font-heading text-2xl font-bold tracking-tight text-[var(--color-text)]">
          Créer un compte Agrovia (démo)
        </h2>
        <p className="mt-1.5 text-sm text-[var(--color-text-secondary)]">
          Les champs facultatifs sont explicitement indiqués. Ne saisissez aucune donnée
          personnelle réelle sensible.
        </p>

        <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-6 space-y-5">
          {/* Choix de profil */}
          <fieldset className="space-y-2.5">
            <legend className="text-sm font-semibold text-[var(--color-text)]">
              Votre profil principal
            </legend>
            <div className="grid gap-2.5 sm:grid-cols-2">
              {ROLE_CHOICES.map((choice) => {
                const isSelected = selectedRoleChoice === choice.value;
                return (
                  <label
                    key={choice.value}
                    className={cn(
                      'flex cursor-pointer items-start gap-2.5 rounded-xl border p-3.5 transition-colors',
                      choice.value === 'agriculteur_eleveur' && 'sm:col-span-2',
                      isSelected
                        ? 'border-[var(--color-primary)] bg-[var(--color-surface-green)]'
                        : 'border-[var(--color-border)] bg-[var(--color-bg)] hover:border-[var(--color-primary)]/50',
                    )}
                  >
                    <input
                      type="radio"
                      value={choice.value}
                      className="mt-1 accent-[var(--color-primary)]"
                      {...register('roleChoice')}
                    />
                    <span>
                      <span className="block text-sm font-bold text-[var(--color-text)]">
                        {choice.title}
                      </span>
                      <span className="mt-0.5 block text-xs leading-snug text-[var(--color-text-secondary)]">
                        {choice.description}
                      </span>
                    </span>
                  </label>
                );
              })}
            </div>
          </fieldset>

          {selectedRoleMeta?.requiresVerification ? (
            <div className="flex items-start gap-2.5 rounded-xl border border-[var(--color-ochre)]/45 bg-[#FAF4EA] px-4 py-3 text-xs leading-relaxed text-[#4C3410]">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-ochre)]" aria-hidden="true" />
              <p>
                Ce profil professionnel est placé en statut <strong>En attente de vérification</strong>{' '}
                jusqu&apos;au contrôle des justificatifs selon les règles métier (Lot 5 / Lot 6 / Lot 7).
              </p>
            </div>
          ) : null}

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="reg-displayName"
                className="mb-1.5 block text-sm font-medium text-[var(--color-text)]"
              >
                Nom et prénom
              </label>
              <input
                id="reg-displayName"
                type="text"
                autoComplete="name"
                placeholder="Ex. Kossi M."
                aria-invalid={errors.displayName ? 'true' : 'false'}
                className="min-h-[44px] w-full rounded-lg border border-[var(--color-border-strong)] bg-white px-3 text-sm text-[var(--color-text)] focus:border-[var(--color-primary)]"
                {...register('displayName')}
              />
              {errors.displayName ? (
                <p role="alert" className="mt-1 text-xs font-medium text-[var(--color-error)]">
                  {errors.displayName.message}
                </p>
              ) : null}
            </div>

            <div>
              <label
                htmlFor="reg-farmOrOrgName"
                className="mb-1.5 block text-sm font-medium text-[var(--color-text)]"
              >
                Exploitation ou structure{' '}
                <span className="text-xs font-normal text-[var(--color-text-secondary)]">
                  (facultatif)
                </span>
              </label>
              <input
                id="reg-farmOrOrgName"
                type="text"
                autoComplete="organization"
                placeholder="Ex. Coopérative Agbanto"
                aria-invalid={errors.farmOrOrgName ? 'true' : 'false'}
                className="min-h-[44px] w-full rounded-lg border border-[var(--color-border-strong)] bg-white px-3 text-sm text-[var(--color-text)] focus:border-[var(--color-primary)]"
                {...register('farmOrOrgName')}
              />
              {errors.farmOrOrgName ? (
                <p role="alert" className="mt-1 text-xs font-medium text-[var(--color-error)]">
                  {errors.farmOrOrgName.message}
                </p>
              ) : null}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="reg-phone"
                className="mb-1.5 block text-sm font-medium text-[var(--color-text)]"
              >
                Téléphone (+229)
              </label>
              <input
                id="reg-phone"
                type="tel"
                autoComplete="tel"
                placeholder="+229 01 60 00 00 00"
                aria-invalid={errors.phone ? 'true' : 'false'}
                className="min-h-[44px] w-full rounded-lg border border-[var(--color-border-strong)] bg-white px-3 text-sm text-[var(--color-text)] tabular-nums focus:border-[var(--color-primary)]"
                {...register('phone')}
              />
              {errors.phone ? (
                <p role="alert" className="mt-1 text-xs font-medium text-[var(--color-error)]">
                  {errors.phone.message}
                </p>
              ) : null}
            </div>

            <div>
              <label
                htmlFor="reg-commune"
                className="mb-1.5 block text-sm font-medium text-[var(--color-text)]"
              >
                Commune pilote
              </label>
              <select
                id="reg-commune"
                aria-invalid={errors.commune ? 'true' : 'false'}
                className="min-h-[44px] w-full rounded-lg border border-[var(--color-border-strong)] bg-white px-3 text-sm text-[var(--color-text)] focus:border-[var(--color-primary)]"
                {...register('commune')}
              >
                {BRAND.pilotCommunes.map((commune) => (
                  <option key={commune.id} value={commune.name}>
                    {commune.name} ({commune.department})
                  </option>
                ))}
              </select>
              {errors.commune ? (
                <p role="alert" className="mt-1 text-xs font-medium text-[var(--color-error)]">
                  {errors.commune.message}
                </p>
              ) : null}
            </div>
          </div>

          {/* Consentements explicites */}
          <fieldset className="space-y-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] p-4">
            <legend className="sr-only">Consentements obligatoires</legend>

            <div>
              <label className="flex cursor-pointer items-start gap-2.5 text-sm text-[var(--color-text)]">
                <input
                  type="checkbox"
                  className="mt-1 h-4 w-4 accent-[var(--color-primary)]"
                  {...register('acceptTerms')}
                />
                <span>
                  Je comprends que cette interface fonctionne en mode démonstration (aucune
                  transaction financière ni consultation médicale réelle).
                </span>
              </label>
              {errors.acceptTerms ? (
                <p role="alert" className="mt-1 text-xs font-medium text-[var(--color-error)]">
                  {errors.acceptTerms.message}
                </p>
              ) : null}
            </div>

            <div>
              <label className="flex cursor-pointer items-start gap-2.5 text-sm text-[var(--color-text)]">
                <input
                  type="checkbox"
                  className="mt-1 h-4 w-4 accent-[var(--color-primary)]"
                  {...register('acceptPrivacy')}
                />
                <span>
                  J&apos;accepte le stockage temporaire de ma session fictive dans ce navigateur
                  et la confidentialité des données de mon exploitation.
                </span>
              </label>
              {errors.acceptPrivacy ? (
                <p role="alert" className="mt-1 text-xs font-medium text-[var(--color-error)]">
                  {errors.acceptPrivacy.message}
                </p>
              ) : null}
            </div>
          </fieldset>

          {serverError ? (
            <div
              role="alert"
              className="flex items-center gap-2 rounded-lg border border-[#FECDCA] bg-[#FEF3F2] px-4 py-3 text-sm text-[var(--color-error)]"
            >
              <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{serverError}</span>
            </div>
          ) : null}

          <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center sm:justify-between">
            <Button
              type="submit"
              size="lg"
              disabled={registerMutation.isPending}
              className="w-full sm:w-auto"
            >
              {registerMutation.isPending
                ? 'Préparation du code...'
                : 'Continuer vers la vérification OTP'}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>

            <p className="text-sm text-[var(--color-text-secondary)]">
              Déjà un compte démo ?{' '}
              <Link
                to="/connexion"
                className="font-semibold text-[var(--color-primary)] hover:underline"
              >
                Se connecter
              </Link>
            </p>
          </div>
        </form>
      </div>
    </AuthShell>
  );
}
