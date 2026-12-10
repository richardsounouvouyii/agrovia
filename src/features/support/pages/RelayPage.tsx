import { useState } from 'react';
import {
  CheckCircle2,
  ClipboardCheck,
  History,
  Lock,
  PlusCircle,
  UserCheck,
  XCircle,
} from 'lucide-react';
import { BRAND } from '@/app/brand';
import { EmptyState, ErrorState } from '@/components/shared/StateBlocks';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Skeleton } from '@/components/ui/Skeleton';
import { useAuth } from '@/features/auth/context/authContext';
import {
  useCreateRelayMandate,
  useLogRelayAction,
  useRelayWorkspace,
  useRevokeRelayMandate,
} from '@/features/support/hooks/useSupportAndRelay';
import { formatDateFr } from '@/lib/format';
import {
  RELAY_SCOPE_LABELS,
  type RelayMandateScope,
} from '@/types/operations';

const ALL_SCOPES: RelayMandateScope[] = ['annonces', 'commandes', 'transport', 'assistance'];

export function RelayPage() {
  const { user } = useAuth();
  const { data, isLoading, isError, refetch } = useRelayWorkspace();
  const createMandate = useCreateRelayMandate();
  const revokeMandate = useRevokeRelayMandate();
  const logAction = useLogRelayAction();

  const [showNewMandate, setShowNewMandate] = useState(false);
  const [producerName, setProducerName] = useState('');
  const [producerPhone, setProducerPhone] = useState('+229 01 64 ** ** 20');
  const [commune, setCommune] = useState('Abomey');
  const [selectedScopes, setSelectedScopes] = useState<RelayMandateScope[]>([
    'annonces',
    'commandes',
  ]);
  const [consentMethod, setConsentMethod] = useState(
    'Mandat papier signé en présence du producteur (démo)',
  );
  const [consentChecked, setConsentChecked] = useState(false);

  const [activeLogMandateId, setActiveLogMandateId] = useState<string | null>(null);
  const [logScope, setLogScope] = useState<RelayMandateScope>('annonces');
  const [logSummary, setLogSummary] = useState('');
  const [confirmRevokeId, setConfirmRevokeId] = useState<string | null>(null);

  const [formError, setFormError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const mandates = data?.mandates ?? [];
  const logs = data?.logs ?? [];

  const toggleScope = (scope: RelayMandateScope) => {
    setSelectedScopes((prev) =>
      prev.includes(scope) ? prev.filter((s) => s !== scope) : [...prev, scope],
    );
  };

  const handleCreateMandate = (e: React.FormEvent) => {
    e.preventDefault();
    if (producerName.trim().length < 3 || selectedScopes.length === 0) {
      setFormError('Indiquez le nom du producteur et au moins un périmètre autorisé.');
      return;
    }
    if (!consentChecked) {
      setFormError(
        'Vous devez confirmer que le mandat explicite a été recueilli auprès du producteur.',
      );
      return;
    }
    setFormError(null);
    createMandate.mutate(
      {
        producerName,
        producerPhoneMasked: producerPhone,
        commune,
        scopes: selectedScopes,
        consentMethodLabel: consentMethod,
        relayAgentName: user?.displayName,
      },
      {
        onSuccess: (created) => {
          setFeedback(`Mandat explicite ${created.id} enregistré et tracé.`);
          setProducerName('');
          setConsentChecked(false);
          setShowNewMandate(false);
        },
      },
    );
  };

  const handleSubmitLogAction = (mandateId: string) => {
    if (logSummary.trim().length < 10) {
      setFormError('Décrivez précisément l’action réalisée pour le compte du producteur (min. 10 car.).');
      return;
    }
    setFormError(null);
    logAction.mutate(
      {
        mandateId,
        scope: logScope,
        actionSummary: logSummary,
        relayAgentName: user?.displayName,
      },
      {
        onSuccess: () => {
          setFeedback('Action consignée dans le journal d’accompagnement tracé.');
          setLogSummary('');
          setActiveLogMandateId(null);
        },
        onError: (err) => {
          setFormError(err instanceof Error ? err.message : 'Action refusée hors mandat.');
        },
      },
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Badge variant="green">
            <UserCheck className="h-3.5 w-3.5" aria-hidden="true" />
            Espace réservé · Agent relais
          </Badge>
          <h1 className="mt-2 font-heading text-2xl font-extrabold tracking-tight text-[var(--color-text)] sm:text-3xl">
            Accompagnement relais &amp; mandats
          </h1>
          <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
            Accompagnez les producteurs uniquement sous mandat explicite, dans le périmètre validé,
            avec traçabilité intégrale.
          </p>
        </div>

        <Button
          variant="primary"
          size="md"
          onClick={() => {
            setShowNewMandate((prev) => !prev);
            setFormError(null);
          }}
        >
          <PlusCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          {showNewMandate ? 'Fermer' : 'Enregistrer un mandat'}
        </Button>
      </div>

      {/* Rappel gouvernance & confidentialité */}
      <div className="flex items-start gap-2.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-green)] px-4 py-3 text-xs leading-relaxed text-[var(--color-text-on-green-surface)] sm:text-sm">
        <Lock className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-primary)]" aria-hidden="true" />
        <p>
          <strong className="font-semibold text-[var(--color-text)]">
            Règle de mandat explicite :
          </strong>{' '}
          toute action effectuée par un agent relais est journalisée avec l&apos;identité de
          l&apos;agent et le périmètre autorisé. Les dossiers cliniques vétérinaires restent
          strictement exclus du mandat relais standard.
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

      {formError ? (
        <div
          role="alert"
          className="rounded-xl border border-[#FECDCA] bg-[#FEF3F2] px-4 py-3 text-sm font-medium text-[var(--color-error)]"
        >
          {formError}
        </div>
      ) : null}

      {showNewMandate ? (
        <form
          onSubmit={handleCreateMandate}
          noValidate
          className="space-y-4 rounded-2xl border border-[var(--color-primary)] bg-white p-5 shadow-subtle sm:p-6"
        >
          <h2 className="font-heading text-lg font-bold text-[var(--color-text)]">
            Nouveau mandat d&apos;accompagnement (démo)
          </h2>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label
                htmlFor="rel-prod-name"
                className="mb-1 block text-xs font-semibold text-[var(--color-text)]"
              >
                Nom du producteur / groupement
              </label>
              <input
                id="rel-prod-name"
                type="text"
                value={producerName}
                onChange={(e) => setProducerName(e.target.value)}
                placeholder="Ex. Groupement femmes Allada"
                className="min-h-[44px] w-full rounded-lg border border-[var(--color-border-strong)] px-3 text-sm"
              />
            </div>
            <div>
              <label
                htmlFor="rel-prod-phone"
                className="mb-1 block text-xs font-semibold text-[var(--color-text)]"
              >
                Téléphone masqué (+229)
              </label>
              <input
                id="rel-prod-phone"
                type="text"
                value={producerPhone}
                onChange={(e) => setProducerPhone(e.target.value)}
                className="min-h-[44px] w-full rounded-lg border border-[var(--color-border-strong)] px-3 text-sm"
              />
            </div>
            <div>
              <label
                htmlFor="rel-commune"
                className="mb-1 block text-xs font-semibold text-[var(--color-text)]"
              >
                Commune
              </label>
              <select
                id="rel-commune"
                value={commune}
                onChange={(e) => setCommune(e.target.value)}
                className="min-h-[44px] w-full rounded-lg border border-[var(--color-border-strong)] bg-white px-3 text-sm"
              >
                {BRAND.pilotCommunes.map((c) => (
                  <option key={c.id} value={c.name}>
                    {c.name} ({c.department})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <p className="mb-2 text-xs font-semibold text-[var(--color-text)]">
              Périmètre autorisé par le mandat
            </p>
            <div className="grid gap-2 sm:grid-cols-2">
              {ALL_SCOPES.map((scope) => (
                <label
                  key={scope}
                  className="flex cursor-pointer items-center gap-2 rounded-lg border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 text-xs font-medium text-[var(--color-text)]"
                >
                  <input
                    type="checkbox"
                    checked={selectedScopes.includes(scope)}
                    onChange={() => toggleScope(scope)}
                    className="h-4 w-4 accent-[var(--color-primary)]"
                  />
                  <span>{RELAY_SCOPE_LABELS[scope]}</span>
                </label>
              ))}
            </div>
          </div>

          <div>
            <label
              htmlFor="rel-consent-method"
              className="mb-1 block text-xs font-semibold text-[var(--color-text)]"
            >
              Mode de recueil du mandat
            </label>
            <input
              id="rel-consent-method"
              type="text"
              value={consentMethod}
              onChange={(e) => setConsentMethod(e.target.value)}
              className="min-h-[44px] w-full rounded-lg border border-[var(--color-border-strong)] px-3 text-sm"
            />
          </div>

          <label className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] p-3 text-xs text-[var(--color-text)]">
            <input
              type="checkbox"
              checked={consentChecked}
              onChange={(e) => setConsentChecked(e.target.checked)}
              className="mt-0.5 h-4 w-4 accent-[var(--color-primary)]"
            />
            <span>
              Je confirme avoir recueilli le consentement explicite du producteur pour les
              périmètres cochés ci-dessus (hors dossier clinique vétérinaire).
            </span>
          </label>

          <div className="flex flex-wrap gap-2">
            <Button type="submit" variant="primary" size="md" disabled={createMandate.isPending}>
              Enregistrer le mandat
            </Button>
            <Button variant="secondary" size="md" onClick={() => setShowNewMandate(false)}>
              Annuler
            </Button>
          </div>
        </form>
      ) : null}

      {isLoading ? (
        <Skeleton className="h-60 rounded-2xl" />
      ) : isError ? (
        <ErrorState
          title="Impossible de charger l'espace relais"
          description="Une erreur réseau est survenue."
          onRetry={() => {
            void refetch();
          }}
        />
      ) : (
        <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
          {/* Mandats actifs & révoqués */}
          <section className="space-y-4 lg:col-span-7">
            <h2 className="flex items-center gap-2 font-heading text-lg font-bold text-[var(--color-text)]">
              <ClipboardCheck className="h-5 w-5 text-[var(--color-primary)]" aria-hidden="true" />
              Producteurs accompagnés ({mandates.length})
            </h2>

            {mandates.length === 0 ? (
              <EmptyState
                title="Aucun mandat enregistré"
                description="Enregistrez un mandat explicite avant toute intervention pour le compte d’un producteur."
              />
            ) : (
              <ul className="space-y-4">
                {mandates.map((m) => (
                  <li
                    key={m.id}
                    className="rounded-2xl border border-[var(--color-border)] bg-white p-5 shadow-subtle"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-xs font-bold text-[var(--color-primary)]">
                            {m.id}
                          </span>
                          <Badge variant={m.status === 'actif' ? 'solidGreen' : 'error'}>
                            {m.status === 'actif' ? 'Mandat actif' : 'Révoqué'}
                          </Badge>
                        </div>
                        <h3 className="mt-1.5 font-heading text-base font-bold text-[var(--color-text)]">
                          {m.producerName}
                        </h3>
                        <p className="text-xs text-[var(--color-text-secondary)]">
                          {m.commune} ({m.department}) · {m.producerPhoneMasked} · Accordé le{' '}
                          {formatDateFr(m.grantedAt)}
                        </p>
                      </div>
                    </div>

                    <p className="mt-2.5 text-xs text-[var(--color-text-secondary)]">
                      {m.consentMethodLabel}
                    </p>

                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {m.scopes.map((sc) => (
                        <Badge key={sc} variant="outline">
                          {RELAY_SCOPE_LABELS[sc]}
                        </Badge>
                      ))}
                    </div>

                    {m.status === 'actif' ? (
                      <div className="mt-4 flex flex-wrap gap-2 border-t border-[var(--color-border)] pt-3.5">
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => {
                            setFormError(null);
                            setLogScope(m.scopes[0] ?? 'annonces');
                            setLogSummary('');
                            setActiveLogMandateId((prev) => (prev === m.id ? null : m.id));
                          }}
                        >
                          Consigner une action tracée
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setConfirmRevokeId(m.id)}
                        >
                          <XCircle className="h-4 w-4 text-[var(--color-error)]" aria-hidden="true" />
                          Révoquer le mandat
                        </Button>
                      </div>
                    ) : null}

                    {activeLogMandateId === m.id ? (
                      <div className="mt-3 space-y-3 rounded-xl border border-[var(--color-primary)] bg-[var(--color-surface-green)] p-3.5">
                        <div>
                          <label
                            htmlFor={`log-scope-${m.id}`}
                            className="mb-1 block text-xs font-semibold text-[var(--color-text)]"
                          >
                            Périmètre utilisé
                          </label>
                          <select
                            id={`log-scope-${m.id}`}
                            value={logScope}
                            onChange={(e) => setLogScope(e.target.value as RelayMandateScope)}
                            className="min-h-[40px] w-full rounded-lg border border-[var(--color-border-strong)] bg-white px-3 text-xs"
                          >
                            {m.scopes.map((sc) => (
                              <option key={sc} value={sc}>
                                {RELAY_SCOPE_LABELS[sc]}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label
                            htmlFor={`log-desc-${m.id}`}
                            className="mb-1 block text-xs font-semibold text-[var(--color-text)]"
                          >
                            Résumé de l&apos;action effectuée
                          </label>
                          <input
                            id={`log-desc-${m.id}`}
                            type="text"
                            value={logSummary}
                            onChange={(e) => setLogSummary(e.target.value)}
                            placeholder="Ex. Publication assistée de 25 bottes de fanes avec accord du producteur"
                            className="min-h-[40px] w-full rounded-lg border border-[var(--color-border-strong)] bg-white px-3 text-sm"
                          />
                        </div>
                        <div className="flex flex-wrap gap-2">
                          <Button
                            variant="primary"
                            size="sm"
                            disabled={logAction.isPending}
                            onClick={() => handleSubmitLogAction(m.id)}
                          >
                            Enregistrer au journal
                          </Button>
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => setActiveLogMandateId(null)}
                          >
                            Annuler
                          </Button>
                        </div>
                      </div>
                    ) : null}

                    {confirmRevokeId === m.id ? (
                      <div className="mt-3 space-y-2.5 rounded-xl border border-[#FECDCA] bg-[#FEF3F2] p-3.5 text-xs">
                        <p className="font-bold text-[var(--color-error)]">
                          Confirmer la révocation du mandat {m.id} ?
                        </p>
                        <p className="text-[var(--color-text-secondary)]">
                          Aucune nouvelle action ne pourra être effectuée au nom de ce producteur.
                        </p>
                        <div className="flex flex-wrap gap-2">
                          <Button
                            variant="danger"
                            size="sm"
                            disabled={revokeMandate.isPending}
                            onClick={() =>
                              revokeMandate.mutate(
                                { mandateId: m.id, relayAgentName: user?.displayName },
                                {
                                  onSuccess: () => {
                                    setConfirmRevokeId(null);
                                    setFeedback(`Mandat ${m.id} révoqué et tracé.`);
                                  },
                                },
                              )
                            }
                          >
                            Confirmer la révocation
                          </Button>
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => setConfirmRevokeId(null)}
                          >
                            Annuler
                          </Button>
                        </div>
                      </div>
                    ) : null}
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* Journal d'actions tracées */}
          <aside className="rounded-2xl border border-[var(--color-border)] bg-white p-5 shadow-subtle sm:p-6 lg:col-span-5">
            <h2 className="flex items-center gap-2 font-heading text-lg font-bold text-[var(--color-text)]">
              <History className="h-5 w-5 text-[var(--color-primary)]" aria-hidden="true" />
              Journal d&apos;actions tracées ({logs.length})
            </h2>
            <p className="mt-1 text-xs text-[var(--color-text-secondary)]">
              Historique horodaté des interventions réalisées sous mandat.
            </p>

            <ol className="mt-4 space-y-3">
              {logs.map((entry) => (
                <li
                  key={entry.id}
                  className="rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] p-3.5 text-xs"
                >
                  <div className="flex flex-wrap items-center justify-between gap-1.5">
                    <Badge variant="outline">{RELAY_SCOPE_LABELS[entry.scope]}</Badge>
                    <span className="text-[11px] text-[var(--color-text-secondary)]">
                      {entry.timestampLabel}
                    </span>
                  </div>
                  <p className="mt-1.5 font-semibold text-[var(--color-text)]">
                    {entry.producerName} ({entry.mandateId})
                  </p>
                  <p className="mt-1 leading-relaxed text-[var(--color-text-secondary)]">
                    {entry.actionSummary}
                  </p>
                  <p className="mt-1 text-[11px] text-[var(--color-primary)]">
                    Agent : {entry.relayAgentName}
                  </p>
                </li>
              ))}
            </ol>
          </aside>
        </div>
      )}
    </div>
  );
}
