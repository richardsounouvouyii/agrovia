import { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowLeft, CheckCircle2, KeyRound, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { buttonVariants } from '@/components/ui/buttonVariants';
import { verifyDemoOtp } from '@/features/auth/api/authApi';
import { AuthShell } from '@/features/auth/components/AuthShell';
import { useAuth } from '@/features/auth/context/authContext';
import {
  otpVerifySchema,
  type OtpVerifyFormValues,
} from '@/features/auth/schemas/authSchemas';
import { ApiError } from '@/lib/httpClient';
import { DEMO_OTP_CODE } from '@/mocks/fixtures/authFixtures';
import { ROLE_LABELS } from '@/types/auth';

interface LocationState {
  from?: string;
}

export function VerifyOtpPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as LocationState | null)?.from || '/app';
  const { pendingChallenge, loginAsDemoUser } = useAuth();
  const [serverError, setServerError] = useState<string | null>(null);
  const [resentNotice, setResentNotice] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<OtpVerifyFormValues>({
    resolver: zodResolver(otpVerifySchema),
    defaultValues: {
      code: '',
    },
  });

  const verifyMutation = useMutation({
    mutationFn: (code: string) => {
      if (!pendingChallenge) {
        throw new ApiError('Aucune demande de vérification en cours.', 400, 'NO_CHALLENGE');
      }
      return verifyDemoOtp({
        code,
        pendingUser: pendingChallenge.pendingUser,
      });
    },
    onSuccess: (response) => {
      setServerError(null);
      loginAsDemoUser(response.user);
      navigate(from, { replace: true });
    },
    onError: (error) => {
      setServerError(
        error instanceof ApiError
          ? error.message
          : 'Erreur lors de la vérification du code OTP.',
      );
    },
  });

  if (!pendingChallenge) {
    return (
      <AuthShell
        badgeLabel="Vérification OTP"
        sideTitle="Aucune vérification en attente"
        sideDescription="Démarrez une connexion ou une inscription de démonstration pour générer un code OTP simulé."
        sidePoints={[
          'Sécurité : aucune session n’est ouverte sans validation explicite',
          'En mode démo, le code de test est affiché à l’écran',
        ]}
      >
        <div className="space-y-4">
          <h2 className="font-heading text-2xl font-bold text-[var(--color-text)]">
            Vérification non initiée
          </h2>
          <p className="text-sm leading-relaxed text-[var(--color-text-secondary)]">
            Saisissez d&apos;abord votre numéro de téléphone sur l&apos;écran de connexion ou
            d&apos;inscription.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              to="/connexion"
              className={buttonVariants({ variant: 'primary', size: 'md' })}
            >
              Aller à la connexion
            </Link>
            <Link
              to="/inscription"
              className={buttonVariants({ variant: 'secondary', size: 'md' })}
            >
              Créer un compte
            </Link>
          </div>
        </div>
      </AuthShell>
    );
  }

  return (
    <AuthShell
      badgeLabel="Vérification OTP · Démo"
      sideTitle="Confirmez votre numéro en mode démonstration"
      sideDescription={`Un code à 6 chiffres a été simulé pour le numéro ${pendingChallenge.phone}.`}
      sidePoints={[
        `Profil préparé : ${pendingChallenge.pendingUser.displayName}`,
        `Rôle(s) : ${pendingChallenge.pendingUser.roles.map((r) => ROLE_LABELS[r]).join(' + ')}`,
        `Commune : ${pendingChallenge.pendingUser.commune} (${pendingChallenge.pendingUser.department})`,
      ]}
    >
      <div>
        <h2 className="font-heading text-2xl font-bold tracking-tight text-[var(--color-text)]">
          Saisir le code OTP (simulation)
        </h2>
        <p className="mt-1.5 text-sm text-[var(--color-text-secondary)]">
          Aucun SMS réel n&apos;est envoyé. Utilisez le code de démonstration ci-dessous pour
          valider votre session fictive.
        </p>

        {/* Encadré transparent indiquant le code de démonstration */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-green)] px-4 py-3.5">
          <div className="flex items-center gap-2.5 text-sm">
            <KeyRound className="h-4 w-4 shrink-0 text-[var(--color-primary)]" aria-hidden="true" />
            <span className="text-[var(--color-text-on-green-surface)]">
              Code OTP démo :{' '}
              <strong className="font-heading text-base font-extrabold tracking-widest text-[var(--color-primary-hover)] tabular-nums">
                {pendingChallenge.demoHintCode || DEMO_OTP_CODE}
              </strong>
            </span>
          </div>
          <Button
            variant="secondary"
            size="sm"
            onClick={() =>
              setValue('code', pendingChallenge.demoHintCode || DEMO_OTP_CODE, {
                shouldValidate: true,
              })
            }
          >
            Pré-remplir le code
          </Button>
        </div>

        <form
          onSubmit={handleSubmit((values) => {
            setServerError(null);
            verifyMutation.mutate(values.code);
          })}
          noValidate
          className="mt-6 space-y-5"
        >
          <div>
            <label
              htmlFor="otp-code"
              className="mb-1.5 block text-sm font-medium text-[var(--color-text)]"
            >
              Code de vérification à 6 chiffres
            </label>
            <input
              id="otp-code"
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              placeholder="229400"
              aria-invalid={errors.code ? 'true' : 'false'}
              className="min-h-[48px] w-full max-w-xs rounded-lg border border-[var(--color-border-strong)] bg-white px-4 text-center font-heading text-xl font-bold tracking-[0.35em] text-[var(--color-text)] tabular-nums focus:border-[var(--color-primary)]"
              {...register('code')}
            />
            {errors.code ? (
              <p role="alert" className="mt-1.5 text-xs font-medium text-[var(--color-error)]">
                {errors.code.message}
              </p>
            ) : null}
          </div>

          {serverError ? (
            <div
              role="alert"
              className="flex items-center gap-2 rounded-lg border border-[#FECDCA] bg-[#FEF3F2] px-4 py-3 text-sm text-[var(--color-error)]"
            >
              <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{serverError}</span>
            </div>
          ) : null}

          {resentNotice ? (
            <p
              role="status"
              className="flex items-center gap-2 text-xs font-medium text-[var(--color-primary)]"
            >
              <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Code de démonstration toujours actif : {DEMO_OTP_CODE}.</span>
            </p>
          ) : null}

          <div className="flex flex-wrap items-center gap-3">
            <Button type="submit" size="lg" disabled={verifyMutation.isPending}>
              {verifyMutation.isPending ? 'Vérification...' : 'Valider et ouvrir mon espace'}
            </Button>

            <Button
              variant="ghost"
              size="sm"
              onClick={() => setResentNotice(true)}
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Renvoyer (démo)
            </Button>
          </div>
        </form>

        <div className="mt-6 border-t border-[var(--color-border)] pt-4">
          <Link
            to={pendingChallenge.mode === 'register' ? '/inscription' : '/connexion'}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--color-text-secondary)] hover:text-[var(--color-primary)] hover:underline"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Modifier le numéro saisi
          </Link>
        </div>
      </div>
    </AuthShell>
  );
}
