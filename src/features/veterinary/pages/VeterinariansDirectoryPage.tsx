import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ArrowRight,
  Calendar,
  LocateFixed,
  MapPin,
  RotateCcw,
  Search,
  ShieldAlert,
  ShieldCheck,
  Stethoscope,
} from 'lucide-react';
import { BRAND } from '@/app/brand';
import { Breadcrumb } from '@/components/shared/navigation/Breadcrumb';
import { EmptyState, ErrorState } from '@/components/shared/StateBlocks';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { buttonVariants } from '@/components/ui/buttonVariants';
import { Container } from '@/components/ui/Container';
import { Skeleton } from '@/components/ui/Skeleton';
import { EmergencyHealthNotice } from '@/features/veterinary/components/EmergencyHealthNotice';
import { useVeterinariansDirectory } from '@/features/veterinary/hooks/useVeterinary';
import { formatXof } from '@/lib/format';

const SPECIALTY_FILTERS = [
  { value: '', label: 'Toutes spécialités' },
  { value: 'bovins', label: 'Bovins' },
  { value: 'ruminants', label: 'Petits ruminants (ovins/caprins)' },
  { value: 'aviculture', label: 'Aviculture' },
  { value: 'porcins', label: 'Porcins' },
  { value: 'vaccination', label: 'Vaccination & prophylaxie' },
  { value: 'deparasitage', label: 'Déparasitage' },
] as const;

