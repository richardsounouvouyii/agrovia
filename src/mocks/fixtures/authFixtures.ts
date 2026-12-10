import type { DashboardOverviewDto, DemoUser, UserRole } from '@/types/auth';

export const DEMO_OTP_CODE = '229400';

/**
 * Comptes de démonstration exclusivement fictifs (aucune donnée personnelle réelle).
 */
export const DEMO_ACCOUNTS: readonly DemoUser[] = [
  {
    id: 'usr-demo-dual-001',
    displayName: 'Kossi & Aminata (Démo)',
    farmOrOrgName: 'Exploitation intégrée Agbanto (Démo)',
    phone: '+229 01 60 00 01 01',
    commune: 'Bohicon',
    department: 'Zou',
    roles: ['agriculteur', 'eleveur'],
    activeRole: 'agriculteur',
    proVerificationStatus: 'non_applicable',
    preferredLanguage: 'fr',
    privacySharePhoneOnOrder: true,
    privacyMarketingOptIn: false,
    isDemoAccount: true,
  },
  {
    id: 'usr-demo-agri-002',
    displayName: 'Sèna D. (Démo)',
    farmOrOrgName: 'Coopérative vivrière Houédo (Démo)',
    phone: '+229 01 60 00 02 02',
    commune: 'Allada',
    department: 'Atlantique',
    roles: ['agriculteur'],
    activeRole: 'agriculteur',
    proVerificationStatus: 'non_applicable',
    preferredLanguage: 'fr',
    privacySharePhoneOnOrder: true,
    privacyMarketingOptIn: false,
    isDemoAccount: true,
  },
  {
    id: 'usr-demo-elev-003',
    displayName: 'Moussa B. (Démo)',
    farmOrOrgName: 'Parc bovin et ovin Kèrè (Démo)',
    phone: '+229 01 60 00 03 03',
    commune: 'Dassa-Zoumè',
    department: 'Collines',
    roles: ['eleveur'],
    activeRole: 'eleveur',
    proVerificationStatus: 'non_applicable',
    preferredLanguage: 'fr',
    privacySharePhoneOnOrder: true,
    privacyMarketingOptIn: false,
    isDemoAccount: true,
  },
  {
    id: 'usr-demo-vet-004',
    displayName: 'Dr. Nadège H. (Démo)',
    farmOrOrgName: 'Cabinet rural Bohicon (Démo)',
    phone: '+229 01 60 00 04 04',
    commune: 'Bohicon',
    department: 'Zou',
    roles: ['veterinaire'],
    activeRole: 'veterinaire',
    proVerificationStatus: 'verifie_demo',
    preferredLanguage: 'fr',
    privacySharePhoneOnOrder: false,
    privacyMarketingOptIn: false,
    isDemoAccount: true,
  },
] as const;

