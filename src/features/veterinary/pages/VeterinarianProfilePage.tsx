import { useEffect, useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Link, useLocation, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Languages,
  LogIn,
  MapPin,
  Paperclip,
  ShieldAlert,
  ShieldCheck,
  Stethoscope,
} from 'lucide-react';
import { Breadcrumb } from '@/components/shared/navigation/Breadcrumb';
import { EmptyState, ErrorState } from '@/components/shared/StateBlocks';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { buttonVariants } from '@/components/ui/buttonVariants';
import { Container } from '@/components/ui/Container';
import { Skeleton } from '@/components/ui/Skeleton';
import { useAuth } from '@/features/auth/context/authContext';
import { EmergencyHealthNotice } from '@/features/veterinary/components/EmergencyHealthNotice';
import {
  useCreateCareRequest,
  useLivestockGroups,
  useVeterinarianDetail,
} from '@/features/veterinary/hooks/useVeterinary';
import {
  careRequestFormSchema,
  type CareRequestFormValues,
} from '@/features/veterinary/schemas/veterinarySchemas';
import { ApiError } from '@/lib/httpClient';
import { cn } from '@/lib/cn';
import { formatXof } from '@/lib/format';
import { SPECIES_LABELS, type CareRequestDto } from '@/types/veterinary';

