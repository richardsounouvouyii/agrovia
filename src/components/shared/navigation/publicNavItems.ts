export interface PublicNavItem {
  label: string;
  to: string;
  end: boolean;
}

export const PUBLIC_NAV_ITEMS: readonly PublicNavItem[] = [
  { label: 'Accueil', to: '/', end: true },
  { label: 'Marché', to: '/marketplace', end: false },
  { label: 'Vétérinaires', to: '/veterinaires', end: false },
  { label: 'Services', to: '/services', end: false },
  { label: 'À propos', to: '/a-propos', end: false },
  { label: 'Aide', to: '/aide', end: false },
] as const;

