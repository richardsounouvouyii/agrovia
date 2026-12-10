import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  HeartPulse,
  Package,
  PlusCircle,
  ShieldCheck,
  Store,
  User,
} from 'lucide-react';
import { EmptyState, ErrorState } from '@/components/shared/StateBlocks';
import { Badge } from '@/components/ui/Badge';
import { buttonVariants } from '@/components/ui/buttonVariants';
import { Skeleton } from '@/components/ui/Skeleton';
import { useAuth } from '@/features/auth/context/authContext';
import { RoleSwitchBanner } from '@/features/dashboard/components/RoleSwitchBanner';
import { useDashboardOverview } from '@/features/dashboard/hooks/useDashboardOverview';
import { cn } from '@/lib/cn';
import { formatXof } from '@/lib/format';

export function DashboardHomePage() {
  const { user } = useAuth();
  const activeRole = user?.activeRole ?? 'agriculteur';
  const { data, isLoading, isError, refetch } = useDashboardOverview(activeRole);

  if (!user) return null;

  return (
    <div className="space-y-6">
      <RoleSwitchBanner />

      {isLoading ? (
        <div aria-busy="true" aria-label="Chargement du tableau de bord" className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-3">
            {Array.from({ length: 3 }).map((_, idx) => (
              <Skeleton key={idx} className="h-28 rounded-2xl" />
            ))}
          </div>
          <Skeleton className="h-64 rounded-2xl" />
        </div>
      ) : isError || !data ? (
        <ErrorState
          title="Impossible de charger la synthèse du tableau de bord"
          description="Une erreur est survenue lors de la récupération de vos données de démonstration."
          onRetry={() => {
            void refetch();
          }}
        />
      ) : (
        <>
          {/* Bandeau contextuel + synthèses chiffrées (données de démonstration) */}
          <section aria-labelledby="synthese-espace-titre" className="space-y-4">
            <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h2
                  id="synthese-espace-titre"
                  className="font-heading text-lg font-bold text-[var(--color-text)] sm:text-xl"
                >
                  {data.headline}
                </h2>
                <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
                  {data.summary}
                </p>
              </div>
              <Badge variant="outline" className="shrink-0 self-start whitespace-nowrap sm:self-auto">
                Synthèse démo · Chiffres fictifs
              </Badge>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {data.metrics.map((metric) => (
                <div
                  key={metric.id}
                  className={cn(
                    'rounded-2xl border p-5 shadow-subtle',
                    metric.tone === 'primary'
                      ? 'border-[var(--color-primary)]/25 bg-[var(--color-surface-green)]'
                      : metric.tone === 'ochre'
                        ? 'border-[var(--color-ochre)]/35 bg-[#FAF4EA]'
                        : 'border-[var(--color-border)] bg-white',
                  )}
                >
                  <p className="text-xs font-semibold tracking-wide text-[var(--color-text-secondary)] uppercase">
                    {metric.label}
                  </p>
                  <p className="mt-2 font-heading text-2xl font-extrabold text-[var(--color-text)] tabular-nums">
                    {metric.valueText}
                  </p>
                  <p className="mt-1 text-xs text-[var(--color-text-secondary)]">
                    {metric.helperText}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* Grille asymétrique 7/5 : tâches + activités à gauche, raccourcis + cadre sécurité à droite */}
          <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
            <div className="space-y-6 lg:col-span-7">
              {/* Tâches prioritaires */}
              <section
                aria-labelledby="taches-prioritaires-titre"
                className="rounded-2xl border border-[var(--color-border)] bg-white p-5 shadow-subtle sm:p-6"
              >
                <div className="flex items-center justify-between gap-2 border-b border-[var(--color-border)] pb-3.5">
                  <h2
                    id="taches-prioritaires-titre"
                    className="font-heading text-lg font-bold text-[var(--color-text)]"
                  >
                    Tâches à traiter
                  </h2>
                  <Badge variant="green">{data.priorityTasks.length} action(s)</Badge>
                </div>

                {data.priorityTasks.length === 0 ? (
                  <EmptyState
                    className="mt-4"
                    title="Aucune tâche en attente"
                    description="Tout est à jour dans cet espace de démonstration."
                  />
                ) : (
                  <ul className="mt-4 divide-y divide-[var(--color-border)]">
                    {data.priorityTasks.map((task) => (
                      <li key={task.id} className="py-4 first:pt-1 last:pb-1">
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                          <div className="space-y-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <Badge
                                variant={task.priority === 'haute' ? 'ochre' : 'neutral'}
                              >
                                {task.statusLabel}
                              </Badge>
                              <h3 className="text-sm font-bold text-[var(--color-text)]">
                                {task.title}
                              </h3>
                            </div>
                            <p className="text-xs leading-relaxed text-[var(--color-text-secondary)] sm:text-sm">
                              {task.description}
                            </p>
                          </div>

                          <Link
                            to={task.to}
                            className={buttonVariants({
                              variant: 'secondary',
                              size: 'sm',
                              className: 'shrink-0 self-start',
                            })}
                          >
                            {task.actionLabel}
                            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                          </Link>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </section>

              {/* Activités récentes */}
              <section
                aria-labelledby="activite-recente-titre"
                className="rounded-2xl border border-[var(--color-border)] bg-white p-5 shadow-subtle sm:p-6"
              >
                <h2
                  id="activite-recente-titre"
                  className="border-b border-[var(--color-border)] pb-3.5 font-heading text-lg font-bold text-[var(--color-text)]"
                >
                  Activité récente (démo)
                </h2>

                {data.recentActivities.length === 0 ? (
                  <p className="mt-4 text-sm text-[var(--color-text-secondary)]">
                    Aucune activité de démonstration enregistrée pour ce rôle pour le moment.
                  </p>
                ) : (
                  <ul className="mt-4 space-y-3">
                    {data.recentActivities.map((activity) => (
                      <li
                        key={activity.id}
                        className="flex flex-col gap-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] p-4 sm:flex-row sm:items-center sm:justify-between"
                      >
                        <div>
                          <Link
                            to={activity.to}
                            className="text-sm font-bold text-[var(--color-text)] hover:text-[var(--color-primary)] hover:underline"
                          >
                            {activity.title}
                          </Link>
                          <p className="mt-0.5 text-xs text-[var(--color-text-secondary)]">
                            {activity.meta}
                          </p>
                        </div>
                        <div className="flex items-center gap-2.5 sm:shrink-0">
                          {activity.amountXof !== undefined ? (
                            <span className="font-heading text-sm font-bold text-[var(--color-text)] tabular-nums">
                              {formatXof(activity.amountXof)}
                            </span>
                          ) : null}
                          <Badge variant="green">{activity.statusLabel}</Badge>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            </div>

            {/* Colonne droite : raccourcis contextuels & rappels sécurité */}
            <div className="space-y-6 lg:col-span-5">
              <section
                aria-labelledby="raccourcis-titre"
                className="rounded-2xl border border-[var(--color-border)] bg-white p-5 shadow-subtle sm:p-6"
              >
                <h2
                  id="raccourcis-titre"
                  className="font-heading text-lg font-bold text-[var(--color-text)]"
                >
                  Raccourcis rapides
                </h2>
                <div className="mt-4 grid gap-2.5">
                  <Link
                    to="/marketplace"
                    className="flex min-h-[52px] items-center justify-between gap-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] px-4 py-3 text-sm font-semibold text-[var(--color-text)] transition-colors hover:border-[var(--color-primary)] hover:bg-[var(--color-surface-green)] hover:text-[var(--color-primary)]"
                  >
                    <span className="flex items-center gap-2.5">
                      <Store className="h-4 w-4 text-[var(--color-primary)]" aria-hidden="true" />
                      Parcourir le marché fourrage &amp; fumier
                    </span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>

                  <Link
                    to="/app/annonces/nouvelle"
                    className="flex min-h-[52px] items-center justify-between gap-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] px-4 py-3 text-sm font-semibold text-[var(--color-text)] transition-colors hover:border-[var(--color-primary)] hover:bg-[var(--color-surface-green)] hover:text-[var(--color-primary)]"
                  >
                    <span className="flex items-center gap-2.5">
                      <PlusCircle className="h-4 w-4 text-[var(--color-primary)]" aria-hidden="true" />
                      Publier une annonce (Lot 4)
                    </span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>

                  {activeRole === 'eleveur' ? (
                    <Link
                      to="/veterinaires"
                      className="flex min-h-[52px] items-center justify-between gap-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] px-4 py-3 text-sm font-semibold text-[var(--color-text)] transition-colors hover:border-[var(--color-primary)] hover:bg-[var(--color-surface-green)] hover:text-[var(--color-primary)]"
                    >
                      <span className="flex items-center gap-2.5">
                        <HeartPulse className="h-4 w-4 text-[var(--color-primary)]" aria-hidden="true" />
                        Consulter l&apos;annuaire vétérinaire
                      </span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                  ) : (
                    <Link
                      to="/app/annonces"
                      className="flex min-h-[52px] items-center justify-between gap-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] px-4 py-3 text-sm font-semibold text-[var(--color-text)] transition-colors hover:border-[var(--color-primary)] hover:bg-[var(--color-surface-green)] hover:text-[var(--color-primary)]"
                    >
                      <span className="flex items-center gap-2.5">
                        <Package className="h-4 w-4 text-[var(--color-primary)]" aria-hidden="true" />
                        Gérer mes annonces (Lot 4)
                      </span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                  )}

                  <Link
                    to="/app/profil"
                    className="flex min-h-[52px] items-center justify-between gap-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] px-4 py-3 text-sm font-semibold text-[var(--color-text)] transition-colors hover:border-[var(--color-primary)] hover:bg-[var(--color-surface-green)] hover:text-[var(--color-primary)]"
                  >
                    <span className="flex items-center gap-2.5">
                      <User className="h-4 w-4 text-[var(--color-primary)]" aria-hidden="true" />
                      Gérer mon profil et mes rôles
                    </span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>
              </section>

              {activeRole === 'eleveur' ? (
                <div className="rounded-2xl border border-[var(--color-ochre)]/45 bg-[#FAF4EA] p-5 text-sm text-[#4C3410]">
                  <p className="flex items-center gap-2 font-bold text-[#3C280B]">
                    <AlertCircle className="h-4 w-4 shrink-0 text-[var(--color-ochre)]" aria-hidden="true" />
                    Santé animale · Rappel d&apos;urgence
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed">
                    En cas d&apos;urgence vétérinaire sur votre troupeau, contactez directement un
                    vétérinaire habilité. Le carnet sanitaire (Lot 5) restera strictement privé.
                  </p>
                </div>
              ) : null}

              <div className="rounded-2xl border border-[var(--color-border)] bg-white p-5 text-xs leading-relaxed text-[var(--color-text-secondary)]">
                <p className="flex items-center gap-2 font-semibold text-[var(--color-text)]">
                  <ShieldCheck className="h-4 w-4 text-[var(--color-primary)]" aria-hidden="true" />
                  Cadre de démonstration &amp; sécurité
                </p>
                <ul className="mt-2.5 space-y-1.5">
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--color-primary)]" aria-hidden="true" />
                    <span>Session fictive isolée dans `sessionStorage` (aucun jeton réel).</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--color-primary)]" aria-hidden="true" />
                    <span>Les autorisations réelles seront appliquées par le futur backend FastAPI.</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
