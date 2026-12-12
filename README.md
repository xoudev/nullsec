# NULLSEC

> **Securing what others overlook.**

**NULLSEC** est le portfolio personnel de [Jordan Turnaco](https://nullsec.fr), ingénieur sécurité / DevSecOps en devenir, alternant SMSI et PMO ISO 27001 chez Arvato, et étudiant en Mastère Expert Cybersécurité à Guardia Cybersecurity School. Le site présente un profil centré sur l'ingénierie sécurité, le DevSecOps (IaC cloud, durcissement conteneurs, CI/CD, secrets éphémères, AppSec), la sécurité réseau et la gouvernance SMSI / ISO 27001.

Ce n'est pas un CV posé sur une page. C'est une interface éditoriale pensée comme un dossier de terrain : les expériences sont contextualisées, les projets sont reliés à leurs schémas d'architecture et à leur code source, les compétences pointent vers des preuves concrètes et chaque note technique expose autant les arbitrages que les limites assumées.

[Voir le portfolio](https://nullsec.fr) · [Profil GitHub](https://github.com/xoudev) · [Profil LinkedIn](https://www.linkedin.com/in/jordan-turnaco)

---

## Ce que c'est

NULLSEC rassemble en un seul endroit :

- un parcours orienté **ingénierie sécurité / DevSecOps** appuyé sur une pratique réelle en **SMSI et PMO ISO 27001** (4 sites, plus de 300 collaborateurs) ;
- un **showcase éditorial plein écran** de 9 dossiers techniques (DevSecOps, cloud Azure, AppSec, architecture Zero Trust, GRC, homelab, audit matériel), chacun muni de son étude de cas et de schémas d'architecture interactifs ;
- 5 **dépêches techniques** ancrées dans les projets réels (OIDC GitHub vers Entra ID sans secret, durcissement conteneur Vault/Chainguard/seccomp et transition Kubernetes, PMO ISO 27001 terrain, CSNA Stormshield, posture Zero Trust) ;
- un suivi transparent des **habilitations et certifications** : CSNA obtenue (mars 2026, 80 %) et trajectoire ciblée **AZ-104**, **SC-500** et **CKA** ;
- un **CV bilingue d'une page A4** généré en Typst depuis les mêmes données typées que le site ;
- des documents PDF consultables dans un lecteur interne dédié ;
- une expérience complète en **français** (`/fr`) et en **anglais** (`/en`).

## Les sections du portfolio

La page d'accueil est organisée en chapitres plein écran avec navigation clavier, palette de commandes (`⌘K`) et rail de progression :

| Section | Rôle |
|---|---|
| **Entry Gate** | Écran d'entrée quotidien 50/50 (avec ou sans son) et transition GSAP chorégraphiée vers le hero. |
| **01 · Identity** | Positionnement ingénieur sécurité / DevSecOps, matrice WebGL Flip-Dot interactive (OGL) et scan périmétrique. |
| **02 · Key figures & Experience** | Repères clés et frise chronologique animée au scroll (Arvato PMO ISO 27001, AaliaTech, Minkey). |
| **03 · Fieldwork** | Showcase éditorial 100svh des 9 projets sécurité/DevSecOps avec schémas animés et liens directs vers les dossiers. |
| **04 · Toolkit** | Compétences regroupées par domaines (DevSecOps, Cloud/IaC, Infrastructure, AppSec, GRC, Kubernetes en montée) reliées aux preuves. |
| **05 · Clearance** | Certificat CSNA vérifiable (PDF intégré) et feuille de route AZ-104, SC-500, CKA avec radar de couverture. |
| **06 · About** | Fiche synthétique : formation (Guardia, EPSI), langues et trajectoire vers sept. 2028. |
| **07 · Dispatches** | 5 notes techniques et retours de terrain classés par domaine (`CLOUD · IAC · OIDC`, `DEVSECOPS · CONTENEURS`, `PMO · ISO 27001`, `RÉSEAU · CSNA`, `ARCHITECTURE · ZERO TRUST`). |
| **08 · Off duty** | Centres d'intérêt présentés via une lunette optique interactive. |
| **09 · Handshake** | Terminal de contact, clé PGP publique et liens vers GitHub, LinkedIn et CV PDF. |

## Projets phares

Les contenus de `content/work.ts` alimentent à la fois la vitrine, les études de cas, les schémas d'architecture interactifs (`content/architecture.ts`) et le CV compilé.

### Hardened Flask App

Lab DevSecOps open-source centré sur la chaîne de sécurité autour d'une API Flask : identifiants PostgreSQL dynamiques (TTL 1 h, `SELECT` uniquement) délivrés à chaque requête par HashiCorp Vault, conteneur multi-stage Chainguard non-root (UID 65532) épinglé par digest SHA-256, `read_only`, `cap_drop: ALL`, profil seccomp custom, trois réseaux Docker isolés et pipeline CI en 5 jobs (Gitleaks, Hadolint, Trivy, Ruff, Pytest, Semgrep, intégration Compose et OWASP ZAP DAST) avec exceptions `.trivyignore` datées.

### Hardened Azure Infrastructure

Zone d'atterrissage Azure écrite en Terraform 1.17 et livrée via un pipeline GitHub Actions durci : fédération OIDC vers Entra ID (zéro secret statique, vérifié par suppression du secret client), state distant authentifié par Entra ID (`use_azuread_auth`), PostgreSQL Flexible Server 16 privé sans IP publique derrière DNS privé, Key Vault en refus par défaut et séparation stricte entre runner GitHub jetable (contrôles statiques + Trivy) et runner VPS dédié (plan/apply).

### HUNE & TORON

- **HUNE** : spécification d'un RMM sécurisé dès la conception face au scénario Kaseya VSA (double signature Ed25519 hors ligne via clé matérielle, enrôlement mTLS `step-ca`, accès distant gRPC sortant sans port entrant, séparation des rôles).
- **TORON** : plateforme de conformité multi-référentiels (ISO 27001, NIS2, RGPD) conçue autour d'un modèle « prouver une fois, couvrir tout » et d'une isolation multi-tenant par PostgreSQL RLS.

Le portfolio couvre également **CyberLearn** (plateforme d'apprentissage sécurité full-stack avec autorisation PostgreSQL RLS), un dossier **Architecture Zero Trust** (EBIOS RM, 11 VLANs en refus par défaut, AD hybride en tiering, Wazuh XDR), un **audit cryptographique embarqué STM32**, un **homelab Proxmox VE** et une étude **GRC spatiale**.

## Stack technique

### Application et rendu

- **Next.js 16.4** (App Router, Server Components, génération statique complète des routes localisées, sitemap, robots, RSS et Open Graph) ;
- **React 19** et **TypeScript 5.9** ;
- **Tailwind CSS v4** et CSS natif pour le système de tokens, les transitions et les grilles ;
- **OGL** pour la matrice GPU WebGL2/WebGL1 Flip-Dot interactive du hero (ping-pong FBO, traînée cinétique, vague synchronisée au scroll, repli gracieux hors WebGL) ;
- **ESLint 9** avec `eslint-config-next`.

### Motion et navigation

- **GSAP 3.15** (`ScrollTrigger`) et **Lenis 1.3** synchronisés sur un unique ticker ;
- **EntryGate** quotidien (stocké dans `localStorage` par date locale, rejouable via `?intro=1` ou `⌘K`) permettant de choisir l'expérience avec ou sans son avant une transition en trois temps vers le hero ;
- **ScrollChoreography** : snap contrôlé par chapitre sur les sections plein écran (`100svh`), défilement libre dans les sections longues et rail de frise chronologique synchronisé au scroll ;
- **Floating Corner HUD**, rail de chapitres, tiroir d'index latéral et **Command Palette (`⌘K`)** sans barre de navigation encombrante ;
- curseur micro-cubes sur mesure avec inversion automatique sur surface orange, synthèse audio Web Audio optionnelle, pause hors écran et respect complet de `prefers-reduced-motion`.

### Données, CV et CI/CD

- `profile.ts` et `content/*.ts` comme sources uniques typées (`{ en, fr }`) alimentant le site, le flux RSS (`/feed.xml`) et les CV ;
- `scripts/build-cv.mjs` + `cv/cv.typ` compilant les CV FR (`/cv.pdf`) et EN (`/cv-en.pdf`) en **Typst** sur strictement 1 page A4 ;
- pipeline **GitHub Actions** (`.github/workflows/ci.yml`) durci : `permissions: contents: read`, actions tierces épinglées par SHA complet de commit, scan de secrets **Gitleaks**, `npm audit --omit=dev --audit-level=high`, lint et build de production.

## Architecture du dépôt

```text
app/
├── [locale]/                 Pages localisées /en et /fr
│   ├── page.tsx              Portfolio principal
│   ├── work/ & work/[slug]/  Archive et études de cas + schémas interactifs
│   ├── dispatches/           Archive et articles techniques
│   └── docs/[doc]/           Lecteur PDF interne (CV, CSNA, spécifications)
├── feed.xml/                 Flux RSS 2.0 généré depuis content/dispatches.ts
└── opengraph-image.tsx       Cartes Open Graph dynamiques

components/
├── sections/                 Chapitres éditoriaux (Identity à Handshake)
├── EntryGate.tsx             Porte d'entrée quotidienne 50/50 + choix audio
├── HeroFluidCanvas.tsx       Matrice GPU Flip-Dot interactive (OGL WebGL)
├── DossierGrid.tsx           Showcase éditorial 100svh (index + scène animée)
├── ArchitectureDiagram.tsx   Schémas d'architecture interactifs liés à GitHub
├── CommandPalette.tsx        Palette de commandes globale (⌘K)
├── ScrollChoreography.tsx    Snap par chapitre et animations ScrollTrigger
└── ScanHUD.tsx               HUD d'angle, rail de chapitres et tiroir d'index

content/                      Données typées (work, dispatches, toolkit, clearances, architecture)
lib/                          i18n, SEO, dossiers, GSAP, documents, audio
cv/                           Template Typst, données JSON générées et polices
docs/                         Documentation opérationnelle (OPS.md)
scripts/                      Compilation des CV Typst (build-cv.mjs)
```

## Développement local

```bash
npm ci
npm run dev
```

Pour vérifier avant une PR (identique à la CI) :

```bash
npm audit --omit=dev --audit-level=high
npm run lint
npm run build
```

## Direction visuelle

La direction artistique complète et les seuils de contraste WCAG AA sont documentés dans [`DESIGN.md`](./DESIGN.md). Palette stricte de quatre couleurs sans dégradés, coins à `0px` :

| Token | Valeur | Usage |
|---|---|---|
| `--color-void` | `#0F0F12` | Fond sombre principal et encre sur surface claire |
| `--color-bone` | `#F2EFE8` | Texte principal et chapitres inversés |
| `--color-blood` | `#FF6B1A` | Accent unique (signaux, focus, états actifs, CTA) |
| `--color-ash` | `#8A8A8A` | Métadonnées et texte secondaire |

Typographie : **Instrument Serif** (titres éditoriaux), **Inter** (texte courant) et **JetBrains Mono** (indices, commandes, tags et télémétrie).

## Licence

Projet personnel. Tous droits réservés.
