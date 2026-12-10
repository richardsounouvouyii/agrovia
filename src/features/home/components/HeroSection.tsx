import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, MapPin, RefreshCw, Search, ShieldCheck } from 'lucide-react';
import { BRAND } from '@/app/brand';
import heroForageImg from '@/assets/images/hero-forage-benin.jpg';
import { ImageWithFallback } from '@/components/shared/ImageWithFallback';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Container } from '@/components/ui/Container';
import {
  heroSearchSchema,
  type HeroSearchValues,
} from '@/features/home/schemas/heroSearchSchema';

const QUICK_SEARCH_CHIPS = [
  { label: "Fanes d'arachide", to: '/marketplace?q=Fanes+d%27arachide&categorie=fourrage' },
  { label: 'Fumier composté', to: '/marketplace?categorie=fumier_composte' },
  { label: 'Tiges de maïs', to: '/marketplace?q=Tiges+de+ma%C3%AFs&categorie=fourrage' },
  { label: 'Vétérinaire ruminants', to: '/veterinaires?specialite=ruminants' },
] as const;

export function HeroSection() {
  const navigate = useNavigate();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<HeroSearchValues>({
    resolver: zodResolver(heroSearchSchema),
    defaultValues: {
      q: '',
      categorie: 'tout',
      commune: '',
    },
  });

  const onSubmit = (values: HeroSearchValues) => {
    const params = new URLSearchParams();
    if (values.q) params.set('q', values.q);
    if (values.commune) params.set('commune', values.commune);

    if (values.categorie === 'sante_animale') {
      const qs = params.toString();
      navigate(qs ? `/veterinaires?${qs}` : '/veterinaires');
      return;
    }

    if (values.categorie !== 'tout') {
      params.set('categorie', values.categorie);
    }

    const qs = params.toString();
    navigate(qs ? `/marketplace?${qs}` : '/marketplace');
  };

  return (
    <section
      aria-labelledby="hero-titre"
      className="border-b border-[var(--color-border)] bg-white py-10 sm:py-14 lg:py-18"
    >
      <Container>
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Colonne éditoriale & moteur de recherche */}
          <div className="lg:col-span-7">
            <div className="flex flex-wrap items-center gap-2.5">
              <Badge variant="green">
                <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                Zone pilote · {BRAND.pilotDepartments.join(', ')}
              </Badge>
              <Badge variant="ochre">Bénin · Économie circulaire</Badge>
            </div>

            <h1
              id="hero-titre"
              className="mt-5 font-heading text-[32px] leading-[1.15] font-extrabold tracking-tight text-[var(--color-text)] sm:text-[42px] lg:text-[48px] lg:leading-[1.1]"
            >
              Valorisez vos résidus agricoles. Protégez votre cheptel.
            </h1>

            <p className="mt-4 max-w-2xl text-base leading-relaxed text-[var(--color-text-secondary)] sm:text-lg">
              {BRAND.name} met en relation agriculteurs, éleveurs, vétérinaires et
              transporteurs au Bénin pour échanger fourrages, fumier composté et soins
              animaux en toute transparence.
            </p>

            {/* Formulaire de recherche accessible avec labels persistants */}
            <form
              onSubmit={handleSubmit(onSubmit)}
              noValidate
              aria-label="Rechercher sur Agrovia"
              className="mt-7 rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg)] p-4 sm:p-5"
            >
              <div className="grid gap-3.5 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label
                    htmlFor="hero-search-q"
                    className="mb-1.5 block text-sm font-medium text-[var(--color-text)]"
                  >
                    Produit ou besoin
                  </label>
                  <div className="relative">
                    <Search
                      className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--color-text-secondary)]"
                      aria-hidden="true"
                    />
                    <input
                      id="hero-search-q"
                      type="search"
                      placeholder="Ex. fanes d'arachide, fumier composté, tiges de maïs..."
                      aria-invalid={errors.q ? 'true' : 'false'}
                      aria-describedby={errors.q ? 'hero-search-q-error' : undefined}
                      className="min-h-[44px] w-full rounded-lg border border-[var(--color-border-strong)] bg-white py-2.5 pr-3 pl-10 text-sm text-[var(--color-text)] placeholder:text-[var(--color-text-secondary)] focus:border-[var(--color-primary)]"
                      {...register('q')}
                    />
                  </div>
                  {errors.q ? (
                    <p
                      id="hero-search-q-error"
                      role="alert"
                      className="mt-1 text-xs font-medium text-[var(--color-error)]"
                    >
                      {errors.q.message}
                    </p>
                  ) : null}
                </div>

                <div>
                  <label
                    htmlFor="hero-search-categorie"
                    className="mb-1.5 block text-sm font-medium text-[var(--color-text)]"
                  >
                    Catégorie
                  </label>
                  <select
                    id="hero-search-categorie"
                    className="min-h-[44px] w-full rounded-lg border border-[var(--color-border-strong)] bg-white px-3 py-2.5 text-sm text-[var(--color-text)] focus:border-[var(--color-primary)]"
                    {...register('categorie')}
                  >
                    <option value="tout">Tout le marché</option>
                    <option value="fourrage">Fourrages &amp; résidus</option>
                    <option value="fumier_composte">Fumier composté</option>
                    <option value="fumier_brut">Fumier brut</option>
                    <option value="sante_animale">Vétérinaire / Santé</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="hero-search-commune"
                    className="mb-1.5 block text-sm font-medium text-[var(--color-text)]"
                  >
                    Commune
                  </label>
                  <select
                    id="hero-search-commune"
                    className="min-h-[44px] w-full rounded-lg border border-[var(--color-border-strong)] bg-white px-3 py-2.5 text-sm text-[var(--color-text)] focus:border-[var(--color-primary)]"
                    {...register('commune')}
                  >
                    <option value="">Toutes communes</option>
                    {BRAND.pilotCommunes.map((commune) => (
                      <option key={commune.id} value={commune.name}>
                        {commune.name} ({commune.department})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <p className="flex items-center gap-2 text-xs text-[var(--color-text-secondary)]">
                  <ShieldCheck
                    className="h-4 w-4 shrink-0 text-[var(--color-primary)]"
                    aria-hidden="true"
                  />
                  <span>Prix affichés en FCFA (XOF) avec unités explicites (botte, sac, kg, tonne).</span>
                </p>
                <Button type="submit" size="md" className="w-full sm:w-auto">
                  Rechercher
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Button>
              </div>
            </form>

            {/* Raccourcis thématiques cliquables */}
            <div className="mt-5 flex flex-wrap items-center gap-2">
              <span className="text-xs font-medium text-[var(--color-text-secondary)]">
                Recherches fréquentes :
              </span>
              {QUICK_SEARCH_CHIPS.map((chip) => (
                <Link
                  key={chip.label}
                  to={chip.to}
                  className="inline-flex min-h-[36px] items-center rounded-full border border-[var(--color-border)] bg-white px-3 py-1 text-xs font-medium text-[var(--color-text)] transition-colors hover:border-[var(--color-primary)] hover:bg-[var(--color-surface-green)] hover:text-[var(--color-primary)]"
                >
                  {chip.label}
                </Link>
              ))}
            </div>
          </div>

          {/* Colonne photographique éditoriale (sans glassmorphism ni dégradé) */}
          <div className="lg:col-span-5">
            <div className="overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg)] shadow-subtle">
              <div className="aspect-[4/3] w-full overflow-hidden bg-[var(--color-surface-green)]">
                <ImageWithFallback
                  src={heroForageImg}
                  alt="Un agriculteur et un éleveur béninois examinant des bottes de fanes d'arachide et de tiges de maïs destinées au bétail"
                  loading="eager"
                  fetchPriority="high"
                  fallbackLabel="Échange de fourrages agricoles au Bénin"
                />
              </div>

              <div className="border-t border-[var(--color-border)] bg-white p-5">
                <div className="flex items-center gap-2 text-xs font-semibold tracking-wide text-[var(--color-primary)] uppercase">
                  <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Boucle agro-pastorale locale</span>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-[var(--color-text-secondary)]">
                  Les résidus de récolte nourrissent les troupeaux en saison sèche ; le
                  fumier composté retourne enrichir les parcelles vivrières.
                </p>

                <dl className="mt-4 grid grid-cols-3 gap-3 border-t border-[var(--color-border)] pt-4 text-left">
                  <div>
                    <dt className="text-[11px] font-medium text-[var(--color-text-secondary)]">
                      Piliers
                    </dt>
                    <dd className="mt-0.5 font-heading text-sm font-bold text-[var(--color-text)]">
                      3 filières
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[11px] font-medium text-[var(--color-text-secondary)]">
                      Zone pilote
                    </dt>
                    <dd className="mt-0.5 font-heading text-sm font-bold text-[var(--color-text)]">
                      3 dép.
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[11px] font-medium text-[var(--color-text-secondary)]">
                      Compte
                    </dt>
                    <dd className="mt-0.5 font-heading text-sm font-bold text-[var(--color-text)]">
                      Multi-rôle
                    </dd>
                  </div>
                </dl>
              </div>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}

