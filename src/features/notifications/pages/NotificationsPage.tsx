import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Bell,
  CheckCheck,
  CheckCircle2,
  Info,
  SlidersHorizontal,
} from 'lucide-react';
import { EmptyState, ErrorState } from '@/components/shared/StateBlocks';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Skeleton } from '@/components/ui/Skeleton';
import {
  useMarkAllNotificationsRead,
  useMarkNotificationRead,
  useNotificationsState,
  useUpdateNotificationPreferences,
} from '@/features/notifications/hooks/useNotifications';
import { cn } from '@/lib/cn';
import type {
  NotificationCategory,
  NotificationPreferencesDto,
} from '@/types/operations';

const CATEGORY_LABELS: Record<NotificationCategory, string> = {
  commande: 'Commande',
  transport: 'Transport',
  sante: 'Santé animale',
  message: 'Messagerie',
  securite: 'Sécurité',
};

const PREFERENCE_ITEMS: readonly {
  key: keyof NotificationPreferencesDto;
  label: string;
  helper: string;
}[] = [
  {
    key: 'ordersAlerts',
    label: 'Commandes, achats et ventes',
    helper: 'Confirmations vendeur, préparation et réception simulée.',
  },
  {
    key: 'transportAlerts',
    label: 'Devis et étapes de transport',
    helper: 'Nouveaux devis FCFA, enlèvement et remise déclarée.',
  },
  {
    key: 'animalHealthReminders',
    label: 'Rappels sanitaires privés',
    helper: 'Échéances de vaccination ou déparasitage de votre cheptel.',
  },
  {
    key: 'messagesAlerts',
    label: 'Nouveaux messages autorisés',
    helper: 'Réponses sur vos fils de commande, transport ou soin.',
  },
  {
    key: 'securityAlerts',
    label: 'Alertes de sécurité et connexion',
    helper: 'Notifications importantes liées à votre session et vos accès.',
  },
];

