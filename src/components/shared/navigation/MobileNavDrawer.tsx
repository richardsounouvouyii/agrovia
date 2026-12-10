import { useEffect, useRef } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { ArrowRight, LayoutDashboard, LogOut, X } from 'lucide-react';
import { BRAND } from '@/app/brand';
import { AgroviaLogo } from '@/components/shared/AgroviaLogo';
import { PUBLIC_NAV_ITEMS } from '@/components/shared/navigation/publicNavItems';
import { Button } from '@/components/ui/Button';
import { buttonVariants } from '@/components/ui/buttonVariants';
import { useAuth } from '@/features/auth/context/authContext';
import { cn } from '@/lib/cn';

export interface MobileNavDrawerProps {
  open: boolean;
  onClose: () => void;
}

export function MobileNavDrawer({ open, onClose }: MobileNavDrawerProps) {
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const { isAuthenticated, logout } = useAuth();

  useEffect(() => {
    if (!open) return;

    closeButtonRef.current?.focus();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      id="menu-mobile-agrovia"
      role="dialog"
      aria-modal="true"
      aria-label="Menu de navigation"
      className="fixed inset-0 z-50 flex lg:hidden"
    >
      <div
        className="fixed inset-0 bg-[#18251E]/45"
        aria-hidden="true"
        onClick={onClose}
      />
      <div className="relative ml-auto flex h-full w-full max-w-xs flex-col border-l border-[var(--color-border)] bg-white p-5">
        <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-4">
          <AgroviaLogo />
          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Fermer le menu"
            className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-[var(--color-border)] text-[var(--color-text)] hover:bg-[var(--color-surface-green)]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <nav aria-label="Navigation mobile" className="mt-5 flex flex-1 flex-col gap-1">
          {PUBLIC_NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                cn(
                  'flex min-h-[44px] items-center justify-between rounded-lg px-3.5 text-base',
                  isActive
                    ? 'bg-[var(--color-surface-green)] font-semibold text-[var(--color-primary)]'
                    : 'font-medium text-[var(--color-text)] hover:bg-[var(--color-surface-green)]',
                )
              }
            >
              <span>{item.label}</span>
              <ArrowRight
                className="h-4 w-4 text-[var(--color-text-secondary)]"
                aria-hidden="true"
              />
            </NavLink>
          ))}
        </nav>

        <div className="mt-6 space-y-2.5 border-t border-[var(--color-border)] pt-5">
          {isAuthenticated ? (
            <>
              <Link
                to="/app"
                className={cn(buttonVariants({ variant: 'primary', size: 'md' }), 'w-full')}
              >
                <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
                Mon espace
              </Link>
              <Button
                variant="secondary"
                size="md"
                className="w-full"
                onClick={() => {
                  logout();
                  onClose();
                }}
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                Déconnexion
              </Button>
            </>
          ) : (
            <>
              <Link
                to="/inscription"
                className={cn(buttonVariants({ variant: 'primary', size: 'md' }), 'w-full')}
              >
                Créer un compte
              </Link>
              <Link
                to="/connexion"
                className={cn(buttonVariants({ variant: 'secondary', size: 'md' }), 'w-full')}
              >
                Se connecter
              </Link>
            </>
          )}
          <p className="pt-2 text-xs leading-relaxed text-[var(--color-text-secondary)]">
            Zone pilote : {BRAND.pilotDepartments.join(', ')}.
          </p>
        </div>
      </div>
    </div>
  );
}

