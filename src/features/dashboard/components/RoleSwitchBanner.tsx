import { ArrowLeftRight, Plus } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { useAuth } from '@/features/auth/context/authContext';
import { cn } from '@/lib/cn';
import { ROLE_LABELS } from '@/types/auth';

export function RoleSwitchBanner() {
  const { user, switchActiveRole, toggleAgroDualRole } = useAuth();
  if (!user) return null;

  const hasAgriculteur = user.roles.includes('agriculteur');
  const hasEleveur = user.roles.includes('eleveur');
  const isDualAgro = hasAgriculteur && hasEleveur;
  const canAddSecondAgroRole = (hasAgriculteur || hasEleveur) && !isDualAgro;
  const missingRole = hasAgriculteur ? 'eleveur' : 'agriculteur';

  return (
    <div className="flex flex-col gap-4 rounded-2xl border border-[var(--color-border)] bg-white p-5 shadow-subtle sm:p-6 xl:flex-row xl:items-center xl:justify-between">
      <div className="space-y-1.5">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="solidGreen">{ROLE_LABELS[user.activeRole]}</Badge>
          <Badge variant="outline">Session démo · {user.commune}</Badge>
          {user.proVerificationStatus === 'en_attente' ? (
            <Badge variant="ochre">Vérification pro en attente</Badge>
          ) : user.proVerificationStatus === 'verifie_demo' ? (
            <Badge variant="green">Professionnel vérifié (démo)</Badge>
          ) : null}
        </div>
        <h1 className="font-heading text-2xl font-extrabold tracking-tight text-[var(--color-text)] sm:text-[28px]">
          Bonjour, {user.displayName}
        </h1>
        <p className="text-sm text-[var(--color-text-secondary)]">
          {user.farmOrOrgName} · {user.commune} ({user.department})
        </p>
      </div>

      {isDualAgro ? (
        <div className="flex flex-col gap-1.5 xl:items-end">
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--color-text-secondary)]">
            <ArrowLeftRight className="h-3.5 w-3.5 text-[var(--color-primary)]" aria-hidden="true" />
            Bascule rapide sans seconde inscription
          </span>
          <div
            role="group"
            aria-label="Basculer entre l'espace Agriculteur et l'espace Éleveur"
            className="flex w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-bg)] p-1 sm:inline-flex sm:w-auto"
          >
            {(['agriculteur', 'eleveur'] as const).map((role) => {
              const isActive = user.activeRole === role;
              return (
                <button
                  key={role}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => switchActiveRole(role)}
                  className={cn(
                    'min-h-[38px] flex-1 cursor-pointer whitespace-nowrap rounded-md px-3.5 text-xs font-semibold transition-colors sm:flex-none sm:text-sm',
                    isActive
                      ? 'bg-[var(--color-primary)] text-white'
                      : 'text-[var(--color-text)] hover:text-[var(--color-primary)]',
                  )}
                >
                  Espace {ROLE_LABELS[role]}
                </button>
              );
            })}
          </div>
        </div>
      ) : canAddSecondAgroRole ? (
        <Button
          variant="subtle"
          size="sm"
          onClick={() => {
            toggleAgroDualRole(missingRole);
          }}
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Activer aussi le rôle {ROLE_LABELS[missingRole]}
        </Button>
      ) : null}
    </div>
  );
}
