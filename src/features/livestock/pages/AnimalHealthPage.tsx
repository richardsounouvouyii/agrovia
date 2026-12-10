import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Calendar,
  FileText,
  Lock,
  Paperclip,
  Stethoscope,
} from 'lucide-react';
import { EmptyState, ErrorState } from '@/components/shared/StateBlocks';
import { Badge } from '@/components/ui/Badge';
import { buttonVariants } from '@/components/ui/buttonVariants';
import { Skeleton } from '@/components/ui/Skeleton';
import { CareStatusBadge } from '@/features/veterinary/components/CareStatusBadge';
import { EmergencyHealthNotice } from '@/features/veterinary/components/EmergencyHealthNotice';
import { useCareRequests } from '@/features/veterinary/hooks/useVeterinary';
import { cn } from '@/lib/cn';
import { formatDateFr } from '@/lib/format';
import { SPECIES_LABELS, type CareRequestStatus } from '@/types/veterinary';

type StatusFilter = 'all' | CareRequestStatus;

const FILTER_TABS: readonly { value: StatusFilter; label: string }[] = [
  { value: 'all', label: 'Toutes' },
  { value: 'en_attente', label: 'En attente' },
  { value: 'acceptee', label: 'Acceptées' },
  { value: 'cloturee', label: 'Clôturées' },
  { value: 'orientee', label: 'Orientées' },
];

export function AnimalHealthPage() {
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const { data, isLoading, isError, refetch } = useCareRequests();

  const items = useMemo(() => {
    const list = data?.items ?? [];
    if (statusFilter === 'all') return list;
    return list.filter((item) => item.status === statusFilter);
  }, [data, statusFilter]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Badge variant="green">
            <Lock className="h-3.5 w-3.5" aria-hidden="true" />
            Dossier santé privé
          </Badge>
          <h1 className="mt-2 font-heading text-2xl font-extrabold tracking-tight text-[var(--color-text)] sm:text-3xl">
            Santé animale &amp; demandes de soins
          </h1>
          <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
            Suivez vos demandes de rendez-vous vétérinaires et les comptes rendus autorisés.
          </p>
        </div>

        <Link
          to="/veterinaires"
          className={buttonVariants({ variant: 'primary', size: 'md' })}
        >
          <Stethoscope className="h-4 w-4" aria-hidden="true" />
          Nouvelle demande de soin
        </Link>
      </div>

      <EmergencyHealthNotice />

      <div
        role="group"
        aria-label="Filtrer les demandes de soins par statut"
        className="flex flex-wrap gap-2"
      >
        {FILTER_TABS.map((tab) => {
          const isSelected = statusFilter === tab.value;
          return (
            <button
              key={tab.value}
              type="button"
              aria-pressed={isSelected}
              onClick={() => setStatusFilter(tab.value)}
              className={cn(
                'inline-flex min-h-[40px] cursor-pointer items-center rounded-lg px-3.5 text-sm font-medium transition-colors',
                isSelected
                  ? 'bg-[var(--color-primary)] text-white'
                  : 'border border-[var(--color-border)] bg-white text-[var(--color-text)] hover:border-[var(--color-primary)] hover:bg-[var(--color-surface-green)]',
              )}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {isLoading ? (
        <div aria-busy="true" className="space-y-4">
          <Skeleton className="h-44 rounded-2xl" />
          <Skeleton className="h-44 rounded-2xl" />
        </div>
      ) : isError ? (
        <ErrorState
          title="Impossible de charger vos demandes de soins"
          description="Une erreur est survenue lors du chargement."
          onRetry={() => {
            void refetch();
          }}
        />
      ) : items.length === 0 ? (
        <EmptyState
          title="Aucune demande de soin dans cet onglet"
          description="Recherchez un vétérinaire vérifié dans l'annuaire pour planifier une visite."
          action={
            <Link
              to="/veterinaires"
              className={buttonVariants({ variant: 'primary', size: 'sm' })}
            >
              Ouvrir l&apos;annuaire vétérinaire
            </Link>
          }
        />
      ) : (
        <ul className="space-y-4">
          {items.map((req) => (
            <li
              key={req.id}
              className="rounded-2xl border border-[var(--color-border)] bg-white p-5 shadow-subtle sm:p-6"
            >
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--color-border)] pb-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-bold text-[var(--color-primary)]">
                      {req.id}
                    </span>
                    <CareStatusBadge status={req.status} />
                    <Badge variant="outline">
                      {SPECIES_LABELS[req.species]} · {req.affectedCount} animal(aux)
                    </Badge>
                    {req.urgency === 'urgente' ? (
                      <Badge variant="error">Urgence signalée</Badge>
                    ) : req.urgency === 'prioritaire' ? (
                      <Badge variant="ochre">Prioritaire</Badge>
                    ) : null}
                  </div>
                  <h2 className="mt-2 font-heading text-lg font-bold text-[var(--color-text)]">
                    {req.livestockLabel} — {req.veterinarianName}
                  </h2>
                  <p className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[var(--color-text-secondary)]">
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5 text-[var(--color-primary)]" aria-hidden="true" />
                      Créneau : {req.preferredSlotLabel}
                    </span>
                    <span>Demandée le {formatDateFr(req.createdAt)}</span>
                  </p>
                </div>

                <Link
                  to={`/veterinaires/${req.veterinarianId}`}
                  className={buttonVariants({ variant: 'secondary', size: 'sm' })}
                >
                  Profil du praticien
                </Link>
              </div>

              <div className="mt-4 space-y-3 text-sm">
                <p className="leading-relaxed text-[var(--color-text)]">
                  <strong className="font-semibold">Observations déclarées : </strong>
                  {req.symptoms}
                </p>

                <div className="flex flex-wrap items-center gap-3 text-xs text-[var(--color-text-secondary)]">
                  <span className="inline-flex items-center gap-1 text-[var(--color-primary)]">
                    <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                    Accès limité à {req.veterinarianName}
                  </span>
                  {req.hasAttachmentDemo ? (
                    <span className="inline-flex items-center gap-1">
                      <Paperclip className="h-3.5 w-3.5" aria-hidden="true" />
                      Pièce jointe photo/audio simulée (démo)
                    </span>
                  ) : null}
                </div>

                {req.vetDecisionNote ? (
                  <p className="rounded-xl bg-[var(--color-bg)] px-4 py-3 text-xs text-[var(--color-text)]">
                    <strong>Note du praticien : </strong>
                    {req.vetDecisionNote}
                  </p>
                ) : null}

                {req.report ? (
                  <div className="rounded-xl border border-[var(--color-primary)]/30 bg-[var(--color-surface-green)] p-4 text-xs sm:text-sm">
                    <p className="flex items-center gap-1.5 font-bold text-[var(--color-primary-hover)]">
                      <FileText className="h-4 w-4 shrink-0" aria-hidden="true" />
                      Compte rendu de visite (simulation démo · {formatDateFr(req.report.createdAt)})
                    </p>
                    <p className="mt-2 leading-relaxed text-[var(--color-text)]">
                      <strong>Synthèse :</strong> {req.report.summary}
                    </p>
                    <p className="mt-1.5 leading-relaxed text-[var(--color-text)]">
                      <strong>Recommandations :</strong> {req.report.recommendations}
                    </p>
                    {req.report.followUpDate ? (
                      <p className="mt-1.5 text-xs font-medium text-[var(--color-text-on-green-surface)]">
                        Suivi conseillé : {formatDateFr(req.report.followUpDate)}
                      </p>
                    ) : null}
                  </div>
                ) : null}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
