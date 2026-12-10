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
        element: (
          <ComingSoonPage
            title="Annuaire des professionnels de santé animale"
            lotLabel="Prévu au Lot 5"
            summary="L'annuaire vétérinaire recensera les praticiens vérifiés dans les départements pilotes Atlantique, Zou et Collines."
            plannedFeatures={[
              'Recherche par commune, espèce et spécialité vétérinaire',
              'Badge de vérification documentaire et disponibilités déclarées',
              'Géolocalisation uniquement sur consentement explicite',
              'Rappel permanent des consignes en cas d’urgence animale',
            ]}
            disclaimer="Agrovia ne fournit aucun diagnostic ni prescription automatiques. En cas d'urgence, contactez directement un vétérinaire habilité."
          />
        ),
      },
      {
        path: 'veterinaires/:id',
        element: (
          <ComingSoonPage
            title="Profil vétérinaire et demande de rendez-vous"
            lotLabel="Prévu au Lot 5"
            summary="Consultez prochainement les qualifications, la zone d'intervention et les créneaux proposés par ce professionnel."
            plannedFeatures={[
              'Statut de vérification et espèces prises en charge',
              'Créneaux ouverts sans garantie de garde 24h/24',
              'Demande de rendez-vous reliée à un animal ou lot autorisé',
              'Confidentialité stricte des données de santé animale',
            ]}
          />
        ),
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
        element: (
          <ComingSoonPage
            title="Gestion de mes annonces"
            lotLabel="Prévu au Lot 4"
            summary="Gérez prochainement vos brouillons, publications, pauses et niveaux de stock pour vos fourrages et fumiers."
            plannedFeatures={[
              'Liste des lots actifs, brouillons, réservés ou épuisés',
              'Modification rapide des prix en FCFA et stocks disponibles',
              'Distinction stricte fumier brut / fumier composté',
              'Archivage et suivi du statut de validation',
            ]}
          />
        ),
      },
      {
        path: 'annonces/nouvelle',
        element: (
          <ComingSoonPage
            title="Publier une nouvelle annonce"
            lotLabel="Prévu au Lot 4"
            summary="Formulaire complet de mise en ligne d'un lot de fourrage, résidus agricoles ou fumier."
            plannedFeatures={[
              'Choix de catégorie, photos, quantité et unité (botte, sac, kg, tonne)',
              'Prix unitaire entier XOF, commune et options de livraison',
              'Précision obligatoire fumier brut vs composté + justificatif éventuel',
              'Enregistrement en brouillon ou publication directe',
            ]}
          />
        ),
      },
      {
        path: 'achats',
        element: (
          <ComingSoonPage
            title="Suivi de mes achats"
            lotLabel="Prévu au Lot 4"
            summary="Retrouvez prochainement toutes vos commandes d'achats, filtres par statut et confirmations de réception."
            plannedFeatures={[
              'États distincts : commande, paiement simulé et livraison',
              'Confirmation de réception et évaluation après remise',
              'Annulation et réclamation selon le statut courant',
              'Mention permanente « Simulation — aucun débit réel »',
            ]}
          />
        ),
      },
      {
        path: 'ventes',
        element: (
          <ComingSoonPage
            title="Suivi de mes ventes"
            lotLabel="Prévu au Lot 4"
            summary="Confirmez les commandes reçues, préparez les lots et suivez les remises en mode démonstration."
            plannedFeatures={[
              'Confirmation vendeur et préparation de commande',
              'Décrémentation cohérente des stocks disponibles',
              'Coordination retrait sur exploitation ou transporteur',
              'Historique des reversements simulés',
            ]}
          />
        ),
      },
      {
        path: 'commande/:id',
        element: (
          <ComingSoonPage
            title="Détail de commande et paiement simulé"
            lotLabel="Prévu au Lot 4"
            summary="Récapitulatif détaillé d'une commande, frais configurables (fixture 5 %) et étapes de remise."
            plannedFeatures={[
              'Récapitulatif quantité, prix unitaire, frais et total XOF',
              'Paiement simulé sans débit réel ni séquestre bancaire inventé',
              'Confirmation de réception et suivi des statuts',
              'Protection contre les doubles clics et actions incompatibles',
            ]}
          />
        ),
      },
      {
        path: 'finances',
        element: (
          <ComingSoonPage
            title="Finances et commissions (simulation)"
            lotLabel="Prévu au Lot 4"
            summary="Historique des montants, commissions (fixture 5 %), reversements et remboursements simulés."
            plannedFeatures={[
              'Montants entiers en FCFA (XOF) avec chiffres tabulaires',
              'Transparence sur la commission de plateforme simulée',
              'Suivi des remboursements et litiges démo',
              'Aucun mouvement bancaire réel',
            ]}
          />
        ),
      },
      {
        path: 'cheptel',
        element: (
          <ComingSoonPage
            title="Gestion du cheptel et carnet sanitaire"
            lotLabel="Prévu au Lot 5"
            summary="Suivez vos animaux et lots par espèce, effectifs et rappels sanitaires dans un espace privé."
            plannedFeatures={[
              'Fiches espèces et lots (bovins, ovins, caprins, volailles, porcins)',
              'Historique et rappels sanitaires strictement privés',
              'Partage uniquement aux vétérinaires explicitement autorisés',
              'Aucun stockage de dossier clinique dans localStorage',
            ]}
          />
        ),
      },
      {
        path: 'sante',
        element: (
          <ComingSoonPage
            title="Demandes de soins vétérinaires"
            lotLabel="Prévu au Lot 5"
            summary="Créez et suivez vos demandes de rendez-vous auprès des vétérinaires vérifiés."
            plannedFeatures={[
              'Description des symptômes et choix du professionnel habilité',
              'Orientation vers contact direct immédiat pour les urgences',
              'Suivi des rendez-vous et comptes rendus autorisés',
              'Aucun diagnostic ni prescription automatiques',
            ]}
          />
        ),
      },
      {
        path: 'pro/*',
        element: (
          <ComingSoonPage
            title="Agenda et consultations vétérinaires"
            lotLabel="Prévu au Lot 5"
            summary="Espace dédié aux professionnels de santé animale vérifiés (créneaux, demandes et comptes rendus simulés)."
            plannedFeatures={[
              'Paramétrage des créneaux et communes d’intervention',
              'Acceptation, refus ou orientation des demandes reçues',
              'Accès limité aux seuls dossiers autorisés par l’éleveur',
              'Comptes rendus simulés en mode démonstration',
            ]}
          />
        ),
      },
      {
        path: 'transport',
        element: (
          <ComingSoonPage
            title="Missions de transport et devis"
            lotLabel="Prévu au Lot 6"
            summary="Gérez vos véhicules, zones pilotes, devis tarifaires en FCFA et preuves de livraison."
            plannedFeatures={[
              'Saisie commune/village et adresse textuelle (sans GPS obligatoire)',
              'Devis clair, acceptation, enlèvement et confirmation de remise',
              'Suivi d’étapes sans faux suivi GPS temps réel',
              'Ergonomie pensée pour un usage terrain mobile',
            ]}
          />
        ),
      },
      {
        path: '*',
        element: (
          <ComingSoonPage
            title="Module connecté en préparation"
            lotLabel="Prévu aux Lots 4 à 6"
            summary="Cet écran de votre espace connecté (messagerie, notifications, assistance ou accompagnement relais) sera activé dans les prochains lots."
            plannedFeatures={[
              'Messagerie autorisée entre acteurs d’une transaction (Lot 6)',
              'Alertes lues/non lues et préférences de notifications (Lot 6)',
              'Suivi des litiges et mandats d’agents relais (Lot 6)',
              'Navigation cohérente desktop et mobile',
            ]}
          />
        ),
      },
    ],
  },
];

export const router = createBrowserRouter(appRoutes);
