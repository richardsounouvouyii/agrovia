import { useState } from 'react';
import {
  CheckCircle2,
  ClipboardList,
  Clock,
  Info,
  MapPin,
  PackageCheck,
  PlusCircle,
  Truck,
  XCircle,
} from 'lucide-react';
import { BRAND } from '@/app/brand';
import { EmptyState, ErrorState } from '@/components/shared/StateBlocks';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Skeleton } from '@/components/ui/Skeleton';
import { useAuth } from '@/features/auth/context/authContext';
import {
  useAddTransportVehicle,
  useCreateTransportMission,
  useTransportAction,
  useTransportMissions,
  useTransportVehicles,
} from '@/features/transport/hooks/useTransport';
import { cn } from '@/lib/cn';
import { formatXof } from '@/lib/format';
import {
  TRANSPORT_STATUS_LABELS,
  type TransportMissionDto,
  type TransportMissionStatus,
  type TransportVehicleDto,
} from '@/types/operations';

type ActiveTab = 'missions' | 'vehicles';

function getMissionStatusVariant(
  status: TransportMissionStatus,
): 'green' | 'solidGreen' | 'ochre' | 'neutral' | 'error' {
  if (status === 'confirmee') return 'solidGreen';
  if (status === 'acceptee' || status === 'enlevement' || status === 'livree') return 'green';
  if (status === 'devis_propose' || status === 'demande') return 'ochre';
  return 'error';
}