export function VeterinarianProfilePage() {
  const { id } = useParams<{ id: string }>();
  const location = useLocation();
  const { user, isAuthenticated } = useAuth();
  const { data: vet, isLoading, isError, error, refetch } = useVeterinarianDetail(id);
  const { data: livestockData } = useLivestockGroups(isAuthenticated);
  const createCareMutation = useCreateCareRequest();
  const [submittedRequest, setSubmittedRequest] = useState<CareRequestDto | null>(null);

  const openSlots = vet?.slots.filter((s) => s.available) ?? [];
  const defaultSlot = openSlots[0]
    ? `${openSlots[0].dayLabel} · ${openSlots[0].timeRange} (${openSlots[0].commune})`
    : 'Créneau à convenir avec le professionnel';

  const {
    register,
    watch,
    setValue,
    handleSubmit,
    formState: { errors },
  } = useForm<CareRequestFormValues>({
    resolver: zodResolver(careRequestFormSchema),
    defaultValues: {
      livestockGroupId: '',
      livestockLabel: '',
      species: 'ovins',
      affectedCount: 1,
      urgency: 'normale',
      preferredSlotLabel: defaultSlot,
      symptoms: '',
      hasAttachmentDemo: false,
      shareHealthRecordAuthorized: false,
    },
  });

  const vetId = vet?.id;
  useEffect(() => {
    if (vetId) {
      setValue('preferredSlotLabel', defaultSlot);
    }
  }, [vetId, defaultSlot, setValue]);

  const selectedUrgency = watch('urgency');
  const selectedSlot = watch('preferredSlotLabel');

  if (isLoading) {
    return (
      <section className="py-10" aria-busy="true">
        <Container className="space-y-4">
          <Skeleton className="h-6 w-64" />
          <Skeleton className="h-80 rounded-2xl" />
        </Container>
      </section>
    );
  }

  if (isError && error instanceof ApiError && error.status === 404) {
    return (
      <section className="py-14">
        <Container>
          <EmptyState
            title="Professionnel introuvable"
            description="Ce profil vétérinaire n'existe pas dans l'annuaire de démonstration."
            action={
              <Link
                to="/veterinaires"
                className={buttonVariants({ variant: 'primary', size: 'sm' })}
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                Retour à l&apos;annuaire
              </Link>
            }
          />
        </Container>
      </section>
    );
  }

  if (isError || !vet) {
    return (
      <section className="py-14">
        <Container>
          <ErrorState
            title="Impossible de charger ce profil vétérinaire"
            description="Une erreur réseau est survenue."
            onRetry={() => {
              void refetch();
            }}
          />
        </Container>
      </section>
    );
  }

  const handleSelectLivestockGroup = (groupId: string) => {
    setValue('livestockGroupId', groupId);
    const group = livestockData?.items.find((g) => g.id === groupId);
    if (group) {
      setValue('livestockLabel', group.name, { shouldValidate: true });
      setValue('species', group.species, { shouldValidate: true });
    }
  };

  const onSubmit = (values: CareRequestFormValues) => {
    createCareMutation.mutate(
      {
        veterinarianId: vet.id,
        ownerDisplayName: user?.displayName,
        ownerCommune: user?.commune ?? vet.commune,
        livestockGroupId: values.livestockGroupId || null,
        livestockLabel: values.livestockLabel,
        species: values.species,
        affectedCount: values.affectedCount,
        urgency: values.urgency,
        symptoms: values.symptoms,
        preferredSlotLabel: values.preferredSlotLabel,
        hasAttachmentDemo: values.hasAttachmentDemo,
        shareHealthRecordAuthorized: values.shareHealthRecordAuthorized,
      },
      {
        onSuccess: (created) => {
          setSubmittedRequest(created);
        },
      },
    );
  };

  return (
    <section className="py-8 sm:py-10 lg:py-12">
      <Container>
        <Breadcrumb
          items={[
            { label: 'Accueil', to: '/' },
            { label: 'Vétérinaires', to: '/veterinaires' },
            { label: vet.displayName },
          ]}
        />

        <EmergencyHealthNotice className="mt-5" />

        <div className="mt-6 grid gap-8 lg:grid-cols-12 lg:items-start">
          {/* Colonne gauche : informations vérifiées & créneaux */}
          <div className="space-y-6 lg:col-span-7">
            <div className="rounded-2xl border border-[var(--color-border)] bg-white p-6 shadow-subtle sm:p-7">
              <div className="flex items-start gap-4">
                <div
                  className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-[var(--color-surface-green)] text-[var(--color-primary)]"
                  aria-hidden="true"
                >
                  <Stethoscope className="h-7 w-7" />
                </div>
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    {vet.verified ? (
                      <Badge variant="green">
                        <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                        {vet.verificationLabel}
                      </Badge>
                    ) : (
                      <Badge variant="ochre">
                        <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
                        {vet.verificationLabel}
                      </Badge>
                    )}
                    <Badge variant="outline">{vet.availabilityLabel}</Badge>
                  </div>
                  <h1 className="font-heading text-2xl font-extrabold text-[var(--color-text)] sm:text-3xl">
                    {vet.displayName}
                  </h1>
                  <p className="text-sm font-medium text-[var(--color-text-secondary)]">
                    {vet.title}
                  </p>
                </div>
              </div>

              <p className="mt-5 text-base leading-relaxed text-[var(--color-text)]">
                {vet.bio}
              </p>

              <dl className="mt-6 grid gap-4 border-t border-[var(--color-border)] pt-6 sm:grid-cols-2">
                <div className="rounded-xl bg-[var(--color-bg)] p-3.5">
                  <dt className="flex items-center gap-1.5 text-xs font-semibold text-[var(--color-text-secondary)] uppercase">
                    <MapPin className="h-3.5 w-3.5 text-[var(--color-primary)]" aria-hidden="true" />
                    Zone d&apos;intervention
                  </dt>
                  <dd className="mt-1 text-sm font-medium text-[var(--color-text)]">
                    {vet.commune} ({vet.department}) — {vet.interventionRadiusLabel}
                  </dd>
                </div>

                <div className="rounded-xl bg-[var(--color-bg)] p-3.5">
                  <dt className="flex items-center gap-1.5 text-xs font-semibold text-[var(--color-text-secondary)] uppercase">
                    <Languages className="h-3.5 w-3.5 text-[var(--color-primary)]" aria-hidden="true" />
                    Langues parlées
                  </dt>
                  <dd className="mt-1 text-sm font-medium text-[var(--color-text)]">
                    {vet.languagesSpoken.join(', ')}
                  </dd>
                </div>
              </dl>

              <div className="mt-5">
                <h2 className="text-xs font-semibold tracking-wide text-[var(--color-text-secondary)] uppercase">
                  Espèces et compétences déclarées
                </h2>
                <div className="mt-2 flex flex-wrap gap-2">
                  {vet.specialties.map((spec) => (
                    <Badge key={spec} variant="neutral">
                      {spec}
                    </Badge>
                  ))}
                  {vet.speciesCovered.map((sp) => (
                    <Badge key={sp} variant="outline">
                      {sp}
                    </Badge>
                  ))}
                </div>
              </div>

              <div className="mt-6 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-green)] p-4 text-xs leading-relaxed text-[var(--color-text-on-green-surface)]">
                <strong className="font-semibold text-[var(--color-text)]">
                  Vérification professionnelle :{' '}
                </strong>
                {vet.registrationNote} Tarif de visite indicatif :{' '}
                <strong className="tabular-nums text-[var(--color-text)]">
                  {formatXof(vet.consultationFeeHintXof)}
                </strong>{' '}
                (convenu directement avec le praticien).
              </div>
            </div>

            {/* Créneaux déclarés */}
            <div className="rounded-2xl border border-[var(--color-border)] bg-white p-6 shadow-subtle">
              <h2 className="flex items-center gap-2 font-heading text-lg font-bold text-[var(--color-text)]">
                <Calendar className="h-5 w-5 text-[var(--color-primary)]" aria-hidden="true" />
                Créneaux ouverts déclarés
              </h2>
              <p className="mt-1 text-xs text-[var(--color-text-secondary)]">
                Sélectionnez un créneau pour le pré-remplir dans votre demande (sans garantie
                de disponibilité immédiate).
              </p>

              {openSlots.length === 0 ? (
                <p className="mt-4 text-sm text-[var(--color-text-secondary)]">
                  Aucun créneau fixe ouvert actuellement ; vous pouvez soumettre une demande sur
                  rendez-vous.
                </p>
              ) : (
                <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
                  {openSlots.map((slot) => {
                    const label = `${slot.dayLabel} · ${slot.timeRange} (${slot.commune})`;
                    const isSelected = selectedSlot === label;
                    return (
                      <button
                        key={slot.id}
                        type="button"
                        aria-pressed={isSelected}
                        onClick={() =>
                          setValue('preferredSlotLabel', label, { shouldValidate: true })
                        }
                        className={cn(
                          'cursor-pointer rounded-xl border p-3.5 text-left transition-colors',
                          isSelected
                            ? 'border-[var(--color-primary)] bg-[var(--color-surface-green)]'
                            : 'border-[var(--color-border)] bg-[var(--color-bg)] hover:border-[var(--color-primary)]/50',
                        )}
                      >
                        <p className="text-sm font-bold text-[var(--color-text)]">
                          {slot.dayLabel} · {slot.timeRange}
                        </p>
                        <p className="mt-0.5 text-xs text-[var(--color-text-secondary)]">
                          Secteur : {slot.commune}
                        </p>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Colonne droite : formulaire de demande de rendez-vous */}
          <aside className="rounded-2xl border border-[var(--color-border)] bg-white p-6 shadow-subtle lg:sticky lg:top-24 lg:col-span-5">
            <h2 className="font-heading text-xl font-bold text-[var(--color-text)]">
              Demander un rendez-vous (démo)
            </h2>
            <p className="mt-1 text-xs text-[var(--color-text-secondary)]">
              Votre demande reste confidentielle entre votre compte et ce professionnel.
            </p>

            {!isAuthenticated ? (
              <div className="mt-5 space-y-4 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] p-5">
                <p className="text-sm leading-relaxed text-[var(--color-text)]">
                  Connectez-vous avec un compte de démonstration pour relier la demande à votre
                  cheptel et suivre la réponse du vétérinaire dans votre espace privé.
                </p>
                <Link
                  to="/connexion"
                  state={{ from: location.pathname }}
                  className={buttonVariants({ variant: 'primary', size: 'md', className: 'w-full' })}
                >
                  <LogIn className="h-4 w-4" aria-hidden="true" />
                  Se connecter pour demander un soin
                </Link>
              </div>
            ) : submittedRequest ? (
              <div
                role="status"
                className="mt-5 space-y-4 rounded-xl border border-[var(--color-primary)] bg-[var(--color-surface-green)] p-5"
              >
                <p className="flex items-center gap-2 text-sm font-bold text-[var(--color-primary-hover)]">
                  <CheckCircle2 className="h-5 w-5 shrink-0" aria-hidden="true" />
                  Demande enregistrée ({submittedRequest.id})
                </p>
                <p className="text-xs leading-relaxed text-[var(--color-text-on-green-surface)]">
                  Votre demande de rendez-vous en mode démonstration a été transmise à{' '}
                  <strong>{vet.displayName}</strong> pour le créneau{' '}
                  <strong>{submittedRequest.preferredSlotLabel}</strong>. Aucun diagnostic
                  automatique n&apos;a été généré.
                </p>
                <div className="flex flex-wrap gap-2">
                  <Link
                    to="/app/sante"
                    className={buttonVariants({ variant: 'primary', size: 'sm' })}
                  >
                    Suivre dans Santé animale
                  </Link>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => setSubmittedRequest(null)}
                  >
                    Nouvelle demande
                  </Button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-5 space-y-4">
                {livestockData && livestockData.items.length > 0 ? (
                  <div>
                    <label
                      htmlFor="care-livestock-select"
                      className="mb-1.5 block text-sm font-medium text-[var(--color-text)]"
                    >
                      Relier à un lot de mon cheptel{' '}
                      <span className="text-xs font-normal text-[var(--color-text-secondary)]">
                        (facultatif)
                      </span>
                    </label>
                    <select
                      id="care-livestock-select"
                      onChange={(e) => handleSelectLivestockGroup(e.target.value)}
                      className="min-h-[44px] w-full rounded-lg border border-[var(--color-border-strong)] bg-white px-3 text-sm text-[var(--color-text)]"
                    >
                      <option value="">Saisie libre d&apos;un animal ou lot</option>
                      {livestockData.items.map((group) => (
                        <option key={group.id} value={group.id}>
                          {group.name} ({group.headCount} têtes)
                        </option>
                      ))}
                    </select>
                  </div>
                ) : null}

                <div>
                  <label
                    htmlFor="care-livestock-label"
                    className="mb-1.5 block text-sm font-medium text-[var(--color-text)]"
                  >
                    Lot ou animal concerné
                  </label>
                  <input
                    id="care-livestock-label"
                    type="text"
                    placeholder="Ex. Brebis lot #02 ou Vache Borgou"
                    aria-invalid={errors.livestockLabel ? 'true' : 'false'}
                    className="min-h-[44px] w-full rounded-lg border border-[var(--color-border-strong)] bg-white px-3 text-sm text-[var(--color-text)]"
                    {...register('livestockLabel')}
                  />
                  {errors.livestockLabel ? (
                    <p role="alert" className="mt-1 text-xs font-medium text-[var(--color-error)]">
                      {errors.livestockLabel.message}
                    </p>
                  ) : null}
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="care-species"
                      className="mb-1.5 block text-sm font-medium text-[var(--color-text)]"
                    >
                      Espèce
                    </label>
                    <select
                      id="care-species"
                      className="min-h-[44px] w-full rounded-lg border border-[var(--color-border-strong)] bg-white px-3 text-sm text-[var(--color-text)]"
                      {...register('species')}
                    >
                      {(Object.keys(SPECIES_LABELS) as (keyof typeof SPECIES_LABELS)[]).map(
                        (sp) => (
                          <option key={sp} value={sp}>
                            {SPECIES_LABELS[sp]}
                          </option>
                        ),
                      )}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="care-count"
                      className="mb-1.5 block text-sm font-medium text-[var(--color-text)]"
                    >
                      Animaux concernés
                    </label>
                    <input
                      id="care-count"
                      type="number"
                      min={1}
                      step={1}
                      inputMode="numeric"
                      aria-invalid={errors.affectedCount ? 'true' : 'false'}
                      className="min-h-[44px] w-full rounded-lg border border-[var(--color-border-strong)] bg-white px-3 text-sm text-[var(--color-text)] tabular-nums"
                      {...register('affectedCount')}
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="care-urgency"
                    className="mb-1.5 block text-sm font-medium text-[var(--color-text)]"
                  >
                    Niveau d&apos;urgence ressenti
                  </label>
                  <select
                    id="care-urgency"
                    className="min-h-[44px] w-full rounded-lg border border-[var(--color-border-strong)] bg-white px-3 text-sm text-[var(--color-text)]"
                    {...register('urgency')}
                  >
                    <option value="normale">Visite préventive / suivi normal</option>
                    <option value="prioritaire">Prioritaire (symptômes récents)</option>
                    <option value="urgente">Urgent (contacter aussi directement un pro)</option>
                  </select>
                </div>

                {selectedUrgency === 'urgente' ? (
                  <div
                    role="alert"
                    className="flex items-start gap-2 rounded-xl border border-[#FECDCA] bg-[#FEF3F2] p-3 text-xs text-[var(--color-error)]"
                  >
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>
                      <strong>Cas urgent :</strong> n&apos;attendez pas une réponse en ligne.
                      Contactez immédiatement un vétérinaire habilité par téléphone.
                    </span>
                  </div>
                ) : null}

                <div>
                  <label
                    htmlFor="care-slot"
                    className="mb-1.5 block text-sm font-medium text-[var(--color-text)]"
                  >
                    Créneau souhaité
                  </label>
                  <input
                    id="care-slot"
                    type="text"
                    className="min-h-[44px] w-full rounded-lg border border-[var(--color-border-strong)] bg-white px-3 text-sm text-[var(--color-text)]"
                    {...register('preferredSlotLabel')}
                  />
                </div>

                <div>
                  <label
                    htmlFor="care-symptoms"
                    className="mb-1.5 block text-sm font-medium text-[var(--color-text)]"
                  >
                    Observations / symptômes
                  </label>
                  <textarea
                    id="care-symptoms"
                    rows={3}
                    placeholder="Décrivez les signes observés, depuis quand, et le contexte..."
                    aria-invalid={errors.symptoms ? 'true' : 'false'}
                    className="w-full rounded-lg border border-[var(--color-border-strong)] bg-white p-3 text-sm text-[var(--color-text)]"
                    {...register('symptoms')}
                  />
                  {errors.symptoms ? (
                    <p role="alert" className="mt-1 text-xs font-medium text-[var(--color-error)]">
                      {errors.symptoms.message}
                    </p>
                  ) : null}
                </div>

                <label className="flex cursor-pointer items-start gap-2.5 text-xs text-[var(--color-text)]">
                  <input
                    type="checkbox"
                    className="mt-0.5 h-4 w-4 accent-[var(--color-primary)]"
                    {...register('hasAttachmentDemo')}
                  />
                  <span>
                    <Paperclip className="mr-1 inline h-3.5 w-3.5 text-[var(--color-primary)]" aria-hidden="true" />
                    Joindre photo / note vocale{' '}
                    <span className="text-[var(--color-text-secondary)]">
                      (facultatif · simulé en démo)
                    </span>
                  </span>
                </label>

                <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] p-3">
                  <label className="flex cursor-pointer items-start gap-2.5 text-xs text-[var(--color-text)]">
                    <input
                      type="checkbox"
                      className="mt-0.5 h-4 w-4 accent-[var(--color-primary)]"
                      {...register('shareHealthRecordAuthorized')}
                    />
                    <span>
                      J&apos;autorise uniquement <strong>{vet.displayName}</strong> à consulter
                      les informations sanitaires liées à cette demande (confidentialité stricte).
                    </span>
                  </label>
                  {errors.shareHealthRecordAuthorized ? (
                    <p role="alert" className="mt-1 text-xs font-medium text-[var(--color-error)]">
                      {errors.shareHealthRecordAuthorized.message}
                    </p>
                  ) : null}
                </div>

                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  className="w-full"
                  disabled={createCareMutation.isPending}
                >
                  {createCareMutation.isPending
                    ? 'Envoi de la demande...'
                    : 'Envoyer la demande de rendez-vous'}
                </Button>
              </form>
            )}
          </aside>
        </div>
      </Container>
    </section>
  );
}
