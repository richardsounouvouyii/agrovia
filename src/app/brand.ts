export const BRAND = {
  name: 'Agrovia',
  nameStatus: 'Nom de travail provisoire',
  tagline: 'Relier les acteurs. Valoriser les ressources.',
  description:
    'Plateforme numérique béninoise reliant agriculteurs, éleveurs, vétérinaires et transporteurs pour valoriser les fourrages, le fumier composté et faciliter les soins animaux.',
  pilotDepartments: ['Atlantique', 'Zou', 'Collines'] as const,
  pilotCommunes: [
    { id: 'abomey-calavi', name: 'Abomey-Calavi', department: 'Atlantique' },
    { id: 'allada', name: 'Allada', department: 'Atlantique' },
    { id: 'ouidah', name: 'Ouidah', department: 'Atlantique' },
    { id: 'bohicon', name: 'Bohicon', department: 'Zou' },
    { id: 'abomey', name: 'Abomey', department: 'Zou' },
    { id: 'zogbodomey', name: 'Zogbodomey', department: 'Zou' },
    { id: 'dassa-zoume', name: 'Dassa-Zoumè', department: 'Collines' },
    { id: 'savalou', name: 'Savalou', department: 'Collines' },
    { id: 'glazoue', name: 'Glazoué', department: 'Collines' },
  ] as const,
  projectObjectives: {
    targetUsersAnnual: 1500,
    targetTransactionsAnnual: 5000,
    commissionRateFixturePercent: 5,
  },
  demoDisclaimer:
    'Mode démonstration — Données fictives, aucun paiement réel ni consultation médicale en ligne.',
  supportPhoneDemo: '+229 01 00 00 00 00',
  countryCode: '+229',
  currency: 'XOF' as const,
} as const;

export type PilotDepartment = (typeof BRAND.pilotDepartments)[number];
export type PilotCommune = (typeof BRAND.pilotCommunes)[number];