export function TransportPage() {
  const { user } = useAuth();
  const isTransporter = user?.activeRole === 'transporteur';

  const {
    data: missionsData,
    isLoading: missionsLoading,
    isError: missionsError,
    refetch: refetchMissions,
  } = useTransportMissions();
  const { data: vehiclesData, isLoading: vehiclesLoading } = useTransportVehicles();

  const createMission = useCreateTransportMission();
  const transportAction = useTransportAction();
  const addVehicle = useAddTransportVehicle();

  const [activeTab, setActiveTab] = useState<ActiveTab>('missions');
  const [showNewMission, setShowNewMission] = useState(false);
  const [showNewVehicle, setShowNewVehicle] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Formulaire nouvelle demande (sans GPS obligatoire : commune + adresse textuelle)
  const [cargoSummary, setCargoSummary] = useState('');
  const [orderRef, setOrderRef] = useState('');
  const [pickupCommune, setPickupCommune] = useState('Allada');
  const [pickupAddressText, setPickupAddressText] = useState('');
  const [dropoffCommune, setDropoffCommune] = useState('Bohicon');
  const [dropoffAddressText, setDropoffAddressText] = useState('');
  const [requestedDateLabel, setRequestedDateLabel] = useState('Demain matin (08h00)');

  // Panneaux d'action inline par mission
  const [actionPanel, setActionPanel] = useState<{
    missionId: string;
    mode: 'quote' | 'deliver' | 'confirm_delivery' | 'cancel';
  } | null>(null);
  const [quoteAmount, setQuoteAmount] = useState('11000');
  const [quoteNote, setQuoteNote] = useState('');
  const [proofNote, setProofNote] = useState('');

  // Formulaire ajout véhicule
  const [vehLabel, setVehLabel] = useState('');
  const [vehType, setVehType] = useState<TransportVehicleDto['vehicleType']>('tricycle');
  const [vehCapacity, setVehCapacity] = useState('');
  const [vehPlate, setVehPlate] = useState('');
  const [vehCommune, setVehCommune] = useState('Bohicon');

  const missions = missionsData?.items ?? [];
  const vehicles = vehiclesData?.items ?? [];

  const handleCreateMission = (e: React.FormEvent) => {
    e.preventDefault();
    if (
      cargoSummary.trim().length < 6 ||
      pickupAddressText.trim().length < 6 ||
      dropoffAddressText.trim().length < 6
    ) {
      setErrorMsg(
        'Précisez le chargement ainsi que les adresses textuelles de départ et d’arrivée (min. 6 caractères chacune).',
      );
      return;
    }
    setErrorMsg(null);
    createMission.mutate(
      {
        orderReference: orderRef,
        cargoSummary,
        requesterName: user?.displayName,
        pickupCommune,
        pickupAddressText,
        dropoffCommune,
        dropoffAddressText,
        requestedDateLabel,
      },
      {
        onSuccess: (created) => {
          setFeedback(`Demande de transport ${created.id} publiée en mode démonstration.`);
          setCargoSummary('');
          setOrderRef('');
          setPickupAddressText('');
          setDropoffAddressText('');
          setShowNewMission(false);
        },
      },
    );
  };

  const handleAddVehicle = (e: React.FormEvent) => {
    e.preventDefault();
    if (vehLabel.trim().length < 4 || vehCapacity.trim().length < 3) {
      setErrorMsg('Indiquez un libellé de véhicule et sa capacité utile.');
      return;
    }
    setErrorMsg(null);
    addVehicle.mutate(
      {
        label: vehLabel,
        vehicleType: vehType,
        capacityLabel: vehCapacity,
        plateHint: vehPlate,
        coveredCommunes: [vehCommune],
      },
      {
        onSuccess: () => {
          setFeedback('Véhicule ajouté à votre flotte de démonstration.');
          setVehLabel('');
          setVehCapacity('');
          setVehPlate('');
          setShowNewVehicle(false);
        },
      },
    );
  };

  const runMissionAction = (
    mission: TransportMissionDto,
    payload: Parameters<typeof transportAction.mutate>[0]['payload'],
    successMessage: string,
  ) => {
    setErrorMsg(null);
    setFeedback(null);
    transportAction.mutate(
      { missionId: mission.id, payload },
      {
        onSuccess: () => {
          setActionPanel(null);
          setQuoteNote('');
          setProofNote('');
          setFeedback(successMessage);
        },
        onError: (err) => {
          setErrorMsg(err instanceof Error ? err.message : 'Action impossible pour cet état.');
        },
      },
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Badge variant="green">
            <Truck className="h-3.5 w-3.5" aria-hidden="true" />
            Logistique rurale · Mode démo
          </Badge>
          <h1 className="mt-2 font-heading text-2xl font-extrabold tracking-tight text-[var(--color-text)] sm:text-3xl">
            Transport, devis &amp; livraisons
          </h1>
          <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
            {isTransporter
              ? 'Répondez aux demandes locales, transmettez vos devis FCFA et confirmez chaque étape de remise.'
              : 'Organisez l’acheminement de vos fourrages ou sacs de fumier entre communes pilotes.'}
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          {activeTab === 'missions' ? (
            <Button
              variant="primary"
              size="md"
              onClick={() => {
                setShowNewMission((prev) => !prev);
                setErrorMsg(null);
              }}
            >
              <PlusCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              {showNewMission ? 'Fermer la demande' : 'Demander un transport'}
            </Button>
          ) : (
            <Button
              variant="primary"
              size="md"
              onClick={() => {
                setShowNewVehicle((prev) => !prev);
                setErrorMsg(null);
              }}
            >
              <PlusCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              {showNewVehicle ? 'Fermer' : 'Ajouter un véhicule'}
            </Button>
          )}
        </div>
      </div>

      {/* Rappel métier strict : pas de GPS obligatoire ni faux suivi temps réel */}
      <div className="flex items-start gap-2.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-green)] px-4 py-3 text-xs leading-relaxed text-[var(--color-text-on-green-surface)] sm:text-sm">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-primary)]" aria-hidden="true" />
        <p>
          <strong className="font-semibold text-[var(--color-text)]">
            Suivi déclaratif sans carte obligatoire :
          </strong>{' '}
          la localisation repose sur la commune/village et une adresse textuelle (repère terrain).
          Agrovia n&apos;affiche aucun faux suivi GPS temps réel ; chaque étape est horodatée par
          les acteurs concernés.
        </p>
      </div>

      {/* Onglets Missions vs Véhicules */}
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Sections transport">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'missions'}
          onClick={() => setActiveTab('missions')}
          className={cn(
            'inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-lg px-4 text-sm font-semibold transition-colors',
            activeTab === 'missions'
              ? 'bg-[var(--color-primary)] text-white'
              : 'border border-[var(--color-border)] bg-white text-[var(--color-text)] hover:border-[var(--color-primary)]',
          )}
        >
          <ClipboardList className="h-4 w-4" aria-hidden="true" />
          Missions &amp; devis ({missions.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'vehicles'}
          onClick={() => setActiveTab('vehicles')}
          className={cn(
            'inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-lg px-4 text-sm font-semibold transition-colors',
            activeTab === 'vehicles'
              ? 'bg-[var(--color-primary)] text-white'
              : 'border border-[var(--color-border)] bg-white text-[var(--color-text)] hover:border-[var(--color-primary)]',
          )}
        >
          <Truck className="h-4 w-4" aria-hidden="true" />
          Véhicules &amp; zones ({vehicles.length})
        </button>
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

      {errorMsg ? (
        <div
          role="alert"
          className="rounded-xl border border-[#FECDCA] bg-[#FEF3F2] px-4 py-3 text-sm font-medium text-[var(--color-error)]"
        >
          {errorMsg}
        </div>
      ) : null}

      {/* ONGLET MISSIONS */}
      {activeTab === 'missions' ? (
        <div className="space-y-5">
          {showNewMission ? (
            <form
              onSubmit={handleCreateMission}
              noValidate
              className="space-y-4 rounded-2xl border border-[var(--color-primary)] bg-white p-5 shadow-subtle sm:p-6"
            >
              <h2 className="font-heading text-lg font-bold text-[var(--color-text)]">
                Nouvelle demande de transport (saisie textuelle)
              </h2>

              <div className="grid gap-4 sm:grid-cols-3">
                <div className="sm:col-span-2">
                  <label
                    htmlFor="tr-cargo"
                    className="mb-1.5 block text-sm font-medium text-[var(--color-text)]"
                  >
                    Nature et volume du chargement
                  </label>
                  <input
                    id="tr-cargo"
                    type="text"
                    value={cargoSummary}
                    onChange={(e) => setCargoSummary(e.target.value)}
                    placeholder="Ex. 20 sacs de fumier composté (1 tonne) ou 30 bottes de fanes"
                    className="min-h-[44px] w-full rounded-lg border border-[var(--color-border-strong)] px-3 text-sm"
                  />
                </div>
                <div>
                  <label
                    htmlFor="tr-order-ref"
                    className="mb-1.5 block text-sm font-medium text-[var(--color-text)]"
                  >
                    Réf. commande{' '}
                    <span className="text-xs font-normal text-[var(--color-text-secondary)]">
                      (facultatif)
                    </span>
                  </label>
                  <input
                    id="tr-order-ref"
                    type="text"
                    value={orderRef}
                    onChange={(e) => setOrderRef(e.target.value)}
                    placeholder="Ex. CMD-DEMO-401"
                    className="min-h-[44px] w-full rounded-lg border border-[var(--color-border-strong)] px-3 text-sm"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-3 rounded-xl bg-[var(--color-bg)] p-4">
                  <p className="text-xs font-bold tracking-wide text-[var(--color-primary)] uppercase">
                    Point d&apos;enlèvement (départ)
                  </p>
                  <div>
                    <label
                      htmlFor="tr-pickup-commune"
                      className="mb-1 block text-xs font-semibold text-[var(--color-text)]"
                    >
                      Commune de départ
                    </label>
                    <select
                      id="tr-pickup-commune"
                      value={pickupCommune}
                      onChange={(e) => setPickupCommune(e.target.value)}
                      className="min-h-[44px] w-full rounded-lg border border-[var(--color-border-strong)] bg-white px-3 text-sm"
                    >
                      {BRAND.pilotCommunes.map((c) => (
                        <option key={c.id} value={c.name}>
                          {c.name} ({c.department})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label
                      htmlFor="tr-pickup-address"
                      className="mb-1 block text-xs font-semibold text-[var(--color-text)]"
                    >
                      Village, piste ou repère textuel
                    </label>
                    <input
                      id="tr-pickup-address"
                      type="text"
                      value={pickupAddressText}
                      onChange={(e) => setPickupAddressText(e.target.value)}
                      placeholder="Ex. Village Houédo, près du magasin coopératif"
                      className="min-h-[44px] w-full rounded-lg border border-[var(--color-border-strong)] bg-white px-3 text-sm"
                    />
                  </div>
                </div>

                <div className="space-y-3 rounded-xl bg-[var(--color-bg)] p-4">
                  <p className="text-xs font-bold tracking-wide text-[var(--color-primary)] uppercase">
                    Point de livraison (arrivée)
                  </p>
                  <div>
                    <label
                      htmlFor="tr-dropoff-commune"
                      className="mb-1 block text-xs font-semibold text-[var(--color-text)]"
                    >
                      Commune d&apos;arrivée
                    </label>
                    <select
                      id="tr-dropoff-commune"
                      value={dropoffCommune}
                      onChange={(e) => setDropoffCommune(e.target.value)}
                      className="min-h-[44px] w-full rounded-lg border border-[var(--color-border-strong)] bg-white px-3 text-sm"
                    >
                      {BRAND.pilotCommunes.map((c) => (
                        <option key={c.id} value={c.name}>
                          {c.name} ({c.department})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label
                      htmlFor="tr-dropoff-address"
                      className="mb-1 block text-xs font-semibold text-[var(--color-text)]"
                    >
                      Quartier, parc ou repère textuel
                    </label>
                    <input
                      id="tr-dropoff-address"
                      type="text"
                      value={dropoffAddressText}
                      onChange={(e) => setDropoffAddressText(e.target.value)}
                      placeholder="Ex. Quartier Agbanto, entrée Nord après le château d’eau"
                      className="min-h-[44px] w-full rounded-lg border border-[var(--color-border-strong)] bg-white px-3 text-sm"
                    />
                  </div>
                </div>
              </div>

              <div className="max-w-sm">
                <label
                  htmlFor="tr-date"
                  className="mb-1.5 block text-sm font-medium text-[var(--color-text)]"
                >
                  Créneau souhaité
                </label>
                <input
                  id="tr-date"
                  type="text"
                  value={requestedDateLabel}
                  onChange={(e) => setRequestedDateLabel(e.target.value)}
                  className="min-h-[44px] w-full rounded-lg border border-[var(--color-border-strong)] px-3 text-sm"
                />
              </div>

              <div className="flex flex-wrap gap-2.5">
                <Button type="submit" variant="primary" size="md" disabled={createMission.isPending}>
                  Publier la demande de transport
                </Button>
                <Button variant="secondary" size="md" onClick={() => setShowNewMission(false)}>
                  Annuler
                </Button>
              </div>
            </form>
          ) : null}

          {missionsLoading ? (
            <div aria-busy="true" className="space-y-4">
              <Skeleton className="h-52 rounded-2xl" />
              <Skeleton className="h-52 rounded-2xl" />
            </div>
          ) : missionsError ? (
            <ErrorState
              title="Impossible de charger les missions de transport"
              description="Une erreur réseau est survenue."
              onRetry={() => {
                void refetchMissions();
              }}
            />
          ) : missions.length === 0 ? (
            <EmptyState
              title="Aucune mission de transport"
              description="Créez une demande avec vos communes et adresses textuelles pour recevoir un devis en FCFA."
            />
          ) : (
            <ul className="space-y-4">
              {missions.map((mission) => {
                const panelMode =
                  actionPanel?.missionId === mission.id ? actionPanel.mode : null;

                return (
                  <li
                    key={mission.id}
                    className="rounded-2xl border border-[var(--color-border)] bg-white p-5 shadow-subtle sm:p-6"
                  >
                    <div className="flex flex-col gap-3 border-b border-[var(--color-border)] pb-4 sm:flex-row sm:items-start sm:justify-between">
                      <div className="min-w-0 space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-xs font-bold text-[var(--color-primary)]">
                            {mission.id}
                          </span>
                          <Badge variant={getMissionStatusVariant(mission.status)}>
                            {TRANSPORT_STATUS_LABELS[mission.status]}
                          </Badge>
                          {mission.orderReference ? (
                            <Badge variant="outline">Commande {mission.orderReference}</Badge>
                          ) : null}
                        </div>
                        <h2 className="font-heading text-lg font-bold text-[var(--color-text)]">
                          {mission.cargoSummary}
                        </h2>
                        <p className="text-xs text-[var(--color-text-secondary)]">
                          Demandeur : <strong className="text-[var(--color-text)]">{mission.requesterName}</strong> ·
                          Transporteur : <strong className="text-[var(--color-text)]">{mission.transporterName}</strong> ·
                          Souhaité : {mission.requestedDateLabel}
                        </p>
                      </div>

                      <div className="shrink-0 sm:text-right">
                        <p className="text-[11px] font-semibold text-[var(--color-text-secondary)] uppercase">
                          Devis transport (démo)
                        </p>
                        <p className="font-heading text-lg font-extrabold text-[var(--color-text)] tabular-nums">
                          {mission.quotedAmountXof !== null
                            ? formatXof(mission.quotedAmountXof)
                            : 'En attente'}
                        </p>
                      </div>
                    </div>

                    {/* Itinéraire textuel (sans carte obligatoire) */}
                    <div className="mt-4 grid gap-3 sm:grid-cols-2">
                      <div className="rounded-xl bg-[var(--color-bg)] p-3.5 text-xs">
                        <p className="flex items-center gap-1.5 font-bold text-[var(--color-text)]">
                          <MapPin className="h-3.5 w-3.5 text-[var(--color-primary)]" aria-hidden="true" />
                          Départ : {mission.pickupCommune}
                        </p>
                        <p className="mt-1 leading-relaxed text-[var(--color-text-secondary)]">
                          {mission.pickupAddressText}
                        </p>
                      </div>
                      <div className="rounded-xl bg-[var(--color-bg)] p-3.5 text-xs">
                        <p className="flex items-center gap-1.5 font-bold text-[var(--color-text)]">
                          <PackageCheck
                            className="h-3.5 w-3.5 text-[var(--color-primary)]"
                            aria-hidden="true"
                          />
                          Arrivée : {mission.dropoffCommune}
                        </p>
                        <p className="mt-1 leading-relaxed text-[var(--color-text-secondary)]">
                          {mission.dropoffAddressText}
                        </p>
                      </div>
                    </div>

                    {mission.quoteNote ? (
                      <p className="mt-3 text-xs text-[var(--color-text-secondary)]">
                        <strong className="text-[var(--color-text)]">Note devis :</strong>{' '}
                        {mission.quoteNote}
                      </p>
                    ) : null}

                    {mission.deliveryProofNote ? (
                      <div className="mt-3 rounded-xl border border-[var(--color-primary)]/30 bg-[var(--color-surface-green)] px-3.5 py-2.5 text-xs text-[var(--color-text-on-green-surface)]">
                        <strong className="font-semibold text-[var(--color-text)]">
                          Preuve de remise déclarée :
                        </strong>{' '}
                        {mission.deliveryProofNote}
                      </div>
                    ) : null}

                    {/* Historique déclaratif */}
                    <div className="mt-4 border-t border-[var(--color-border)] pt-3.5">
                      <p className="flex items-center gap-1.5 text-xs font-semibold tracking-wide text-[var(--color-text-secondary)] uppercase">
                        <Clock className="h-3.5 w-3.5 text-[var(--color-primary)]" aria-hidden="true" />
                        Étapes déclaratives
                      </p>
                      <ol className="mt-2 space-y-1.5 text-xs">
                        {mission.timeline.map((step, idx) => (
                          <li key={`${step.status}-${idx}`} className="flex flex-wrap gap-x-2 text-[var(--color-text-secondary)]">
                            <span className="font-semibold text-[var(--color-text)]">
                              {step.timestampLabel}
                            </span>
                            <span>— {step.label}</span>
                            <span className="text-[11px]">({step.actorLabel})</span>
                          </li>
                        ))}
                      </ol>
                    </div>

                    {/* Actions métier selon état */}
                    {mission.status !== 'confirmee' && mission.status !== 'annulee' ? (
                      <div className="mt-4 flex flex-wrap gap-2 border-t border-[var(--color-border)] pt-4">
                        {mission.status === 'demande' ? (
                          <Button
                            variant="primary"
                            size="sm"
                            onClick={() => {
                              setQuoteAmount('11000');
                              setQuoteNote('');
                              setActionPanel({ missionId: mission.id, mode: 'quote' });
                            }}
                          >
                            Proposer un devis (FCFA)
                          </Button>
                        ) : null}

                        {mission.status === 'devis_propose' ? (
                          <Button
                            variant="primary"
                            size="sm"
                            disabled={transportAction.isPending}
                            onClick={() =>
                              runMissionAction(
                                mission,
                                { action: 'accept_quote', actorName: user?.displayName },
                                `Devis accepté pour ${mission.id}.`,
                              )
                            }
                          >
                            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                            Accepter le devis
                          </Button>
                        ) : null}

                        {mission.status === 'acceptee' ? (
                          <Button
                            variant="primary"
                            size="sm"
                            disabled={transportAction.isPending}
                            onClick={() =>
                              runMissionAction(
                                mission,
                                { action: 'mark_picked_up', actorName: user?.displayName },
                                `Enlèvement enregistré sur ${mission.id}.`,
                              )
                            }
                          >
                            <Truck className="h-4 w-4" aria-hidden="true" />
                            Déclarer l&apos;enlèvement
                          </Button>
                        ) : null}

                        {mission.status === 'enlevement' ? (
                          <Button
                            variant="primary"
                            size="sm"
                            onClick={() => {
                              setProofNote('');
                              setActionPanel({ missionId: mission.id, mode: 'deliver' });
                            }}
                          >
                            <PackageCheck className="h-4 w-4" aria-hidden="true" />
                            Déclarer la livraison
                          </Button>
                        ) : null}

                        {mission.status === 'livree' ? (
                          <Button
                            variant="primary"
                            size="sm"
                            onClick={() =>
                              setActionPanel({ missionId: mission.id, mode: 'confirm_delivery' })
                            }
                          >
                            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                            Confirmer la réception
                          </Button>
                        ) : null}

                        {['demande', 'devis_propose', 'acceptee'].includes(mission.status) ? (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() =>
                              setActionPanel({ missionId: mission.id, mode: 'cancel' })
                            }
                          >
                            <XCircle className="h-4 w-4" aria-hidden="true" />
                            Annuler
                          </Button>
                        ) : null}
                      </div>
                    ) : null}

                    {/* Panneau devis */}
                    {panelMode === 'quote' ? (
                      <div className="mt-4 space-y-3 rounded-xl border border-[var(--color-primary)] bg-[var(--color-surface-green)] p-4">
                        <p className="text-sm font-bold text-[var(--color-text)]">
                          Soumettre une proposition tarifaire (FCFA)
                        </p>
                        <div className="grid gap-3 sm:grid-cols-2">
                          <div>
                            <label
                              htmlFor={`quote-amt-${mission.id}`}
                              className="mb-1 block text-xs font-semibold text-[var(--color-text)]"
                            >
                              Montant forfaitaire (FCFA)
                            </label>
                            <input
                              id={`quote-amt-${mission.id}`}
                              type="number"
                              min={500}
                              step={500}
                              value={quoteAmount}
                              onChange={(e) => setQuoteAmount(e.target.value)}
                              className="min-h-[40px] w-full rounded-lg border border-[var(--color-border-strong)] bg-white px-3 text-sm tabular-nums"
                            />
                          </div>
                          <div>
                            <label
                              htmlFor={`quote-note-${mission.id}`}
                              className="mb-1 block text-xs font-semibold text-[var(--color-text)]"
                            >
                              Précision véhicule / chargement
                            </label>
                            <input
                              id={`quote-note-${mission.id}`}
                              type="text"
                              value={quoteNote}
                              onChange={(e) => setQuoteNote(e.target.value)}
                              placeholder="Ex. Tricycle bâché, départ 08h00"
                              className="min-h-[40px] w-full rounded-lg border border-[var(--color-border-strong)] bg-white px-3 text-sm"
                            />
                          </div>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          <Button
                            variant="primary"
                            size="sm"
                            onClick={() => {
                              const parsed = Number(quoteAmount);
                              if (!Number.isFinite(parsed) || parsed < 500) {
                                setErrorMsg('Indiquez un montant entier valide (min. 500 FCFA).');
                                return;
                              }
                              runMissionAction(
                                mission,
                                {
                                  action: 'submit_quote',
                                  amountXof: parsed,
                                  note: quoteNote,
                                  actorName: user?.displayName,
                                },
                                `Devis de ${formatXof(parsed)} transmis sur ${mission.id}.`,
                              );
                            }}
                          >
                            Envoyer le devis
                          </Button>
                          <Button variant="secondary" size="sm" onClick={() => setActionPanel(null)}>
                            Annuler
                          </Button>
                        </div>
                      </div>
                    ) : null}

                    {/* Panneau preuve de livraison */}
                    {panelMode === 'deliver' ? (
                      <div className="mt-4 space-y-3 rounded-xl border border-[var(--color-primary)] bg-[var(--color-surface-green)] p-4">
                        <label
                          htmlFor={`proof-${mission.id}`}
                          className="block text-sm font-bold text-[var(--color-text)]"
                        >
                          Note de remise / preuve de livraison (mode démo)
                        </label>
                        <input
                          id={`proof-${mission.id}`}
                          type="text"
                          value={proofNote}
                          onChange={(e) => setProofNote(e.target.value)}
                          placeholder="Ex. Lot remis intact au responsable du parc (photo simulée jointe)"
                          className="min-h-[44px] w-full rounded-lg border border-[var(--color-border-strong)] bg-white px-3 text-sm"
                        />
                        <div className="flex flex-wrap gap-2">
                          <Button
                            variant="primary"
                            size="sm"
                            onClick={() => {
                              if (proofNote.trim().length < 6) {
                                setErrorMsg('Précisez une note de remise (min. 6 caractères).');
                                return;
                              }
                              runMissionAction(
                                mission,
                                {
                                  action: 'mark_delivered',
                                  proofNote,
                                  actorName: user?.displayName,
                                },
                                `Livraison déclarée sur ${mission.id}. En attente de confirmation destinataire.`,
                              );
                            }}
                          >
                            Enregistrer la livraison
                          </Button>
                          <Button variant="secondary" size="sm" onClick={() => setActionPanel(null)}>
                            Annuler
                          </Button>
                        </div>
                      </div>
                    ) : null}

                    {/* Confirmation irréversible réception */}
                    {panelMode === 'confirm_delivery' ? (
                      <div className="mt-4 space-y-3 rounded-xl border border-[var(--color-primary)] bg-[var(--color-surface-green)] p-4 text-xs sm:text-sm">
                        <p className="font-bold text-[var(--color-text)]">
                          Confirmer définitivement la livraison de {mission.id} ?
                        </p>
                        <p className="text-[var(--color-text-on-green-surface)]">
                          Vérifiez la conformité du lot remis avant de clôturer cette mission de
                          transport.
                        </p>
                        <div className="flex flex-wrap gap-2">
                          <Button
                            variant="primary"
                            size="sm"
                            onClick={() =>
                              runMissionAction(
                                mission,
                                { action: 'confirm_delivery', actorName: user?.displayName },
                                `Livraison ${mission.id} confirmée et clôturée.`,
                              )
                            }
                          >
                            Confirmer la livraison
                          </Button>
                          <Button variant="secondary" size="sm" onClick={() => setActionPanel(null)}>
                            Annuler
                          </Button>
                        </div>
                      </div>
                    ) : null}

                    {/* Confirmation annulation */}
                    {panelMode === 'cancel' ? (
                      <div className="mt-4 space-y-3 rounded-xl border border-[#FECDCA] bg-[#FEF3F2] p-4 text-xs sm:text-sm">
                        <p className="font-bold text-[var(--color-error)]">
                          Annuler la mission {mission.id} avant enlèvement ?
                        </p>
                        <div className="flex flex-wrap gap-2">
                          <Button
                            variant="danger"
                            size="sm"
                            onClick={() =>
                              runMissionAction(
                                mission,
                                { action: 'cancel', actorName: user?.displayName },
                                `Mission ${mission.id} annulée.`,
                              )
                            }
                          >
                            Confirmer l&apos;annulation
                          </Button>
                          <Button variant="secondary" size="sm" onClick={() => setActionPanel(null)}>
                            Conserver
                          </Button>
                        </div>
                      </div>
                    ) : null}
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      ) : (
        /* ONGLET VÉHICULES & ZONES */
        <div className="space-y-5">
          {showNewVehicle ? (
            <form
              onSubmit={handleAddVehicle}
              className="space-y-4 rounded-2xl border border-[var(--color-primary)] bg-white p-5 shadow-subtle sm:p-6"
            >
              <h2 className="font-heading text-lg font-bold text-[var(--color-text)]">
                Déclarer un véhicule utilitaire rural
              </h2>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div className="sm:col-span-2">
                  <label
                    htmlFor="veh-label"
                    className="mb-1 block text-xs font-semibold text-[var(--color-text)]"
                  >
                    Nom / modèle du véhicule
                  </label>
                  <input
                    id="veh-label"
                    type="text"
                    value={vehLabel}
                    onChange={(e) => setVehLabel(e.target.value)}
                    placeholder="Ex. Camion plateau 3,5 tonnes"
                    className="min-h-[44px] w-full rounded-lg border border-[var(--color-border-strong)] px-3 text-sm"
                  />
                </div>
                <div>
                  <label
                    htmlFor="veh-type"
                    className="mb-1 block text-xs font-semibold text-[var(--color-text)]"
                  >
                    Type
                  </label>
                  <select
                    id="veh-type"
                    value={vehType}
                    onChange={(e) =>
                      setVehType(e.target.value as TransportVehicleDto['vehicleType'])
                    }
                    className="min-h-[44px] w-full rounded-lg border border-[var(--color-border-strong)] bg-white px-3 text-sm"
                  >
                    <option value="tricycle">Tricycle bâché</option>
                    <option value="camionnette">Camionnette</option>
                    <option value="camion">Camion plateau</option>
                  </select>
                </div>
                <div>
                  <label
                    htmlFor="veh-commune"
                    className="mb-1 block text-xs font-semibold text-[var(--color-text)]"
                  >
                    Commune de base
                  </label>
                  <select
                    id="veh-commune"
                    value={vehCommune}
                    onChange={(e) => setVehCommune(e.target.value)}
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
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="veh-cap"
                    className="mb-1 block text-xs font-semibold text-[var(--color-text)]"
                  >
                    Capacité utile
                  </label>
                  <input
                    id="veh-cap"
                    type="text"
                    value={vehCapacity}
                    onChange={(e) => setVehCapacity(e.target.value)}
                    placeholder="Ex. Jusqu’à 3,5 tonnes / 70 sacs"
                    className="min-h-[44px] w-full rounded-lg border border-[var(--color-border-strong)] px-3 text-sm"
                  />
                </div>
                <div>
                  <label
                    htmlFor="veh-plate"
                    className="mb-1 block text-xs font-semibold text-[var(--color-text)]"
                  >
                    Repère immatriculation (démo)
                  </label>
                  <input
                    id="veh-plate"
                    type="text"
                    value={vehPlate}
                    onChange={(e) => setVehPlate(e.target.value)}
                    placeholder="Ex. ZO-3104 (fictif)"
                    className="min-h-[44px] w-full rounded-lg border border-[var(--color-border-strong)] px-3 text-sm"
                  />
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button type="submit" variant="primary" size="md" disabled={addVehicle.isPending}>
                  Enregistrer le véhicule
                </Button>
                <Button variant="secondary" size="md" onClick={() => setShowNewVehicle(false)}>
                  Annuler
                </Button>
              </div>
            </form>
          ) : null}

          {vehiclesLoading ? (
            <Skeleton className="h-44 rounded-2xl" />
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {vehicles.map((veh) => (
                <article
                  key={veh.id}
                  className="rounded-2xl border border-[var(--color-border)] bg-white p-5 shadow-subtle"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <Badge variant={veh.verifiedDemo ? 'green' : 'ochre'}>
                      {veh.verifiedDemo ? 'Dossier vérifié (démo)' : 'Vérification en attente'}
                    </Badge>
                    <span className="font-mono text-xs text-[var(--color-text-secondary)]">
                      {veh.plateHint}
                    </span>
                  </div>
                  <h2 className="mt-2.5 font-heading text-lg font-bold text-[var(--color-text)]">
                    {veh.label}
                  </h2>
                  <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
                    Capacité : {veh.capacityLabel}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {veh.coveredCommunes.map((commune) => (
                      <Badge key={commune} variant="outline">
                        {commune}
                      </Badge>
                    ))}
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
