import {
  Bell,
  Calendar,
  ClipboardList,
  HeartPulse,
  HelpCircle,
  LayoutDashboard,
  MessageSquare,
  Package,
  PlusCircle,
  Shield,
  ShoppingBag,
  Sprout,
  Stethoscope,
  Store,
  Truck,
  User,
  Wallet,
  type LucideIcon,
} from 'lucide-react';
import type { UserRole } from '@/types/auth';

export interface DashboardNavItem {
  label: string;
  shortLabel?: string;
  to: string;
  icon: LucideIcon;
  end?: boolean;
  lotBadge?: string;
}

export function getSidebarNavItems(role: UserRole): DashboardNavItem[] {
  const commonStart: DashboardNavItem[] = [
    { label: 'Tableau de bord', shortLabel: 'Accueil', to: '/app', icon: LayoutDashboard, end: true },
  ];

  const commonEnd: DashboardNavItem[] = [
    { label: 'Messages', to: '/app/messages', icon: MessageSquare },
    { label: 'Notifications', to: '/app/notifications', icon: Bell },
    { label: 'Mon profil', shortLabel: 'Profil', to: '/app/profil', icon: User },
    { label: 'Assistance', to: '/app/assistance', icon: HelpCircle },
  ];

  if (role === 'agriculteur') {
    return [
      ...commonStart,
      { label: 'Mes annonces', shortLabel: 'Annonces', to: '/app/annonces', icon: Package, end: true },
      { label: 'Publier un lot', to: '/app/annonces/nouvelle', icon: PlusCircle },
      { label: 'Mes ventes', shortLabel: 'Ventes', to: '/app/ventes', icon: ClipboardList },
      { label: 'Mes achats', shortLabel: 'Achats', to: '/app/achats', icon: ShoppingBag },
      { label: 'Transport', shortLabel: 'Transport', to: '/app/transport', icon: Truck },
      { label: 'Finances (démo)', to: '/app/finances', icon: Wallet },
      ...commonEnd,
    ];
  }

  if (role === 'eleveur') {
    return [
      ...commonStart,
      { label: 'Acheter du fourrage', shortLabel: 'Marché', to: '/marketplace?categorie=fourrage', icon: Store },
      { label: 'Annonces fumier', shortLabel: 'Annonces', to: '/app/annonces', icon: Sprout },
      { label: 'Achats & ventes', shortLabel: 'Commandes', to: '/app/achats', icon: ShoppingBag },
      { label: 'Transport', shortLabel: 'Transport', to: '/app/transport', icon: Truck },
      { label: 'Finances (démo)', to: '/app/finances', icon: Wallet },
      { label: 'Mon cheptel', to: '/app/cheptel', icon: ClipboardList },
      { label: 'Santé animale', shortLabel: 'Santé', to: '/app/sante', icon: HeartPulse },
      ...commonEnd,
    ];
  }

  if (role === 'veterinaire') {
    return [
      ...commonStart,
      { label: 'Mon agenda', shortLabel: 'Agenda', to: '/app/pro/agenda', icon: Calendar },
      { label: 'Consultations', shortLabel: 'Soins', to: '/app/pro/consultations', icon: Stethoscope },
      ...commonEnd,
    ];
  }

  if (role === 'transporteur') {
    return [
      ...commonStart,
      { label: 'Missions & devis', shortLabel: 'Missions', to: '/app/transport', icon: Truck },
      { label: 'Finances (démo)', to: '/app/finances', icon: Wallet },
      ...commonEnd,
    ];
  }

  if (role === 'relais') {
    return [
      ...commonStart,
      { label: 'Accompagnement relais', shortLabel: 'Relais', to: '/app/relais', icon: ClipboardList },
      ...commonEnd,
    ];
  }

  return [
    ...commonStart,
    { label: 'Administration', shortLabel: 'Admin', to: '/admin', icon: Shield, lotBadge: 'Lot 7' },
    ...commonEnd,
  ];
}

export function getMobileBottomNavItems(role: UserRole): DashboardNavItem[] {
  if (role === 'eleveur') {
    return [
      { label: 'Tableau de bord', shortLabel: 'Tableau', to: '/app', icon: LayoutDashboard, end: true },
      { label: 'Marché', shortLabel: 'Marché', to: '/marketplace', icon: Store },
      { label: 'Santé animale', shortLabel: 'Santé', to: '/app/sante', icon: HeartPulse },
      { label: 'Mon profil', shortLabel: 'Profil', to: '/app/profil', icon: User },
    ];
  }

  if (role === 'agriculteur') {
    return [
      { label: 'Tableau de bord', shortLabel: 'Tableau', to: '/app', icon: LayoutDashboard, end: true },
      { label: 'Annonces', shortLabel: 'Annonces', to: '/app/annonces', icon: Package },
      { label: 'Marché', shortLabel: 'Marché', to: '/marketplace', icon: Store },
      { label: 'Mon profil', shortLabel: 'Profil', to: '/app/profil', icon: User },
    ];
  }

  if (role === 'veterinaire') {
    return [
      { label: 'Tableau de bord', shortLabel: 'Tableau', to: '/app', icon: LayoutDashboard, end: true },
      { label: 'Mon agenda', shortLabel: 'Agenda', to: '/app/pro/agenda', icon: Calendar },
      { label: 'Consultations', shortLabel: 'Soins', to: '/app/pro/consultations', icon: Stethoscope },
      { label: 'Mon profil', shortLabel: 'Profil', to: '/app/profil', icon: User },
    ];
  }

  if (role === 'transporteur') {
    return [
      { label: 'Tableau de bord', shortLabel: 'Tableau', to: '/app', icon: LayoutDashboard, end: true },
      { label: 'Missions & devis', shortLabel: 'Transport', to: '/app/transport', icon: Truck },
      { label: 'Messages', shortLabel: 'Messages', to: '/app/messages', icon: MessageSquare },
      { label: 'Mon profil', shortLabel: 'Profil', to: '/app/profil', icon: User },
    ];
  }

  if (role === 'relais') {
    return [
      { label: 'Tableau de bord', shortLabel: 'Tableau', to: '/app', icon: LayoutDashboard, end: true },
      { label: 'Mandats relais', shortLabel: 'Relais', to: '/app/relais', icon: ClipboardList },
      { label: 'Assistance', shortLabel: 'Aide', to: '/app/assistance', icon: HelpCircle },
      { label: 'Mon profil', shortLabel: 'Profil', to: '/app/profil', icon: User },
    ];
  }

  return [
    { label: 'Tableau de bord', shortLabel: 'Tableau', to: '/app', icon: LayoutDashboard, end: true },
    { label: 'Marché', shortLabel: 'Marché', to: '/marketplace', icon: Store },
    { label: 'Messages', shortLabel: 'Messages', to: '/app/messages', icon: MessageSquare },
    { label: 'Mon profil', shortLabel: 'Profil', to: '/app/profil', icon: User },
  ];
}
