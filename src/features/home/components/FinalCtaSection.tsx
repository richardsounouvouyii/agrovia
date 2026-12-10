import { Link } from 'react-router-dom';
import { ArrowRight, Users } from 'lucide-react';
import { BRAND } from '@/app/brand';
import { buttonVariants } from '@/components/ui/buttonVariants';
import { Container } from '@/components/ui/Container';

export function FinalCtaSection() {
  return (
    <section aria-labelledby="cta-final-titre" className="py-12 sm:py-16 lg:py-20">
      <Container>
        <div className="rounded-2xl bg-[var(--color-primary)] px-6 py-10 text-white sm:px-10 sm:py-12 lg:flex lg:items-center lg:justify-between lg:gap-10 lg:px-12 lg:py-14">
          <div className="max-w-2xl">
            <p className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider text-[#D3E8DB] uppercase">
              <Users className="h-4 w-4" aria-hidden="true" />
              Rejoindre la communauté pilote
            </p>
            <h2
              id="cta-final-titre"
              className="mt-3 font-heading text-2xl font-bold tracking-tight text-white sm:text-3xl lg:text-[2.125rem] lg:leading-[1.2]"
            >
              Prêt à relier votre exploitation au réseau {BRAND.name} ?
            </h2>
            <p className="mt-3 text-base leading-relaxed text-[#E3F0E8]">
              Que vous cultiviez du maïs ou de l&apos;arachide, éleviez un troupeau, exerciez
              comme vétérinaire ou assuriez le transport rural dans l&apos;Atlantique, le Zou
              ou les Collines, préparez votre accès dès aujourd&apos;hui.
            </p>
          </div>

          <div className="mt-7 flex flex-col gap-3 sm:flex-row lg:mt-0 lg:shrink-0">
            <Link
              to="/inscription"
              className={buttonVariants({ variant: 'inverse', size: 'lg' })}
            >
              Créer un compte
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              to="/a-propos"
              className={buttonVariants({ variant: 'inverseOutline', size: 'lg' })}
            >
              À propos du projet
            </Link>
          </div>
        </div>
      </Container>
    </section>
  );
}
