# Journal de développement — Agrovia

Nom provisoire Agrovia (programme AEV-Connect Bénin), frontend React responsive uniquement, futur backend FastAPI séparé. Design system : Plus Jakarta Sans Variable + DM Sans Variable locaux, palette verte unie (`#216447`). Aucun prestataire de paiement, diagnostic médical automatique, suivi GPS temps réel ni service externe réel connecté.

## Lots
- [x] 1. Fondation et accueil public (validé)
- [x] 2. Catalogue et fiche produit (validé)
- [x] 3. Authentification de démonstration et espaces utilisateurs (validé et poussé sur `main`)
- [x] 4. Annonces, commandes, paiement simulé (validé et poussé sur `feat/lot-4-annonces-commandes`)
- [x] 5. Santé animale (validé et poussé sur `feat/lot-5-sante-animale`)
- [x] 6. Transport et communication (validé et poussé sur `feat/lot-6-transport-communication`)
- [ ] 7. Administration
- [ ] 8. Optimisation et monétisation

## Architecture mise en place (Lots 1 à 6)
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
      messaging/        # api/, hooks/, pages/MessagesPage
      notifications/    # api/, hooks/, pages/NotificationsPage
      orders/           # api/, hooks/, components/ (OrderStatusBadges, OrderCard),
                        # pages/ (OrdersListPage, OrderDetailPage, FinancesPage)
      support/          # api/, hooks/, pages/ (SupportPage, RelayPage)
      transport/        # api/, hooks/, pages/TransportPage
      veterinary/       # api/, hooks/, schemas/, components/ (EmergencyHealthNotice, CareStatusBadge),
                        # pages/ (VeterinariansDirectoryPage, VeterinarianProfilePage, VetAgendaPage, VetConsultationsPage)
    layouts/            # PublicLayout.tsx, DashboardLayout.tsx
    lib/                # cn.ts, format.ts, httpClient.ts
    mocks/              # demoStore.ts, veterinaryStore.ts, operationsStore.ts, mockAdapter.ts,
                        # fixtures/ (productsFixtures, homeFixtures, authFixtures)
    styles/             # tokens.css, global.css (Tailwind CSS v4 @theme)
    types/              # common.ts, domain.ts, auth.ts, orders.ts, veterinary.ts, operations.ts (schémas Zod DTO)
    main.tsx
  tests/                # setup.ts, format.test.ts, HomePage.test.tsx, Marketplace.test.tsx,
                        # AuthAndDashboard.test.tsx, Lot4OrdersAndListings.test.tsx,
                        # Lot5AnimalHealth.test.tsx, Lot6TransportAndCommunication.test.tsx
```

## Dernière session
- Date : 2026-12-10
- Agent : Antigravity
- Branche Git : `feat/lot-6-transport-communication` (dérivée de `feat/lot-5-sante-animale`, elle-même poussée sur `origin`)
- Lot : Lot 6 — Transport (`/app/transport`), messagerie autorisée (`/app/messages`), notifications (`/app/notifications`), assistance/litiges (`/app/assistance`) et accompagnement agent relais (`/app/relais`)
- Fichiers créés / modifiés :
  - Contrats & store démo : `src/types/operations.ts`, `src/mocks/operationsStore.ts`, `src/mocks/mockAdapter.ts` (`/transport/*`, `/messages/*`, `/notifications/*`, `/support/*`, `/relay/*`)
  - Comptes démo : `src/mocks/fixtures/authFixtures.ts` (ajout des profils démo `Séro K. (Démo)` transporteur et `Adjowa M. (Démo)` agent relais + synthèses dashboard dédiées)
  - Feature Transport : `src/features/transport/api/transportApi.ts`, `hooks/useTransport.ts`, `pages/TransportPage.tsx`
  - Feature Messagerie : `src/features/messaging/api/messagingApi.ts`, `hooks/useMessaging.ts`, `pages/MessagesPage.tsx`
  - Feature Notifications : `src/features/notifications/api/notificationsApi.ts`, `hooks/useNotifications.ts`, `pages/NotificationsPage.tsx`
  - Feature Assistance & Relais : `src/features/support/api/supportApi.ts`, `hooks/useSupportAndRelay.ts`, `pages/{SupportPage,RelayPage}.tsx`
  - Routage & navigation : `src/app/router.tsx` (5 routes lazy + `RequireRole` `relais` sur `/app/relais`), `src/components/shared/navigation/dashboardNavItems.ts` (retrait des badges « Lot 6 », lien Transport ajouté aux agriculteurs/éleveurs, bottom bars mobiles dédiées `transporteur` et `relais`)
  - Tests : `tests/setup.ts` (`resetOperationsStore()`), `tests/Lot6TransportAndCommunication.test.tsx`
- Commandes exécutées et résultats :
  - `npm run typecheck` (`tsc -b --noEmit`) : **succès** (0 erreur)
  - `npm run lint` (`eslint .`) : **succès** (0 erreur, 0 avertissement)
  - `npm run test` (`vitest run`) : **succès** (7 fichiers, **44/44 tests passés**, incluant machine à états stricte transport `demande → devis_propose → acceptee → enlevement → livree → confirmee` + rejet des transitions invalides, saisie commune/adresse textuelle sans GPS obligatoire, envoi de message avec pièce jointe simulée + signalement, lecture/préférences notifications, création de ticket litige, blocage `403` sur `/app/relais` hors rôle `relais` et création de mandat explicite tracé sans `localStorage`)
  - `npm run build` (`tsc -b && vite build`) : **succès** en 20,21 s (5 chunks différés de 2,6 à 5,8 Ko gzip)
  - Vérification visuelle Chrome (`1440×900`, `1024×768`, `390×844`, `360×800` sur le build de production) : **PASS intégral** — 0 erreur console/réseau, 0 débordement horizontal sur les 5 routes + `/connexion` + garde `/403`, navigation mobile 2 écrans messagerie et bottom bars transporteur/relais validées.
- Décisions validées :
  - Saisie logistique par commune/village et repère textuel sans carte obligatoire, avec mention explicite d'absence de suivi GPS temps réel fictif.
  - Messagerie strictement contextualisée par référence autorisée (commande, transport ou suivi vétérinaire privé) avec signalement modérable et pièces jointes simulées clairement libellées.
  - Espace agent relais protégé par `<RequireRole allowedRoles={['relais']}>`, exigeant un mandat explicite par producteur (hors dossier clinique vétérinaire) avec journal d'actions tracées.
- Limitations / blocages :
  - Store en mémoire démo : les missions, messages, tickets et mandats se réinitialisent au rechargement complet (persistance et permissions réelles portées par le futur backend FastAPI).
  - Les alertes SMS/voix/push natif et l'upload réel de pièces jointes restent simulés en attendant les prestataires et le backend.
- Prochaine action : validation utilisateur du Lot 6 (et commit/push sur `feat/lot-6-transport-communication` si souhaité), puis démarrage du **Lot 7 : Administration, modération, vérification professionnelle et litiges (`/admin/*`)**.
