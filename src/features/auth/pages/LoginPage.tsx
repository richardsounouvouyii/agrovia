import { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowRight, Phone } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { requestLoginOtp } from '@/features/auth/api/authApi';
import { AuthShell } from '@/features/auth/components/AuthShell';
import { DemoAccountQuickLogin } from '@/features/auth/components/DemoAccountQuickLogin';
import { useAuth } from '@/features/auth/context/authContext';
import {
  loginSchema,
  type LoginFormValues,
} from '@/features/auth/schemas/authSchemas';
import { ApiError } from '@/lib/httpClient';
import { normalizeBeninPhoneInput } from '@/lib/format';
import type { DemoUser } from '@/types/auth';

interface LocationState {
  from?: string;
}

export function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as LocationState | null)?.from || '/app';
  const { setPendingChallenge, loginAsDemoUser } = useAuth();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      phone: '+229 01 60 00 01 01',
    },
  });

  const loginMutation = useMutation({
    mutationFn: (phone: string) => requestLoginOtp(phone),
    onSuccess: (challenge) => {
      setServerError(null);
      setPendingChallenge(challenge);
      navigate('/verification', { state: { from } });
    },
    onError: (error) => {
      setServerError(
        error instanceof ApiError
          ? error.message
          : 'Impossible d’initier la vérification OTP de démonstration.',
      );
    },
  });

  const onSubmit = (values: LoginFormValues) => {
    setServerError(null);
    loginMutation.mutate(normalizeBeninPhoneInput(values.phone));
  };

  const handleQuickLogin = (account: DemoUser) => {
    loginAsDemoUser(account);
    navigate(from, { replace: true });
  };

  return (
    <AuthShell
      badgeLabel="Connexion · Mode démo"
      sideTitle="Retrouvez votre espace agricole et pastoral"
      sideDescription="Connectez-vous avec votre numéro de téléphone béninois (+229) pour accéder à vos lots, commandes et rappels."
      sidePoints={[
        'Un seul numéro suffit pour cumuler Agriculteur et Éleveur',
        'Vérification par code OTP simulé (aucun SMS réel envoyé)',
        'Bascule d’espace sans déconnexion ni second compte',
        'Session fictive clairement identifiée (aucun stockage sensible)',
      ]}
    >
      <div>
        <h2 className="font-heading text-2xl font-bold tracking-tight text-[var(--color-text)]">
          Se connecter à Agrovia
        </h2>
        <p className="mt-1.5 text-sm text-[var(--color-text-secondary)]">
          Saisissez un numéro (+229) pour tester le parcours OTP simulé ou choisissez un
          profil de démonstration ci-dessous.
        </p>

        <form
          onSubmit={handleSubmit(onSubmit)}
          noValidate
          className="mt-6 space-y-5"
        >
          <div>
            <label
              htmlFor="login-phone"
              className="mb-1.5 block text-sm font-medium text-[var(--color-text)]"
            >
              Numéro de téléphone (+229)
            </label>
            <div className="relative">
              <Phone
                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--color-text-secondary)]"
                aria-hidden="true"
              />
              <input
                id="login-phone"
                type="tel"
                autoComplete="tel"
                placeholder="+229 01 60 00 01 01"
                aria-invalid={errors.phone ? 'true' : 'false'}
                aria-describedby={errors.phone ? 'login-phone-error' : 'login-phone-help'}
                className="min-h-[44px] w-full rounded-lg border border-[var(--color-border-strong)] bg-white py-2.5 pr-3 pl-10 text-sm text-[var(--color-text)] tabular-nums focus:border-[var(--color-primary)]"
                {...register('phone')}
              />
            </div>
            {errors.phone ? (
              <p
                id="login-phone-error"
                role="alert"
                className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-[var(--color-error)]"
              >
                <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{errors.phone.message}</span>
              </p>
            ) : (
              <p id="login-phone-help" className="mt-1.5 text-xs text-[var(--color-text-secondary)]">
                Accepte les formats béninois actuels (+229) sans imposer un ancien format figé.
              </p>
            )}
          </div>

          {serverError ? (
            <div
              role="alert"
              className="rounded-lg border border-[#FECDCA] bg-[#FEF3F2] px-4 py-3 text-sm text-[var(--color-error)]"
            >
              {serverError}
            </div>
          ) : null}

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <Button
              type="submit"
              size="lg"
              disabled={loginMutation.isPending}
              className="w-full sm:w-auto"
            >
              {loginMutation.isPending ? 'Envoi du code démo...' : 'Recevoir le code OTP (démo)'}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>

            <p className="text-sm text-[var(--color-text-secondary)]">
              Pas encore inscrit ?{' '}
              <Link
                to="/inscription"
                className="font-semibold text-[var(--color-primary)] hover:underline"
              >
                Créer un compte
              </Link>
            </p>
          </div>
        </form>

        <DemoAccountQuickLogin onSelectAccount={handleQuickLogin} />
      </div>
    </AuthShell>
  );
}
