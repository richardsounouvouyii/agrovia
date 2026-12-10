import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Info } from 'lucide-react';
import { EmptyState, ErrorState } from '@/components/shared/StateBlocks';
import { Badge } from '@/components/ui/Badge';
import { Skeleton } from '@/components/ui/Skeleton';
import { useFinanceSummary } from '@/features/orders/hooks/useOrders';
import { cn } from '@/lib/cn';
import { formatDateFr, formatXof } from '@/lib/format';
import type { FinanceMovement } from '@/types/orders';

type MovementFilter = 'all' | FinanceMovement['type'];

const MOVEMENT_FILTERS: readonly { value: MovementFilter; label: string }[] = [
  { value: 'all', label: 'Tous les mouvements' },
  { value: 'paiement_simule', label: 'Paiements simulés' },
  { value: 'commission_simulee', label: 'Commissions (5 %)' },
  { value: 'reversement_simule', label: 'Reversements' },
  { value: 'remboursement_simule', label: 'Remboursements' },
];

export function FinancesPage() {
  const [filter, setFilter] = useState<MovementFilter>('all');
  const { data, isLoading, isError, refetch } = useFinanceSummary();

  const filteredMovements = useMemo(() => {
    const list = data?.movements ?? [];
    if (filter === 'all') return list;
    return list.filter((item) => item.type === filter);
  }, [data, filter]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <Badge variant="ochre">Simulation — aucun débit réel</Badge>
          <h1 className="mt-2 font-heading text-2xl font-extrabold tracking-tight text-[var(--color-text)] sm:text-3xl">
            Finances &amp; commissions (démo)
          </h1>
          <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
            Historique simulé des paiements, commissions (fixture 5 % configurable),
            reversements et remboursements en FCFA (XOF).
          </p>
        </div>
      </div>

      <div className="flex items-start gap-2.5 rounded-xl border border-[var(--color-ochre)]/45 bg-[#FAF4EA] px-4 py-3 text-xs leading-relaxed text-[#4C3410] sm:text-sm">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-ochre)]" aria-hidden="true" />
        <p>
          Les montants affichés proviennent uniquement de la session de démonstration. Aucun
          compte bancaire, Mobile Money ni séquestre réel n&apos;est connecté.
        </p>
      </div>

      {isLoading ? (
        <div aria-busy="true" className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, idx) => (
              <Skeleton key={idx} className="h-28 rounded-2xl" />
            ))}
          </div>
          <Skeleton className="h-64 rounded-2xl" />
        </div>
      ) : isError || !data ? (
        <ErrorState
          title="Impossible de charger la synthèse financière"
          description="Une erreur est survenue lors du chargement des mouvements de démonstration."
          onRetry={() => {
            void refetch();
          }}
        />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-2xl border border-[var(--color-primary)]/25 bg-[var(--color-surface-green)] p-5 shadow-subtle">
              <p className="text-xs font-semibold tracking-wide text-[var(--color-text-secondary)] uppercase">
                Volume brut simulé
              </p>
              <p className="mt-2 font-heading text-2xl font-extrabold text-[var(--color-text)] tabular-nums">
                {formatXof(data.grossVolumeXof)}
              </p>
              <p className="mt-1 text-xs text-[var(--color-text-on-green-surface)]">
                Paiements validés en démo
              </p>
            </div>

            <div className="rounded-2xl border border-[var(--color-border)] bg-white p-5 shadow-subtle">
              <p className="text-xs font-semibold tracking-wide text-[var(--color-text-secondary)] uppercase">
                Commissions ({data.commissionRateFixturePercent} % fixture)
              </p>
              <p className="mt-2 font-heading text-2xl font-extrabold text-[var(--color-text)] tabular-nums">
                {formatXof(data.totalCommissionsXof)}
              </p>
              <p className="mt-1 text-xs text-[var(--color-text-secondary)]">
                Taux configurable 4–5 %
              </p>
            </div>

            <div className="rounded-2xl border border-[var(--color-border)] bg-white p-5 shadow-subtle">
              <p className="text-xs font-semibold tracking-wide text-[var(--color-text-secondary)] uppercase">
                Reversements simulés
              </p>
              <p className="mt-2 font-heading text-2xl font-extrabold text-[var(--color-primary)] tabular-nums">
                {formatXof(data.totalPayoutsXof)}
              </p>
              <p className="mt-1 text-xs text-[var(--color-text-secondary)]">
                Après confirmation de réception
              </p>
            </div>

            <div className="rounded-2xl border border-[var(--color-border)] bg-white p-5 shadow-subtle">
              <p className="text-xs font-semibold tracking-wide text-[var(--color-text-secondary)] uppercase">
                Remboursements simulés
              </p>
              <p className="mt-2 font-heading text-2xl font-extrabold text-[var(--color-text)] tabular-nums">
                {formatXof(data.totalRefundsXof)}
              </p>
              <p className="mt-1 text-xs text-[var(--color-text-secondary)]">
                Commandes annulées
              </p>
            </div>
          </div>

          <section className="space-y-4">
            <div
              role="group"
              aria-label="Filtrer les mouvements financiers"
              className="flex flex-wrap gap-2"
            >
              {MOVEMENT_FILTERS.map((item) => {
                const isSelected = filter === item.value;
                return (
                  <button
                    key={item.value}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => setFilter(item.value)}
                    className={cn(
                      'inline-flex min-h-[40px] cursor-pointer items-center rounded-lg px-3.5 text-sm font-medium transition-colors',
                      isSelected
                        ? 'bg-[var(--color-primary)] text-white'
                        : 'border border-[var(--color-border)] bg-white text-[var(--color-text)] hover:border-[var(--color-primary)] hover:bg-[var(--color-surface-green)]',
                    )}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>

            {filteredMovements.length === 0 ? (
              <EmptyState
                title="Aucun mouvement dans cette catégorie"
                description="Créez ou validez une commande simulée pour voir apparaître les mouvements correspondants."
              />
            ) : (
              <>
                {/* Cartes mobiles */}
                <ul className="space-y-3 md:hidden">
                  {filteredMovements.map((mvt) => (
                    <li
                      key={mvt.id}
                      className="rounded-xl border border-[var(--color-border)] bg-white p-4 shadow-subtle"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-xs text-[var(--color-text-secondary)]">
                          {formatDateFr(mvt.date)}
                        </span>
                        <Badge
                          variant={
                            mvt.type === 'remboursement_simule'
                              ? 'neutral'
                              : mvt.type === 'commission_simulee'
                                ? 'ochre'
                                : 'green'
                          }
                        >
                          {mvt.statusLabel}
                        </Badge>
                      </div>
                      <p className="mt-2 text-sm font-semibold text-[var(--color-text)]">
                        {mvt.label}
                      </p>
                      <div className="mt-3 flex items-center justify-between border-t border-[var(--color-border)] pt-2.5">
                        <span className="font-heading text-base font-extrabold text-[var(--color-text)] tabular-nums">
                          {mvt.amountXof < 0
                            ? `- ${formatXof(Math.abs(mvt.amountXof))}`
                            : formatXof(mvt.amountXof)}
                        </span>
                        <Link
                          to={`/app/commande/${mvt.orderId}`}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--color-primary)] hover:underline"
                        >
                          {mvt.orderId}
                          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </Link>
                      </div>
                    </li>
                  ))}
                </ul>

                {/* Tableau desktop */}
                <div className="hidden overflow-x-auto rounded-2xl border border-[var(--color-border)] bg-white shadow-subtle md:block">
                  <table className="w-full border-collapse text-left text-sm">
                    <thead>
                      <tr className="border-b border-[var(--color-border)] bg-[var(--color-bg)] text-xs font-semibold tracking-wide text-[var(--color-text-secondary)] uppercase">
                        <th className="px-5 py-3.5">Date</th>
                        <th className="px-5 py-3.5">Libellé</th>
                        <th className="px-5 py-3.5">Commande</th>
                        <th className="px-5 py-3.5">Statut</th>
                        <th className="px-5 py-3.5 text-right">Montant (XOF)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--color-border)]">
                      {filteredMovements.map((mvt) => (
                        <tr key={mvt.id} className="hover:bg-[var(--color-bg)]/60">
                          <td className="whitespace-nowrap px-5 py-3.5 text-[var(--color-text-secondary)]">
                            {formatDateFr(mvt.date)}
                          </td>
                          <td className="px-5 py-3.5 font-medium text-[var(--color-text)]">
                            {mvt.label}
                          </td>
                          <td className="whitespace-nowrap px-5 py-3.5">
                            <Link
                              to={`/app/commande/${mvt.orderId}`}
                              className="font-mono text-xs font-semibold text-[var(--color-primary)] hover:underline"
                            >
                              {mvt.orderId}
                            </Link>
                          </td>
                          <td className="whitespace-nowrap px-5 py-3.5">
                            <Badge
                              variant={
                                mvt.type === 'remboursement_simule'
                                  ? 'neutral'
                                  : mvt.type === 'commission_simulee'
                                    ? 'ochre'
                                    : 'green'
                              }
                            >
                              {mvt.statusLabel}
                            </Badge>
                          </td>
                          <td className="whitespace-nowrap px-5 py-3.5 text-right font-heading font-bold text-[var(--color-text)] tabular-nums">
                            {mvt.amountXof < 0
                              ? `- ${formatXof(Math.abs(mvt.amountXof))}`
                              : formatXof(mvt.amountXof)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </section>
        </>
      )}
    </div>
  );
}
