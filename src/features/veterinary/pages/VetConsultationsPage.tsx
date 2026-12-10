import { useState } from 'react';
import {
  CheckCircle2,
  CornerUpRight,
  FileText,
  Lock,
  XCircle,
} from 'lucide-react';
import { EmptyState, ErrorState } from '@/components/shared/StateBlocks';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Skeleton } from '@/components/ui/Skeleton';
import { CareStatusBadge } from '@/features/veterinary/components/CareStatusBadge';
import {
  useCareRequests,
  useVetDecision,
} from '@/features/veterinary/hooks/useVeterinary';
import { formatDateFr } from '@/lib/format';
import { SPECIES_LABELS, type CareRequestDto } from '@/types/veterinary';

const DEMO_VET_ID = 'vet-demo-001';

export function VetConsultationsPage() {
  const { data, isLoading, isError, refetch } = useCareRequests(DEMO_VET_ID);
  const decisionMutation = useVetDecision();

  const [activePanel, setActivePanel] = useState<{
    id: string;
    mode: 'refer' | 'decline' | 'report';
  } | null>(null);
  const [noteInput, setNoteInput] = useState('');
  const [reportSummary, setReportSummary] = useState('');
  const [reportRecs, setReportRecs] = useState('');
  const [reportFollowUp, setReportFollowUp] = useState('2027-01-20');
  const [formError, setFormError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const items = data?.items ?? [];

  const submitDecision = (
    req: CareRequestDto,
    payload: Parameters<typeof decisionMutation.mutate>[0]['payload'],
    message: string,
  ) => {
    setFormError(null);
    setFeedback(null);
    decisionMutation.mutate(
      { requestId: req.id, payload },
      {
        onSuccess: () => {
          setActivePanel(null);
          setNoteInput('');
          setReportSummary('');
          setReportRecs('');
          setFeedback(message);
        },
      },
    );
  };

  return (
    <div className="space-y-6">
      <div>
        <Badge variant="green">
          <Lock className="h-3.5 w-3.5" aria-hidden="true" />
          Accès réservé · Professionnel habilité
        </Badge>
        <h1 className="mt-2 font-heading text-2xl font-extrabold tracking-tight text-[var(--color-text)] sm:text-3xl">
          Demandes de soins &amp; consultations
        </h1>
        <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
          Acceptez, orientez, refusez ou clôturez les demandes avec un compte rendu simulé.
          Seuls les dossiers explicitement autorisés par l&apos;éleveur sont affichés.
        </p>
      </div>

      {feedback ? (
        <div
          role="status"
          className="flex items-center gap-2 rounded-xl border border-[var(--color-primary)] bg-[var(--color-surface-green)] px-4 py-3 text-sm font-medium text-[var(--color-primary-hover)]"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{feedback}</span>
        </div>
      ) : null}

      {isLoading ? (
        <div aria-busy="true" className="space-y-4">
          <Skeleton className="h-48 rounded-2xl" />
        </div>
      ) : isError ? (
        <ErrorState
          title="Impossible de charger les consultations"
          description="Une erreur est survenue."
          onRetry={() => {
            void refetch();
          }}
        />
      ) : items.length === 0 ? (
        <EmptyState
          title="Aucune demande de consultation reçue"
          description="Les demandes adressées à votre profil par les éleveurs apparaîtront ici."
        />
      ) : (
        <ul className="space-y-4">
          {items.map((req) => {
            const isPanelForThis = activePanel?.id === req.id;

            return (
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
                        <Badge variant="error">Urgent</Badge>
                      ) : req.urgency === 'prioritaire' ? (
                        <Badge variant="ochre">Prioritaire</Badge>
                      ) : null}
                    </div>
                    <h2 className="mt-2 font-heading text-lg font-bold text-[var(--color-text)]">
                      {req.ownerDisplayName} — {req.livestockLabel}
                    </h2>
                    <p className="mt-1 text-xs text-[var(--color-text-secondary)]">
                      Commune : {req.ownerCommune} · Créneau souhaité : {req.preferredSlotLabel} ·
                      Reçue le {formatDateFr(req.createdAt)}
                    </p>
                  </div>

                  {req.shareHealthRecordAuthorized ? (
                    <Badge variant="green">
                      <Lock className="h-3 w-3" aria-hidden="true" />
                      Dossier autorisé
                    </Badge>
                  ) : null}
                </div>

                <p className="mt-4 text-sm leading-relaxed text-[var(--color-text)]">
                  <strong>Symptômes / motif :</strong> {req.symptoms}
                </p>

                {/* Actions professionnelles */}
                {req.status === 'en_attente' || req.status === 'acceptee' ? (
                  <div className="mt-4 flex flex-wrap gap-2.5 border-t border-[var(--color-border)] pt-4">
                    {req.status === 'en_attente' ? (
                      <Button
                        variant="primary"
                        size="sm"
                        disabled={decisionMutation.isPending}
                        onClick={() =>
                          submitDecision(
                            req,
                            { action: 'accept' },
                            `Demande ${req.id} acceptée (démo).`,
                          )
                        }
                      >
                        <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                        Accepter le rendez-vous
                      </Button>
                    ) : null}

                    {req.status === 'acceptee' ? (
                      <Button
                        variant="primary"
                        size="sm"
                        onClick={() => {
                          setFormError(null);
                          setActivePanel({ id: req.id, mode: 'report' });
                        }}
                      >
                        <FileText className="h-4 w-4" aria-hidden="true" />
                        Rédiger le compte rendu (démo)
                      </Button>
                    ) : null}

                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => {
                        setFormError(null);
                        setNoteInput('');
                        setActivePanel({ id: req.id, mode: 'refer' });
                      }}
                    >
                      <CornerUpRight className="h-4 w-4" aria-hidden="true" />
                      Orienter
                    </Button>

                    {req.status === 'en_attente' ? (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          setFormError(null);
                          setNoteInput('');
                          setActivePanel({ id: req.id, mode: 'decline' });
                        }}
                      >
                        <XCircle className="h-4 w-4" aria-hidden="true" />
                        Refuser
                      </Button>
                    ) : null}
                  </div>
                ) : null}

                {/* Panneau d'orientation ou refus */}
                {isPanelForThis &&
                (activePanel.mode === 'refer' || activePanel.mode === 'decline') ? (
                  <div className="mt-4 space-y-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] p-4">
                    <label
                      htmlFor={`vet-note-${req.id}`}
                      className="block text-sm font-semibold text-[var(--color-text)]"
                    >
                      {activePanel.mode === 'refer'
                        ? 'Orientation recommandée (confrère, centre vétérinaire, motif)'
                        : 'Motif d’indisponibilité / refus'}
                    </label>
                    <textarea
                      id={`vet-note-${req.id}`}
                      rows={2}
                      value={noteInput}
                      onChange={(e) => {
                        setNoteInput(e.target.value);
                        setFormError(null);
                      }}
                      className="w-full rounded-lg border border-[var(--color-border-strong)] bg-white p-3 text-sm"
                    />
                    {formError ? (
                      <p role="alert" className="text-xs font-medium text-[var(--color-error)]">
                        {formError}
                      </p>
                    ) : null}
                    <div className="flex flex-wrap gap-2">
                      <Button
                        variant={activePanel.mode === 'decline' ? 'danger' : 'primary'}
                        size="sm"
                        disabled={decisionMutation.isPending}
                        onClick={() => {
                          if (noteInput.trim().length < 8) {
                            setFormError('Merci de préciser au moins 8 caractères.');
                            return;
                          }
                          submitDecision(
                            req,
                            { action: activePanel.mode as 'refer' | 'decline', note: noteInput },
                            activePanel.mode === 'refer'
                              ? `Demande ${req.id} orientée avec motif.`
                              : `Demande ${req.id} refusée avec explication.`,
                          );
                        }}
                      >
                        Confirmer
                      </Button>
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => setActivePanel(null)}
                      >
                        Annuler
                      </Button>
                    </div>
                  </div>
                ) : null}

                {/* Panneau de rédaction de compte rendu simulé */}
                {isPanelForThis && activePanel.mode === 'report' ? (
                  <div className="mt-4 space-y-3 rounded-xl border border-[var(--color-primary)] bg-[var(--color-surface-green)] p-4">
                    <p className="text-sm font-bold text-[var(--color-text)]">
                      Compte rendu de visite simulé (mode démonstration)
                    </p>
                    <div>
                      <label
                        htmlFor={`rep-summary-${req.id}`}
                        className="mb-1 block text-xs font-semibold text-[var(--color-text)]"
                      >
                        Observations et synthèse
                      </label>
                      <textarea
                        id={`rep-summary-${req.id}`}
                        rows={2}
                        value={reportSummary}
                        onChange={(e) => {
                          setReportSummary(e.target.value);
                          setFormError(null);
                        }}
                        placeholder="Ex. Examen clinique satisfaisant, aucun signe aigu constaté..."
                        className="w-full rounded-lg border border-[var(--color-border-strong)] bg-white p-2.5 text-sm"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor={`rep-recs-${req.id}`}
                        className="mb-1 block text-xs font-semibold text-[var(--color-text)]"
                      >
                        Recommandations d&apos;élevage et suivi
                      </label>
                      <textarea
                        id={`rep-recs-${req.id}`}
                        rows={2}
                        value={reportRecs}
                        onChange={(e) => {
                          setReportRecs(e.target.value);
                          setFormError(null);
                        }}
                        placeholder="Ex. Isolement préventif, hydratation et contrôle de suivi..."
                        className="w-full rounded-lg border border-[var(--color-border-strong)] bg-white p-2.5 text-sm"
                      />
                    </div>
                    <div className="max-w-xs">
                      <label
                        htmlFor={`rep-date-${req.id}`}
                        className="mb-1 block text-xs font-semibold text-[var(--color-text)]"
                      >
                        Date de suivi conseillée (facultatif)
                      </label>
                      <input
                        id={`rep-date-${req.id}`}
                        type="date"
                        value={reportFollowUp}
                        onChange={(e) => setReportFollowUp(e.target.value)}
                        className="min-h-[40px] w-full rounded-lg border border-[var(--color-border-strong)] bg-white px-3 text-sm"
                      />
                    </div>
                    {formError ? (
                      <p role="alert" className="text-xs font-medium text-[var(--color-error)]">
                        {formError}
                      </p>
                    ) : null}
                    <div className="flex flex-wrap gap-2">
                      <Button
                        variant="primary"
                        size="sm"
                        disabled={decisionMutation.isPending}
                        onClick={() => {
                          if (reportSummary.trim().length < 10 || reportRecs.trim().length < 8) {
                            setFormError(
                              'Renseignez la synthèse (min. 10 car.) et les recommandations (min. 8 car.).',
                            );
                            return;
                          }
                          submitDecision(
                            req,
                            {
                              action: 'complete_report',
                              summary: reportSummary,
                              recommendations: reportRecs,
                              followUpDate: reportFollowUp,
                            },
                            `Compte rendu simulé enregistré pour ${req.id}.`,
                          );
                        }}
                      >
                        Enregistrer le compte rendu simulé
                      </Button>
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => setActivePanel(null)}
                      >
                        Annuler
                      </Button>
                    </div>
                  </div>
                ) : null}

                {req.report ? (
                  <div className="mt-4 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] p-4 text-xs sm:text-sm">
                    <p className="font-bold text-[var(--color-primary)]">
                      Compte rendu simulé clôturé le {formatDateFr(req.report.createdAt)}
                    </p>
                    <p className="mt-1 text-[var(--color-text)]">{req.report.summary}</p>
                    <p className="mt-1 text-[var(--color-text-secondary)]">
                      Recommandations : {req.report.recommendations}
                    </p>
                  </div>
                ) : null}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
