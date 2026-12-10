# Journal de développement — Agrovia

Nom provisoire Agrovia (programme AEV-Connect Bénin), frontend React responsive uniquement, futur backend FastAPI séparé. Design system : Plus Jakarta Sans Variable + DM Sans Variable locaux, palette verte unie (`#216447`). Aucun prestataire de paiement ni service externe réel connecté.

## Lots
- [x] 1. Fondation et accueil public (validé)
- [x] 2. Catalogue et fiche produit (validé)
- [x] 3. Authentification de démonstration et espaces utilisateurs (validé et poussé sur GitHub)
- [x] 4. Annonces, commandes, paiement simulé (vérifié visuellement dans Chrome sur 360, 390, 1440 px — en attente de validation utilisateur)
- [ ] 5. Santé animale
- [ ] 6. Transport et communication
- [ ] 7. Administration
- [ ] 8. Optimisation et monétisation

## Architecture mise en place (Lots 1 à 4)
```
agrovia-frontend/
  index.html / README.md
  package.json / package-lock.json
  vite.config.ts / vitest.config.ts / eslint.config.js / tsconfig*.json
  public/favicon.svg
  src/
    app/                # brand.ts, providers.tsx, router.tsx (lazy routes + gardes)
    assets/images/      # 8 photos agricoles contexte béninois optimisées + PROVENANCE.md
    components/ui/      # Button, buttonVariants, Badge, Container, SectionHeading, Skeleton
    components/shared/  # AgroviaLogo, ImageWithFallback, StateBlocks, ErrorBoundary, ComingSoonPage, StatusPages
      navigation/       # publicNavItems, DemoBanner, PublicTopbar, MobileNavDrawer, PublicFooter, Breadcrumb,
                        # dashboardNavItems, DashboardSidebar, DashboardTopbar, MobileBottomNav
    features/
      auth/             # context/, api/, schemas/, components/, pages/ (Login, Register, VerifyOtp)
      dashboard/        # api/, hooks/, components/ (RoleSwitchBanner), pages/ (DashboardHome, Profile)
      home/             # api/, hooks/, schemas/, components/ (7 sections), pages/HomePage
      listings/         # api/, hooks/, schemas/, pages/ (MyListingsPage, ListingFormPage)
      marketplace/      # api/, hooks/, schemas/, utils/, components/, pages/ (Marketplace, ProductDetail)
      orders/           # api/, hooks/, components/ (OrderStatusBadges, OrderCard),
                        # pages/ (OrdersListPage, OrderDetailPage, FinancesPage)
    layouts/            # PublicLayout.tsx, DashboardLayout.tsx
    lib/                # cn.ts, format.ts, httpClient.ts
    mocks/              # demoStore.ts, mockAdapter.ts, fixtures/ (productsFixtures, homeFixtures, authFixtures)
    styles/             # tokens.css, global.css (Tailwind CSS v4 @theme)
    types/              # common.ts, domain.ts, auth.ts, orders.ts (schémas Zod DTO)
    main.tsx
  tests/                # setup.ts, format.test.ts, HomePage.test.tsx, Marketplace.test.tsx,
                        # AuthAndDashboard.test.tsx, Lot4OrdersAndListings.test.tsx
```

## Dernière session
- Date : 2026-12-10
- Agent : Antigravity
- Lot : Lot 4 — Annonces vendeur (`/app/annonces`, `/app/annonces/nouvelle`, `/app/annonces/:id/modifier`), commandes (`/app/achats`, `/app/ventes`, `/app/commande/:id`) et finances/paiement simulé (`/app/finances`)
- Fichiers créés / modifiés :
  - Contrats & store démo : `src/types/orders.ts`, `src/mocks/demoStore.ts`, `src/mocks/mockAdapter.ts` (`/seller/listings`, `/orders`, `/orders/:id`, `/orders/:id/action`, `/finances`)
  - Feature Annonces : `src/features/listings/schemas/listingFormSchema.ts`, `api/listingsApi.ts`, `hooks/useSellerListings.ts`, `pages/{MyListingsPage,ListingFormPage}.tsx`
  - Feature Commandes & Finances : `src/features/orders/api/ordersApi.ts`, `hooks/useOrders.ts`, `components/{OrderStatusBadges,OrderCard}.tsx`, `pages/{OrdersListPage,OrderDetailPage,FinancesPage}.tsx`
  - Tunnel Marketplace → Commande : mise à jour de `src/features/marketplace/components/OrderSimulationPanel.tsx` (création de commande démo avec contrôle atomique de stock si connecté, ou renvoi `/connexion`)
  - Navigation & routage : `src/app/router.tsx`, `src/components/shared/navigation/dashboardNavItems.ts`, `src/features/dashboard/pages/DashboardHomePage.tsx`
  - Tests : `tests/setup.ts` (`resetDemoStore()`), `tests/Lot4OrdersAndListings.test.tsx`
- Commandes exécutées et résultats :
  - `npm run typecheck` (`tsc -b --noEmit`) : **succès** (0 erreur)
  - `npm run lint` (`eslint .`) : **succès** (0 erreur, 0 avertissement)
  - `npm run test` (`vitest run`) : **succès** (5 fichiers, **33/33 tests passés**, incluant règles atomiques de stock, rejet sur-stock/transitions incompatibles, création/pause/archivage d'annonce, tunnel complet fiche produit → commande → paiement simulé sans débit réel → réception → reversement simulé, et synthèse `/app/finances`)
  - `npm run build` (`tsc -b && vite build`) : **succès** (routes Lot 4 en chunks différés de 6 à 19 Ko)
  - Vérification visuelle Chrome (1440×900, 390×844, 360×800) : **succès** — 0 erreur console/réseau, 0 débordement horizontal, cartes mobiles finances propres, 3 badges distincts commande/paiement/livraison, case de confirmation paiement simulé vérifiée ; 2 micro-ajustements appliqués (`end: true` sur `Mes annonces` et accord pluriel des unités dans le journal financier).
- Décisions validées :
  - États strictement distincts `orderStatus`, `paymentStatus` et `deliveryStatus` avec validation des transitions autorisées uniquement
  - Décrémentation atomique du stock en mémoire démo lors de la commande et restauration automatique lors de l'annulation
  - Mention permanente « Simulation — aucun débit réel » et aucun séquestre bancaire revendiqué
  - Commission plateforme paramétrée en fixture à 5 % (`BRAND.projectObjectives.commissionRateFixturePercent`)
- Limitations / blocages :
  - Store en mémoire démo : les créations/modifications sont réinitialisées au rechargement complet de la page (le stockage persistant sera assuré par FastAPI).
  - La note vocale optionnelle et l'upload photo restent simulés localement jusqu'à l'intégration backend.
- Prochaine action : validation utilisateur du Lot 4 (et commit/push Git si souhaité), puis démarrage du **Lot 5 : Santé animale (`/veterinaires`, `/veterinaires/:id`, `/app/cheptel`, `/app/sante`, `/app/pro/agenda`, `/app/pro/consultations`)**.
