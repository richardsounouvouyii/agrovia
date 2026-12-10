import { Link, useNavigate } from 'react-router-dom';
import { LogOut, Menu, Store } from 'lucide-react';
import { AgroviaLogo } from '@/components/shared/AgroviaLogo';
import { Button } from '@/components/ui/Button';
import { useAuth } from '@/features/auth/context/authContext';
import { cn } from '@/lib/cn';
import { ROLE_LABELS } from '@/types/auth';

export interface DashboardTopbarProps {
  onOpenMobileMenu: () => void;
}

export function DashboardTopbar({ onOpenMobileMenu }: DashboardTopbarProps) {
  const { user, switchActiveRole, logout } = useAuth();
  const navigate = useNavigate();

  if (!user) return null;

  const hasDualAgroRole =
    user.roles.includes('agriculteur') && user.roles.includes('eleveur');

  const handleLogout = () => {
    logout();
    navigate('/', { replace: true });
  };

  return (
    <header className="sticky top-0 z-30 border-b border-[var(--color-border)] bg-white">
      <div className="flex min-h-[64px] items-center justify-between gap-3 px-4 py-2 sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            aria-label="Ouvrir le menu de l'espace"
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-[var(--color-border)] text-[var(--color-text)] hover:bg-[var(--color-surface-green)] lg:hidden"
          >
            <Menu className="h-5 w-5" aria-hidden="true" />
          </button>

          <Link to="/" className="lg:hidden" aria-label="Agrovia — Accueil">
            <AgroviaLogo />
          </Link>

          <div className="hidden min-w-0 lg:block">
            <p className="truncate font-heading text-sm font-bold text-[var(--color-text)]">
              {user.displayName}
            </p>
            <p className="truncate text-xs text-[var(--color-text-secondary)]">
              {user.farmOrOrgName} · {user.commune} ({user.department})
            </p>
          </div>
        </div>

        {/* Bascule rapide multi-rôle Agriculteur <-> Éleveur sans seconde inscription */}
        <div className="flex items-center gap-2 sm:gap-3">
          {hasDualAgroRole ? (
            <div
              role="group"
              aria-label="Changer d'espace actif"
              className="hidden items-center rounded-lg border border-[var(--color-border)] bg-[var(--color-bg)] p-1 sm:inline-flex"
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
                      'min-h-[34px] cursor-pointer rounded-md px-3 text-xs font-semibold transition-colors',
                      isActive
                        ? 'bg-[var(--color-primary)] text-white'
                        : 'text-[var(--color-text-secondary)] hover:text-[var(--color-primary)]',
                    )}
                  >
                    {ROLE_LABELS[role]}
                  </button>
                );
              })}
            </div>
          ) : null}

          <Link
            to="/marketplace"
            className="hidden min-h-[40px] items-center gap-1.5 rounded-lg border border-[var(--color-border)] bg-white px-3 text-xs font-semibold text-[var(--color-text)] hover:border-[var(--color-primary)] hover:bg-[var(--color-surface-green)] hover:text-[var(--color-primary)] md:inline-flex"
          >
            <Store className="h-4 w-4" aria-hidden="true" />
            <span>Marché</span>
          </Link>

          <Button
            variant="ghost"
            size="sm"
            onClick={handleLogout}
            aria-label="Se déconnecter de la session démo"
            className="px-2.5 sm:px-3.5"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            <span className="hidden sm:inline">Déconnexion</span>
          </Button>
        </div>
      </div>
    </header>
  );
}