export function VeterinariansDirectoryPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [geoPromptOpen, setGeoPromptOpen] = useState(false);
  const [geoStatusMessage, setGeoStatusMessage] = useState<string | null>(null);

  const filters = useMemo(
    () => ({
      q: searchParams.get('q') ?? '',
      commune: searchParams.get('commune') ?? '',
      department: searchParams.get('department') ?? '',
      specialite: searchParams.get('specialite') ?? '',
      availability: searchParams.get('availability') ?? '',
      verifiedOnly: searchParams.get('verifiedOnly') === 'true',
    }),
    [searchParams],
  );

  const [searchInput, setSearchInput] = useState(filters.q);

  const updateParams = (patch: Partial<typeof filters>) => {
    const merged = { ...filters, ...patch };
    const next = new URLSearchParams();
    if (merged.q.trim()) next.set('q', merged.q.trim());
    if (merged.commune) next.set('commune', merged.commune);
    if (merged.department) next.set('department', merged.department);
    if (merged.specialite) next.set('specialite', merged.specialite);
    if (merged.availability) next.set('availability', merged.availability);
    if (merged.verifiedOnly) next.set('verifiedOnly', 'true');
    setSearchParams(next, { replace: false });
  };

  const resetAll = () => {
    setSearchInput('');
    setGeoStatusMessage(null);
    setSearchParams(new URLSearchParams(), { replace: false });
  };

  const handleExplicitGeolocation = () => {
    setGeoPromptOpen(false);
    if (!('geolocation' in navigator)) {
      setGeoStatusMessage(
        'La géolocalisation n’est pas disponible sur cet appareil. Sélectionnez simplement votre commune ci-dessous.',
      );
      return;
    }

    navigator.geolocation.getCurrentPosition(
      () => {
        setGeoStatusMessage(
          'Position autorisée localement (mode démo). Aucune coordonnée n’est transmise au serveur ; filtre suggéré sur la zone pilote.',
        );
      },
      () => {
        setGeoStatusMessage(
          'Accès à la position refusé ou indisponible. Vous pouvez filtrer manuellement par commune ou département.',
        );
      },
      { timeout: 6000 },
    );
  };

  const { data, isLoading, isError, refetch } = useVeterinariansDirectory(filters);

  return (
    <>
      <section className="border-b border-[var(--color-border)] bg-white py-8 sm:py-10">
        <Container>
          <Breadcrumb
            items={[
              { label: 'Accueil', to: '/' },
              { label: 'Annuaire vétérinaire' },
            ]}
          />

          <div className="mt-4 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="green">Santé animale · Zone pilote</Badge>
                <Badge variant="outline">Profils de démonstration</Badge>
              </div>
              <h1 className="mt-3 font-heading text-[28px] leading-tight font-extrabold tracking-tight text-[var(--color-text)] sm:text-4xl">
                Annuaire des professionnels de santé animale
              </h1>
              <p className="mt-2.5 text-sm leading-relaxed text-[var(--color-text-secondary)] sm:text-base">
                Recherchez un vétérinaire ou technicien habilité par commune, spécialité et
                disponibilité déclarée dans l&apos;Atlantique, le Zou et les Collines.
              </p>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                updateParams({ q: searchInput });
              }}
              role="search"
              aria-label="Rechercher un professionnel vétérinaire"
              className="flex w-full flex-col gap-2 sm:flex-row lg:max-w-md"
            >
              <div className="relative flex-1">
                <label htmlFor="vet-search-input" className="sr-only">
                  Rechercher un vétérinaire, une espèce ou une commune
                </label>
                <Search
                  className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--color-text-secondary)]"
                  aria-hidden="true"
                />
                <input
                  id="vet-search-input"
                  type="search"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder="Ex. bovins, aviculture, Bohicon..."
                  className="min-h-[44px] w-full rounded-lg border border-[var(--color-border-strong)] bg-[var(--color-bg)] py-2.5 pr-3 pl-10 text-sm text-[var(--color-text)] focus:border-[var(--color-primary)] focus:bg-white"
                />
              </div>
              <Button type="submit" size="md" className="shrink-0">
                Rechercher
              </Button>
            </form>
          </div>

          <EmergencyHealthNotice className="mt-6" />
        </Container>
      </section>

      <section className="py-8 sm:py-10 lg:py-12">
        <Container>
          {/* Barre de filtres + géolocalisation strictement sur consentement */}
          <div className="rounded-2xl border border-[var(--color-border)] bg-white p-5 shadow-subtle">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <label
                  htmlFor="vet-filter-commune"
                  className="mb-1.5 block text-sm font-medium text-[var(--color-text)]"
                >
                  Commune
                </label>
                <select
                  id="vet-filter-commune"
                  value={filters.commune}
                  onChange={(e) => updateParams({ commune: e.target.value })}
                  className="min-h-[44px] w-full rounded-lg border border-[var(--color-border-strong)] bg-white px-3 text-sm text-[var(--color-text)] focus:border-[var(--color-primary)]"
                >
                  <option value="">Toutes communes</option>
                  {BRAND.pilotCommunes.map((c) => (
                    <option key={c.id} value={c.name}>
                      {c.name} ({c.department})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="vet-filter-specialite"
                  className="mb-1.5 block text-sm font-medium text-[var(--color-text)]"
                >
                  Spécialité / espèce
                </label>
                <select
                  id="vet-filter-specialite"
                  value={filters.specialite}
                  onChange={(e) => updateParams({ specialite: e.target.value })}
                  className="min-h-[44px] w-full rounded-lg border border-[var(--color-border-strong)] bg-white px-3 text-sm text-[var(--color-text)] focus:border-[var(--color-primary)]"
                >
                  {SPECIALTY_FILTERS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="vet-filter-availability"
                  className="mb-1.5 block text-sm font-medium text-[var(--color-text)]"
                >
                  Disponibilité déclarée
                </label>
                <select
                  id="vet-filter-availability"
                  value={filters.availability}
                  onChange={(e) => updateParams({ availability: e.target.value })}
                  className="min-h-[44px] w-full rounded-lg border border-[var(--color-border-strong)] bg-white px-3 text-sm text-[var(--color-text)] focus:border-[var(--color-primary)]"
                >
                  <option value="">Toutes disponibilités</option>
                  <option value="disponible">Créneaux ouverts</option>
                  <option value="sur_rendez_vous">Sur rendez-vous</option>
                </select>
              </div>

              <div className="flex flex-col justify-end gap-2">
                <label className="flex min-h-[44px] cursor-pointer items-center gap-2 rounded-lg border border-[var(--color-border)] bg-[var(--color-bg)] px-3 text-sm text-[var(--color-text)]">
                  <input
                    type="checkbox"
                    checked={filters.verifiedOnly}
                    onChange={(e) => updateParams({ verifiedOnly: e.target.checked })}
                    className="h-4 w-4 accent-[var(--color-primary)]"
                  />
                  <span>Profils vérifiés uniquement</span>
                </label>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--color-border)] pt-4">
              <div className="flex min-w-0 flex-wrap items-center gap-2.5">
                <Button
                  variant="secondary"
                  size="sm"
                  className="h-auto max-w-full whitespace-normal py-2 text-left"
                  onClick={() => setGeoPromptOpen((prev) => !prev)}
                >
                  <LocateFixed className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Utiliser ma position (consentement requis)</span>
                </Button>
                <Button variant="ghost" size="sm" onClick={resetAll}>
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  Réinitialiser
                </Button>
              </div>

              <p className="text-sm font-medium text-[var(--color-text)]" aria-live="polite">
                <span className="font-heading font-bold tabular-nums">
                  {data?.total ?? 0}
                </span>{' '}
                {(data?.total ?? 0) > 1 ? 'professionnels trouvés' : 'professionnel trouvé'}
              </p>
            </div>

            {geoPromptOpen ? (
              <div className="mt-4 rounded-xl border border-[var(--color-primary)] bg-[var(--color-surface-green)] p-4 text-xs sm:text-sm">
                <p className="font-bold text-[var(--color-text)]">
                  Consentement explicite de géolocalisation
                </p>
                <p className="mt-1 text-[var(--color-text-on-green-surface)]">
                  Votre position est utilisée uniquement sur votre appareil pour vous aider à
                  identifier votre commune pilote. Elle n&apos;est jamais requise pour utiliser
                  l&apos;annuaire.
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <Button variant="primary" size="sm" onClick={handleExplicitGeolocation}>
                    Autoriser la localisation
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => setGeoPromptOpen(false)}
                  >
                    Rester en saisie manuelle
                  </Button>
                </div>
              </div>
            ) : null}

            {geoStatusMessage ? (
              <p
                role="status"
                className="mt-3 rounded-lg bg-[var(--color-bg)] px-3.5 py-2.5 text-xs font-medium text-[var(--color-text-secondary)]"
              >
                {geoStatusMessage}
              </p>
            ) : null}
          </div>

          {/* Liste des professionnels */}
          <div className="mt-6">
            {isLoading ? (
              <div aria-busy="true" className="space-y-4">
                {Array.from({ length: 3 }).map((_, idx) => (
                  <Skeleton key={idx} className="h-40 rounded-2xl" />
                ))}
              </div>
            ) : isError ? (
              <ErrorState
                title="Impossible de charger l'annuaire vétérinaire"
                description="Une erreur réseau est survenue. Veuillez réessayer."
                onRetry={() => {
                  void refetch();
                }}
              />
            ) : !data || data.items.length === 0 ? (
              <EmptyState
                title="Aucun professionnel trouvé avec ces filtres"
                description="Élargissez la commune ou réinitialisez les filtres pour consulter tous les profils de la zone pilote."
                action={
                  <Button variant="primary" size="sm" onClick={resetAll}>
                    Afficher tous les professionnels
                  </Button>
                }
              />
            ) : (
              <ul className="space-y-4">
                {data.items.map((vet) => (
                  <li
                    key={vet.id}
                    className="rounded-2xl border border-[var(--color-border)] bg-white p-5 shadow-subtle transition-colors hover:border-[var(--color-primary)]/50 sm:p-6"
                  >
                    <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
                      <div className="flex items-start gap-4">
                        <div
                          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[var(--color-surface-green)] text-[var(--color-primary)]"
                          aria-hidden="true"
                        >
                          <Stethoscope className="h-6 w-6" />
                        </div>

                        <div className="space-y-2">
                          <div className="flex flex-wrap items-center gap-2">
                            <h2 className="font-heading text-lg font-bold text-[var(--color-text)] sm:text-xl">
                              <Link
                                to={`/veterinaires/${vet.id}`}
                                className="hover:text-[var(--color-primary)] hover:underline"
                              >
                                {vet.displayName}
                              </Link>
                            </h2>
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
                          </div>

                          <p className="text-sm font-medium text-[var(--color-text-secondary)]">
                            {vet.title}
                          </p>
                          <p className="max-w-2xl text-sm leading-relaxed text-[var(--color-text-secondary)]">
                            {vet.bio}
                          </p>

                          <div className="flex flex-wrap gap-1.5 pt-1">
                            {vet.specialties.map((spec) => (
                              <span
                                key={spec}
                                className="rounded-md border border-[var(--color-border)] bg-[var(--color-bg)] px-2.5 py-0.5 text-xs font-medium text-[var(--color-text)]"
                              >
                                {spec}
                              </span>
                            ))}
                          </div>

                          <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 pt-1 text-xs text-[var(--color-text-secondary)]">
                            <span className="inline-flex items-center gap-1.5">
                              <MapPin
                                className="h-3.5 w-3.5 text-[var(--color-primary)]"
                                aria-hidden="true"
                              />
                              <strong className="font-semibold text-[var(--color-text)]">
                                {vet.commune}
                              </strong>{' '}
                              ({vet.department}) · {vet.interventionRadiusLabel}
                            </span>
                            <span className="inline-flex items-center gap-1.5">
                              <Calendar
                                className="h-3.5 w-3.5 text-[var(--color-primary)]"
                                aria-hidden="true"
                              />
                              {vet.availabilityLabel} · {vet.nextSlotLabel}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-row items-center justify-between gap-4 border-t border-[var(--color-border)] pt-4 lg:flex-col lg:items-end lg:border-t-0 lg:pt-0">
                        <div className="lg:text-right">
                          <p className="text-[11px] font-medium text-[var(--color-text-secondary)]">
                            Visite indicative (démo)
                          </p>
                          <p className="font-heading text-base font-extrabold text-[var(--color-text)] tabular-nums">
                            {formatXof(vet.consultationFeeHintXof)}
                          </p>
                        </div>

                        <Link
                          to={`/veterinaires/${vet.id}`}
                          className={buttonVariants({ variant: 'primary', size: 'sm' })}
                        >
                          Voir créneaux &amp; demander
                          <ArrowRight className="h-4 w-4" aria-hidden="true" />
                        </Link>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </Container>
      </section>
    </>
  );
}
