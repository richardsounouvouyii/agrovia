# Agrovia — Frontend React responsive

Interface web responsive de la plateforme **Agrovia** *(nom de travail provisoire — programme pilote AEV-Connect Bénin)* reliant agriculteurs, éleveurs, vétérinaires et transporteurs dans les départements pilotes de l'**Atlantique**, du **Zou** et des **Collines**.

> **Avertissement démonstration** : ce dépôt contient exclusivement le frontend React en mode démonstration (données fictives via adaptateur mock typé). Aucun paiement réel, séquestre bancaire ni acte médical n'est traité par cette version. Le futur backend FastAPI sera développé dans un dépôt distinct.

## Documentation de référence
- [AGENTS.md](./AGENTS.md) — Instructions permanentes de développement
- [docs/FRONTEND_SPEC.md](./docs/FRONTEND_SPEC.md) — Cahier des charges frontend v1.0
- [docs/PROGRESS.md](./docs/PROGRESS.md) — Journal d'avancement des lots

## Stack technique
- **React 19** + **TypeScript strict** + **Vite 6**
- **Tailwind CSS v4** (`@tailwindcss/vite`) — palette unie `#216447`
- **Polices variables locales** (`@fontsource-variable/plus-jakarta-sans`, `@fontsource-variable/dm-sans`, aucun CDN externe)
- **React Router 7**, **TanStack Query 5**, **React Hook Form 7**, **Zod 3**, **Lucide React**
- **Vitest** + **Testing Library** + **ESLint**

## Démarrage local

```bash
npm install
npm run dev
```

## Scripts disponibles

| Script | Description |
|---|---|
| `npm run dev` | Démarre le serveur de développement Vite |
| `npm run build` | Vérifie TypeScript (`tsc -b`) et génère le build de production |
| `npm run preview` | Prévisualise le build de production localement |
| `npm run typecheck` | Vérifie les types TypeScript stricts sans émission |
| `npm run lint` | Exécute ESLint sur le dépôt |
| `npm run test` | Lance la suite de tests Vitest |

## Configuration d'environnement
Copier `.env.example` si nécessaire (ne jamais committer de `.env` réel ni aucun secret dans `VITE_*`) :
- `VITE_API_BASE_URL` : URL de base de la future API (`/api/v1` par défaut)
- `VITE_ENABLE_MOCKS` : active ou désactive l'adaptateur mock typé (`true` par défaut)
