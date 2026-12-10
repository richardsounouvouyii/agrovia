# Journal de développement — Agrovia

Nom provisoire Agrovia (programme AEV-Connect Bénin), frontend React responsive uniquement, futur backend FastAPI séparé. Design system : Plus Jakarta Sans Variable + DM Sans Variable locaux, palette verte unie (`#216447`). Aucun prestataire de paiement ni service externe réel connecté.

## Lots
- [x] 1. Fondation et accueil public (validé)
- [x] 2. Catalogue et fiche produit (validé)
- [x] 3. Authentification de démonstration et espaces utilisateurs (vérifié visuellement dans Chrome sur 360, 390, 768, 1024 et 1440 px — en attente de validation utilisateur)
- [ ] 4. Annonces, commandes, paiement simulé
- [ ] 5. Santé animale
- [ ] 6. Transport et communication
- [ ] 7. Administration
- [ ] 8. Optimisation et monétisation

## Architecture mise en place (Lots 1 à 3)
```
agrovia-frontend/
  index.html / README.md
  package.json / package-lock.json
  vite.config.ts / vitest.config.ts / eslint.config.js / tsconfig*.json
  public/favicon.svg
  src/
    app/                # brand.ts, providers.tsx (QueryClient + AuthProvider), router.tsx (routes lazy + gardes)
    assets/images/      # 8 photos agricoles contexte béninois optimisées + PROVENANCE.md
    components/ui/      # Button, buttonVariants, Badge, Container, SectionHeading, Skeleton
    components/shared/  # AgroviaLogo, ImageWithFallback, StateBlocks, ErrorBoundary, ComingSoonPage, StatusPages
      navigation/       # publicNavItems, DemoBanner, PublicTopbar, MobileNavDrawer, PublicFooter, Breadcrumb,
                        # dashboardNavItems, DashboardSidebar, DashboardTopbar, MobileBottomNav
    features/
      auth/             # context/ (authContext, AuthProvider), api/, schemas/,
                        # components/ (AuthShell, DemoAccountQuickLogin, RouteGuards),
                        # pages/ (LoginPage, RegisterPage, VerifyOtpPage)
      dashboard/        # api/, hooks/, components/ (RoleSwitchBanner),
                        # pages/ (DashboardHomePage, ProfilePage)
      home/             # api/, hooks/, schemas/, components/ (7 sections), pages/HomePage.tsx
      marketplace/      # api/, hooks/, schemas/, utils/, components/, pages/ (MarketplacePage, ProductDetailPage)
    layouts/            # PublicLayout.tsx, DashboardLayout.tsx
    lib/                # cn.ts, format.ts, httpClient.ts
    mocks/              # mockAdapter.ts, fixtures/ (productsFixtures, homeFixtures, authFixtures)
    styles/             # tokens.css, global.css (Tailwind CSS v4 @theme)
    types/              # common.ts, domain.ts, auth.ts (schémas Zod DTO)
    main.tsx
  tests/                # setup.ts, format.test.ts, HomePage.test.tsx, Marketplace.test.tsx, AuthAndDashboard.test.tsx
```

## Dernière session
- Date : 2026-12-10
- Agent : Antigravity
- Lot : Lot 3 — Authentification de démonstration (`/connexion`, `/inscription`, `/verification`), comptes multi-rôles et tableaux de bord Agriculteur / Éleveur (`/app`, `/app/profil`)
- Fichiers créés / modifiés :
  - Contrats & mocks : `src/types/auth.ts`, `src/mocks/fixtures/authFixtures.ts`, `src/mocks/mockAdapter.ts` (`POST /auth/login`, `POST /auth/register`, `POST /auth/verify-otp`, `GET /dashboard/overview`)
  - Authentification & gardes : `src/features/auth/context/{authContext.ts,AuthProvider.tsx}`, `src/features/auth/api/authApi.ts`, `src/features/auth/schemas/authSchemas.ts`, `src/features/auth/components/{AuthShell,DemoAccountQuickLogin,RouteGuards}.tsx`, `src/features/auth/pages/{LoginPage,RegisterPage,VerifyOtpPage}.tsx`
  - Navigation connectée & layout : `src/components/shared/navigation/{dashboardNavItems.ts,DashboardSidebar.tsx,DashboardTopbar.tsx,MobileBottomNav.tsx}`, `src/layouts/DashboardLayout.tsx`, mise à jour `PublicTopbar.tsx` et `MobileNavDrawer.tsx` (affichage « Mon espace » si connecté)
  - Dashboard & profil : `src/features/dashboard/api/dashboardApi.ts`, `hooks/useDashboardOverview.ts`, `components/RoleSwitchBanner.tsx`, `pages/{DashboardHomePage,ProfilePage}.tsx`
  - App & routage : `src/app/providers.tsx`, `src/app/router.tsx` (routes protégées `/app/*` et `/admin/*` via `RequireAuth` / `RequireRole`)
  - Tests : `tests/setup.ts`, `tests/AuthAndDashboard.test.tsx`
- Commandes exécutées et résultats :
  - `npm run typecheck` (`tsc -b --noEmit`) : **succès** (0 erreur)
  - `npm run lint` (`eslint .`) : **succès** (0 erreur, 0 avertissement)
  - `npm run test` (`vitest run`) : **succès** (4 fichiers, **28/28 tests passés**, incluant redirection `/app` → `/connexion`, OTP invalide/valide, zéro `localStorage`, cumul et bascule `Agriculteur ↔ Éleveur`, consentements `/inscription`, modification `/app/profil`, garde `/admin` → `/403`)
  - `npm run build` (`tsc -b && vite build`) : **succès** (routes auth/dashboard découpées en chunks différés de 5 à 13 Ko)
  - Vérification visuelle Chrome (1440×900, 1024×768, 768×1024, 390×844, 360×800) : **succès** — 0 erreur console/réseau, 0 débordement horizontal, flux OTP, bascule multi-rôle, barre basse mobile, tiroir sidebar, `/app/profil`, `/403` et `/inscription` validés ; 4 micro-ajustements appliqués (badge `whitespace-nowrap`, alignement du sélecteur de rôle sur mobile/tablette, libellés sidebar concis, attributs `autoComplete`).
- Décisions validées :
  - Session fictive stockée exclusivement en `sessionStorage` (`agrovia_demo_session_v1`), jamais de jeton réel ni de dossier clinique dans `localStorage`
  - Un même compte peut activer/retirer le cumul `Agriculteur + Éleveur` sans seconde inscription (toujours au moins 1 rôle actif)
  - Les routes `/app/*` des lots 4 à 6 s'affichent dans `DashboardLayout` avec un état explicite « Bientôt disponible »
- Limitations / blocages :
  - Les gardes frontend (`RequireAuth` / `RequireRole`) sont purement ergonomiques ; l'authentification réelle, les jetons sécurisés et le RBAC seront imposés par le futur backend FastAPI.
  - Les écrans d'annonces, commandes, paiement simulé, cheptel, soins, transport et messagerie restent en état explicite « Bientôt disponible » jusqu'aux lots 4 à 6.
- Prochaine action : validation utilisateur (et push Git si souhaité), puis démarrage du **Lot 4 : Annonces, commandes et paiement simulé**.
