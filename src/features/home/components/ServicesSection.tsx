import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  HeartPulse,
  Leaf,
  Sprout,
  Truck,
} from 'lucide-react';
import serviceCompostImg from '@/assets/images/service-compost-benin.jpg';
import serviceVetImg from '@/assets/images/service-veterinaire-benin.jpg';
import listingFanesImg from '@/assets/images/listing-fanes-arachide.jpg';
import { ImageWithFallback } from '@/components/shared/ImageWithFallback';
import { Badge } from '@/components/ui/Badge';
import { buttonVariants } from '@/components/ui/buttonVariants';
import { Container } from '@/components/ui/Container';
import { SectionHeading } from '@/components/ui/SectionHeading';

export function ServicesSection() {
  return (
    <section
      aria-labelledby="services-titre"
      className="py-12 sm:py-16 lg:py-20"
    >
      <Container>
        <SectionHeading
          id="services-titre"
          eyebrow="Nos trois piliers & logistique"
          title="Une plateforme pensée pour le terrain agricole béninois"
          description="Chaque module répond à un besoin concret des exploitations familiales et des éleveurs de l'Atlantique, du Zou et des Collines."
          action={
            <Link
              to="/services"
              className={buttonVariants({ variant: 'secondary', size: 'sm' })}
            >
              Voir tous les services
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          }
        />

        {/* Pilier 1 : Mise en avant éditoriale horizontale */}
        <article className="mt-8 overflow-hidden rounded-2xl border border-[var(--color-border)] bg-white shadow-subtle lg:mt-10 lg:grid lg:grid-cols-12">
          <div className="aspect-[16/10] w-full overflow-hidden bg-[var(--color-surface-green)] lg:col-span-5 lg:aspect-auto lg:h-full">
            <ImageWithFallback
              src={listingFanesImg}
              alt="Bottes de fanes d'arachide séchées sur natte tressée pour l'alimentation du bétail"
              fallbackLabel="Fourrages et résidus de récolte"
            />
          </div>
          <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-7 lg:p-10">
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <Badge variant="green">
                  <Sprout className="h-3.5 w-3.5" aria-hidden="true" />
                  Pilier 01 · Fourrages &amp; résidus
                </Badge>
                <span className="text-xs font-medium text-[var(--color-text-secondary)]">
                  Vente par botte, sac, kg ou tonne
                </span>
              </div>

              <h3 className="mt-4 font-heading text-2xl font-bold tracking-tight text-[var(--color-text)]">
                Bourse aux fourrages et résidus de récolte
              </h3>

              <p className="mt-3 text-base leading-relaxed text-[var(--color-text-secondary)]">
                Transformez vos fanes d&apos;arachide, tiges de maïs, pailles de sorgho et
                sous-produits agricoles en revenus complémentaires tout en sécurisant
                l&apos;alimentation du bétail en période de soudure.
              </p>

              <ul className="mt-5 grid gap-2.5 sm:grid-cols-2">
                {[
                  'Stocks et quantités clairement affichés',
                  'Prix unitaires transparents en FCFA (XOF)',
                  'Recherche par commune et type de résidu',
                  'Retrait sur exploitation ou livraison locale',
                ].map((point) => (
                  <li
                    key={point}
                    className="flex items-start gap-2 text-sm text-[var(--color-text)]"
                  >
                    <CheckCircle2
                      className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-primary)]"
                      aria-hidden="true"
                    />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-7 flex flex-wrap items-center gap-3 border-t border-[var(--color-border)] pt-5">
              <Link
                to="/marketplace?categorie=fourrage"
                className={buttonVariants({ variant: 'primary', size: 'sm' })}
              >
                Explorer les fourrages
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                to="/inscription"
                className={buttonVariants({ variant: 'ghost', size: 'sm' })}
              >
                Publier un lot de résidus
              </Link>
            </div>
          </div>
        </article>

        {/* Piliers 2 & 3 : Grille asymétrique 6/6 distincte */}
        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          <article className="flex flex-col overflow-hidden rounded-2xl border border-[var(--color-border)] bg-white shadow-subtle">
            <div className="aspect-[16/10] w-full overflow-hidden bg-[var(--color-surface-green)]">
              <ImageWithFallback
                src={serviceCompostImg}
                alt="Un agriculteur béninois présentant du compost organique mûr devant des sacs agricoles"
                fallbackLabel="Compost et fumier d'élevage"
                className="object-top"
              />
            </div>
            <div className="flex flex-1 flex-col justify-between p-6 sm:p-7">
              <div>
                <Badge variant="ochre">
                  <Leaf className="h-3.5 w-3.5" aria-hidden="true" />
                  Pilier 02 · Amendement organique
                </Badge>
                <h3 className="mt-3.5 font-heading text-xl font-bold text-[var(--color-text)] sm:text-2xl">
                  Marché du fumier brut et composté
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-[var(--color-text-secondary)] sm:text-base">
                  Les éleveurs valorisent le fumier de leurs parcs et les maraîchers ou
                  céréaliers accèdent à un amendement local. Agrovia distingue strictement
                  fumier brut et fumier composté, avec affichage explicite du statut de
                  validation.
                </p>
              </div>
              <div className="mt-6 flex items-center justify-between border-t border-[var(--color-border)] pt-4">
                <span className="text-xs font-medium text-[var(--color-text-secondary)]">
                  Preuve affichée ou mention « non vérifié »
                </span>
                <Link
                  to="/marketplace?categorie=fumier_composte"
                  className="inline-flex min-h-[40px] items-center gap-1.5 text-sm font-semibold text-[var(--color-primary)] hover:text-[var(--color-primary-hover)] hover:underline"
                >
                  Voir le fumier
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </article>

          <article className="flex flex-col overflow-hidden rounded-2xl border border-[var(--color-border)] bg-white shadow-subtle">
            <div className="aspect-[16/10] w-full overflow-hidden bg-[var(--color-surface-green)]">
              <ImageWithFallback
                src={serviceVetImg}
                alt="Une vétérinaire béninoise auscultant une vache Borgou aux côtés d'un éleveur"
                fallbackLabel="Soins vétérinaires en zone rurale"
              />
            </div>
            <div className="flex flex-1 flex-col justify-between p-6 sm:p-7">
              <div>
                <Badge variant="green">
                  <HeartPulse className="h-3.5 w-3.5" aria-hidden="true" />
                  Pilier 03 · Santé animale
                </Badge>
                <h3 className="mt-3.5 font-heading text-xl font-bold text-[var(--color-text)] sm:text-2xl">
                  Mise en relation avec des vétérinaires vérifiés
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-[var(--color-text-secondary)] sm:text-base">
                  Trouvez un professionnel habilité selon votre commune et votre espèce
                  (bovins, petits ruminants, volailles, porcins). Les dossiers sanitaires
                  restent privés et aucun diagnostic automatique n&apos;est formulé.
                </p>
              </div>
              <div className="mt-6 flex items-center justify-between border-t border-[var(--color-border)] pt-4">
                <span className="text-xs font-medium text-[var(--color-text-secondary)]">
                  Urgence : contacter un pro directement
                </span>
                <Link
                  to="/veterinaires"
                  className="inline-flex min-h-[40px] items-center gap-1.5 text-sm font-semibold text-[var(--color-primary)] hover:text-[var(--color-primary-hover)] hover:underline"
                >
                  Annuaire santé
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </article>
        </div>

        {/* Bandeau transversal Logistique & Transport */}
        <div className="mt-6 flex flex-col gap-5 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface-green)] p-6 sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[var(--color-primary)] text-white">
              <Truck className="h-6 w-6" aria-hidden="true" />
            </div>
            <div>
              <h3 className="font-heading text-lg font-bold text-[var(--color-text)]">
                Transport agricole et collecte de proximité
              </h3>
              <p className="mt-1 max-w-2xl text-sm leading-relaxed text-[var(--color-text-on-green-surface)]">
                Besoin d&apos;acheminer des sacs de fumier ou des bottes de fourrage entre
                communes et villages ? Les transporteurs partenaires proposent un devis clair
                sur simple adresse textuelle, sans exiger de suivi GPS.
              </p>
            </div>
          </div>
          <Link
            to="/app/transport"
            className={buttonVariants({ variant: 'secondary', size: 'sm' })}
          >
            Découvrir le transport
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </Container>
    </section>
  );
}
