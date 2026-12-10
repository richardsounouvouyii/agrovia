import { useState } from 'react';
import { Container } from '@/components/ui/Container';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { BRAND } from '@/app/brand';
import { cn } from '@/lib/cn';
import { formatInteger } from '@/lib/format';

type JourneyRole = 'agriculteur' | 'eleveur' | 'veterinaire' | 'transporteur';

interface JourneyStep {
  number: string;
  title: string;
  detail: string;
}

const ROLE_JOURNEYS: Record<
  JourneyRole,
  { label: string; intro: string; steps: JourneyStep[] }
> = {
  agriculteur: {
    label: 'Agriculteur',
    intro:
      'Valorisez vos résidus après récolte et achetez du fumier composté pour enrichir vos parcelles.',
    steps: [
      {
        number: '01',
        title: 'Publier un lot clair',
        detail:
          'Indiquez la culture (fanes, tiges), la quantité, l’unité (botte, sac, tonne), le prix en FCFA et la commune.',
      },
      {
        number: '02',
        title: 'Recevoir une commande',
        detail:
          'Un éleveur réserve une quantité compatible avec votre stock disponible et choisit le retrait ou la livraison.',
      },
      {
        number: '03',
        title: 'Préparer et remettre',
        detail:
          'Confirmez la disponibilité du lot, organisez l’enlèvement sur exploitation ou via un transporteur.',
      },
      {
        number: '04',
        title: 'Suivre vos ventes',
        detail:
          'Retrouvez l’historique de vos transactions et commandez du compost pour la campagne suivante.',
      },
    ],
  },
  eleveur: {
    label: 'Éleveur',
    intro:
      'Sécurisez votre fourrage, vendez votre fumier et sollicitez un vétérinaire vérifié avec un seul compte.',
    steps: [
      {
        number: '01',
        title: 'Trouver du fourrage',
        detail:
          'Filtrez par commune, prix unitaire et disponibilité pour éviter les ruptures en saison sèche.',
      },
      {
        number: '02',
        title: 'Valoriser le fumier',
        detail:
          'Publiez votre fumier brut ou composté en précisant clairement son état et le conditionnement.',
      },
      {
        number: '03',
        title: 'Contacter un vétérinaire',
        detail:
          'Choisissez un professionnel habilité proche de votre troupeau et demandez un rendez-vous.',
      },
      {
        number: '04',
        title: 'Suivre le cheptel',
        detail:
          'Centralisez vos rappels sanitaires dans un carnet privé accessible uniquement selon vos autorisations.',
      },
    ],
  },
  veterinaire: {
    label: 'Vétérinaire',
    intro:
      'Rendez votre présence visible sur vos communes d’intervention et organisez vos tournées.',
    steps: [
      {
        number: '01',
        title: 'Présenter vos justificatifs',
        detail:
          'Créez votre profil professionnel avec vos espèces couvertes et soumettez vos pièces de vérification.',
      },
      {
        number: '02',
        title: 'Définir vos créneaux',
        detail:
          'Indiquez vos communes d’intervention et vos plages disponibles sans promesse de garde permanente.',
      },
      {
        number: '03',
        title: 'Traiter les demandes',
        detail:
          'Acceptez, orientez ou planifiez les interventions sur le terrain en toute autonomie professionnelle.',
      },
      {
        number: '04',
        title: 'Documenter le suivi',
        detail:
          'Renseignez le compte rendu dans les dossiers autorisés par l’éleveur.',
      },
    ],
  },
  transporteur: {
    label: 'Transporteur',
    intro:
      'Proposez vos trajets entre exploitations, parcs d’élevage et marchés ruraux.',
    steps: [
      {
        number: '01',
        title: 'Déclarer vos véhicules',
        detail:
          'Renseignez la capacité (tricycle, pick-up, camionnette) et les communes desservies.',
      },
      {
        number: '02',
        title: 'Envoyer un devis',
        detail:
          'Proposez un tarif clair en FCFA à partir de l’adresse textuelle et du volume de sacs ou bottes.',
      },
      {
        number: '03',
        title: 'Enlever et livrer',
        detail:
          'Récupérez la marchandise chez le vendeur et mettez à jour les étapes de la mission.',
      },
      {
        number: '04',
        title: 'Confirmer la remise',
        detail:
          'Validez la réception avec l’acheteur pour clôturer proprement la livraison.',
      },
    ],
  },
};

