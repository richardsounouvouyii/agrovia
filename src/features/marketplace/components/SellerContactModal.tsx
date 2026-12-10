import { useEffect, useRef } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { CheckCircle2, Info, X } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { useContactSeller } from '@/features/marketplace/hooks/useMarketplace';
import {
  contactSellerSchema,
  type ContactSellerValues,
} from '@/features/marketplace/schemas/marketplaceSchemas';

export interface SellerContactModalProps {
  open: boolean;
  productId: string;
  productTitle: string;
  sellerDisplayName: string;
  onClose: () => void;
}

export function SellerContactModal({
  open,
  productId,
  productTitle,
  sellerDisplayName,
  onClose,
}: SellerContactModalProps) {
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const { mutate, isPending, isError, data: receipt, reset: resetMutation } =
    useContactSeller(productId);

  const {
    register,
    handleSubmit,
    reset: resetForm,
    formState: { errors },
  } = useForm<ContactSellerValues>({
    resolver: zodResolver(contactSellerSchema),
    defaultValues: {
      senderName: '',
      phone: '+229 ',
      message: '',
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
      aria-labelledby="contact-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
    >
      <div
        className="fixed inset-0 bg-[#18251E]/50"
        aria-hidden="true"
        onClick={handleClose}
      />

      <div className="relative z-10 w-full max-w-lg rounded-2xl border border-[var(--color-border)] bg-white p-6 shadow-subtle">
        <div className="flex items-start justify-between gap-4 border-b border-[var(--color-border)] pb-4">
          <div>
            <h2
              id="contact-modal-title"
              className="font-heading text-xl font-bold text-[var(--color-text)]"
            >
              Contacter le vendeur (démo)
            </h2>
            <p className="mt-1 text-xs text-[var(--color-text-secondary)]">
              {sellerDisplayName} · {productTitle}
            </p>
          </div>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={handleClose}
            aria-label="Fermer la fenêtre de contact"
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
                Message de démonstration simulé
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-[var(--color-text-on-green-surface)]">
                Référence démo : <strong>{receipt.referenceId}</strong>. Aucune notification
                réelle n&apos;est envoyée ; la messagerie autorisée complète arrivera au Lot 6.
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
            <div className="flex items-start gap-2 rounded-lg bg-[var(--color-bg)] px-3 py-2.5 text-xs text-[var(--color-text-secondary)]">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-primary)]" aria-hidden="true" />
              <span>
                Mode démonstration : ne saisissez aucune donnée personnelle sensible. Aucun
                SMS réel ne sera transmis.
              </span>
            </div>

            <div>
              <label
                htmlFor="contact-sender-name"
                className="mb-1.5 block text-sm font-medium text-[var(--color-text)]"
              >
                Votre nom ou exploitation
              </label>
              <input
                id="contact-sender-name"
                type="text"
                placeholder="Ex. Ferme démo Bohicon"
                aria-invalid={errors.senderName ? 'true' : 'false'}
                className="min-h-[44px] w-full rounded-lg border border-[var(--color-border-strong)] px-3 text-sm text-[var(--color-text)] focus:border-[var(--color-primary)]"
                {...register('senderName')}
              />
              {errors.senderName ? (
                <p role="alert" className="mt-1 text-xs font-medium text-[var(--color-error)]">
                  {errors.senderName.message}
                </p>
              ) : null}
            </div>

            <div>
              <label
                htmlFor="contact-phone"
                className="mb-1.5 block text-sm font-medium text-[var(--color-text)]"
              >
                Téléphone (+229)
              </label>
              <input
                id="contact-phone"
                type="tel"
                placeholder="+229 01 00 00 00 00"
                aria-invalid={errors.phone ? 'true' : 'false'}
                className="min-h-[44px] w-full rounded-lg border border-[var(--color-border-strong)] px-3 text-sm text-[var(--color-text)] tabular-nums focus:border-[var(--color-primary)]"
                {...register('phone')}
              />
              {errors.phone ? (
                <p role="alert" className="mt-1 text-xs font-medium text-[var(--color-error)]">
                  {errors.phone.message}
                </p>
              ) : null}
            </div>

            <div>
              <label
                htmlFor="contact-message"
                className="mb-1.5 block text-sm font-medium text-[var(--color-text)]"
              >
                Votre message
              </label>
              <textarea
                id="contact-message"
                rows={3}
                placeholder="Précisez la quantité souhaitée, la date de retrait ou votre commune..."
                aria-invalid={errors.message ? 'true' : 'false'}
                className="w-full rounded-lg border border-[var(--color-border-strong)] p-3 text-sm text-[var(--color-text)] focus:border-[var(--color-primary)]"
                {...register('message')}
              />
              {errors.message ? (
                <p role="alert" className="mt-1 text-xs font-medium text-[var(--color-error)]">
                  {errors.message.message}
                </p>
              ) : null}
            </div>

            {isError ? (
              <p role="alert" className="text-xs font-medium text-[var(--color-error)]">
                L&apos;envoi de démonstration a échoué. Veuillez réessayer.
              </p>
            ) : null}

            <div className="flex flex-wrap justify-end gap-2.5 pt-2">
              <Button variant="secondary" size="sm" onClick={handleClose}>
                Annuler
              </Button>
              <Button type="submit" variant="primary" size="sm" disabled={isPending}>
                {isPending ? 'Envoi en cours...' : 'Envoyer (démo)'}
              </Button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

