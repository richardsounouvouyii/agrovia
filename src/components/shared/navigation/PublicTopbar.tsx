import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Menu } from 'lucide-react';
import { BRAND } from '@/app/brand';
import { AgroviaLogo } from '@/components/shared/AgroviaLogo';
import { MobileNavDrawer } from '@/components/shared/navigation/MobileNavDrawer';
import { PUBLIC_NAV_ITEMS } from '@/components/shared/navigation/publicNavItems';
import { buttonVariants } from '@/components/ui/buttonVariants';
import { Container } from '@/components/ui/Container';
import { cn } from '@/lib/cn';

export function PublicTopbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname, location.search]);

  const handleCloseMenu = useCallback(() => {
    setMobileMenuOpen(false);
    menuButtonRef.current?.focus();
  }, []);

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-[var(--color-border)] bg-white">
        <Container className="flex h-16 items-center justify-between gap-4 sm:h-[72px]">
          <Link
            to="/"
            aria-label={`${BRAND.name} — Retour à l'accueil`}
            className="rounded-lg py-1"
          >
            <AgroviaLogo showTagline />
          </Link>

          <nav aria-label="Navigation principale" className="hidden items-center gap-1 lg:flex">
            {PUBLIC_NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  cn(
                    'relative inline-flex min-h-[44px] items-center rounded-lg px-2.5 text-sm transition-colors xl:px-3.5',
                    isActive
                      ? 'bg-[var(--color-surface-green)] font-semibold text-[var(--color-primary)] after:absolute after:right-2.5 after:bottom-1 after:left-2.5 after:h-0.5 after:rounded-full after:bg-[var(--color-primary)] xl:after:right-3.5 xl:after:left-3.5'
                      : 'font-medium text-[var(--color-text)] hover:bg-[var(--color-surface-green)] hover:text-[var(--color-primary)]',
                  )
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="hidden items-center gap-2.5 lg:flex">
            <Link
              to="/connexion"
              className={buttonVariants({ variant: 'secondary', size: 'sm' })}
            >
              Se connecter
            </Link>
            <Link
              to="/inscription"
              className={buttonVariants({ variant: 'primary', size: 'sm' })}
            >
              Créer un compte
            </Link>
          </div>

          <button
            ref={menuButtonRef}
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            aria-label="Ouvrir le menu de navigation"
            aria-expanded={mobileMenuOpen}
            aria-controls="menu-mobile-agrovia"
            className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-[var(--color-border)] bg-white text-[var(--color-text)] hover:border-[var(--color-primary)] hover:bg-[var(--color-surface-green)] hover:text-[var(--color-primary)] lg:hidden"
          >
            <Menu className="h-5 w-5" aria-hidden="true" />
          </button>
        </Container>
      </header>

      <MobileNavDrawer open={mobileMenuOpen} onClose={handleCloseMenu} />
    </>
  );
}

