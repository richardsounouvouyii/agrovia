import { lazy, Suspense, type ReactNode } from 'react';
import { createBrowserRouter, type RouteObject } from 'react-router-dom';
import { ComingSoonPage } from '@/components/shared/ComingSoonPage';
import { ForbiddenPage, NotFoundPage } from '@/components/shared/StatusPages';
import { Container } from '@/components/ui/Container';
import { Skeleton } from '@/components/ui/Skeleton';
import { HomePage } from '@/features/home/pages/HomePage';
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
        path: 'connexion',
        element: (
          <ComingSoonPage
            title="Connexion à votre espace Agrovia"
            lotLabel="Prévu au Lot 3"
            summary="L'authentification de démonstration par numéro de téléphone (+229) et code OTP simulé sera livrée au lot 3."
            plannedFeatures={[
              'Saisie téléphone +229 adaptée aux formats béninois actuels',
              'Vérification OTP simulée sans stockage de jeton réel en localStorage',
              'Sélection d’un profil de démonstration clairement identifié',
              'Redirection vers le tableau de bord contextuel',
            ]}
          />
        ),
      },
      {
        path: 'inscription',
        element: (
          <ComingSoonPage
            title="Création de compte Agrovia"
            lotLabel="Prévu au Lot 3"
            summary="Créez prochainement un compte unique permettant de cumuler agriculteur et éleveur, ou de demander l'activation d'un profil vétérinaire ou transporteur."
            plannedFeatures={[
              'Choix de profil et cumul agriculteur/éleveur sans double compte',
              'Consentements explicites et sélection de la commune pilote',
              'Validation de formulaire React Hook Form + Zod',
              'Parcours dédié aux justificatifs professionnels',
            ]}
          />
        ),
      },
      {
        path: 'verification',
        element: (
          <ComingSoonPage
            title="Vérification de compte et OTP"
            lotLabel="Prévu au Lot 3"
            summary="Cet écran gérera la validation simulée par code OTP et la vérification des justificatifs professionnels."
            plannedFeatures={[
              'Code OTP de démonstration avec gestion des expirations et erreurs',
              'Suivi du statut de vérification vétérinaire ou transporteur',
              'Messages d’état accessibles et clairs',
              'Aucune donnée personnelle réelle stockée côté client',
            ]}
          />
        ),
      },
      {
        path: 'app/*',
        element: (
          <ComingSoonPage
            title="Espaces connectés (Agriculteur, Éleveur, Vétérinaire, Transporteur)"
            lotLabel="Prévus aux Lots 3 à 6"
            summary="Les tableaux de bord privés avec navigation latérale desktop et raccourcis mobiles seront déployés progressivement à partir du lot 3."
            plannedFeatures={[
              'Lot 3 : Tableau de bord multi-rôle et profil utilisateur',
              'Lot 4 : Publication d’annonces, commandes et paiement démo simulé',
              'Lot 5 : Gestion du cheptel, carnet sanitaire et agenda vétérinaire',
              'Lot 6 : Missions de transport, messagerie et notifications',
            ]}
            disclaimer="Les gardes frontend seront uniquement ergonomiques ; toutes les autorisations réelles seront appliquées par le futur backend FastAPI."
          />
        ),
      },
      {
        path: 'app',
        element: (
          <ComingSoonPage
            title="Tableau de bord utilisateur Agrovia"
            lotLabel="Prévu au Lot 3"
            summary="Votre espace personnalisé regroupera vos annonces, commandes, rappels sanitaires et messages selon votre rôle actif."
            plannedFeatures={[
              'Bascule rapide entre les espaces Agriculteur et Éleveur',
              'Tâches prioritaires et synthèses financières en FCFA',
              'Sidebar desktop et barre mobile ergonomique',
              'Session de démonstration clairement identifiée',
            ]}
          />
        ),
      },
      {
        path: 'admin/*',
        element: (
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
        ),
      },
      {
        path: 'admin',
        element: (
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
];

export const router = createBrowserRouter(appRoutes);
