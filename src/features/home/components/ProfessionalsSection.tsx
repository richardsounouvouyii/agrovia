import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  Calendar,
  MapPin,
  ShieldCheck,
  Stethoscope,
} from 'lucide-react';
import { EmptyState, ErrorState } from '@/components/shared/StateBlocks';
import { Badge } from '@/components/ui/Badge';
import { buttonVariants } from '@/components/ui/buttonVariants';
import { Container } from '@/components/ui/Container';
import { Skeleton } from '@/components/ui/Skeleton';
import { useFeaturedVeterinarians } from '@/features/home/hooks/useHomeData';

export function ProfessionalsSection() {
  const { data, isLoading, isError, refetch } = useFeaturedVeterinarians();

  return (
    <section
      aria-labelledby="professionnels-titre"
      className="border-y border-[var(--color-border)] bg-white py-12 sm:py-16 lg:py-20"
    >
      <Container>
        <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
          {/* Colonne gauche éditoriale & règles de sécurité sanitaire */}
          <div className="lg:col-span-5">
            <p className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider text-[var(--color-primary)] uppercase">
              <span
                className="h-2 w-2 rounded-full bg-[var(--color-ochre)]"
                aria-hidden="true"
              />
              Annuaire santé animale
            </p>
            <h2
              id="professionnels-titre"
              className="mt-3 font-heading text-2xl font-bold tracking-tight text-[var(--color-text)] sm:text-3xl lg:text-[2.125rem] lg:leading-[1.2]"
            >
              Des professionnels vétérinaires identifiés par commune
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[var(--color-text-secondary)]">
              Consultez les compétences déclarées, les zones d&apos;intervention et le statut
              de vérification avant de demander un rendez-vous pour votre cheptel.
            </p>

            {/* Encadré de précaution sanitaire obligatoire */}
            <div className="mt-6 rounded-xl border border-[var(--color-ochre)]/45 bg-[#FAF4EA] p-4 text-sm leading-relaxed text-[#4C3410]">
              <p className="flex items-center gap-2 font-semibold text-[#3C280B]">
                <AlertCircle className="h-4 w-4 shrink-0 text-[var(--color-ochre)]" aria-hidden="true" />
                Précaution en cas d&apos;urgence animale
              </p>
              <p className="mt-1.5 text-xs leading-relaxed sm:text-sm">
                En cas de symptôme grave ou d&apos;urgence vitale sur un animal, contactez
                immédiatement un vétérinaire habilité. Agrovia ne garantit aucune
                disponibilité immédiate et ne réalise ni diagnostic ni prescription
                automatiques.
              </p>
            </div>

            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                to="/veterinaires"
                className={buttonVariants({ variant: 'primary', size: 'md' })}
              >
                Consulter l&apos;annuaire
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                to="/inscription"
                className={buttonVariants({ variant: 'secondary', size: 'md' })}
              >
                Rejoindre comme vétérinaire
              </Link>
            </div>
          </div>

          {/* Colonne droite : rangées structurées (rythme distinct des cartes produits) */}
          <div className="lg:col-span-7">
            {isLoading ? (
              <div
                aria-busy="true"
                aria-label="Chargement des professionnels de démonstration"
                className="space-y-4"
              >
                {Array.from({ length: 3 }).map((_, idx) => (
                  <div
                    key={idx}
                    className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg)] p-5"
                  >
                    <Skeleton className="h-5 w-1/2" />
                    <Skeleton className="mt-2 h-4 w-3/4" />
                    <Skeleton className="mt-4 h-8 w-1/3" />
                  </div>
                ))}
              </div>
            ) : isError ? (
              <ErrorState
                title="Annuaire temporairement indisponible"
                description="Impossible de récupérer les profils de démonstration pour le moment."
                onRetry={() => {
                  void refetch();
                }}
              />
            ) : !data || data.items.length === 0 ? (
              <EmptyState
                title="Aucun professionnel affiché"
                description="Aucun profil de démonstration n'est disponible dans cette sélection."
              />
            ) : (
              <ul className="space-y-4">
                {data.items.map((vet) => (
                  <li
                    key={vet.id}
                    className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg)] p-5 transition-colors hover:border-[var(--color-primary)]/50 sm:p-6"
                  >
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                      <div className="flex items-start gap-4">
                        <div
                          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[var(--color-surface-green)] text-[var(--color-primary)]"
                          aria-hidden="true"
                        >
                          <Stethoscope className="h-6 w-6" />
                        </div>

                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="font-heading text-lg font-bold text-[var(--color-text)]">
                              <Link
                                to={`/veterinaires/${vet.id}`}
                                className="hover:text-[var(--color-primary)] hover:underline"
                              >
                                {vet.displayName}
                              </Link>
                            </h3>
                            {vet.verified ? (
                              <Badge variant="green">
                                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                                Vérifié (démo)
                              </Badge>
                            ) : null}
                          </div>

                          <p className="mt-1 text-sm font-medium text-[var(--color-text-secondary)]">
                            {vet.title}
                          </p>

                          <div className="mt-2.5 flex flex-wrap gap-1.5">
                            {vet.specialties.map((specialty) => (
                              <span
                                key={specialty}
                                className="rounded-md border border-[var(--color-border)] bg-white px-2.5 py-0.5 text-xs font-medium text-[var(--color-text)]"
                              >
                                {specialty}
                              </span>
                            ))}
                          </div>

                          <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-[var(--color-text-secondary)]">
                            <span className="inline-flex items-center gap-1.5">
                              <MapPin
                                className="h-3.5 w-3.5 text-[var(--color-primary)]"
                                aria-hidden="true"
                              />
                              {vet.commune} ({vet.department}) · {vet.interventionRadiusLabel}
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

                      <Link
                        to={`/veterinaires/${vet.id}`}
                        className={buttonVariants({
                          variant: 'secondary',
                          size: 'sm',
                          className: 'shrink-0 self-start',
                        })}
                      >
                        Voir le profil
                      </Link>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </Container>
    </section>
  );
}
