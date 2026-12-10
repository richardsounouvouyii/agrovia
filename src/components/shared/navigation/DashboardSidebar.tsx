import { useEffect, useRef } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { ArrowLeft, X } from 'lucide-react';
import { AgroviaLogo } from '@/components/shared/AgroviaLogo';
import {
  getSidebarNavItems,
  type DashboardNavItem,
} from '@/components/shared/navigation/dashboardNavItems';
import { Badge } from '@/components/ui/Badge';
import { useAuth } from '@/features/auth/context/authContext';
import { cn } from '@/lib/cn';
import { ROLE_LABELS } from '@/types/auth';

export interface DashboardSidebarProps {
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

function SidebarNavList({
  items,
  onNavigate,
}: {
  items: DashboardNavItem[];
  onNavigate?: () => void;
}) {
  return (
    <nav aria-label="Navigation de l'espace connecté" className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
      {items.map((item) => {
        const Icon = item.icon;
        return (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            onClick={onNavigate}
            className={({ isActive }) =>
              cn(
                'flex min-h-[44px] items-center justify-between gap-2 rounded-lg px-3 py-2 text-sm transition-colors',
                isActive
                  ? 'bg-[var(--color-surface-green)] font-semibold text-[var(--color-primary)]'
                  : 'font-medium text-[var(--color-text)] hover:bg-[var(--color-bg)] hover:text-[var(--color-primary)]',
              )
            }
          >
            <span className="flex min-w-0 items-center gap-2.5">
              <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="truncate">{item.label}</span>
            </span>
            {item.lotBadge ? (
              <span className="shrink-0 rounded bg-[#EEF2EF] px-1.5 py-0.5 text-[10px] font-semibold text-[var(--color-text-secondary)]">
                {item.lotBadge}
              </span>
            ) : null}
          </NavLink>
        );
      })}
    </nav>
  );
}

export function DashboardSidebar({
  mobileOpen,
  onCloseMobile,
}: DashboardSidebarProps) {
  const { user } = useAuth();
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!mobileOpen) return;
    closeButtonRef.current?.focus();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onCloseMobile();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [mobileOpen, onCloseMobile]);

  if (!user) return null;

  const items = getSidebarNavItems(user.activeRole);

  const sidebarContent = (
    <div className="flex h-full flex-col bg-white">
      <div className="border-b border-[var(--color-border)] px-4 py-4">
        <Link to="/" className="inline-block rounded-lg">
          <AgroviaLogo showTagline />
        </Link>
        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          <Badge variant="green">{ROLE_LABELS[user.activeRole]}</Badge>
          <Badge variant="outline">{user.commune}</Badge>
        </div>
      </div>

      <SidebarNavList items={items} onNavigate={onCloseMobile} />

      <div className="border-t border-[var(--color-border)] p-3">
        <Link
          to="/"
          onClick={onCloseMobile}
          className="flex min-h-[42px] items-center gap-2 rounded-lg px-3 text-sm font-medium text-[var(--color-text-secondary)] hover:bg-[var(--color-bg)] hover:text-[var(--color-primary)]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Retour au site public</span>
        </Link>
      </div>
    </div>
  );

  return (
    <>
      {/* Sidebar desktop */}
      <aside className="hidden w-64 shrink-0 border-r border-[var(--color-border)] bg-white lg:block">
        <div className="sticky top-0 h-[calc(100vh-37px)]">{sidebarContent}</div>
      </aside>

      {/* Tiroir sidebar mobile */}
      {mobileOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Menu de l'espace connecté"
          className="fixed inset-0 z-50 flex lg:hidden"
        >
          <div
            className="fixed inset-0 bg-[#18251E]/45"
            aria-hidden="true"
            onClick={onCloseMobile}
          />
          <div className="relative flex h-full w-full max-w-xs flex-col border-r border-[var(--color-border)] bg-white">
            <div className="flex items-center justify-between border-b border-[var(--color-border)] px-4 py-3">
              <span className="font-heading text-sm font-bold text-[var(--color-text)]">
                Navigation espace
              </span>
              <button
                ref={closeButtonRef}
                type="button"
                onClick={onCloseMobile}
                aria-label="Fermer le menu de l'espace"
                className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[var(--color-border)] text-[var(--color-text)] hover:bg-[var(--color-surface-green)]"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
            <div className="flex-1 overflow-hidden">{sidebarContent}</div>
          </div>
        </div>
      ) : null}
    </>
  );
}
