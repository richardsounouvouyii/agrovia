import { Outlet } from 'react-router-dom';
import { DemoBanner } from '@/components/shared/navigation/DemoBanner';
import { PublicFooter } from '@/components/shared/navigation/PublicFooter';
import { PublicTopbar } from '@/components/shared/navigation/PublicTopbar';

export function PublicLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-[var(--color-bg)] text-[var(--color-text)]">
      <a
        href="#contenu-principal"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-[var(--color-primary)] focus:px-4 focus:py-2.5 focus:text-sm focus:font-semibold focus:text-white"
      >
        Aller au contenu principal
      </a>

      <DemoBanner />
      <PublicTopbar />

      <main id="contenu-principal" className="flex-1">
        <Outlet />
      </main>

      <PublicFooter />
    </div>
  );
}