export const MOCK_DASHBOARD_OVERVIEWS: Record<UserRole, DashboardOverviewDto> = {
  agriculteur: {
    role: 'agriculteur',
    roleLabel: 'Espace Agriculteur',
    headline: 'Valorisez vos résidus agricoles et préparez vos apports de compost',
    summary:
      'Suivez vos lots de fanes et tiges en ligne, les commandes à confirmer et vos achats d’amendement organique (données de démonstration).',
    metrics: [
      {
        id: 'agri-lots',
        label: 'Annonces actives (démo)',
        valueText: '3 lots',
        helperText: '85 bottes et 6 tonnes en stock',
        tone: 'primary',
      },
      {
        id: 'agri-ventes',
        label: 'Ventes simulées ce mois',
        valueText: '148 000 FCFA',
        helperText: 'Simulation démo · 4 commandes',
        tone: 'neutral',
      },
      {
        id: 'agri-compost',
        label: 'Achats de compost',
        valueText: '20 sacs',
        helperText: '1 livraison locale prévue (démo)',
        tone: 'ochre',
      },
    ],
    priorityTasks: [
      {
        id: 'task-agri-1',
        title: "Confirmer la disponibilité de 15 bottes de fanes d'arachide",
        description:
          'Demande fictive reçue d’un éleveur d’Abomey · Retrait sur exploitation demandé.',
        statusLabel: 'À confirmer',
        priority: 'haute',
        to: '/app/ventes',
        actionLabel: 'Voir les ventes (Lot 4)',
      },
      {
        id: 'task-agri-2',
        title: 'Mettre à jour le stock de tiges de maïs',
        description:
          'Vérifiez le solde de fagots disponibles après les derniers enlèvements.',
        statusLabel: 'Stock à vérifier',
        priority: 'normale',
        to: '/app/annonces',
        actionLabel: 'Gérer mes annonces',
      },
      {
        id: 'task-agri-3',
        title: 'Comparer les lots de fumier composté pour la prochaine campagne',
        description:
          'Consultez les lots vérifiés disponibles dans le Zou et l’Atlantique.',
        statusLabel: 'Approvisionnement',
        priority: 'normale',
        to: '/marketplace?categorie=fumier_composte',
        actionLabel: 'Ouvrir le marché',
      },
    ],
    recentActivities: [
      {
        id: 'act-agri-1',
        title: "Lot publié · Fanes d'arachide séchées au soleil",
        meta: 'Bohicon (Zou) · 85 bottes disponibles',
        amountXof: 1200,
        statusLabel: 'En ligne (démo)',
        to: '/marketplace/lot-fane-001',
      },
      {
        id: 'act-agri-2',
        title: 'Commande simulée #CMD-DEMO-104 · 20 bottes',
        meta: 'Retrait sur exploitation · Aucun débit réel',
        amountXof: 24000,
        statusLabel: 'En préparation',
        to: '/app/ventes',
      },
    ],
    isDemoFixture: true,
  },
  eleveur: {
    role: 'eleveur',
    roleLabel: 'Espace Éleveur',
    headline: 'Sécurisez l’alimentation du troupeau et le suivi sanitaire privé',
    summary:
      'Commandez du fourrage local, valorisez votre fumier brut ou composté et préparez vos demandes de soins vétérinaires (données de démonstration).',
    metrics: [
      {
        id: 'elev-fourrage',
        label: 'Réserve fourragère suivie',
        valueText: '2 commandes',
        helperText: 'Fanes d’arachide et son de maïs',
        tone: 'primary',
      },
      {
        id: 'elev-fumier',
        label: 'Fumier proposé (démo)',
        valueText: '42 sacs',
        helperText: 'Composté · Statut vérifié (démo)',
        tone: 'neutral',
      },
      {
        id: 'elev-sante',
        label: 'Rappels sanitaires',
        valueText: '1 rappel',
        helperText: 'Déparasitage ovins · Carnet privé',
        tone: 'ochre',
      },
    ],
    priorityTasks: [
      {
        id: 'task-elev-1',
        title: 'Planifier un contrôle vétérinaire préventif (petits ruminants)',
        description:
          'En cas d’urgence animale, contactez directement un vétérinaire habilité sans attendre.',
        statusLabel: 'Prévention',
        priority: 'haute',
        to: '/veterinaires',
        actionLabel: 'Trouver un vétérinaire',
      },
      {
        id: 'task-elev-2',
        title: 'Réserver un lot de fanes d’arachide ou de niébé',
        description:
          'Anticipez les besoins alimentaires de la saison sèche dans votre commune.',
        statusLabel: 'Fourrage',
        priority: 'normale',
        to: '/marketplace?categorie=fourrage',
        actionLabel: 'Parcourir le fourrage',
      },
      {
        id: 'task-elev-3',
        title: 'Préciser l’état du fumier avant mise en vente',
        description:
          'Rappel : distinguer strictement fumier brut et fumier composté lors de la publication.',
        statusLabel: 'Bonne pratique',
        priority: 'normale',
        to: '/app/annonces/nouvelle',
        actionLabel: 'Publier un lot (Lot 4)',
      },
    ],
    recentActivities: [
      {
        id: 'act-elev-1',
        title: 'Lot suivi · Fumier bovin composté (sacs 50 kg)',
        meta: 'Allada (Atlantique) · 42 sacs en stock',
        amountXof: 3500,
        statusLabel: 'Vérifié (démo)',
        to: '/marketplace/lot-comp-002',
      },
      {
        id: 'act-elev-2',
        title: 'Rappel carnet sanitaire privé · Lot ovins #02',
        meta: 'Visible uniquement par votre compte (module complet au Lot 5)',
        statusLabel: 'Privé (démo)',
        to: '/app/cheptel',
      },
    ],
    isDemoFixture: true,
  },
  veterinaire: {
    role: 'veterinaire',
    roleLabel: 'Espace Vétérinaire',
    headline: 'Gérez vos disponibilités et vos interventions terrain',
    summary:
      'Votre profil professionnel est en aperçu de démonstration. L’agenda et les consultations cliniques privées seront livrés au Lot 5.',
    metrics: [
      {
        id: 'vet-statut',
        label: 'Statut professionnel',
        valueText: 'Vérifié (démo)',
        helperText: 'Justificatifs simulés',
        tone: 'primary',
      },
      {
        id: 'vet-zone',
        label: 'Commune principale',
        valueText: 'Bohicon',
        helperText: 'Zou · Interventions terrain',
        tone: 'neutral',
      },
      {
        id: 'vet-module',
        label: 'Module agenda & soins',
        valueText: 'Lot 5',
        helperText: 'Confidentialité clinique garantie',
        tone: 'ochre',
      },
    ],
    priorityTasks: [
      {
        id: 'task-vet-1',
        title: 'Vérifier les informations publiques de votre profil',
        description: 'Commune, rayon d’intervention et préférences de contact.',
        statusLabel: 'Profil',
        priority: 'normale',
        to: '/app/profil',
        actionLabel: 'Mettre à jour le profil',
      },
      {
        id: 'task-vet-2',
        title: 'Découvrir la feuille de route de l’espace consultations',
        description: 'Gestion des créneaux, demandes et comptes rendus autorisés au Lot 5.',
        statusLabel: 'Lot 5',
        priority: 'normale',
        to: '/app/pro/consultations',
        actionLabel: 'Voir le module prévu',
      },
    ],
    recentActivities: [
      {
        id: 'act-vet-1',
        title: 'Profil visible dans l’aperçu annuaire accueil',
        meta: 'Dr. Nadège H. (Profil démo) · Bohicon',
        statusLabel: 'Actif (démo)',
        to: '/veterinaires',
      },
    ],
    isDemoFixture: true,
  },
  transporteur: {
    role: 'transporteur',
    roleLabel: 'Espace Transporteur',
    headline: 'Préparez vos zones de desserte et vos véhicules ruraux',
    summary:
      'Le module devis, missions et preuves de livraison sera déployé au Lot 6. Configurez déjà votre profil et vos communes.',
    metrics: [
      {
        id: 'trans-statut',
        label: 'Vérification véhicule',
        valueText: 'En attente',
        helperText: 'Validation documentaire au Lot 6',
        tone: 'ochre',
      },
      {
        id: 'trans-zone',
        label: 'Zone pilote',
        valueText: '3 dép.',
        helperText: 'Atlantique, Zou, Collines',
        tone: 'primary',
      },
      {
        id: 'trans-module',
        label: 'Missions & devis',
        valueText: 'Lot 6',
        helperText: 'Adresse textuelle sans GPS obligatoire',
        tone: 'neutral',
      },
    ],
    priorityTasks: [
      {
        id: 'task-trans-1',
        title: 'Compléter votre commune et vos préférences de contact',
        description: 'Assurez la cohérence de votre fiche profil de démonstration.',
        statusLabel: 'Profil',
        priority: 'normale',
        to: '/app/profil',
        actionLabel: 'Ouvrir le profil',
      },
    ],
    recentActivities: [],
    isDemoFixture: true,
  },
  relais: {
    role: 'relais',
    roleLabel: 'Espace Agent relais',
    headline: 'Accompagnement terrain sous mandat explicite',
    summary:
      'Les outils de mandat tracé pour accompagner les producteurs seront déployés dans les lots suivants.',
    metrics: [
      {
        id: 'relais-statut',
        label: 'Mandat explicite',
        valueText: 'Requis',
        helperText: 'Toutes les actions sont tracées',
        tone: 'primary',
      },
    ],
    priorityTasks: [
      {
        id: 'task-relais-1',
        title: 'Consulter votre profil agent relais',
        description: 'Vérifiez votre zone pilote d’intervention.',
        statusLabel: 'Profil',
        priority: 'normale',
        to: '/app/profil',
        actionLabel: 'Ouvrir le profil',
      },
    ],
    recentActivities: [],
    isDemoFixture: true,
  },
  admin: {
    role: 'admin',
    roleLabel: 'Administration',
    headline: 'Supervision et modération (Lot 7)',
    summary:
      'Les écrans complets de modération, validation professionnelle et litiges seront livrés au Lot 7.',
    metrics: [
      {
        id: 'admin-lot',
        label: 'Module administration',
        valueText: 'Lot 7',
        helperText: 'Sans accès global aux dossiers cliniques',
        tone: 'primary',
      },
    ],
    priorityTasks: [
      {
        id: 'task-admin-1',
        title: 'Consulter la feuille de route d’administration',
        description: 'Vérification pro, modération et journaux d’audit fictifs.',
        statusLabel: 'Lot 7',
        priority: 'normale',
        to: '/admin',
        actionLabel: 'Ouvrir l’aperçu admin',
      },
    ],
    recentActivities: [],
    isDemoFixture: true,
  },
};
