import type { ReactNode } from 'react';
import { CheckCircle2, ShieldCheck } from 'lucide-react';
import { BRAND } from '@/app/brand';
import { Badge } from '@/components/ui/Badge';
import { Container } from '@/components/ui/Container';

export interface AuthShellProps {
  badgeLabel: string;
  sideTitle: string;
  sideDescription: string;
  sidePoints: readonly string[];
  children: ReactNode;
}

export function AuthShell({
  badgeLabel,
  sideTitle,
  sideDescription,
  sidePoints,
  children,
}: AuthShellProps) {
  return (
    <section className="py-10 sm:py-14 lg:py-16">
      <Container>
        <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
          {/* Panneau d'information contextuel gauche (vert doux uni, sans dégradé) */}
          <aside className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface-green)] p-6 sm:p-8 lg:col-span-5">
            <Badge variant="solidGreen">{badgeLabel}</Badge>

            <h1 className="mt-4 font-heading text-2xl leading-tight font-extrabold tracking-tight text-[var(--color-text)] sm:text-3xl">
              {sideTitle}
            </h1>

            <p className="mt-3 text-sm leading-relaxed text-[var(--color-text-on-green-surface)] sm:text-base">
              {sideDescription}
            </p>

            <ul className="mt-6 space-y-3 border-t border-[var(--color-border-strong)] pt-5">
              {sidePoints.map((point) => (
                <li
                  key={point}
                  className="flex items-start gap-2.5 text-sm leading-relaxed text-[var(--color-text)]"
                >
                  <CheckCircle2
                    className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-primary)]"
                    aria-hidden="true"
                  />
                  <span>{point}</span>
                </li>
              ))}
            </ul>

            <div className="mt-6 flex items-start gap-2.5 rounded-xl border border-[var(--color-border)] bg-white p-4 text-xs leading-relaxed text-[var(--color-text-secondary)]">
              <ShieldCheck
                className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-primary)]"
                aria-hidden="true"
              />
              <p>
                <strong className="font-semibold text-[var(--color-text)]">
                  Mode démonstration ({BRAND.pilotDepartments.join(', ')}) :
                </strong>{' '}
                aucun SMS réel n&apos;est facturé, aucun jeton serveur ni dossier clinique
                n&apos;est enregistré dans <code className="font-mono">localStorage</code>.
              </p>
            </div>
          </aside>

          {/* Formulaire principal droite */}
          <div className="rounded-2xl border border-[var(--color-border)] bg-white p-6 shadow-subtle sm:p-8 lg:col-span-7">
            {children}
          </div>
        </div>
      </Container>
    </section>
  );
}
