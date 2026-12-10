import { Link } from 'react-router-dom';
import { ArrowLeft, Compass, ShieldAlert } from 'lucide-react';
import { buttonVariants } from '@/components/ui/buttonVariants';
import { Container } from '@/components/ui/Container';

export function NotFoundPage() {
  return (
    <section className="py-16 sm:py-24">
      <Container>
        <div className="mx-auto max-w-xl rounded-2xl border border-[var(--color-border)] bg-white p-8 text-center shadow-subtle sm:p-10">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[var(--color-surface-green)] text-[var(--color-primary)]">
            <Compass className="h-6 w-6" aria-hidden="true" />
          </div>
          <p className="mt-4 text-xs font-semibold tracking-wider text-[var(--color-primary)] uppercase">
            Erreur 404
          </p>
          <h1 className="mt-2 font-heading text-2xl font-bold text-[var(--color-text)] sm:text-3xl">
            Page introuvable
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-[var(--color-text-secondary)] sm:text-base">
            L&apos;adresse demandée ne correspond à aucune page active sur Agrovia. Vérifiez le
            lien ou revenez à l&apos;accueil.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Link to="/" className={buttonVariants({ variant: 'primary', size: 'md' })}>
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Retour à l&apos;accueil
            </Link>
            <Link to="/marketplace" className={buttonVariants({ variant: 'secondary', size: 'md' })}>
              Explorer le marché
            </Link>
          </div>
        </div>
      </Container>
    </section>
  );
}

export function ForbiddenPage() {
  return (
    <section className="py-16 sm:py-24">
      <Container>
        <div className="mx-auto max-w-xl rounded-2xl border border-[#FECDCA] bg-white p-8 text-center shadow-subtle sm:p-10">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[#FEF3F2] text-[var(--color-error)]">
            <ShieldAlert className="h-6 w-6" aria-hidden="true" />
          </div>
          <p className="mt-4 text-xs font-semibold tracking-wider text-[var(--color-error)] uppercase">
            Erreur 403
          </p>
          <h1 className="mt-2 font-heading text-2xl font-bold text-[var(--color-text)] sm:text-3xl">
            Accès non autorisé
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-[var(--color-text-secondary)] sm:text-base">
            Cet espace nécessite un rôle vérifié. Les contrôles d&apos;autorisation définitifs
            seront appliqués côté serveur lors de l&apos;intégration FastAPI.
          </p>
          <div className="mt-7 flex justify-center">
            <Link to="/" className={buttonVariants({ variant: 'primary', size: 'md' })}>
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Revenir à l&apos;accueil
            </Link>
          </div>
        </div>
      </Container>
    </section>
  );
}
