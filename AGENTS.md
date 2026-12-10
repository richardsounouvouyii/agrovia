# Agrovia — Instructions permanentes pour les agents de développement

## Mission et périmètre
Agrovia (nom provisoire) est une plateforme web responsive béninoise reliant agriculteurs, éleveurs et vétérinaires. Elle valorise les résidus agricoles et le fumier, facilite les soins animaux et peut organiser le transport. Le présent dépôt est exclusivement frontend. Lire `docs/FRONTEND_SPEC.md` et `docs/PROGRESS.md` avant toute modification. Ne pas créer de backend, de Flutter, de base de données réelle ni de paiement réel. Le futur backend FastAPI sera dans un dépôt distinct.

## Règles techniques
- React, TypeScript strict, Vite, React Router, Tailwind CSS, composants accessibles shadcn/ui si utiles, Lucide React, TanStack Query, React Hook Form et Zod. Utiliser npm et un lockfile. Vérifier les versions compatibles avant installation; ne pas mélanger les conventions Tailwind de versions différentes.
- Architecture par fonctionnalités; séparer pages, composants, logique métier, modèles, services et mocks. Éviter les composants monolithiques, `any`, duplication, dépendances superflues et styles inline arbitraires.
- Centraliser la marque et les tokens visuels. Utiliser Plus Jakarta Sans pour les titres et DM Sans pour le texte. Installer les vraies polices via `npm install @fontsource-variable/plus-jakarta-sans @fontsource-variable/dm-sans`, importer les familles dans le point d'entrée et vérifier les noms déclarés par les packages. Ne pas dépendre d'un CDN de polices en production. Vérifier les glyphes français et langues locales avant extension.
- Concevoir mobile-first; tester 360, 390, 768, 1024 et 1440 px. Aucun débordement horizontal; contrôles tactiles de 44 px recommandés; navigation clavier, focus visible, labels et contrastes WCAG AA. Ne pas créer un faux téléphone dans la page.
- Pas de dégradés, de glassmorphism, de surabondance de cartes ou d'animations décoratives. Utiliser des photos agricoles authentiques et autorisées, sans texte incrusté; stocker les assets localement avec provenance. Ne jamais inventer une URL d'image. Prévoir un fallback.
- Toute action affichée doit fonctionner en mode démonstration ou être explicitement indisponible avec explication. Prévoir états loading, vide, erreur, succès, désactivé et confirmation des actions sensibles. Pas de faux succès de paiement ni de fausse consultation médicale.
- Simuler les API avec MSW ou un adaptateur mock typé, pas avec des données dispersées dans les JSX. Centraliser le client HTTP, les DTO et les erreurs. Ne jamais exposer de secrets dans VITE_*; aucune donnée personnelle réelle dans les fixtures. Les gardes frontend ne remplacent jamais les autorisations serveur.
- Ne pas stocker de jetons réels ni de dossiers sanitaires dans localStorage. En mode démo, utiliser une session fictive clairement identifiée. Ne jamais implémenter de séquestre réel côté client.

## Méthode de travail obligatoire
1. Inspecter le dépôt, les règles, le code existant et PROGRESS.md avant d'agir. Présenter un plan bref et limiter les modifications au lot demandé.
2. Préserver le code fonctionnel, les choix validés et les fichiers utilisateur. Ne pas réinitialiser Git, supprimer massivement des fichiers, déployer, publier, ou installer des outils globaux sans autorisation.
3. Développer un lot cohérent, exécuter lint, typecheck, tests et build; vérifier visuellement les tailles d'écran si le navigateur est disponible. Corriger les problèmes détectés dans le périmètre. Ne pas prétendre avoir testé ce qui ne l'a pas été.
4. Mettre à jour docs/PROGRESS.md: lot, fichiers, commandes et résultats, décisions, limitations, prochain lot. Documenter toute modification d'architecture.
5. Répondre en français, avec résumé, fichiers modifiés, tests réellement effectués, blocages et trois rubriques obligatoires: Recommandations UX/UI, Recommandations techniques, Recommandations sécurité. Classer les recommandations par priorité; ne pas les implémenter hors périmètre sans accord.

## Démarrage
Le premier lot uniquement: fondation React, design system, layout public responsive, page d'accueil et navigation vers les pages à venir (états explicites). Ne pas développer tous les dashboards en une seule passe. Suivre l'ordre de la spécification.
