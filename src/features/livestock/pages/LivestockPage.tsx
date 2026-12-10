import { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router-dom';
import {
  BellRing,
  CheckCircle2,
  HeartPulse,
  Lock,
  Plus,
  PlusCircle,
} from 'lucide-react';
import { BRAND } from '@/app/brand';
import { EmptyState, ErrorState } from '@/components/shared/StateBlocks';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { buttonVariants } from '@/components/ui/buttonVariants';
import { Skeleton } from '@/components/ui/Skeleton';
import {
  useAddLivestockReminder,
  useCreateLivestockGroup,
  useLivestockGroups,
  useToggleLivestockReminder,
} from '@/features/veterinary/hooks/useVeterinary';
import {
  livestockFormSchema,
  type LivestockFormValues,
} from '@/features/veterinary/schemas/veterinarySchemas';
import { formatDateFr, formatInteger } from '@/lib/format';
import { SPECIES_LABELS, type SanitaryReminder } from '@/types/veterinary';

export function LivestockPage() {
  const { data, isLoading, isError, refetch } = useLivestockGroups();
  const createGroupMutation = useCreateLivestockGroup();
  const addReminderMutation = useAddLivestockReminder();
  const toggleReminderMutation = useToggleLivestockReminder();

  const [showAddForm, setShowAddForm] = useState(false);
  const [reminderGroupId, setReminderGroupId] = useState<string | null>(null);
  const [remTitle, setRemTitle] = useState('');
  const [remDate, setRemDate] = useState('2026-12-28');
  const [remCategory, setRemCategory] =
    useState<SanitaryReminder['category']>('vaccination');
  const [remError, setRemError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<LivestockFormValues>({
    resolver: zodResolver(livestockFormSchema),
    defaultValues: {
      name: '',
      species: 'ovins',
      headCount: 10,
      commune: 'Bohicon',
      notes: '',
    },
  });

  const groups = data?.items ?? [];
  const totalHeads = groups.reduce((acc, g) => acc + g.headCount, 0);
  const pendingReminders = groups.reduce(
    (acc, g) => acc + g.reminders.filter((r) => !r.done).length,
    0,
  );

  const onCreateGroup = (values: LivestockFormValues) => {
    createGroupMutation.mutate(values, {
      onSuccess: () => {
        reset();
        setShowAddForm(false);
      },
    });
  };

  const handleAddReminder = (groupId: string) => {
    if (remTitle.trim().length < 5) {
      setRemError('Veuillez préciser un intitulé de rappel (min. 5 caractères).');
      return;
    }
    setRemError(null);
    addReminderMutation.mutate(
      {
        groupId,
        payload: {
          title: remTitle,
          dueDate: remDate,
          category: remCategory,
        },
      },
      {
        onSuccess: () => {
          setRemTitle('');
          setReminderGroupId(null);
        },
      },
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Badge variant="green">
            <Lock className="h-3.5 w-3.5" aria-hidden="true" />
            Carnet sanitaire privé
          </Badge>
          <h1 className="mt-2 font-heading text-2xl font-extrabold tracking-tight text-[var(--color-text)] sm:text-3xl">
            Mon cheptel &amp; rappels sanitaires
          </h1>
          <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
            Recensez vos lots par espèce et suivez vos rappels préventifs en toute
            confidentialité.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <Button
            variant="primary"
            size="md"
            onClick={() => setShowAddForm((prev) => !prev)}
          >
            <PlusCircle className="h-4 w-4" aria-hidden="true" />
            {showAddForm ? 'Fermer le formulaire' : 'Ajouter un lot'}
          </Button>
          <Link
            to="/veterinaires"
            className={buttonVariants({ variant: 'secondary', size: 'md' })}
          >
            <HeartPulse className="h-4 w-4" aria-hidden="true" />
            Consulter un vétérinaire
          </Link>
        </div>
      </div>

      {/* Bandeau confidentialité obligatoire */}
      <div className="flex items-start gap-2.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-green)] px-4 py-3 text-xs leading-relaxed text-[var(--color-text-on-green-surface)] sm:text-sm">
        <Lock className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-primary)]" aria-hidden="true" />
        <p>
          <strong className="font-semibold text-[var(--color-text)]">
            Confidentialité clinique :
          </strong>{' '}
          vos fiches de cheptel ne sont jamais affichées à des tiers ni stockées dans{' '}
          <code className="font-mono">localStorage</code>. Elles ne sont partagées qu&apos;au
          professionnel vétérinaire que vous autorisez explicitement lors d&apos;une demande.
        </p>
      </div>

      {/* Synthèse cheptel */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-[var(--color-border)] bg-white p-5 shadow-subtle">
          <p className="text-xs font-semibold text-[var(--color-text-secondary)] uppercase">
            Lots suivis (démo)
          </p>
          <p className="mt-1.5 font-heading text-2xl font-extrabold text-[var(--color-text)] tabular-nums">
            {formatInteger(groups.length)}
          </p>
        </div>
        <div className="rounded-2xl border border-[var(--color-primary)]/25 bg-[var(--color-surface-green)] p-5 shadow-subtle">
          <p className="text-xs font-semibold text-[var(--color-text-secondary)] uppercase">
            Effectif total déclaré
          </p>
          <p className="mt-1.5 font-heading text-2xl font-extrabold text-[var(--color-text)] tabular-nums">
            {formatInteger(totalHeads)} têtes
          </p>
        </div>
        <div className="rounded-2xl border border-[var(--color-ochre)]/35 bg-[#FAF4EA] p-5 shadow-subtle">
          <p className="text-xs font-semibold text-[#6E4B15] uppercase">
            Rappels sanitaires à venir
          </p>
          <p className="mt-1.5 font-heading text-2xl font-extrabold text-[var(--color-text)] tabular-nums">
            {formatInteger(pendingReminders)}
          </p>
        </div>
      </div>

      {/* Formulaire d'ajout de lot */}
      {showAddForm ? (
        <form
          onSubmit={handleSubmit(onCreateGroup)}
          noValidate
          className="space-y-4 rounded-2xl border border-[var(--color-primary)] bg-white p-6 shadow-subtle"
        >
          <h2 className="font-heading text-lg font-bold text-[var(--color-text)]">
            Enregistrer un animal ou lot dans mon carnet privé
          </h2>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="sm:col-span-2">
              <label
                htmlFor="livestock-name"
                className="mb-1.5 block text-sm font-medium text-[var(--color-text)]"
              >
                Nom ou repère du lot
              </label>
              <input
                id="livestock-name"
                type="text"
                placeholder="Ex. Caprins parc Nord ou Volailles bande #04"
                aria-invalid={errors.name ? 'true' : 'false'}
                className="min-h-[44px] w-full rounded-lg border border-[var(--color-border-strong)] px-3 text-sm"
                {...register('name')}
              />
              {errors.name ? (
                <p role="alert" className="mt-1 text-xs font-medium text-[var(--color-error)]">
                  {errors.name.message}
                </p>
              ) : null}
            </div>

            <div>
              <label
                htmlFor="livestock-species"
                className="mb-1.5 block text-sm font-medium text-[var(--color-text)]"
              >
                Espèce
              </label>
              <select
                id="livestock-species"
                className="min-h-[44px] w-full rounded-lg border border-[var(--color-border-strong)] bg-white px-3 text-sm"
                {...register('species')}
              >
                {(Object.keys(SPECIES_LABELS) as (keyof typeof SPECIES_LABELS)[]).map((sp) => (
                  <option key={sp} value={sp}>
                    {SPECIES_LABELS[sp]}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="livestock-headCount"
                className="mb-1.5 block text-sm font-medium text-[var(--color-text)]"
              >
                Effectif (têtes)
              </label>
              <input
                id="livestock-headCount"
                type="number"
                min={1}
                step={1}
                inputMode="numeric"
                className="min-h-[44px] w-full rounded-lg border border-[var(--color-border-strong)] px-3 text-sm tabular-nums"
                {...register('headCount')}
              />
              {errors.headCount ? (
                <p role="alert" className="mt-1 text-xs font-medium text-[var(--color-error)]">
                  {errors.headCount.message}
                </p>
              ) : null}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="livestock-commune"
                className="mb-1.5 block text-sm font-medium text-[var(--color-text)]"
              >
                Commune
              </label>
              <select
                id="livestock-commune"
                className="min-h-[44px] w-full rounded-lg border border-[var(--color-border-strong)] bg-white px-3 text-sm"
                {...register('commune')}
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
                htmlFor="livestock-notes"
                className="mb-1.5 block text-sm font-medium text-[var(--color-text)]"
              >
                Observations{' '}
                <span className="text-xs font-normal text-[var(--color-text-secondary)]">
                  (facultatif)
                </span>
              </label>
              <input
                id="livestock-notes"
                type="text"
                placeholder="Ex. Alimentation, abri, historique récent..."
                className="min-h-[44px] w-full rounded-lg border border-[var(--color-border-strong)] px-3 text-sm"
                {...register('notes')}
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <Button type="submit" variant="primary" size="md" disabled={createGroupMutation.isPending}>
              Enregistrer dans mon cheptel
            </Button>
            <Button variant="secondary" size="md" onClick={() => setShowAddForm(false)}>
              Annuler
            </Button>
          </div>
        </form>
      ) : null}

      {/* Liste des lots & rappels */}
      {isLoading ? (
        <div aria-busy="true" className="space-y-4">
          <Skeleton className="h-44 rounded-2xl" />
          <Skeleton className="h-44 rounded-2xl" />
        </div>
      ) : isError ? (
        <ErrorState
          title="Impossible de charger votre cheptel"
          description="Une erreur est survenue."
          onRetry={() => {
            void refetch();
          }}
        />
      ) : groups.length === 0 ? (
        <EmptyState
          title="Aucun lot enregistré dans votre cheptel"
          description="Ajoutez votre premier troupeau ou bande pour organiser vos rappels sanitaires privés."
          action={
            <Button variant="primary" size="sm" onClick={() => setShowAddForm(true)}>
              Ajouter un lot
            </Button>
          }
        />
      ) : (
        <div className="space-y-4">
          {groups.map((group) => (
            <article
              key={group.id}
              className="rounded-2xl border border-[var(--color-border)] bg-white p-5 shadow-subtle sm:p-6"
            >
              <div className="flex flex-col gap-3 border-b border-[var(--color-border)] pb-4 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="solidGreen">{SPECIES_LABELS[group.species]}</Badge>
                    <Badge variant="neutral">{formatInteger(group.headCount)} têtes</Badge>
                    <Badge variant="outline">
                      {group.commune} ({group.department})
                    </Badge>
                  </div>
                  <h2 className="mt-2 font-heading text-lg font-bold text-[var(--color-text)]">
                    {group.name}
                  </h2>
                  {group.notes ? (
                    <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
                      {group.notes}
                    </p>
                  ) : null}
                </div>

                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() =>
                    setReminderGroupId((prev) => (prev === group.id ? null : group.id))
                  }
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  Ajouter un rappel
                </Button>
              </div>

              {reminderGroupId === group.id ? (
                <div className="mt-4 space-y-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] p-4">
                  <div className="grid gap-3 sm:grid-cols-3">
                    <div className="sm:col-span-2">
                      <label
                        htmlFor={`rem-title-${group.id}`}
                        className="mb-1 block text-xs font-semibold text-[var(--color-text)]"
                      >
                        Intitulé du rappel sanitaire
                      </label>
                      <input
                        id={`rem-title-${group.id}`}
                        type="text"
                        value={remTitle}
                        onChange={(e) => {
                          setRemTitle(e.target.value);
                          setRemError(null);
                        }}
                        placeholder="Ex. Déparasitage interne trimestriel"
                        className="min-h-[40px] w-full rounded-lg border border-[var(--color-border-strong)] bg-white px-3 text-sm"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor={`rem-date-${group.id}`}
                        className="mb-1 block text-xs font-semibold text-[var(--color-text)]"
                      >
                        Échéance
                      </label>
                      <input
                        id={`rem-date-${group.id}`}
                        type="date"
                        value={remDate}
                        onChange={(e) => setRemDate(e.target.value)}
                        className="min-h-[40px] w-full rounded-lg border border-[var(--color-border-strong)] bg-white px-3 text-sm"
                      />
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <select
                      aria-label="Catégorie du rappel"
                      value={remCategory}
                      onChange={(e) =>
                        setRemCategory(e.target.value as SanitaryReminder['category'])
                      }
                      className="min-h-[40px] rounded-lg border border-[var(--color-border-strong)] bg-white px-3 text-xs"
                    >
                      <option value="vaccination">Vaccination</option>
                      <option value="deparasitage">Déparasitage</option>
                      <option value="visite_preventive">Visite préventive</option>
                    </select>
                    <div className="flex gap-2">
                      <Button
                        variant="primary"
                        size="sm"
                        disabled={addReminderMutation.isPending}
                        onClick={() => handleAddReminder(group.id)}
                      >
                        Enregistrer le rappel
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setReminderGroupId(null)}
                      >
                        Annuler
                      </Button>
                    </div>
                  </div>
                  {remError ? (
                    <p role="alert" className="text-xs font-medium text-[var(--color-error)]">
                      {remError}
                    </p>
                  ) : null}
                </div>
              ) : null}

              <div className="mt-4">
                <h3 className="flex items-center gap-1.5 text-xs font-semibold tracking-wide text-[var(--color-text-secondary)] uppercase">
                  <BellRing className="h-3.5 w-3.5 text-[var(--color-primary)]" aria-hidden="true" />
                  Rappels &amp; suivi sanitaire ({group.reminders.length})
                </h3>

                {group.reminders.length === 0 ? (
                  <p className="mt-2 text-xs text-[var(--color-text-secondary)]">
                    Aucun rappel enregistré pour ce lot.
                  </p>
                ) : (
                  <ul className="mt-2.5 space-y-2">
                    {group.reminders.map((rem) => (
                      <li
                        key={rem.id}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] px-3.5 py-2.5 text-sm"
                      >
                        <label className="flex cursor-pointer items-center gap-2.5">
                          <input
                            type="checkbox"
                            checked={rem.done}
                            onChange={() =>
                              toggleReminderMutation.mutate({
                                groupId: group.id,
                                reminderId: rem.id,
                              })
                            }
                            className="h-4 w-4 accent-[var(--color-primary)]"
                          />
                          <span
                            className={
                              rem.done
                                ? 'text-[var(--color-text-secondary)] line-through'
                                : 'font-medium text-[var(--color-text)]'
                            }
                          >
                            {rem.title}
                          </span>
                        </label>
                        <span className="inline-flex items-center gap-2 text-xs text-[var(--color-text-secondary)]">
                          <span>Échéance : {formatDateFr(rem.dueDate)}</span>
                          {rem.done ? (
                            <Badge variant="green">
                              <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                              Fait
                            </Badge>
                          ) : (
                            <Badge variant="ochre">À prévoir</Badge>
                          )}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
