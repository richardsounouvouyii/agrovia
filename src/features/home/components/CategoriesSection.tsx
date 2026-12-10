import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  Flower2,
  HeartPulse,
  Layers,
  Package,
  Sprout,
  Wheat,
} from 'lucide-react';
import { Container } from '@/components/ui/Container';
import { SectionHeading } from '@/components/ui/SectionHeading';

const CATEGORIES = [
  {
    title: 'Fanes de légumineuses',
    subtitle: "Arachide, niébé, soja — riches en protéines",
    unitHint: 'botte · sac',
    to: '/marketplace?categorie=fourrage_legumineuses',
    icon: Sprout,
  },
  {
    title: 'Tiges & pailles céréalières',
    subtitle: 'Maïs, sorgho, mil — stocks de saison sèche',
    unitHint: 'botte · tonne',
    to: '/marketplace?categorie=tiges_cereales',
    icon: Wheat,
  },
  {
    title: 'Sous-produits agricoles',
    subtitle: 'Sons, drêches, tourteaux et épluchures séchées',
    unitHint: 'kg · sac',
    to: '/marketplace?categorie=sous_produits',
    icon: Package,
  },
  {
    title: 'Fumier composté',
    subtitle: 'Compost mûr et stabilisé pour maraîchage et cultures',
    unitHint: 'sac · tonne',
    to: '/marketplace?categorie=fumier_composte',
    icon: Flower2,
  },
  {
    title: "Fumier brut d'élevage",
    subtitle: 'Bovins, petits ruminants ou volailles à composter',
    unitHint: 'sac · tonne',
    to: '/marketplace?categorie=fumier_brut',
    icon: Layers,
  },
  {
    title: 'Soins & suivi vétérinaire',
    subtitle: 'Consultations, vaccination et prophylaxie animale',
    unitHint: 'rendez-vous',
    to: '/veterinaires',
    icon: HeartPulse,
  },
] as const;

export function CategoriesSection() {
  return (
    <section
      aria-labelledby="categories-titre"
      className="border-y border-[var(--color-border)] bg-white py-12 sm:py-16"
    >
      <Container>
        <SectionHeading
          id="categories-titre"
          eyebrow="Catégories clés"
          title="Accédez directement aux ressources de votre filière"
          description="Une nomenclature claire adaptée aux unités pratiquées sur les marchés et exploitations du Bénin."
        />

        <ul className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {CATEGORIES.map((category) => {
            const Icon = category.icon;
            return (
              <li key={category.title}>
                <Link
                  to={category.to}
                  className="group flex h-full items-start gap-4 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] p-4 transition-colors hover:border-[var(--color-primary)] hover:bg-[var(--color-surface-green)] sm:p-5"
                >
                  <span
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-white text-[var(--color-primary)] ring-1 ring-[var(--color-border)] transition-colors group-hover:bg-[var(--color-primary)] group-hover:text-white group-hover:ring-[var(--color-primary)]"
                    aria-hidden="true"
                  >
                    <Icon className="h-5 w-5" />
                  </span>

                  <span className="flex-1">
                    <span className="flex items-center justify-between gap-2">
                      <span className="font-heading text-base font-bold text-[var(--color-text)] group-hover:text-[var(--color-primary-hover)]">
                        {category.title}
                      </span>
                      <ArrowUpRight
                        className="h-4 w-4 shrink-0 text-[var(--color-text-secondary)] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--color-primary)]"
                        aria-hidden="true"
                      />
                    </span>
                    <span className="mt-1 block text-sm leading-snug text-[var(--color-text-secondary)]">
                      {category.subtitle}
                    </span>
                    <span className="mt-2.5 inline-block rounded bg-white px-2 py-0.5 text-[11px] font-semibold tracking-wide text-[var(--color-primary)] uppercase ring-1 ring-[var(--color-border)]">
                      Unités : {category.unitHint}
                    </span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </Container>
    </section>
  );
}

