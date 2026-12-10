import { Link } from 'react-router-dom';
import { Phone, ShieldCheck } from 'lucide-react';
import { BRAND } from '@/app/brand';
import { AgroviaLogo } from '@/components/shared/AgroviaLogo';
import { Container } from '@/components/ui/Container';

export function PublicFooter() {
  return (
    <footer className="border-t border-[#26382E] bg-[#18251E] text-[#E4ECE7]">
      <Container className="py-12 sm:py-16">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-4">
            <Link to="/" aria-label={`${BRAND.name} — Accueil`} className="inline-block">
              <AgroviaLogo tone="inverse" showTagline />
            </Link>
            <p className="max-w-sm text-sm leading-relaxed text-[#C6D5CC]">
              {BRAND.tagline} {BRAND.description}
            </p>
            <div className="inline-flex items-center gap-2 rounded-lg border border-[#2E4538] bg-[#203228] px-3 py-2 text-xs text-[#D5E3DB]">
              <ShieldCheck className="h-4 w-4 shrink-0 text-[#8EC9A8]" aria-hidden="true" />
              <span>{BRAND.nameStatus} · Prototype frontend démo</span>
            </div>
          </div>

          <div className="space-y-3 lg:col-span-2">
            <h2 className="font-heading text-sm font-semibold tracking-wide text-white uppercase">
              Plateforme
            </h2>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/" className="text-[#C6D5CC] hover:text-white hover:underline">
                  Accueil
                </Link>
              </li>
              <li>
                <Link to="/marketplace" className="text-[#C6D5CC] hover:text-white hover:underline">
                  Marché fourrage &amp; fumier
                </Link>
              </li>
              <li>
                <Link to="/veterinaires" className="text-[#C6D5CC] hover:text-white hover:underline">
                  Annuaire vétérinaire
                </Link>
              </li>
              <li>
                <Link to="/services" className="text-[#C6D5CC] hover:text-white hover:underline">
                  Nos services
                </Link>
              </li>
              <li>
                <Link to="/a-propos" className="text-[#C6D5CC] hover:text-white hover:underline">
                  À propos du projet
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-3 lg:col-span-3">
            <h2 className="font-heading text-sm font-semibold tracking-wide text-white uppercase">
              Espaces à venir
            </h2>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/app" className="text-[#C6D5CC] hover:text-white hover:underline">
                  Espace Agriculteur &amp; Éleveur
                </Link>
              </li>
              <li>
                <Link
                  to="/app/pro/consultations"
                  className="text-[#C6D5CC] hover:text-white hover:underline"
                >
                  Espace Vétérinaire
                </Link>
              </li>
              <li>
                <Link
                  to="/app/transport"
                  className="text-[#C6D5CC] hover:text-white hover:underline"
                >
                  Espace Transporteur
                </Link>
              </li>
              <li>
                <Link to="/aide" className="text-[#C6D5CC] hover:text-white hover:underline">
                  Aide &amp; agents relais
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-3 lg:col-span-3">
            <h2 className="font-heading text-sm font-semibold tracking-wide text-white uppercase">
              Zone pilote · Bénin
            </h2>
            <p className="text-sm leading-relaxed text-[#C6D5CC]">
              Départements pilotes :{' '}
              <strong className="font-semibold text-white">
                {BRAND.pilotDepartments.join(', ')}
              </strong>
              .
            </p>
            <p className="flex items-center gap-2 text-sm text-[#C6D5CC]">
              <Phone className="h-4 w-4 shrink-0 text-[#8EC9A8]" aria-hidden="true" />
              <span className="tabular-nums">{BRAND.supportPhoneDemo} (fictif démo)</span>
            </p>
            <p className="text-xs leading-relaxed text-[#9DB0A5]">
              Devise affichée : FCFA (XOF). Aucun paiement ni acte médical réel n&apos;est
              traité par cette version de démonstration.
            </p>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-3 border-t border-[#26382E] pt-6 text-xs text-[#9DB0A5] sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} {BRAND.name} (AEV-Connect Bénin). Interface frontend de
            démonstration.
          </p>
          <div className="flex flex-wrap gap-4">
            <Link to="/a-propos" className="hover:text-white hover:underline">
              Cadre pilote
            </Link>
            <Link to="/aide" className="hover:text-white hover:underline">
              Assistance &amp; signalement
            </Link>
          </div>
        </div>
      </Container>
    </footer>
  );
}

