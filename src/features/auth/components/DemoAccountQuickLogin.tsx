import { ArrowRight, UserCheck } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { DEMO_ACCOUNTS } from '@/mocks/fixtures/authFixtures';
import { ROLE_LABELS, type DemoUser } from '@/types/auth';

export interface DemoAccountQuickLoginProps {
  onSelectAccount: (account: DemoUser) => void;
}

export function DemoAccountQuickLogin({ onSelectAccount }: DemoAccountQuickLoginProps) {
  return (
    <div className="mt-8 border-t border-[var(--color-border)] pt-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-heading text-sm font-bold tracking-wide text-[var(--color-text)] uppercase">
          Accès rapide · Profils de démonstration
        </h2>
        <Badge variant="ochre">Session fictive</Badge>
      </div>
      <p className="mt-1.5 text-xs leading-relaxed text-[var(--color-text-secondary)]">
        Testez immédiatement l&apos;espace connecté sans saisir de code OTP, y compris le
        cumul Agriculteur + Éleveur sur un seul compte.
      </p>

      <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
        {DEMO_ACCOUNTS.map((account) => (
          <button
            key={account.id}
            type="button"
            onClick={() => onSelectAccount(account)}
            className="group flex min-h-[68px] cursor-pointer items-center justify-between gap-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] px-3.5 py-3 text-left transition-colors hover:border-[var(--color-primary)] hover:bg-[var(--color-surface-green)]"
          >
            <div className="min-w-0">
              <p className="flex items-center gap-1.5 truncate text-sm font-bold text-[var(--color-text)]">
                <UserCheck
                  className="h-4 w-4 shrink-0 text-[var(--color-primary)]"
                  aria-hidden="true"
                />
                <span className="truncate">{account.displayName}</span>
              </p>
              <p className="mt-0.5 truncate text-xs text-[var(--color-text-secondary)]">
                {account.roles.map((r) => ROLE_LABELS[r]).join(' + ')} · {account.commune}
              </p>
            </div>
            <ArrowRight
              className="h-4 w-4 shrink-0 text-[var(--color-text-secondary)] transition-transform group-hover:translate-x-0.5 group-hover:text-[var(--color-primary)]"
              aria-hidden="true"
            />
          </button>
        ))}
      </div>
    </div>
  );
}
