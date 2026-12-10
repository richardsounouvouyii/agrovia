# Agrovia — Cahier des charges frontend v1.0

## 1. Contexte et objectifs
Source métier: DOCUMENT DE PRO.docx, projet AEV-Connect Bénin, sections 2 à 6. Trois piliers: bourse aux fourrages/résidus agricoles, marché du fumier, santé animale. Zone pilote Atlantique, Zou, Collines. Objectifs annuels du projet: 1 500 utilisateurs actifs et 5 000 transactions. Agrovia est un nom de travail, à vérifier juridiquement. Le choix React responsive remplace pour cette phase l'application Android initialement envisagée. USSD, serveur vocal et langues locales sont des évolutions, pas des fonctionnalités à simuler comme opérationnelles.

## 2. Profils et droits (interface)
| Profil | Actions principales |
|---|---|
| Visiteur | Consulter accueil, catalogue, annonces et annuaire public; s'inscrire |
| Agriculteur | Publier fourrage/résidus, acheter fumier, gérer ventes, achats et messages |
| Éleveur | Acheter fourrage, vendre fumier, demander soins, gérer animaux et carnet sanitaire |
| Vétérinaire | Profil et justificatifs, disponibilités, rendez-vous, demandes, dossiers autorisés |
| Transporteur | Véhicules, zones, devis, missions, preuve de livraison |
| Agent relais | Accompagner un utilisateur avec mandat explicite et actions tracées |
| Administrateur | Modération, vérification professionnelle, supervision financière, litiges, configuration |
Un compte peut cumuler agriculteur et éleveur; changement d'espace sans seconde inscription. Les autres rôles sont accordés après validation selon les règles métier. L'agent relais et le détail des écrans de transport sont des propositions d'implémentation. Les permissions réelles seront imposées par FastAPI.

## 3. Design system
- Marque: Agrovia; slogan provisoire « Relier les acteurs. Valoriser les ressources. »
- Couleurs: primaire #216447, hover #164A35, surface verte #EAF3ED, blanc #FFFFFF, fond #F6F8F7, texte #18251E, texte secondaire #66736C, bordure #DDE5DF, ocre #B78135 (accent décoratif, pas de petit texte sur blanc sans contrôle de contraste). Erreur #B42318, succès #216447. États distingués aussi par texte/icône.
- Titres Plus Jakarta Sans variable, 600–800; textes DM Sans variable, 400–600. H1 desktop 44–52 px, mobile 30–34; H2 28–36/24–28; H3 20–24; corps 16, secondaire 14, labels 14–16. Interligne corps 1.5–1.7. Utiliser des chiffres tabulaires pour montants. Définir fallbacks sans-serif.
- Grille 4/8 px; conteneur public max 1280 px; marges mobiles 16–20 px; espacements de section 40–80 px; rayons 8–16 px; ombres discrètes. Boutons principaux verts, secondaires contour, liens lisibles. Images de cultures, fourrage, compost, élevage et vétérinaires adaptées au contexte béninois; ne pas assimiler toute agriculture à des images génériques européennes.
- Desktop: header public horizontal; espaces privés avec sidebar et topbar. Mobile: header compact, menu accessible, navigation basse de 4–5 entrées pour les usages fréquents si pertinente; tableaux adaptés en cartes ou scroll local. Aucun texte microscopique. Le mobile n'est pas une version réduite du desktop.
- Formulaires: labels persistants, erreurs au champ, unités explicites (kg, sac, botte, tonne), confirmation des actions irréversibles, champs facultatifs signalés. Format français, FCFA (XOF), dates localisées, téléphone +229 sans supposer un ancien format.

