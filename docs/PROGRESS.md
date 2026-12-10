# Journal de développement — Agrovia

Nom provisoire Agrovia (programme AEV-Connect Bénin), frontend React responsive uniquement, futur backend FastAPI séparé. Design system : Plus Jakarta Sans Variable + DM Sans Variable locaux, palette verte unie (`#216447`). Aucun prestataire de paiement ni service externe réel connecté.

## Lots
- [x] 1. Fondation et accueil public (validé)
- [x] 2. Catalogue et fiche produit (vérifié visuellement dans Chrome sur 360, 390, 768, 1024 et 1440 px — en attente de validation utilisateur)
- [ ] 3. Authentification de démonstration et espaces utilisateurs
- [ ] 4. Annonces, commandes, paiement simulé
- [ ] 5. Santé animale
- [ ] 6. Transport et communication
- [ ] 7. Administration
- [ ] 8. Optimisation et monétisation

## Architecture mise en place (Lots 1 & 2)
```
agrovia-frontend/
  index.html
  package.json / package-lock.json
  vite.config.ts / vitest.config.ts / eslint.config.js / tsconfig*.json
  public/favicon.svg
  src/
    app/                # brand.ts, providers.tsx, router.tsx (lazy routes Marketplace)
    assets/images/      # 8 photos agricoles contexte béninois optimisées + PROVENANCE.md
    components/ui/      # Button, buttonVariants, Badge, Container, SectionHeading, Skeleton
    components/shared/  # AgroviaLogo, ImageWithFallback, StateBlocks, ErrorBoundary, ComingSoonPage, StatusPages
      navigation/       # publicNavItems.ts, DemoBanner, PublicTopbar, MobileNavDrawer, PublicFooter, Breadcrumb
    features/
      home/             # api/, hooks/, schemas/, components/ (7 sections), pages/HomePage.tsx
      marketplace/      # api/, hooks/, schemas/, utils/ (pricing, productImages),
                        # components/ (CatalogFiltersPanel, CatalogToolbar, Pagination, ProductCard,
                        # ValidationBadge, ProductGallery, OrderSimulationPanel, SellerContactModal, ReportListingModal),
                        # pages/ (MarketplacePage, ProductDetailPage)
    layouts/            # PublicLayout.tsx
    lib/                # cn.ts, format.ts (FCFA/XOF, unités, dates fr-BJ, +229), httpClient.ts
    mocks/              # mockAdapter.ts, fixtures/ (productsFixtures.ts, homeFixtures.ts)
    styles/             # tokens.css, global.css (Tailwind CSS v4 @theme)
    types/              # common.ts, domain.ts (schémas Zod DTO)
    main.tsx
  tests/                # setup.ts, format.test.ts, HomePage.test.tsx, Marketplace.test.tsx
```

## Dernière session
- Date : 2026-12-10
- Agent : Antigravity
- Lot : Lot 2 — Catalogue commun fourrage/fumier (`/marketplace`) et fiche détaillée (`/marketplace/:id`)
- Fichiers créés / modifiés :
  - Navigation partagée : `src/components/shared/navigation/Breadcrumb.tsx`
  - Contrats & client : `src/types/domain.ts`, `src/lib/httpClient.ts`, `src/app/providers.tsx`, `src/app/router.tsx` (chargement différé `React.lazy` pour `/marketplace` et `/marketplace/:id`)
  - Mocks & visuels : `src/mocks/fixtures/productsFixtures.ts` (12 lots fictifs dont 1 lot épuisé à stock 0), `src/mocks/fixtures/homeFixtures.ts` (dérivé de `productsFixtures`), `src/mocks/mockAdapter.ts` (filtres, tri, pagination, `GET /products/:id`, `POST /products/:id/report`, `POST /products/:id/contact`, simulation d'erreur `?simulateError=1`), `src/assets/images/listing-sous-produits.jpg`, `src/assets/images/listing-fumier-brut-parc.jpg`, `src/assets/images/PROVENANCE.md`
  - Feature Marketplace : `src/features/marketplace/api/marketplaceApi.ts`, `hooks/useMarketplace.ts`, `schemas/marketplaceSchemas.ts`, `utils/pricing.ts`, `utils/productImages.ts`, `components/{ValidationBadge,ProductCard,CatalogFiltersPanel,CatalogToolbar,Pagination,ProductGallery,OrderSimulationPanel,SellerContactModal,ReportListingModal}.tsx`, `pages/{MarketplacePage,ProductDetailPage}.tsx`
  - Intégration accueil : `src/features/home/api/homeApi.ts`, `src/features/home/components/RecentListingsSection.tsx` (source unique d'images)
  - Tests : `tests/setup.ts`, `vitest.config.ts`, `tests/HomePage.test.tsx`, `tests/Marketplace.test.tsx`
- Commandes exécutées et résultats :
  - `npm run typecheck` (`tsc -b --noEmit`) : **succès** (0 erreur)
  - `npm run lint` (`eslint .`) : **succès** (0 erreur, 0 avertissement)
  - `npm run test` (`vitest run`) : **succès** (3 fichiers, **22/22 tests passés** : calcul XOF/frais 5 %, pagination, distinction fumier brut/composté, état vide, erreur réseau simulée + retry, règles de stock <= 0 / > stock, lot épuisé, 404 fiche, modale signalement démo, lien Hero -> Catalogue)
  - `npm run build` (`tsc -b && vite build`) : **succès** (chunks dédiés `MarketplacePage` 20,48 Ko et `ProductDetailPage` 29,93 Ko)
  - Vérification visuelle Chrome (1440×900, 1024×768, 768×1024, 390×844, 360×800) : **succès** — 0 erreur console/réseau, 0 débordement horizontal, filtres/pagination/tiroir mobile/galerie/simulateur/modale vérifiés ; 4 ajustements visuels appliqués puis re-vérifiés (confinement `min-w-0` du `<select>` `Trier par` à 360 px, suppression du doublon de badge `Fumier composté`, dégagement photo, tiroir mobile épuré).
- Décisions validées :
  - Source unique de fixtures produits (`productsFixtures.ts`) partagée entre l'accueil et le catalogue
  - Chargement différé (`React.lazy` + `Suspense`) sur les routes `/marketplace` et `/marketplace/:id`
  - Calcul financier strictement en entiers XOF (`pricing.ts`) avec commission fixture 5 % configurable et mention systématique « Simulation — aucun débit réel »
  - Pas de retry TanStack Query sur les erreurs HTTP 404
- Limitations / blocages :
  - Le tunnel complet de commande et paiement simulé sera relié au Lot 4 après la création de l'authentification démo (Lot 3).
  - Les actions de contact et signalement enregistrent des reçus de démonstration locaux (messagerie complète au Lot 6, modération au Lot 7).
- Prochaine action : validation utilisateur du Lot 2, puis démarrage du **Lot 3 : Authentification de démonstration, profils multi-rôles et dashboards Agriculteur / Éleveur**.
