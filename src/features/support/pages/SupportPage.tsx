import { useState } from 'react';
import {
  CheckCircle2,
  HelpCircle,
  Paperclip,
  PlusCircle,
  ShieldAlert,
} from 'lucide-react';
import { EmptyState, ErrorState } from '@/components/shared/StateBlocks';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Skeleton } from '@/components/ui/Skeleton';
import {
  useCreateSupportTicket,
  useSupportTickets,
} from '@/features/support/hooks/useSupportAndRelay';
import { EmergencyHealthNotice } from '@/features/veterinary/components/EmergencyHealthNotice';
import { formatDateFr } from '@/lib/format';
import type {
  SupportTicketCategory,
  SupportTicketStatus,
} from '@/types/operations';

const CATEGORY_LABELS: Record<SupportTicketCategory, string> = {
  litige_commande: 'Litige commande',
  litige_transport: 'Litige transport',
  compte_verification: 'Compte & vérification',
  aide_generale: 'Aide générale',
};

const STATUS_LABELS: Record<SupportTicketStatus, string> = {
  ouvert: 'Ouvert',
  en_analyse: 'En analyse',
  resolu: 'Résolu',
};

export function SupportPage() {
  const { data, isLoading, isError, refetch } = useSupportTickets();
  const createTicket = useCreateSupportTicket();

  const [showForm, setShowForm] = useState(false);
  const [category, setCategory] = useState<SupportTicketCategory>('litige_commande');
  const [referenceCode, setReferenceCode] = useState('');
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');
  const [hasSimulatedProof, setHasSimulatedProof] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const tickets = data?.items ?? [];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (subject.trim().length < 5 || description.trim().length < 15) {
      setFormError(
        'Indiquez un objet (min. 5 caractères) et une description précise (min. 15 caractères).',
      );
      return;
    }
    setFormError(null);
    createTicket.mutate(
      {
        category,
        referenceCode,
        subject,
        description,
        hasSimulatedProof,
      },
      {
        onSuccess: (created) => {
          setFeedback(`Demande ${created.id} enregistrée en mode démonstration.`);
          setReferenceCode('');
          setSubject('');
          setDescription('');
          setHasSimulatedProof(false);
          setShowForm(false);
        },
      },
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Badge variant="green">
            <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />
            Assistance &amp; médiation pilote
          </Badge>
          <h1 className="mt-2 font-heading text-2xl font-extrabold tracking-tight text-[var(--color-text)] sm:text-3xl">
            Assistance, réclamations &amp; litiges
          </h1>
          <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
            Déclarez un litige sur une commande ou un transport, ou sollicitez l&apos;équipe
            d&apos;assistance de la zone pilote.
          </p>
        </div>

        <Button
          variant="primary"
          size="md"
          onClick={() => {
            setShowForm((prev) => !prev);
            setFormError(null);
          }}
        >
          <PlusCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          {showForm ? 'Fermer le formulaire' : 'Ouvrir une demande / litige'}
        </Button>
      </div>

      <EmergencyHealthNotice compact />

      {feedback ? (
        <div
          role="status"
          className="flex items-center gap-2 rounded-xl border border-[var(--color-primary)] bg-[var(--color-surface-green)] px-4 py-3 text-sm font-medium text-[var(--color-primary-hover)]"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{feedback}</span>
        </div>
      ) : null}

      {showForm ? (
        <form
          onSubmit={handleSubmit}
          noValidate
          className="space-y-4 rounded-2xl border border-[var(--color-primary)] bg-white p-5 shadow-subtle sm:p-6"
        >
          <h2 className="font-heading text-lg font-bold text-[var(--color-text)]">
            Soumettre une réclamation ou demande d&apos;aide (démo)
          </h2>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="sup-category"
                className="mb-1.5 block text-sm font-medium text-[var(--color-text)]"
              >
                Catégorie
              </label>
              <select
                id="sup-category"
                value={category}
                onChange={(e) => setCategory(e.target.value as SupportTicketCategory)}
                className="min-h-[44px] w-full rounded-lg border border-[var(--color-border-strong)] bg-white px-3 text-sm"
              >
                {(Object.keys(CATEGORY_LABELS) as SupportTicketCategory[]).map((cat) => (
                  <option key={cat} value={cat}>
                    {CATEGORY_LABELS[cat]}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="sup-ref"
                className="mb-1.5 block text-sm font-medium text-[var(--color-text)]"
              >
                Référence commande / mission{' '}
                <span className="text-xs font-normal text-[var(--color-text-secondary)]">
                  (facultatif)
                </span>
              </label>
              <input
                id="sup-ref"
                type="text"
                value={referenceCode}
                onChange={(e) => setReferenceCode(e.target.value)}
                placeholder="Ex. CMD-DEMO-401 ou TR-DEMO-601"
                className="min-h-[44px] w-full rounded-lg border border-[var(--color-border-strong)] px-3 text-sm"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="sup-subject"
              className="mb-1.5 block text-sm font-medium text-[var(--color-text)]"
            >
              Objet de votre demande
            </label>
            <input
              id="sup-subject"
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Ex. Retard de remise ou quantité non conforme"
              className="min-h-[44px] w-full rounded-lg border border-[var(--color-border-strong)] px-3 text-sm"
            />
          </div>

          <div>
            <label
              htmlFor="sup-desc"
              className="mb-1.5 block text-sm font-medium text-[var(--color-text)]"
            >
              Description détaillée
            </label>
            <textarea
              id="sup-desc"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Expliquez les faits, la date et l’issue souhaitée..."
              className="w-full rounded-lg border border-[var(--color-border-strong)] p-3 text-sm"
            />
          </div>

          <label className="flex cursor-pointer items-center gap-2.5 text-xs text-[var(--color-text)]">
            <input
              type="checkbox"
              checked={hasSimulatedProof}
              onChange={(e) => setHasSimulatedProof(e.target.checked)}
              className="h-4 w-4 accent-[var(--color-primary)]"
            />
            <span>
              <Paperclip className="mr-1 inline h-3.5 w-3.5 text-[var(--color-primary)]" aria-hidden="true" />
              Joindre un justificatif / photo du lot (simulé démo)
            </span>
          </label>

          {formError ? (
            <p role="alert" className="text-xs font-medium text-[var(--color-error)]">
              {formError}
            </p>
          ) : null}

          <div className="flex flex-wrap gap-2">
            <Button type="submit" variant="primary" size="md" disabled={createTicket.isPending}>
              Enregistrer la demande
            </Button>
            <Button variant="secondary" size="md" onClick={() => setShowForm(false)}>
              Annuler
            </Button>
          </div>
        </form>
      ) : null}

      {isLoading ? (
        <Skeleton className="h-52 rounded-2xl" />
      ) : isError ? (
        <ErrorState
          title="Impossible de charger vos dossiers d'assistance"
          description="Une erreur réseau est survenue."
          onRetry={() => {
            void refetch();
          }}
        />
      ) : tickets.length === 0 ? (
        <EmptyState
          title="Aucune demande d'assistance en cours"
          description="Ouvrez une demande si vous rencontrez un litige ou avez besoin d’aide sur votre compte."
        />
      ) : (
        <ul className="space-y-4">
          {tickets.map((ticket) => (
            <li
              key={ticket.id}
              className="rounded-2xl border border-[var(--color-border)] bg-white p-5 shadow-subtle sm:p-6"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--color-border)] pb-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-bold text-[var(--color-primary)]">
                    {ticket.id}
                  </span>
                  <Badge
                    variant={
                      ticket.status === 'resolu'
                        ? 'solidGreen'
                        : ticket.status === 'en_analyse'
                          ? 'ochre'
                          : 'green'
                    }
                  >
                    {STATUS_LABELS[ticket.status]}
                  </Badge>
                  <Badge variant="outline">{CATEGORY_LABELS[ticket.category]}</Badge>
                  {ticket.referenceCode ? (
                    <Badge variant="neutral">Réf. {ticket.referenceCode}</Badge>
                  ) : null}
                </div>
                <span className="text-xs text-[var(--color-text-secondary)]">
                  Créé le {formatDateFr(ticket.createdAt)}
                </span>
              </div>

              <h2 className="mt-3 font-heading text-lg font-bold text-[var(--color-text)]">
                {ticket.subject}
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-[var(--color-text-secondary)]">
                {ticket.description}
              </p>

              {ticket.hasSimulatedProof ? (
                <p className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-[var(--color-primary)]">
                  <Paperclip className="h-3.5 w-3.5" aria-hidden="true" />
                  Pièce justificative jointe (simulée démo)
                </p>
              ) : null}

              {ticket.resolutionNote ? (
                <div className="mt-3 flex items-start gap-2 rounded-xl bg-[var(--color-surface-green)] p-3.5 text-xs leading-relaxed text-[var(--color-text-on-green-surface)] sm:text-sm">
                  <ShieldAlert
                    className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-primary)]"
                    aria-hidden="true"
                  />
                  <p>
                    <strong className="font-semibold text-[var(--color-text)]">
                      Suivi médiation :{' '}
                    </strong>
                    {ticket.resolutionNote}
                  </p>
                </div>
              ) : null}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
