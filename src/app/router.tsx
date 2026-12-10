import { lazy, Suspense, type ReactNode } from 'react';
import { createBrowserRouter, type RouteObject } from 'react-router-dom';
import { ComingSoonPage } from '@/components/shared/ComingSoonPage';
import { ForbiddenPage, NotFoundPage } from '@/components/shared/StatusPages';
import { Container } from '@/components/ui/Container';
import { Skeleton } from '@/components/ui/Skeleton';
import { RequireAuth, RequireRole } from '@/features/auth/components/RouteGuards';
import { HomePage } from '@/features/home/pages/HomePage';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import { PublicLayout } from '@/layouts/PublicLayout';

const MarketplacePage = lazy(() =>
  import('@/features/marketplace/pages/MarketplacePage').then((mod) => ({
    default: mod.MarketplacePage,
  })),
);

const ProductDetailPage = lazy(() =>
  import('@/features/marketplace/pages/ProductDetailPage').then((mod) => ({
    default: mod.ProductDetailPage,
  })),
);

const LoginPage = lazy(() =>
  import('@/features/auth/pages/LoginPage').then((mod) => ({
    default: mod.LoginPage,
  })),
);

const RegisterPage = lazy(() =>
  import('@/features/auth/pages/RegisterPage').then((mod) => ({
    default: mod.RegisterPage,
  })),
);

const VerifyOtpPage = lazy(() =>
  import('@/features/auth/pages/VerifyOtpPage').then((mod) => ({
    default: mod.VerifyOtpPage,
  })),
);

const DashboardHomePage = lazy(() =>
  import('@/features/dashboard/pages/DashboardHomePage').then((mod) => ({
    default: mod.DashboardHomePage,
  })),
);

const ProfilePage = lazy(() =>
  import('@/features/dashboard/pages/ProfilePage').then((mod) => ({
    default: mod.ProfilePage,
  })),
);

const MyListingsPage = lazy(() =>
  import('@/features/listings/pages/MyListingsPage').then((mod) => ({
    default: mod.MyListingsPage,
  })),
);

const ListingFormPage = lazy(() =>
  import('@/features/listings/pages/ListingFormPage').then((mod) => ({
    default: mod.ListingFormPage,
  })),
);

const OrdersListPage = lazy(() =>
  import('@/features/orders/pages/OrdersListPage').then((mod) => ({
    default: mod.OrdersListPage,
  })),
);

const OrderDetailPage = lazy(() =>
  import('@/features/orders/pages/OrderDetailPage').then((mod) => ({
    default: mod.OrderDetailPage,
  })),
);

const FinancesPage = lazy(() =>
  import('@/features/orders/pages/FinancesPage').then((mod) => ({
    default: mod.FinancesPage,
  })),
);

const VeterinariansDirectoryPage = lazy(() =>
  import('@/features/veterinary/pages/VeterinariansDirectoryPage').then((mod) => ({
    default: mod.VeterinariansDirectoryPage,
  })),
);

const VeterinarianProfilePage = lazy(() =>
  import('@/features/veterinary/pages/VeterinarianProfilePage').then((mod) => ({
    default: mod.VeterinarianProfilePage,
  })),
);

const LivestockPage = lazy(() =>
  import('@/features/livestock/pages/LivestockPage').then((mod) => ({
    default: mod.LivestockPage,
  })),
);

const AnimalHealthPage = lazy(() =>
  import('@/features/livestock/pages/AnimalHealthPage').then((mod) => ({
    default: mod.AnimalHealthPage,
  })),
);

const VetAgendaPage = lazy(() =>
  import('@/features/veterinary/pages/VetAgendaPage').then((mod) => ({
    default: mod.VetAgendaPage,
  })),
);

const VetConsultationsPage = lazy(() =>
  import('@/features/veterinary/pages/VetConsultationsPage').then((mod) => ({
    default: mod.VetConsultationsPage,
  })),
);

const TransportPage = lazy(() =>
  import('@/features/transport/pages/TransportPage').then((mod) => ({
    default: mod.TransportPage,
  })),
);

