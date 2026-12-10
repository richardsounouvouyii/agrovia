import { NavLink } from 'react-router-dom';
import { getMobileBottomNavItems } from '@/components/shared/navigation/dashboardNavItems';
import { useAuth } from '@/features/auth/context/authContext';
import { cn } from '@/lib/cn';

export function MobileBottomNav() {
  const { user } = useAuth();
  if (!user) return null;

  const items = getMobileBottomNavItems(user.activeRole);

  return (
    <nav
      aria-label="Navigation rapide mobile"
      className="fixed right-0 bottom-0 left-0 z-30 border-t border-[var(--color-border)] bg-white lg:hidden"
    >
      <ul className="grid grid-cols-4">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <li key={item.to}>
              <NavLink
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  cn(
                    'flex min-h-[56px] flex-col items-center justify-center gap-1 px-1 py-1.5 text-[11px] font-medium transition-colors',
                    isActive
                      ? 'bg-[var(--color-surface-green)] font-semibold text-[var(--color-primary)]'
                      : 'text-[var(--color-text-secondary)] hover:text-[var(--color-primary)]',
                  )
                }
              >
                <Icon className="h-5 w-5" aria-hidden="true" />
                <span className="truncate">{item.shortLabel ?? item.label}</span>
              </NavLink>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