## 4. Carte des pages et comportement attendu
| Route | Contenu et actions |
|---|---|
| / | Accueil: navigation, hero avec recherche, trois services, catégories, annonces récentes, professionnels, fonctionnement, CTA, pied de page |
| /marketplace | Catalogue commun fourrage/fumier, filtres catégorie, commune, prix, quantité, tri, pagination, recherche |
| /marketplace/:id | Galerie, prix/unité, quantité, vendeur, disponibilité, commune, état de validation, commander, contacter, signaler |
| /veterinaires | Annuaire, recherche, commune, spécialité, disponibilité, profils vérifiés; géolocalisation seulement sur consentement |
| /veterinaires/:id | Profil, compétences, statut de vérification, créneaux, demande de rendez-vous |
| /services, /a-propos, /aide | Explication des services, projet, assistance; aucun chiffre inventé présenté comme réel |
| /connexion, /inscription, /verification | Téléphone, OTP simulé, rôle, consentements, localisation, gestion des erreurs; choix de profil |
| /app | Tableau de bord contextuel, tâches à traiter, raccourcis, synthèses |
| /app/annonces | Liste de ses annonces, brouillons, modification, pause, stock, publication |
| /app/annonces/nouvelle | Catégorie, photos, description, quantité, unité, prix, commune, livraison, audio optionnel |
| /app/achats, /app/ventes | Commandes, filtres, détails et suivi d'état; annulation et réclamation selon statut |
| /app/commande/:id | Récapitulatif, quantité, livraison/retrait, total, frais, paiement démo, confirmation de réception |
| /app/finances | Historique, commissions, reversements et remboursements simulés |
| /app/cheptel | Animaux/lots, espèces, effectifs, historique et rappels sanitaires |
| /app/sante | Demandes de soins, symptômes, photos/audio, rendez-vous, historique autorisé |
| /app/pro/agenda | Créneaux et disponibilité vétérinaire |
| /app/pro/consultations | Demandes, acceptation, refus, orientation, compte rendu simulé |
| /app/transport | Devis, missions, véhicules, statuts et confirmation de livraison |
| /app/messages | Conversations autorisées, texte, pièces jointes fictives, signalement |
| /app/notifications | Alertes lues/non lues, préférences |
| /app/profil | Informations, rôles, langue, sécurité, confidentialité |
| /app/assistance | Litiges, aide, suivi des demandes |
| /app/relais | Utilisateurs accompagnés, mandat explicite, historique d'actions |
| /admin | Indicateurs et événements récents |
| /admin/utilisateurs, /admin/professionnels | Recherche, filtres, validation des dossiers, suspension avec motif |
| /admin/annonces, /admin/categories | Modération, validation sanitaire selon produit, catégories et unités |
| /admin/commandes, /admin/paiements | Statuts, rapprochement, litiges et remboursements; lecture ou actions autorisées uniquement |
| /admin/consultations, /admin/transport | Supervision limitée aux informations nécessaires; pas d'accès global aux dossiers cliniques |
| /admin/litiges, /admin/abonnements, /admin/publicites | Gestion des réclamations, plans, campagnes |
| /admin/rapports, /admin/parametres, /admin/audit | Indicateurs, configuration, journaux, permissions |
Les routes futures doivent afficher un état « bientôt disponible » plutôt que des écrans vides. Prévoir 403, 404 et erreur globale.

## 5. Parcours métier
Achat: annonce > quantité > mode de remise > récapitulatif > paiement simulé > confirmation vendeur > préparation > livraison/retrait > réception > reversement simulé > avis. États distincts commande, paiement et livraison. Empêcher les quantités supérieures au stock, les valeurs négatives, les doubles clics et les actions incompatibles. Afficher clairement le prix, l'unité, les frais et le total avant confirmation. Les commissions prévues sont de 4–5%, configurables; utiliser 5% seulement comme fixture. Ne pas promettre un séquestre sans prestataire autorisé. En démo, afficher « Simulation — aucun débit réel ».

Vente: brouillon > publication > modération si requise > disponible > réservé/épuisé/archivé. Fumier brut et composté sont distincts; afficher la preuve de validation si disponible, sinon « non vérifié », sans garantie sanitaire inventée.

Santé animale: recherche du professionnel > demande > orientation/rendez-vous > clôture. Les cas urgents doivent inviter à contacter un professionnel immédiatement; aucune garantie de disponibilité. Pas de diagnostic ni de prescription automatiques. Les actes réservés sont limités aux professionnels habilités. Ne pas afficher les données de santé à des tiers.