export function HowItWorksSection() {
  const [activeRole, setActiveRole] = useState<JourneyRole>('agriculteur');
  const currentJourney = ROLE_JOURNEYS[activeRole];

  return (
    <section
      aria-labelledby="fonctionnement-titre"
      className="bg-[var(--color-surface-green)] py-12 sm:py-16 lg:py-20"
    >
      <Container>
        <SectionHeading
          id="fonctionnement-titre"
          eyebrow="Comment fonctionne Agrovia"
          title="Un parcours simple adapté à chaque métier"
          description="Un même compte peut cumuler agriculteur et éleveur sans seconde inscription. Les profils vétérinaire et transporteur font l'objet d'une vérification dédiée."
        />

        {/* Sélecteur de parcours par rôle */}
        <div
          role="tablist"
          aria-label="Choisir un profil pour voir le fonctionnement"
          className="mt-8 flex flex-wrap gap-2"
        >
          {(Object.keys(ROLE_JOURNEYS) as JourneyRole[]).map((roleKey) => {
            const isActive = activeRole === roleKey;
            return (
              <button
                key={roleKey}
                type="button"
                role="tab"
                id={`tab-role-${roleKey}`}
                aria-selected={isActive}
                aria-controls={`panel-role-${roleKey}`}
                onClick={() => setActiveRole(roleKey)}
                className={cn(
                  'inline-flex min-h-[44px] cursor-pointer items-center rounded-lg px-4 text-sm font-semibold transition-colors',
                  isActive
                    ? 'bg-[var(--color-primary)] text-white'
                    : 'border border-[var(--color-border-strong)] bg-white text-[var(--color-text)] hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]',
                )}
              >
                {ROLE_JOURNEYS[roleKey].label}
              </button>
            );
          })}
        </div>

        <div
          role="tabpanel"
          id={`panel-role-${activeRole}`}
          aria-labelledby={`tab-role-${activeRole}`}
          className="mt-6"
        >
          <p className="max-w-2xl text-base font-medium text-[var(--color-text-on-green-surface)]">
            {currentJourney.intro}
          </p>

          <ol className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {currentJourney.steps.map((step) => (
              <li
                key={step.number}
                className="flex flex-col rounded-2xl border border-[var(--color-border)] bg-white p-5 sm:p-6"
              >
                <div className="flex items-center justify-between">
                  <span className="font-heading text-2xl font-extrabold text-[var(--color-primary)] tabular-nums">
                    {step.number}
                  </span>
                  <span
                    className="h-1 w-8 rounded-full bg-[var(--color-ochre)]"
                    aria-hidden="true"
                  />
                </div>
                <h3 className="mt-4 font-heading text-lg font-bold text-[var(--color-text)]">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[var(--color-text-secondary)]">
                  {step.detail}
                </p>
              </li>
            ))}
          </ol>
        </div>

        {/* Rappel transparent des objectifs pilotes (jamais présentés comme réalisés) */}
        <div className="mt-8 flex flex-col gap-2 rounded-xl border border-[var(--color-border-strong)] bg-white px-5 py-4 text-xs text-[var(--color-text-secondary)] sm:flex-row sm:items-center sm:justify-between sm:text-sm">
          <p>
            <strong className="font-semibold text-[var(--color-text)]">
              Objectifs annuels du programme pilote AEV-Connect :
            </strong>{' '}
            {formatInteger(BRAND.projectObjectives.targetUsersAnnual)} utilisateurs actifs et{' '}
            {formatInteger(BRAND.projectObjectives.targetTransactionsAnnual)} transactions sur{' '}
            {BRAND.pilotDepartments.join(', ')}.
          </p>
          <span className="shrink-0 font-medium text-[var(--color-primary)]">
            Objectifs cibles (phase pilote)
          </span>
        </div>
      </Container>
    </section>
  );
}