const MessagesPage = lazy(() =>
  import('@/features/messaging/pages/MessagesPage').then((mod) => ({
    default: mod.MessagesPage,
  })),
);

const NotificationsPage = lazy(() =>
  import('@/features/notifications/pages/NotificationsPage').then((mod) => ({
    default: mod.NotificationsPage,
  })),
);

const SupportPage = lazy(() =>
  import('@/features/support/pages/SupportPage').then((mod) => ({
    default: mod.SupportPage,
  })),
);

const RelayPage = lazy(() =>
  import('@/features/support/pages/RelayPage').then((mod) => ({
    default: mod.RelayPage,
  })),
);

function withRouteSuspense(element: ReactNode) {
  return (
    <Suspense
      fallback={
        <section className="py-12" aria-busy="true" aria-label="Chargement de la page">
          <Container className="space-y-4">
            <Skeleton className="h-8 w-64" />
            <Skeleton className="h-40 w-full rounded-2xl" />
          </Container>
        </section>
      }
    >
      {element}
    </Suspense>
  );
}

export const appRoutes: RouteObject[] = [
  {
    path: '/',
    element: <PublicLayout />,
    children: [
      {
        index: true,
        element: <HomePage />,
      },
      {
        path: 'marketplace',
        element: withRouteSuspense(<MarketplacePage />),
      },
      {
        path: 'marketplace/:id',
        element: withRouteSuspense(<ProductDetailPage />),
      },
      {
        path: 'connexion',
        element: withRouteSuspense(<LoginPage />),
      },
      {
        path: 'inscription',
        element: withRouteSuspense(<RegisterPage />),
      },
      {
        path: 'verification',
        element: withRouteSuspense(<VerifyOtpPage />),
      },
      {
        path: 'veterinaires',
        element: withRouteSuspense(<VeterinariansDirectoryPage />),
      },
      {
        path: 'veterinaires/:id',
        element: withRouteSuspense(<VeterinarianProfilePage />),
      },
      {
        path: 'services',
        element: (
          <ComingSoonPage
            title="Services Agrovia : fourrages, fumier, santé et transport"
            lotLabel="Enrichi au fil des lots 2 à 6"
            summary="Cette page détaillera les règles d'échange, la grille de transparence des commissions (fixture 5 % configurable) et le fonctionnement des quatre filières."
            plannedFeatures={[
              'Présentation détaillée des 3 piliers agro-pastoraux et du transport',
              'Explication des comptes multi-rôles (agriculteur + éleveur)',
              'Cadre de vérification des vétérinaires et transporteurs',
              'Rôle d’accompagnement des agents relais sous mandat explicite',
            ]}
          />
        ),
      },
      {
        path: 'a-propos',
        element: (
          <ComingSoonPage
            title="À propos du projet Agrovia (AEV-Connect Bénin)"
            lotLabel="Page institutionnelle à compléter"
            summary="Agrovia (nom provisoire) est l'interface web responsive du programme pilote AEV-Connect Bénin, ciblant les départements de l'Atlantique, du Zou et des Collines."
            plannedFeatures={[
              'Gouvernance du projet et partenaires terrain',
              'Objectifs annuels cibles : 1 500 utilisateurs actifs et 5 000 transactions',
              'Feuille de route technique : frontend React puis API FastAPI dédiée',
              'Évolutions futures : langues locales, USSD et assistance vocale',
            ]}
            disclaimer="Les évolutions USSD, serveur vocal et paiements mobiles réels feront l'objet de phases ultérieures après validation des prestataires."
          />
        ),
      },
      {
        path: 'aide',
        element: (
          <ComingSoonPage
            title="Centre d'aide, assistance et agents relais"
            lotLabel="Prévu aux Lots 3 et 6"
            summary="Retrouvez prochainement les guides pas à pas, le suivi des réclamations et l'annuaire des agents relais accompagnant les producteurs."
            plannedFeatures={[
              'Questions fréquentes sur les ventes, achats et livraisons',
              'Procédure de signalement d’une annonce ou d’un litige',
              'Accompagnement par agent relais avec mandat explicite et tracé',
              'Contacts d’assistance locaux pour la zone pilote',
            ]}
          />
        ),
      },
      {
        path: 'admin',
        element: (
          <RequireRole allowedRoles={['admin']}>
            <ComingSoonPage
              title="Administration Agrovia"
              lotLabel="Prévu au Lot 7"
              summary="Tableau de bord de supervision réservé aux administrateurs habilités."
              plannedFeatures={[
                'Indicateurs opérationnels et événements récents',
                'Gestion des utilisateurs, professionnels et litiges',
                'Respect de la confidentialité clinique vétérinaire',
                'Contrôles d’accès imposés côté serveur en production',
              ]}
            />
          </RequireRole>
        ),
      },
      {
        path: 'admin/*',
        element: (
          <RequireRole allowedRoles={['admin']}>
            <ComingSoonPage
              title="Espace d'administration et de modération"
              lotLabel="Prévu au Lot 7"
              summary="L'interface d'administration couvrira la vérification professionnelle, la modération des annonces et la gestion des litiges, sans accès global aux dossiers cliniques."
              plannedFeatures={[
                'Validation des dossiers vétérinaires et transporteurs',
                'Modération des annonces et gestion des catégories/unités',
                'Supervision des litiges et journaux d’audit fictifs',
                'Confirmations explicites pour toute action sensible',
              ]}
            />
          </RequireRole>
        ),
      },
      {
        path: '403',
        element: <ForbiddenPage />,
      },
      {
        path: '*',
        element: <NotFoundPage />,
      },
    ],
  },
  {
    path: '/app',
    element: (
      <RequireAuth>
        <DashboardLayout />
      </RequireAuth>
    ),
    children: [
      {
        index: true,
        element: withRouteSuspense(<DashboardHomePage />),
      },
      {
        path: 'profil',
        element: withRouteSuspense(<ProfilePage />),
      },
      {
        path: 'annonces',
        element: withRouteSuspense(<MyListingsPage />),
      },
      {
        path: 'annonces/nouvelle',
        element: withRouteSuspense(<ListingFormPage />),
      },
      {
        path: 'annonces/:id/modifier',
        element: withRouteSuspense(<ListingFormPage />),
      },
      {
        path: 'achats',
        element: withRouteSuspense(<OrdersListPage perspective="achat" />),
      },
      {
        path: 'ventes',
        element: withRouteSuspense(<OrdersListPage perspective="vente" />),
      },
      {
        path: 'commande/:id',
        element: withRouteSuspense(<OrderDetailPage />),
      },
      {
        path: 'finances',
        element: withRouteSuspense(<FinancesPage />),
      },
      {
        path: 'cheptel',
        element: withRouteSuspense(<LivestockPage />),
      },
      {
        path: 'sante',
        element: withRouteSuspense(<AnimalHealthPage />),
      },
      {
        path: 'pro/agenda',
        element: (
          <RequireRole allowedRoles={['veterinaire']}>
            {withRouteSuspense(<VetAgendaPage />)}
          </RequireRole>
        ),
      },
      {
        path: 'pro/consultations',
        element: (
          <RequireRole allowedRoles={['veterinaire']}>
            {withRouteSuspense(<VetConsultationsPage />)}
          </RequireRole>
        ),
      },
      {
        path: 'transport',
        element: withRouteSuspense(<TransportPage />),
      },
      {
        path: 'messages',
        element: withRouteSuspense(<MessagesPage />),
      },
      {
        path: 'notifications',
        element: withRouteSuspense(<NotificationsPage />),
      },
      {
        path: 'assistance',
        element: withRouteSuspense(<SupportPage />),
      },
      {
        path: 'relais',
        element: (
          <RequireRole allowedRoles={['relais']}>
            {withRouteSuspense(<RelayPage />)}
          </RequireRole>
        ),
      },
      {
        path: '*',
        element: <NotFoundPage />,
      },
    ],
  },
];

export const router = createBrowserRouter(appRoutes);
