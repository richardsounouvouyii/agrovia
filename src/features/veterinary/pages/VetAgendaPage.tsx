import { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Calendar, CheckCircle2, PlusCircle, Trash2 } from 'lucide-react';
import { BRAND } from '@/app/brand';
import { ErrorState } from '@/components/shared/StateBlocks';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Skeleton } from '@/components/ui/Skeleton';
import {
  useUpdateVetAgenda,
  useVeterinarianDetail,
} from '@/features/veterinary/hooks/useVeterinary';
import {
  vetSlotFormSchema,
  type VetSlotFormValues,
} from '@/features/veterinary/schemas/veterinarySchemas';
import { cn } from '@/lib/cn';
import {
  AVAILABILITY_LABELS,
  type VetAvailabilityStatus,
} from '@/types/veterinary';

const DEMO_VET_ID = 'vet-demo-001';

export function VetAgendaPage() {
  const { data: vet, isLoading, isError, refetch } = useVeterinarianDetail(DEMO_VET_ID);
  const updateAgenda = useUpdateVetAgenda(DEMO_VET_ID);
  const [feedback, setFeedback] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<VetSlotFormValues>({
    resolver: zodResolver(vetSlotFormSchema),
    defaultValues: {
      dayLabel: 'Mercredi',
      timeRange: '08h30 – 12h00',
      commune: 'Bohicon',
    },
  });

  if (isLoading) {
    return (
      <div aria-busy="true" className="space-y-4">
        <Skeleton className="h-32 rounded-2xl" />
        <Skeleton className="h-56 rounded-2xl" />
      </div>
    );
  }

  if (isError || !vet) {
    return (
      <ErrorState
        title="Impossible de charger votre agenda"
        description="Une erreur est survenue."
        onRetry={() => {
          void refetch();
        }}
      />
    );
  }

  const handleAvailabilityChange = (nextStatus: VetAvailabilityStatus) => {
    setFeedback(null);
    updateAgenda.mutate(
      { availabilityStatus: nextStatus },
      {
        onSuccess: () => {
          setFeedback(`Statut de disponibilité mis à jour : ${AVAILABILITY_LABELS[nextStatus]}.`);
        },
      },
    );
  };

  const onAddSlot = (values: VetSlotFormValues) => {
    setFeedback(null);
    updateAgenda.mutate(
      {
        addSlot: {
          dayLabel: values.dayLabel,
          timeRange: values.timeRange,
          commune: values.commune,
          available: true,
        },
      },
      {
        onSuccess: () => {
          reset();
          setFeedback('Nouveau créneau ajouté et synchronisé avec votre fiche annuaire.');
        },
      },
    );
  };

  return (
    <div className="space-y-6">
      <div>
        <Badge variant="green">Espace professionnel vétérinaire</Badge>
        <h1 className="mt-2 font-heading text-2xl font-extrabold tracking-tight text-[var(--color-text)] sm:text-3xl">
          Mon agenda &amp; disponibilités
        </h1>
        <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
          Définissez vos plages d&apos;intervention sans engagement de garde permanente. Les
          modifications sont reflétées sur votre fiche annuaire publique.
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

      {/* Statut global de disponibilité */}
      <section className="rounded-2xl border border-[var(--color-border)] bg-white p-5 shadow-subtle sm:p-6">
        <h2 className="font-heading text-lg font-bold text-[var(--color-text)]">
          Statut affiché dans l&apos;annuaire
        </h2>
        <div className="mt-4 flex flex-wrap gap-2.5" role="group" aria-label="Statut de disponibilité">
          {(['disponible', 'sur_rendez_vous', 'indisponible'] as const).map((status) => {
            const isSelected = vet.availabilityStatus === status;
            return (
              <button
                key={status}
                type="button"
                aria-pressed={isSelected}
                disabled={updateAgenda.isPending}
                onClick={() => handleAvailabilityChange(status)}
                className={cn(
                  'inline-flex min-h-[44px] cursor-pointer items-center rounded-lg px-4 text-sm font-semibold transition-colors',
                  isSelected
                    ? 'bg-[var(--color-primary)] text-white'
                    : 'border border-[var(--color-border)] bg-[var(--color-bg)] text-[var(--color-text)] hover:border-[var(--color-primary)]',
                )}
              >
                {AVAILABILITY_LABELS[status]}
              </button>
            );
          })}
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
        {/* Créneaux actuels */}
        <section className="rounded-2xl border border-[var(--color-border)] bg-white p-5 shadow-subtle sm:p-6 lg:col-span-7">
          <h2 className="flex items-center gap-2 font-heading text-lg font-bold text-[var(--color-text)]">
            <Calendar className="h-5 w-5 text-[var(--color-primary)]" aria-hidden="true" />
            Créneaux déclarés ({vet.slots.length})
          </h2>

          {vet.slots.length === 0 ? (
            <p className="mt-4 text-sm text-[var(--color-text-secondary)]">
              Aucun créneau publié. Ajoutez une plage horaire ci-contre.
            </p>
          ) : (
            <ul className="mt-4 space-y-2.5">
              {vet.slots.map((slot) => (
                <li
                  key={slot.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] px-4 py-3"
                >
                  <div>
                    <p className="text-sm font-bold text-[var(--color-text)]">
                      {slot.dayLabel} · {slot.timeRange}
                    </p>
                    <p className="text-xs text-[var(--color-text-secondary)]">
                      Secteur : {slot.commune}
                    </p>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    disabled={updateAgenda.isPending}
                    aria-label={`Supprimer le créneau ${slot.dayLabel} ${slot.timeRange}`}
                    onClick={() =>
                      updateAgenda.mutate(
                        { removeSlotId: slot.id },
                        { onSuccess: () => setFeedback('Créneau retiré de votre agenda.') },
                      )
                    }
                  >
                    <Trash2 className="h-4 w-4 text-[var(--color-error)]" aria-hidden="true" />
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Ajout de créneau */}
        <form
          onSubmit={handleSubmit(onAddSlot)}
          noValidate
          className="space-y-4 rounded-2xl border border-[var(--color-border)] bg-white p-5 shadow-subtle sm:p-6 lg:col-span-5"
        >
          <h2 className="font-heading text-lg font-bold text-[var(--color-text)]">
            Ajouter un créneau
          </h2>

          <div>
            <label
              htmlFor="slot-day"
              className="mb-1.5 block text-sm font-medium text-[var(--color-text)]"
            >
              Jour
            </label>
            <input
              id="slot-day"
              type="text"
              placeholder="Ex. Jeudi, Vendredi matin..."
              className="min-h-[44px] w-full rounded-lg border border-[var(--color-border-strong)] px-3 text-sm"
              {...register('dayLabel')}
            />
            {errors.dayLabel ? (
              <p role="alert" className="mt-1 text-xs font-medium text-[var(--color-error)]">
                {errors.dayLabel.message}
              </p>
            ) : null}
          </div>

          <div>
            <label
              htmlFor="slot-time"
              className="mb-1.5 block text-sm font-medium text-[var(--color-text)]"
            >
              Plage horaire
            </label>
            <input
              id="slot-time"
              type="text"
              placeholder="Ex. 08h30 – 12h00"
              className="min-h-[44px] w-full rounded-lg border border-[var(--color-border-strong)] px-3 text-sm"
              {...register('timeRange')}
            />
            {errors.timeRange ? (
              <p role="alert" className="mt-1 text-xs font-medium text-[var(--color-error)]">
                {errors.timeRange.message}
              </p>
            ) : null}
          </div>

          <div>
            <label
              htmlFor="slot-commune"
              className="mb-1.5 block text-sm font-medium text-[var(--color-text)]"
            >
              Commune couverte
            </label>
            <select
              id="slot-commune"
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

          <Button
            type="submit"
            variant="primary"
            size="md"
            className="w-full"
            disabled={updateAgenda.isPending}
          >
            <PlusCircle className="h-4 w-4" aria-hidden="true" />
            Ajouter à mon agenda
          </Button>
        </form>
      </div>
    </div>
  );
}
