# We.Connect — Site officiel

Site de la communauté alumni **We.Connect** (formations Wecode : sécurité numérique, fullstack, data/IA, lead tech) — Abidjan, Côte d’Ivoire.

Stack : **Next.js 15** · **React 19** · **TypeScript** · **Tailwind CSS 4** · **Motion** · **Lenis**

Le site est piloté par le backend Laravel `backend-weconnect` : textes, photos, événements, réalisations, galeries, pages libres et référencement se modifient dans l’admin. Ce dépôt ne contient que le code.

> Brief organisation / design : **[WECONNECT.md](./WECONNECT.md)**

## Démarrer

```bash
npm ci
cp .env.example .env.local   # puis renseigner les valeurs (voir ci-dessous)
npm run dev
```

Ouvrir [http://localhost:3000](http://localhost:3000). Le backend doit tourner et connaître le jeton du site (`FRONT_API_TOKENS`).

## Variables d’environnement

Toutes sont lues **à l’exécution**, sauf `NEXT_PUBLIC_SITE_URL` (figée à la construction). Aucun secret dans une variable `NEXT_PUBLIC_*`.

| Variable | Rôle |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | URL publique du site (liens canoniques, sitemap, Open Graph) |
| `WC_API_URL` | API vue du serveur Next, par exemple `https://admin.exemple.ci/api/v1` ou une adresse interne au réseau Docker |
| `WC_API_TOKEN` | Un des jetons `FRONT_API_TOKENS` du backend (secret) |
| `WC_PUBLIC_API_URL` | API vue du navigateur (formulaires) |
| `WC_MEDIA_ORIGIN` | Origine des médias du backend (images, contrôle des messages de l’éditeur) |
| `WC_ADMIN_ORIGIN` | Origine de l’admin : seule origine autorisée à afficher le site dans un cadre et à lui envoyer des messages (mode édition) |
| `REVALIDATE_SECRET` | Même valeur que `FRONT_REVALIDATE_SECRET` du backend (secret) |
| `PREVIEW_TOKEN_SECRET` | Même valeur que `PREVIEW_TOKEN_SECRET` du backend (secret) |

## Scripts

| Commande | Description |
| --- | --- |
| `npm run dev` | Serveur de développement (Turbopack) |
| `npm run build` | Build de production ; n’appelle jamais l’API (les pages sont rendues à la requête) |
| `npm start` | Servir le build de production |
| `npm run lint` | ESLint |
| `npm run test:unit` | Tests unitaires (régénération, aperçu, pont de l’éditeur, texte riche, médias) |
| `npm run test:edit` | Mode édition contre un build lancé et son backend : couverture des zones annotées sur chaque page et pont avec l’admin dans un cadre (variables `WC_EDIT_*`, voir `tests/edit/coverage.spec.ts`) |
| `npm run test:visual` | Parité visuelle contre les captures de référence (build de production, voir `playwright.config.ts`) |
| `npm run gen:contracts` | Régénère `src/lib/api/schema.d.ts` et `src/lib/edit/registry.gen.ts` depuis `php artisan contracts:export` du backend (`CONTRACTS_DIR`, par défaut `../backend-weconnect/build/contracts`). `-- --check` échoue s’ils ne sont plus à jour |

Les deux fichiers générés ne se modifient jamais à la main.

La CI (`.github/workflows/ci.yml`) lance lint, types, tests unitaires et build à chaque push sur `dev` et sur chaque pull request, sans déployer.

## Contenu et cache

- Chaque lecture de l’API passe par le cache de données de Next, avec les étiquettes du registre et un filet de sécurité d’une heure.
- À chaque publication, le backend appelle `POST /api/revalidate` (requête signée) : la page suivante relit l’API.
- L’éditeur visuel de l’admin charge le site dans un cadre par `/api/draft` (jeton signé, 15 minutes au plus) : le site lit alors le brouillon sans cache, annote les zones modifiables et dialogue avec l’admin par `postMessage`. `/api/draft/disable` quitte l’aperçu.

## Structure

```text
src/
  app/                 # Routes, /api/revalidate, /api/draft
  components/
    layout/            # Header, Footer, SmoothScroll (Lenis), ScrollProgress, Cursor
    motion/            # Primitives d’animation (Reveal, SplitText, ScrollWords, Marquee, Magnetic, Parallax)
    ui/                # Boutons, icônes, logo, NetworkCanvas, PageHero, SectionHeading, CtaBanner, RichText
    edit/              # Mode édition : EditProvider (pont avec l’admin, barre d’aperçu), Editable
    home/ about/ branches/ activities/ events/ actions/ galleries/ join/   # Sections par page
  lib/
    api/               # server.ts (jeton, cache, aperçu), queries.ts, browser.ts, schema.d.ts (généré)
    edit/              # registry.gen.ts (généré), jeton d’aperçu, protocole de l’éditeur
    types/             # Types du contenu, aux noms de l’API
  styles/              # base, layout, components, home, pages
public/                # Icônes, image de partage par défaut (secours)
```

## Déployer

L’image Docker est construite par GitHub Actions sans accès au backend (`Dockerfile`, `.github/workflows/deploy.yml`), puis lancée avec les variables ci-dessus. L’hébergeur ne doit ajouter aucun en-tête `X-Frame-Options` : le site pose lui-même `Content-Security-Policy: frame-ancestors` pour l’admin.

## Charte

- Bleu `#044E8F` · Orange `#F39200`
- Polices : Syne (display) + Figtree (body)
- Motif réseau animé (réagit à la souris) dans les heros et le CTA
- Logo officiel (source) : `src/assets/images/brand/logo-officiel-weconnect.jpg` ; le logo du site est le SVG de `BrandMark`, ou celui téléversé dans l’admin
