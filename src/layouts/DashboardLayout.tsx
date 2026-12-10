import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { DashboardSidebar } from '@/components/shared/navigation/DashboardSidebar';
import { DashboardTopbar } from '@/components/shared/navigation/DashboardTopbar';
import { DemoBanner } from '@/components/shared/navigation/DemoBanner';
import { MobileBottomNav } from '@/components/shared/navigation/MobileBottomNav';

export function DashboardLayout() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="flex min-h-screen flex-col bg-[var(--color-bg)] text-[var(--color-text)]">
      <a
        href="#contenu-espace"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-[var(--color-primary)] focus:px-4 focus:py-2.5 focus:text-sm focus:font-semibold focus:text-white"
      >
        Aller au contenu principal
      </a>

      <DemoBanner />

      <div className="flex flex-1">
        <DashboardSidebar
          mobileOpen={mobileMenuOpen}
          onCloseMobile={() => setMobileMenuOpen(false)}
        />

        <div className="flex min-w-0 flex-1 flex-col">
          <DashboardTopbar onOpenMobileMenu={() => setMobileMenuOpen(true)} />

          <main
            id="contenu-espace"
            className="flex-1 px-4 py-6 pb-24 sm:px-6 lg:px-8 lg:py-8 lg:pb-10"
          >
            <div className="mx-auto w-full max-w-6xl">
              <Outlet />
            </div>
          </main>
        </div>
      </div>

      <MobileBottomNav />
    </div>
  );
}
