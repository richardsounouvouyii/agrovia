import { Link, useLocation, useParams } from 'react-router-dom';
import { ArrowLeft, CalendarClock, CheckCircle2, Info } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { buttonVariants } from '@/components/ui/buttonVariants';
import { Container } from '@/components/ui/Container';

const QUERY_LABELS: Record<string, string> = {
  q: 'Recherche',
  categorie: 'Catégorie',
  commune: 'Commune',
  specialite: 'Spécialité',
};

export interface ComingSoonPageProps {
  title: string;
  lotLabel: string;
  summary: string;
  plannedFeatures: string[];
  disclaimer?: string;
}

export function ComingSoonPage({
  title,
  lotLabel,
  summary,
  plannedFeatures,
  disclaimer,
}: ComingSoonPageProps) {
  const location = useLocation();
  const params = useParams();
  const searchParams = new URLSearchParams(location.search);
  const queryEntries = Array.from(searchParams.entries()).filter(([, value]) => value.trim() !== '');

  return (
    <section className="py-12 sm:py-16 lg:py-20">
      <Container>
        <div className="mx-auto max-w-3xl rounded-2xl border border-[var(--color-border)] bg-white p-6 shadow-subtle sm:p-10">
          <div className="flex flex-wrap items-center gap-2.5">
            <Badge variant="green">
              <CalendarClock className="h-3.5 w-3.5" aria-hidden="true" />
              Bientôt disponible
            </Badge>
            <Badge variant="ochre">{lotLabel}</Badge>
          </div>

          <h1 className="mt-5 font-heading text-2xl font-bold tracking-tight text-[var(--color-text)] sm:text-3xl">
            {title}
          </h1>

          <p className="mt-3 text-base leading-relaxed text-[var(--color-text-secondary)]">
            {summary}
          </p>

          {params.id ? (
            <div className="mt-5 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] px-4 py-3 text-sm text-[var(--color-text)]">
              <span className="font-medium text-[var(--color-text-secondary)]">
                Élément sélectionné :{' '}
              </span>
              <code className="font-mono text-xs font-semibold text-[var(--color-primary)]">
                {params.id}
              </code>
            </div>
          ) : null}

          {queryEntries.length > 0 ? (
            <div className="mt-5 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-green)] px-4 py-3.5">
              <p className="text-xs font-semibold tracking-wide text-[var(--color-primary)] uppercase">
                Critères transmis depuis la recherche
              </p>
              <dl className="mt-2 flex flex-wrap gap-x-6 gap-y-2 text-sm">
                {queryEntries.map(([key, value]) => (
                  <div key={key} className="flex items-center gap-1.5">
                    <dt className="text-[var(--color-text-on-green-surface)]">
                      {QUERY_LABELS[key] ?? key} :
                    </dt>
                    <dd className="font-semibold text-[var(--color-text)]">{value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          ) : null}

          <div className="mt-7 border-t border-[var(--color-border)] pt-6">
            <h2 className="font-heading text-base font-semibold text-[var(--color-text)]">
              Fonctionnalités prévues pour cet écran
            </h2>
            <ul className="mt-4 grid gap-3 sm:grid-cols-2">
              {plannedFeatures.map((feature) => (
                <li
                  key={feature}
                  className="flex items-start gap-2.5 text-sm leading-relaxed text-[var(--color-text-secondary)]"
                >
                  <CheckCircle2
                    className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-primary)]"
                    aria-hidden="true"
                  />
                  <span>{feature}</span>
                </li>
              ))}
            </ul>
          </div>

          {disclaimer ? (
            <div className="mt-6 flex items-start gap-2.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] p-4 text-xs leading-relaxed text-[var(--color-text-secondary)]">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-primary)]" aria-hidden="true" />
              <p>{disclaimer}</p>
            </div>
          ) : null}

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link to="/" className={buttonVariants({ variant: 'primary', size: 'md' })}>
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Retour à l&apos;accueil
            </Link>
            <Link to="/services" className={buttonVariants({ variant: 'secondary', size: 'md' })}>
              Découvrir la feuille de route
            </Link>
          </div>
        </div>
      </Container>
    </section>
  );
}
