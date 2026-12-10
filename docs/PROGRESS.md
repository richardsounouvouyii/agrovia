# Journal de développement — Agrovia

Nom provisoire Agrovia (programme AEV-Connect Bénin), frontend React responsive uniquement, futur backend FastAPI séparé. Design system : Plus Jakarta Sans Variable + DM Sans Variable locaux, palette verte unie (`#216447`). Aucun prestataire de paiement, diagnostic médical automatique ni service externe réel connecté.

## Lots
- [x] 1. Fondation et accueil public (validé)
- [x] 2. Catalogue et fiche produit (validé)
- [x] 3. Authentification de démonstration et espaces utilisateurs (validé et poussé sur `main`)
- [x] 4. Annonces, commandes, paiement simulé (validé et poussé sur `feat/lot-4-annonces-commandes`)
- [x] 5. Santé animale (validé et poussé sur `feat/lot-5-sante-animale`)
- [ ] 6. Transport et communication
- [ ] 7. Administration
- [ ] 8. Optimisation et monétisation

## Architecture mise en place (Lots 1 à 5)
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
      livestock/        # pages/ (LivestockPage, AnimalHealthPage)
      marketplace/      # api/, hooks/, schemas/, utils/, components/, pages/ (Marketplace, ProductDetail)
      orders/           # api/, hooks/, components/ (OrderStatusBadges, OrderCard),
                        # pages/ (OrdersListPage, OrderDetailPage, FinancesPage)
      veterinary/       # api/, hooks/, schemas/, components/ (EmergencyHealthNotice, CareStatusBadge),
                        # pages/ (VeterinariansDirectoryPage, VeterinarianProfilePage, VetAgendaPage, VetConsultationsPage)
    layouts/            # PublicLayout.tsx, DashboardLayout.tsx
    lib/                # cn.ts, format.ts, httpClient.ts
    mocks/              # demoStore.ts, veterinaryStore.ts, mockAdapter.ts,
                        # fixtures/ (productsFixtures, homeFixtures, authFixtures)
    styles/             # tokens.css, global.css (Tailwind CSS v4 @theme)
    types/              # common.ts, domain.ts, auth.ts, orders.ts, veterinary.ts (schémas Zod DTO)
    main.tsx
  tests/                # setup.ts, format.test.ts, HomePage.test.tsx, Marketplace.test.tsx,
                        # AuthAndDashboard.test.tsx, Lot4OrdersAndListings.test.tsx, Lot5AnimalHealth.test.tsx
```

## Dernière session
- Date : 2026-12-10
- Agent : Antigravity
- Branche Git : `feat/lot-5-sante-animale` (dérivée de `feat/lot-4-annonces-commandes`)
- Lot : Lot 5 — Santé animale (`/veterinaires`, `/veterinaires/:id`, `/app/cheptel`, `/app/sante`, `/app/pro/agenda`, `/app/pro/consultations`)
- Fichiers créés / modifiés :
  - Contrats & store démo privé : `src/types/veterinary.ts`, `src/mocks/veterinaryStore.ts`, `src/mocks/mockAdapter.ts` (`/veterinarians`, `/veterinarians/:id`, `/veterinarians/:id/agenda`, `/livestock`, `/livestock/:id/reminders`, `/livestock/:id/reminders/:remId/toggle`, `/appointments`, `/appointments/:id/decision`)
  - Synchronisation fixtures : `src/mocks/fixtures/homeFixtures.ts` (dérivé de `veterinaryStore.ts`), `src/mocks/fixtures/authFixtures.ts` (aperçu tableau de bord vétérinaire et éleveur mis à jour)
  - Feature Vétérinaire : `src/features/veterinary/schemas/veterinarySchemas.ts`, `api/veterinaryApi.ts`, `hooks/useVeterinary.ts`, `components/{EmergencyHealthNotice,CareStatusBadge}.tsx`, `pages/{VeterinariansDirectoryPage,VeterinarianProfilePage,VetAgendaPage,VetConsultationsPage}.tsx`
  - Feature Cheptel & Santé : `src/features/livestock/pages/{LivestockPage,AnimalHealthPage}.tsx`
  - Routage & navigation : `src/app/router.tsx` (6 routes lazy + `RequireRole` `veterinaire` sur `/app/pro/*`), `src/components/shared/navigation/dashboardNavItems.ts` (retrait des badges « Lot 5 » + bottom bar mobile dédiée vétérinaire)
  - Tests : `tests/setup.ts` (`resetVeterinaryStore()`), `tests/Lot5AnimalHealth.test.tsx`
- Commandes exécutées et résultats :
  - `npm run typecheck` (`tsc -b --noEmit`) : **succès** (0 erreur)
  - `npm run lint` (`eslint .`) : **succès** (0 erreur, 0 avertissement)
  - `npm run test` (`vitest run`) : **succès** (6 fichiers, **38/38 tests passés**, incluant annuaire `/veterinaires` + filtres + consentement explicite de géolocalisation, demande de soin avec alerte urgence et consentement clinique obligatoire sans écriture dans `localStorage`, carnet privé `/app/cheptel` avec ajout de lot et rappel sanitaire, redirection `403` d'un non-vétérinaire sur `/app/pro/consultations`, et parcours complet agenda + acceptation + compte rendu simulé par `Dr. Nadège H.`)
  - `npm run build` (`tsc -b && vite build`) : **succès** (6 chunks différés de 2,1 à 4,3 Ko gzip)
  - Vérification visuelle Chrome (1440×900, 1024×768, 390×844, 360×800) : **succès** — 0 erreur console/réseau, 0 débordement horizontal sur les 6 routes. Correction appliquée suite au QA Chrome : passage sur 2 lignes (`whitespace-normal max-w-full`) du bouton `"Utiliser ma position (consentement requis)"` sur `/veterinaires` à `360px`, contre-vérifié PASS dans Chrome.
- Décisions validées :
  - Bandeau permanent `EmergencyHealthNotice` sur l'annuaire, le profil praticien et le suivi santé : aucun diagnostic ni prescription automatiques, contact direct immédiat recommandé en cas d'urgence vitale, aucune garantie de disponibilité immédiate.
  - Géolocalisation strictement optionnelle derrière une étape de consentement explicite ; saisie manuelle par commune toujours opérationnelle.
  - Zéro stockage de dossier sanitaire ou de cheptel dans `localStorage` (store mémoire démo uniquement).
  - Protection des routes `/app/pro/agenda` et `/app/pro/consultations` par `<RequireRole allowedRoles={['veterinaire']}>` (avec rappel que le RBAC réel et l'isolation clinique seront imposés côté serveur FastAPI).
- Limitations / blocages :
  - Les dossiers de cheptel, demandes de soins et comptes rendus simulés vivent en mémoire de démonstration et se réinitialisent au rechargement complet.
  - Les pièces jointes photo/audio dans une demande de soin restent simulées (case à cocher démo) en attendant l'upload sécurisé backend.
- Prochaine action : validation utilisateur du Lot 5 (et commit/push sur `feat/lot-5-sante-animale` si souhaité), puis démarrage du **Lot 6 : Transport, messagerie, notifications, litiges et agents relais**.
