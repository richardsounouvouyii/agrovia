import { useEffect, useRef } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { CheckCircle2, Flag, X } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { useReportListing } from '@/features/marketplace/hooks/useMarketplace';
import {
  reportListingSchema,
  type ReportListingValues,
} from '@/features/marketplace/schemas/marketplaceSchemas';

export interface ReportListingModalProps {
  open: boolean;
  productId: string;
  productTitle: string;
  onClose: () => void;
}

export function ReportListingModal({
  open,
  productId,
  productTitle,
  onClose,
}: ReportListingModalProps) {
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const { mutate, isPending, isError, data: receipt, reset: resetMutation } =
    useReportListing(productId);

  const {
    register,
    handleSubmit,
    reset: resetForm,
    formState: { errors },
  } = useForm<ReportListingValues>({
    resolver: zodResolver(reportListingSchema),
    defaultValues: {
      reason: 'stock_inexact',
      details: '',
    },
  });

  useEffect(() => {
    if (!open) return;
    closeButtonRef.current?.focus();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  const handleClose = () => {
    resetMutation();
    resetForm();
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="report-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
    >
      <div
        className="fixed inset-0 bg-[#18251E]/50"
        aria-hidden="true"
        onClick={handleClose}
      />

      <div className="relative z-10 w-full max-w-lg rounded-2xl border border-[var(--color-border)] bg-white p-6 shadow-subtle">
        <div className="flex items-start justify-between gap-4 border-b border-[var(--color-border)] pb-4">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#FEF3F2] text-[var(--color-error)]">
              <Flag className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h2
                id="report-modal-title"
                className="font-heading text-xl font-bold text-[var(--color-text)]"
              >
                Signaler cette annonce
              </h2>
              <p className="mt-1 text-xs text-[var(--color-text-secondary)]">
                {productTitle}
              </p>
            </div>
          </div>

          <button
            ref={closeButtonRef}
            type="button"
            onClick={handleClose}
            aria-label="Fermer la fenêtre de signalement"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[var(--color-border)] text-[var(--color-text)] hover:bg-[var(--color-surface-green)]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {receipt ? (
          <div className="mt-5 space-y-4">
            <div
              role="status"
              className="rounded-xl border border-[var(--color-primary)] bg-[var(--color-surface-green)] p-4"
            >
              <p className="flex items-center gap-2 text-sm font-bold text-[var(--color-primary-hover)]">
                <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                Signalement enregistré en mode démonstration
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-[var(--color-text-on-green-surface)]">
                Référence : <strong>{receipt.referenceId}</strong>. L&apos;outil complet de
                modération administrative sera connecté au Lot 7.
              </p>
            </div>
            <div className="flex justify-end">
              <Button variant="primary" size="sm" onClick={handleClose}>
                Fermer
              </Button>
            </div>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit((values) => mutate(values))}
            noValidate
            className="mt-5 space-y-4"
          >
            <div>
              <label
                htmlFor="report-reason"
                className="mb-1.5 block text-sm font-medium text-[var(--color-text)]"
              >
                Motif du signalement
              </label>
              <select
                id="report-reason"
                className="min-h-[44px] w-full rounded-lg border border-[var(--color-border-strong)] bg-white px-3 text-sm text-[var(--color-text)] focus:border-[var(--color-primary)]"
                {...register('reason')}
              >
                <option value="stock_inexact">Stock annoncé inexact ou épuisé</option>
                <option value="prix_trompeur">Prix ou unité ambiguë</option>
                <option value="etat_fumier_non_conforme">
                  Confusion entre fumier brut et fumier composté
                </option>
                <option value="annonce_doublon">Annonce en doublon</option>
                <option value="autre">Autre anomalie</option>
              </select>
              {errors.reason ? (
                <p role="alert" className="mt-1 text-xs font-medium text-[var(--color-error)]">
                  {errors.reason.message}
                </p>
              ) : null}
            </div>

            <div>
              <label
                htmlFor="report-details"
                className="mb-1.5 block text-sm font-medium text-[var(--color-text)]"
              >
                Précisions
              </label>
              <textarea
                id="report-details"
                rows={3}
                placeholder="Décrivez brièvement le problème constaté (au moins 10 caractères)..."
                aria-invalid={errors.details ? 'true' : 'false'}
                className="w-full rounded-lg border border-[var(--color-border-strong)] p-3 text-sm text-[var(--color-text)] focus:border-[var(--color-primary)]"
                {...register('details')}
              />
              {errors.details ? (
                <p role="alert" className="mt-1 text-xs font-medium text-[var(--color-error)]">
                  {errors.details.message}
                </p>
              ) : null}
            </div>

            {isError ? (
              <p role="alert" className="text-xs font-medium text-[var(--color-error)]">
                Impossible d&apos;enregistrer le signalement. Veuillez réessayer.
              </p>
            ) : null}

            <div className="flex flex-wrap justify-end gap-2.5 pt-2">
              <Button variant="secondary" size="sm" onClick={handleClose}>
                Annuler
              </Button>
              <Button type="submit" variant="danger" size="sm" disabled={isPending}>
                {isPending ? 'Envoi...' : 'Confirmer le signalement'}
              </Button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

