import { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { AlertCircle, ArrowLeft, Info, Mic, Save, Send } from 'lucide-react';
import { BRAND } from '@/app/brand';
import { ImageWithFallback } from '@/components/shared/ImageWithFallback';
import { Button } from '@/components/ui/Button';
import { buttonVariants } from '@/components/ui/buttonVariants';
import { useAuth } from '@/features/auth/context/authContext';
import {
  useSaveSellerListing,
  useSellerListings,
} from '@/features/listings/hooks/useSellerListings';
import {
  listingFormSchema,
  type ListingFormValues,
} from '@/features/listings/schemas/listingFormSchema';
import {
  getProductImagePositionClass,
  getProductImageSrc,
} from '@/features/marketplace/utils/productImages';
import { cn } from '@/lib/cn';
import type { ProductImageKey } from '@/types/domain';
import type { ListingLifecycleStatus } from '@/types/orders';

const VISUAL_CHOICES: readonly { key: ProductImageKey; label: string }[] = [
  { key: 'fanes_arachide', label: "Fanes d'arachide / niébé" },
  { key: 'tiges_mais', label: 'Tiges de maïs / sorgho' },
  { key: 'sous_produits', label: 'Son & sous-produits' },
  { key: 'compost_vrac', label: 'Compost mûr' },
  { key: 'fumier_sacs', label: 'Sacs de compost' },
  { key: 'fumier_brut_parc', label: 'Fumier brut' },
];

export function ListingFormPage() {
  const { id } = useParams<{ id: string }>();
  const isEditing = Boolean(id);
  const navigate = useNavigate();
  const { user } = useAuth();
  const { data: sellerData } = useSellerListings('tout');
  const existingListing = isEditing
    ? sellerData?.items.find((item) => item.id === id)
    : undefined;

  const [submitTarget, setSubmitTarget] = useState<ListingLifecycleStatus>('disponible');
  const saveMutation = useSaveSellerListing();

  const {
    register,
    watch,
    setValue,
    handleSubmit,
    formState: { errors },
  } = useForm<ListingFormValues>({
    resolver: zodResolver(listingFormSchema),
    values: existingListing
      ? {
          title: existingListing.title,
          category: existingListing.category,
          description: existingListing.description,
          availableQuantity: existingListing.availableQuantity,
          unit: existingListing.unit,
          unitWeightHint: existingListing.unitWeightHint ?? '',
          priceXof: existingListing.priceXof,
          commune: existingListing.commune,
          deliveryAvailable: existingListing.deliveryAvailable,
          validationProofSummary: existingListing.validationProofSummary ?? '',
          hasOptionalAudioNoteDemo: existingListing.hasOptionalAudioNoteDemo,
          imageKey: existingListing.imageKey,
        }
      : undefined,
    defaultValues: {
      title: '',
      category: 'fourrage_legumineuses',
      description: '',
      availableQuantity: 20,
      unit: 'botte',
      unitWeightHint: '',
      priceXof: 1200,
      commune: user?.commune ?? 'Bohicon',
      deliveryAvailable: true,
      validationProofSummary: '',
      hasOptionalAudioNoteDemo: false,
      imageKey: 'fanes_arachide',
    },
  });

  const selectedCategory = watch('category');
  const selectedImageKey = watch('imageKey');
  const audioEnabled = watch('hasOptionalAudioNoteDemo');
  const isManure =
    selectedCategory === 'fumier_composte' || selectedCategory === 'fumier_brut';

  const submitWithLifecycle = (lifecycleStatus: ListingLifecycleStatus) => {
    setSubmitTarget(lifecycleStatus);
    void handleSubmit((values) => {
      saveMutation.mutate(
        {
          id: existingListing?.id,
          title: values.title,
          category: values.category,
          description: values.description,
          availableQuantity: values.availableQuantity,
          unit: values.unit,
          unitWeightHint: values.unitWeightHint,
          priceXof: values.priceXof,
          commune: values.commune,
          deliveryAvailable: values.deliveryAvailable,
          validationProofSummary: values.validationProofSummary,
          hasOptionalAudioNoteDemo: values.hasOptionalAudioNoteDemo,
          imageKey: values.imageKey,
          lifecycleStatus,
          ownerDisplayName: user?.displayName,
        },
        {
          onSuccess: () => {
            navigate('/app/annonces');
          },
        },
      );
    })();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link
            to="/app/annonces"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--color-text-secondary)] hover:text-[var(--color-primary)] hover:underline"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Retour à mes annonces
          </Link>
          <h1 className="mt-2 font-heading text-2xl font-extrabold tracking-tight text-[var(--color-text)] sm:text-3xl">
            {isEditing ? "Modifier l'annonce" : 'Publier une nouvelle annonce'}
          </h1>
          <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
            Précisez des unités claires (kg, sac, botte, tonne) et un prix entier en FCFA
            (XOF). Les champs facultatifs sont signalés.
          </p>
        </div>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          submitWithLifecycle(submitTarget);
        }}
        noValidate
        className="grid gap-6 lg:grid-cols-12 lg:items-start"
      >
        <div className="space-y-5 rounded-2xl border border-[var(--color-border)] bg-white p-6 shadow-subtle lg:col-span-8">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label
                htmlFor="listing-title"
                className="mb-1.5 block text-sm font-medium text-[var(--color-text)]"
              >
                Titre du lot
              </label>
              <input
                id="listing-title"
                type="text"
                placeholder="Ex. Fanes d'arachide séchées au soleil"
                aria-invalid={errors.title ? 'true' : 'false'}
                className="min-h-[44px] w-full rounded-lg border border-[var(--color-border-strong)] bg-white px-3 text-sm text-[var(--color-text)] focus:border-[var(--color-primary)]"
                {...register('title')}
              />
              {errors.title ? (
                <p role="alert" className="mt-1 text-xs font-medium text-[var(--color-error)]">
                  {errors.title.message}
                </p>
              ) : null}
            </div>

            <div>
              <label
                htmlFor="listing-category"
                className="mb-1.5 block text-sm font-medium text-[var(--color-text)]"
              >
                Catégorie
              </label>
              <select
                id="listing-category"
                className="min-h-[44px] w-full rounded-lg border border-[var(--color-border-strong)] bg-white px-3 text-sm text-[var(--color-text)] focus:border-[var(--color-primary)]"
                {...register('category')}
              >
                <option value="fourrage_legumineuses">
                  Fourrage · Fanes de légumineuses
                </option>
                <option value="tiges_cereales">Fourrage · Tiges &amp; pailles céréalières</option>
                <option value="sous_produits">Sous-produits agricoles (son, drêches)</option>
                <option value="fumier_composte">Fumier composté (stabilisé)</option>
                <option value="fumier_brut">Fumier brut (non composté)</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="listing-commune"
                className="mb-1.5 block text-sm font-medium text-[var(--color-text)]"
              >
                Commune pilote
              </label>
              <select
                id="listing-commune"
                className="min-h-[44px] w-full rounded-lg border border-[var(--color-border-strong)] bg-white px-3 text-sm text-[var(--color-text)] focus:border-[var(--color-primary)]"
                {...register('commune')}
              >
                {BRAND.pilotCommunes.map((commune) => (
                  <option key={commune.id} value={commune.name}>
                    {commune.name} ({commune.department})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {isManure ? (
            <div className="rounded-xl border border-[var(--color-ochre)]/45 bg-[#FAF4EA] p-4 text-xs leading-relaxed text-[#4C3410]">
              <p className="flex items-center gap-2 font-bold text-[#3C280B]">
                <Info className="h-4 w-4 shrink-0 text-[var(--color-ochre)]" aria-hidden="true" />
                Distinction obligatoire fumier brut / fumier composté
              </p>
              <p className="mt-1">
                {selectedCategory === 'fumier_composte'
                  ? 'Si vous indiquez une preuve de compostage ci-dessous, le lot passera en attente de vérification. Sans preuve, il affichera « Non vérifié ».'
                  : 'Le fumier brut affiche automatiquement la mention « Non vérifié — compostage conseillé avant usage ».'}
              </p>
            </div>
          ) : null}

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label
                htmlFor="listing-qty"
                className="mb-1.5 block text-sm font-medium text-[var(--color-text)]"
              >
                Quantité disponible
              </label>
              <input
                id="listing-qty"
                type="number"
                min={0}
                step={1}
                inputMode="numeric"
                aria-invalid={errors.availableQuantity ? 'true' : 'false'}
                className="min-h-[44px] w-full rounded-lg border border-[var(--color-border-strong)] bg-white px-3 text-sm text-[var(--color-text)] tabular-nums focus:border-[var(--color-primary)]"
                {...register('availableQuantity')}
              />
              {errors.availableQuantity ? (
                <p role="alert" className="mt-1 text-xs font-medium text-[var(--color-error)]">
                  {errors.availableQuantity.message}
                </p>
              ) : null}
            </div>

            <div>
              <label
                htmlFor="listing-unit"
                className="mb-1.5 block text-sm font-medium text-[var(--color-text)]"
              >
                Unité
              </label>
              <select
                id="listing-unit"
                className="min-h-[44px] w-full rounded-lg border border-[var(--color-border-strong)] bg-white px-3 text-sm text-[var(--color-text)] focus:border-[var(--color-primary)]"
                {...register('unit')}
              >
                <option value="botte">botte</option>
                <option value="sac">sac</option>
                <option value="kg">kg</option>
                <option value="tonne">tonne</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="listing-price"
                className="mb-1.5 block text-sm font-medium text-[var(--color-text)]"
              >
                Prix unitaire (FCFA)
              </label>
              <input
                id="listing-price"
                type="number"
                min={50}
                step={50}
                inputMode="numeric"
                aria-invalid={errors.priceXof ? 'true' : 'false'}
                className="min-h-[44px] w-full rounded-lg border border-[var(--color-border-strong)] bg-white px-3 text-sm text-[var(--color-text)] tabular-nums focus:border-[var(--color-primary)]"
                {...register('priceXof')}
              />
              {errors.priceXof ? (
                <p role="alert" className="mt-1 text-xs font-medium text-[var(--color-error)]">
                  {errors.priceXof.message}
                </p>
              ) : null}
            </div>
          </div>

          <div>
            <label
              htmlFor="listing-weightHint"
              className="mb-1.5 block text-sm font-medium text-[var(--color-text)]"
            >
              Poids ou conditionnement indicatif{' '}
              <span className="text-xs font-normal text-[var(--color-text-secondary)]">
                (facultatif)
              </span>
            </label>
            <input
              id="listing-weightHint"
              type="text"
              placeholder="Ex. Sac tissé d'environ 50 kg"
              className="min-h-[44px] w-full rounded-lg border border-[var(--color-border-strong)] bg-white px-3 text-sm text-[var(--color-text)] focus:border-[var(--color-primary)]"
              {...register('unitWeightHint')}
            />
          </div>

          <div>
            <label
              htmlFor="listing-description"
              className="mb-1.5 block text-sm font-medium text-[var(--color-text)]"
            >
              Description du lot
            </label>
            <textarea
              id="listing-description"
              rows={4}
              placeholder="Précisez la récolte, le séchage, le stockage ou la durée de compostage..."
              aria-invalid={errors.description ? 'true' : 'false'}
              className="w-full rounded-lg border border-[var(--color-border-strong)] bg-white p-3 text-sm text-[var(--color-text)] focus:border-[var(--color-primary)]"
              {...register('description')}
            />
            {errors.description ? (
              <p role="alert" className="mt-1 text-xs font-medium text-[var(--color-error)]">
                {errors.description.message}
              </p>
            ) : null}
          </div>

          {selectedCategory === 'fumier_composte' ? (
            <div>
              <label
                htmlFor="listing-proof"
                className="mb-1.5 block text-sm font-medium text-[var(--color-text)]"
              >
                Détails de compostage / preuve déclarée{' '}
                <span className="text-xs font-normal text-[var(--color-text-secondary)]">
                  (facultatif)
                </span>
              </label>
              <input
                id="listing-proof"
                type="text"
                placeholder="Ex. Compostage 90 jours avec 3 retournements (soumis à vérification)"
                className="min-h-[44px] w-full rounded-lg border border-[var(--color-border-strong)] bg-white px-3 text-sm text-[var(--color-text)] focus:border-[var(--color-primary)]"
                {...register('validationProofSummary')}
              />
            </div>
          ) : null}

          <div className="space-y-3 border-t border-[var(--color-border)] pt-4">
            <label className="flex cursor-pointer items-center gap-2.5 text-sm text-[var(--color-text)]">
              <input
                type="checkbox"
                className="h-4 w-4 accent-[var(--color-primary)]"
                {...register('deliveryAvailable')}
              />
              <span>Livraison locale possible (sur devis transporteur séparé)</span>
            </label>

            <label className="flex cursor-pointer items-start gap-2.5 text-sm text-[var(--color-text)]">
              <input
                type="checkbox"
                className="mt-1 h-4 w-4 accent-[var(--color-primary)]"
                {...register('hasOptionalAudioNoteDemo')}
              />
              <span>
                <span className="inline-flex items-center gap-1.5 font-medium">
                  <Mic className="h-4 w-4 text-[var(--color-primary)]" aria-hidden="true" />
                  Joindre une note vocale de présentation{' '}
                </span>
                <span className="text-xs text-[var(--color-text-secondary)]">
                  (facultatif · simulé en démo, aucun enregistrement réel envoyé)
                </span>
              </span>
            </label>
            {audioEnabled ? (
              <p className="rounded-lg bg-[var(--color-surface-green)] px-3 py-2 text-xs text-[var(--color-text-on-green-surface)]">
                Indicateur démo activé : l&apos;enregistrement audio réel sera branché sur le
                stockage serveur lors de l&apos;intégration FastAPI.
              </p>
            ) : null}
          </div>

          {saveMutation.isError ? (
            <p
              role="alert"
              className="flex items-center gap-2 text-sm font-medium text-[var(--color-error)]"
            >
              <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Impossible d&apos;enregistrer cette annonce. Veuillez réessayer.</span>
            </p>
          ) : null}

          <div className="flex flex-wrap items-center gap-3 border-t border-[var(--color-border)] pt-5">
            <Button
              type="button"
              variant="primary"
              size="lg"
              disabled={saveMutation.isPending}
              onClick={() => submitWithLifecycle('disponible')}
            >
              <Send className="h-4 w-4" aria-hidden="true" />
              {isEditing ? 'Enregistrer et publier' : 'Publier le lot'}
            </Button>

            <Button
              type="button"
              variant="secondary"
              size="lg"
              disabled={saveMutation.isPending}
              onClick={() => submitWithLifecycle('brouillon')}
            >
              <Save className="h-4 w-4" aria-hidden="true" />
              Enregistrer en brouillon
            </Button>

            <Link
              to="/app/annonces"
              className={buttonVariants({ variant: 'ghost', size: 'md' })}
            >
              Annuler
            </Link>
          </div>
        </div>

        {/* Colonne droite : choix du visuel local de démonstration */}
        <aside className="space-y-4 rounded-2xl border border-[var(--color-border)] bg-white p-5 shadow-subtle lg:col-span-4">
          <div>
            <h2 className="font-heading text-base font-bold text-[var(--color-text)]">
              Photo du lot (bibliothèque locale démo)
            </h2>
            <p className="mt-1 text-xs text-[var(--color-text-secondary)]">
              Sélectionnez le visuel correspondant à votre produit. L&apos;upload vers le
              stockage objet sera connecté avec FastAPI.
            </p>
          </div>

          <div className="aspect-[4/3] w-full overflow-hidden rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-green)]">
            <ImageWithFallback
              src={getProductImageSrc(selectedImageKey)}
              alt="Aperçu du visuel sélectionné"
              className={getProductImagePositionClass(selectedImageKey)}
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            {VISUAL_CHOICES.map((choice) => {
              const isSelected = selectedImageKey === choice.key;
              return (
                <button
                  key={choice.key}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => setValue('imageKey', choice.key)}
                  className={cn(
                    'cursor-pointer rounded-lg border px-2.5 py-2 text-left text-xs font-medium transition-colors',
                    isSelected
                      ? 'border-[var(--color-primary)] bg-[var(--color-surface-green)] font-semibold text-[var(--color-primary-hover)]'
                      : 'border-[var(--color-border)] bg-[var(--color-bg)] text-[var(--color-text)] hover:border-[var(--color-primary)]/50',
                  )}
                >
                  {choice.label}
                </button>
              );
            })}
          </div>
        </aside>
      </form>
    </div>
  );
}