Transport: demande > proposition tarifaire > acceptation > enlèvement > livraison > confirmation. La carte n'est pas obligatoire; prévoir une saisie commune/village et une adresse textuelle. Pas de suivi GPS fictif présenté comme temps réel.

## 6. Architecture proposée
```
src/
  app/              # providers, router, config de marque
  assets/           # photos et icones locales
  layouts/          # public, dashboard, admin
  components/ui/    # composants primitifs accessibles
  components/shared/# etats, navigation, formulaires communs
  features/         # auth, marketplace, orders, veterinary, livestock,
                    # transport, messaging, admin, notifications, billing
  lib/              # client HTTP, formatage, validation
  mocks/            # fixtures, handlers MSW
  styles/           # tokens, typographie, styles globaux
  types/            # contrats partages
  main.tsx
public/
docs/
tests/
```
Chaque feature: `pages/`, `components/`, `api/`, `hooks/`, `schemas/`, `types/` selon besoin. Pas de dossiers vides artificiels. TanStack Query pour l'état serveur, état React local pour UI; Context limité aux besoins globaux comme session de démonstration. Alias @/ configuré TypeScript/Vite. DTO typés, validation Zod aux frontières. Client HTTP configurable via VITE_API_BASE_URL et VITE_ENABLE_MOCKS (aucun secret). Définir contrats provisoires `/api/v1/products`, `/orders`, `/veterinarians`, `/appointments`, `/auth`; documenter les écarts lorsque le backend réel sera créé. Utiliser des montants entiers XOF et identifiants opaques.

## 7. Lots et validation
| Lot | Livrables | Validation |
|---|---|---|
| 1 | Setup, tokens, polices, layouts publics, accueil | Vrai chargement polices, navigation responsive, build, lint |
| 2 | Catalogue et fiche produit | Filtres, recherche, stock, états réseau, accessibilité |
| 3 | Auth démo, profils et dashboards agriculteur/éleveur | Multi-rôle, routes protégées, formulaires |
| 4 | Annonces, commandes et paiement simulé | Règles stock, transitions, aucun débit réel |
| 5 | Annuaire vétérinaire, rendez-vous, carnet sanitaire | Confidentialité, erreurs et disponibilité |
| 6 | Transport, messages, notifications | États de livraison, pièces jointes, UX mobile |
| 7 | Administration, modération, litiges | Permissions démo, confirmation actions, audit fictif |
| 8 | Abonnements, publicités, localisation, optimisation | Tests de parcours, accessibilité, documentation |
| Futur | Backend réel, paiement, USSD, voix, PWA | Contrats, autorisations et prestataires validés |

## 8. Qualité et critères d'acceptation
Scripts npm: dev, build, lint, typecheck, test; ajouter test:e2e quand Playwright est configuré. Vitest et Testing Library pour composants et règles métier, Playwright pour parcours principaux. Vérifier viewport mobile/tablette/desktop, navigation clavier, contraste, zoom 200%, connexion lente simulée, erreurs de formulaires, absence de débordements et console sans erreurs bloquantes. Optimiser images, lazy-loading hors hero, routes lourdes en chargement différé. Pas de service worker mettant en cache les réponses privées; éventuelle PWA fera l'objet d'un lot distinct. Les mocks doivent être désactivables et le build de production ne doit pas être présenté comme prêt à traiter des opérations réelles tant que le backend n'est pas intégré.

## 9. Handoff Antigravity vers Cursor
Conserver AGENTS.md à la racine, ce document et PROGRESS.md dans docs/. Committer le code, le lockfile et les documents après validation utilisateur; jamais .env réel. Lorsque Cursor reprend, ouvrir le même dépôt, demander la lecture des trois fichiers, inspecter git status et les scripts, reprendre le premier lot non terminé sans reconstruire le projet. Si une règle IDE spécifique contredit AGENTS.md, signaler avant modification.