export function NotificationsPage() {
  const { data, isLoading, isError, refetch } = useNotificationsState();
  const markRead = useMarkNotificationRead();
  const markAllRead = useMarkAllNotificationsRead();
  const updatePrefs = useUpdateNotificationPreferences();

  const [filterMode, setFilterMode] = useState<'all' | 'unread'>('all');
  const [prefFeedback, setPrefFeedback] = useState<string | null>(null);

  const items = (data?.items ?? []).filter((n) => (filterMode === 'unread' ? !n.read : true));
  const unreadCount = data?.unreadCount ?? 0;
  const preferences = data?.preferences;

  const handleTogglePreference = (key: keyof NotificationPreferencesDto) => {
    if (!preferences) return;
    setPrefFeedback(null);
    updatePrefs.mutate(
      { [key]: !preferences[key] },
      {
        onSuccess: () => {
          setPrefFeedback('Préférences de notifications mises à jour (mode démo).');
        },
      },
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Badge variant="green">
            <Bell className="h-3.5 w-3.5" aria-hidden="true" />
            Centre d&apos;alertes · {unreadCount} non lue{unreadCount > 1 ? 's' : ''}
          </Badge>
          <h1 className="mt-2 font-heading text-2xl font-extrabold tracking-tight text-[var(--color-text)] sm:text-3xl">
            Notifications &amp; préférences
          </h1>
          <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
            Consultez vos alertes de commandes, transport, rappels sanitaires et messages.
          </p>
        </div>

        <Button
          variant="secondary"
          size="md"
          disabled={unreadCount === 0 || markAllRead.isPending}
          onClick={() => markAllRead.mutate()}
        >
          <CheckCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
          Tout marquer comme lu
        </Button>
      </div>

      <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
        {/* Liste des notifications */}
        <section className="space-y-4 lg:col-span-7">
          <div className="flex flex-wrap gap-2" role="group" aria-label="Filtrer les notifications">
            <button
              type="button"
              aria-pressed={filterMode === 'all'}
              onClick={() => setFilterMode('all')}
              className={cn(
                'min-h-[40px] cursor-pointer rounded-lg px-3.5 text-sm font-semibold transition-colors',
                filterMode === 'all'
                  ? 'bg-[var(--color-primary)] text-white'
                  : 'border border-[var(--color-border)] bg-white text-[var(--color-text)] hover:border-[var(--color-primary)]',
              )}
            >
              Toutes ({data?.items.length ?? 0})
            </button>
            <button
              type="button"
              aria-pressed={filterMode === 'unread'}
              onClick={() => setFilterMode('unread')}
              className={cn(
                'min-h-[40px] cursor-pointer rounded-lg px-3.5 text-sm font-semibold transition-colors',
                filterMode === 'unread'
                  ? 'bg-[var(--color-primary)] text-white'
                  : 'border border-[var(--color-border)] bg-white text-[var(--color-text)] hover:border-[var(--color-primary)]',
              )}
            >
              Non lues ({unreadCount})
            </button>
          </div>

          {isLoading ? (
            <div aria-busy="true" className="space-y-3">
              <Skeleton className="h-28 rounded-2xl" />
              <Skeleton className="h-28 rounded-2xl" />
            </div>
          ) : isError ? (
            <ErrorState
              title="Impossible de charger vos notifications"
              description="Une erreur réseau est survenue."
              onRetry={() => {
                void refetch();
              }}
            />
          ) : items.length === 0 ? (
            <EmptyState
              title={
                filterMode === 'unread'
                  ? 'Toutes vos notifications sont lues'
                  : 'Aucune notification pour le moment'
              }
              description="Vos alertes liées aux commandes, livraisons et rappels sanitaires apparaîtront ici."
            />
          ) : (
            <ul className="space-y-3">
              {items.map((notif) => (
                <li
                  key={notif.id}
                  className={cn(
                    'rounded-2xl border p-4 shadow-subtle transition-colors sm:p-5',
                    notif.read
                      ? 'border-[var(--color-border)] bg-white'
                      : 'border-[var(--color-primary)]/45 bg-[var(--color-surface-green)]',
                  )}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant={notif.read ? 'outline' : 'solidGreen'}>
                        {CATEGORY_LABELS[notif.category]}
                      </Badge>
                      {!notif.read ? <Badge variant="ochre">Non lue</Badge> : null}
                    </div>
                    <span className="text-xs text-[var(--color-text-secondary)]">
                      {notif.createdAtLabel}
                    </span>
                  </div>

                  <h2 className="mt-2 font-heading text-base font-bold text-[var(--color-text)]">
                    {notif.title}
                  </h2>
                  <p className="mt-1 text-sm leading-relaxed text-[var(--color-text-secondary)]">
                    {notif.body}
                  </p>

                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 pt-1">
                    {notif.actionTo && notif.actionLabel ? (
                      <Link
                        to={notif.actionTo}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--color-primary)] hover:underline"
                      >
                        {notif.actionLabel}
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </Link>
                    ) : (
                      <span />
                    )}

                    {!notif.read ? (
                      <Button
                        variant="secondary"
                        size="sm"
                        disabled={markRead.isPending}
                        onClick={() => markRead.mutate(notif.id)}
                      >
                        Marquer comme lue
                      </Button>
                    ) : null}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Préférences */}
        <aside className="rounded-2xl border border-[var(--color-border)] bg-white p-5 shadow-subtle sm:p-6 lg:col-span-5">
          <h2 className="flex items-center gap-2 font-heading text-lg font-bold text-[var(--color-text)]">
            <SlidersHorizontal
              className="h-5 w-5 text-[var(--color-primary)]"
              aria-hidden="true"
            />
            Préférences d&apos;alertes
          </h2>
          <p className="mt-1 text-xs text-[var(--color-text-secondary)]">
            Activez ou désactivez les alertes affichées dans votre espace connecté.
          </p>

          {prefFeedback ? (
            <p
              role="status"
              className="mt-3 flex items-center gap-1.5 rounded-lg bg-[var(--color-surface-green)] px-3 py-2 text-xs font-medium text-[var(--color-primary-hover)]"
            >
              <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{prefFeedback}</span>
            </p>
          ) : null}

          {preferences ? (
            <div className="mt-4 space-y-3">
              {PREFERENCE_ITEMS.map((item) => (
                <label
                  key={item.key}
                  className="flex cursor-pointer items-start gap-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] p-3.5"
                >
                  <input
                    type="checkbox"
                    checked={preferences[item.key]}
                    disabled={updatePrefs.isPending}
                    onChange={() => handleTogglePreference(item.key)}
                    className="mt-1 h-4 w-4 accent-[var(--color-primary)]"
                  />
                  <span className="min-w-0">
                    <span className="block text-sm font-semibold text-[var(--color-text)]">
                      {item.label}
                    </span>
                    <span className="mt-0.5 block text-xs text-[var(--color-text-secondary)]">
                      {item.helper}
                    </span>
                  </span>
                </label>
              ))}
            </div>
          ) : null}

          <div className="mt-4 flex items-start gap-2 rounded-xl bg-[var(--color-bg)] p-3 text-xs text-[var(--color-text-secondary)]">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-primary)]" aria-hidden="true" />
            <p>
              Les alertes par SMS, serveur vocal ou notifications mobiles natives sont prévues dans
              une phase ultérieure après intégration du backend et des opérateurs locaux.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
