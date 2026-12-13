import type { Localized } from "@/lib/i18n";

export type WorkFact = {
  label: Localized<string>;
  value: Localized<string>;
};

export type WorkCategory = "devsecops" | "appsec" | "grc";

export type WorkItem = {
  slug: string;
  index: string;
  category: WorkCategory;
  // "side" projects (creative engineering) render after the core security work.
  tier?: "core" | "side";
  title: Localized<string>;
  year: string;
  tags: string[];
  excerpt: Localized<string>;
  meta: {
    title: Localized<string>;
    description: Localized<string>;
  };
  facts: WorkFact[];
  body: Localized<string[]>;
  image?: string;
  ownMark?: boolean;
  video?:
    | {
        sources: { src: string; type: string }[];
        poster: string;
        caption: Localized<string>;
        audio?: boolean;
      }
    | {
        youtube: string;
        poster?: string;
        caption: Localized<string>;
      };
  liveUrl?: string;
  repoUrl?: string;
  documents?: {
    label: Localized<string>;
    href: string;
    pages: number;
    lang?: "en" | "fr";
    cover?: string;
  }[];
  cv?: {
    order: number;
    name: Localized<string>;
    stack: string[];
    line: Localized<string>;
    link?: string;
  };
};

export const work: WorkItem[] = [
  {
    slug: "hardened-flask-app",
    index: "001",
    category: "devsecops",
    title: { en: "HARDENED FLASK APP", fr: "HARDENED FLASK APP" },
    repoUrl: "https://github.com/xoudev/hardened-flask-app",
    year: "2026",
    tags: ["HashiCorp Vault", "Docker", "Chainguard", "Seccomp", "Trivy", "Semgrep", "OWASP ZAP"],
    cv: {
      name: { en: "Hardened Flask App", fr: "Hardened Flask App" },
      stack: ["HashiCorp Vault", "Chainguard", "OWASP ZAP"],
      order: 1,
      line: {
        en: "DevSecOps lab: dynamic 1h PostgreSQL credentials via Vault, Chainguard digest-pinned non-root container with custom seccomp, and a 5-job SAST/SCA/DAST CI pipeline.",
        fr: "Lab DevSecOps : identifiants PostgreSQL dynamiques (1 h) via Vault, conteneur Chainguard non-root épinglé par digest avec seccomp custom et pipeline CI SAST/SCA/DAST.",
      },
      link: "github.com/xoudev/hardened-flask-app",
    },
    excerpt: {
      en: "A deliberately minimal Flask API surrounded by everything an application needs before production: dynamic PostgreSQL credentials from HashiCorp Vault, a digest-pinned Chainguard container locked down at runtime, and a 5-job CI pipeline scanning secrets, code, dependencies, images, and the live stack.",
      fr: "Une API Flask volontairement minimale, entourée de tout ce qu'une application exige avant la production : identifiants PostgreSQL éphémères délivrés par HashiCorp Vault, conteneur Chainguard épinglé par digest et verrouillé à l'exécution, et pipeline CI en 5 jobs couvrant secrets, code, dépendances, image et DAST.",
    },
    meta: {
      title: { en: "Hardened Flask App, DevSecOps & Vault lab", fr: "Hardened Flask App, lab DevSecOps et Vault" },
      description: {
        en: "Dynamic PostgreSQL credentials via HashiCorp Vault, Chainguard non-root read-only container with custom seccomp, and a blocking SAST/SCA/DAST GitHub Actions CI.",
        fr: "Identifiants PostgreSQL dynamiques via HashiCorp Vault, conteneur Chainguard non-root read-only avec seccomp custom et pipeline CI SAST/SCA/DAST bloquant.",
      },
    },
    facts: [
      { label: { en: "CONTEXT", fr: "CONTEXTE" }, value: { en: "Open-source DevSecOps engineering lab paired with Hardened Azure Infrastructure", fr: "Lab d'ingénierie DevSecOps open-source, pensé en binôme avec Hardened Azure Infrastructure" } },
      { label: { en: "ROLE", fr: "RÔLE" }, value: { en: "Sole author: container hardening, Vault dynamic secrets, AppSec headers, CI/CD security pipeline", fr: "Auteur unique : durcissement conteneur, secrets dynamiques Vault, en-têtes AppSec, pipeline CI/CD" } },
      { label: { en: "DELIVERABLES", fr: "LIVRABLES" }, value: { en: "Multi-stage Chainguard Dockerfile, custom seccomp profile, 3-network Compose stack, 5-job CI (Gitleaks, Hadolint, Trivy, Semgrep, Pytest, OWASP ZAP)", fr: "Dockerfile multi-stage Chainguard, profil seccomp custom, stack Compose 3 réseaux, CI 5 jobs (Gitleaks, Hadolint, Trivy, Semgrep, Pytest, OWASP ZAP)" } },
      { label: { en: "OUTCOME", fr: "RÉSULTAT" }, value: { en: "Zero static DB passwords, every request uses a fresh SELECT-only role (1h TTL), dated .trivyignore exceptions, residual risks documented", fr: "Zéro mot de passe DB statique, chaque appel reçoit un rôle SELECT éphémère (TTL 1 h), exceptions .trivyignore datées et risques résiduels assumés" } },
    ],
    body: {
      en: [
        "Hardened Flask App is small on purpose. The Flask API itself only exposes two routes, because the real deliverable is the security chain wrapped around it. Every API request asks HashiCorp Vault's Database secrets engine for a brand-new PostgreSQL role with a one-hour default TTL and read-only SELECT privileges on a single table. Three consecutive curl calls connect under three different database identities, and no static database password exists in the code, the image, or an environment variable.",
        "Runtime isolation is layered across the image and the Linux kernel boundaries. The multi-stage Dockerfile builds on a Chainguard base pinned by SHA-256 digest (never a mutable tag) using an allowlist .dockerignore and drops into UID 65532. In Docker Compose, the container runs with a read-only root filesystem, tmpfs mounted noexec,nosuid,nodev, cap_drop: ALL, no-new-privileges, cgroups limits (256 MB RAM, 0.5 CPU, 50 PIDs), and a custom seccomp profile blocking sensitive syscalls such as ptrace, reboot, and init_module. Three Docker networks isolate traffic so PostgreSQL and Vault sit on internal networks with no internet egress, while the API binds strictly to 127.0.0.1.",
        "The GitHub Actions workflow runs five chained jobs under contents: read with every third-party action pinned by commit SHA: Gitleaks over the full git history, Hadolint, Trivy config and filesystem scans, Ruff, Pytest, Semgrep SAST, Docker build plus strict Trivy library CVE gating, full Compose integration verification, and an OWASP ZAP baseline DAST scan against the live container. Any Trivy exception in .trivyignore carries a justification and an expiry date so the pipeline fails again when it is time to review.",
        "Real testing caught subtle issues that unit tests alone missed: a duplicate Server header only surfaced at the socket level against a real Werkzeug server, and exception-leak tests assert both that stack traces land in server logs and that no secret string ever reaches an HTTP response. Just as important, the repository documents its accepted lab trade-offs openly (Vault dev mode, root token auth, blocklist seccomp, Werkzeug dev server) alongside the concrete roadmap toward AppRole, Gunicorn, SBOMs, and cosign image signing.",
      ],
      fr: [
        "Hardened Flask App est volontairement minimaliste côté métier. L'API n'expose que deux routes, parce que le vrai livrable est la chaîne de sécurité qui l'encadre. À chaque requête, l'application demande au moteur Database de HashiCorp Vault un nouvel utilisateur PostgreSQL à durée de vie limitée (1 h par défaut, 24 h max) doté uniquement du droit SELECT sur une seule table. Trois appels consécutifs produisent trois identités distinctes, sans aucun mot de passe statique dans le code, dans l'image ni dans une variable d'environnement.",
        "L'isolation runtime empile les garde-fous entre l'image et le noyau Linux. Le Dockerfile multi-stage repose sur une base Chainguard épinglée par digest SHA-256 (jamais un tag mutable), avec un .dockerignore en liste blanche et une exécution en non-root (UID 65532). Côté Docker Compose, le conteneur tourne avec un système de fichiers en lecture seule, un tmpfs en noexec,nosuid,nodev, cap_drop: ALL, no-new-privileges, des limites cgroups (256 Mo, 0,5 CPU, 50 processus) et un profil seccomp personnalisé bloquant ptrace, reboot ou init_module. Trois réseaux Docker cloisonnent les flux : PostgreSQL et Vault vivent sur des réseaux internal sans sortie Internet, et l'API n'écoute que sur 127.0.0.1.",
        "Le pipeline GitHub Actions enchaîne cinq jobs sous permissions contents: read, avec toutes les actions tierces épinglées par SHA de commit : Gitleaks sur tout l'historique git, Hadolint, Trivy config et fs, Ruff, Pytest, Semgrep SAST, build Docker et contrôle Trivy bloquant sur les dépendances Python, démarrage d'intégration complet via Compose, puis scan DAST OWASP ZAP sur l'application en marche. Chaque exception dans .trivyignore porte une justification et une date d'échéance pour forcer sa réévaluation.",
        "Les tests en conditions réelles ont révélé des détails invisibles sur client mocké : un doublon d'en-tête Server n'apparaissait qu'au niveau socket sur un vrai serveur Werkzeug, et deux tests prouvent que les traces d'exception restent dans les journaux sans jamais fuiter dans la réponse HTTP. Enfin, le dépôt documente franchement ses risques acceptés de lab (Vault en mode dev, authentification root token, seccomp en liste de blocage, serveur de développement Flask) avec une feuille de route claire vers AppRole, Gunicorn, SBOM et signature cosign.",
      ],
    },
  },
  {
    slug: "hardened-azure-infrastructure",
    index: "002",
    category: "devsecops",
    title: { en: "HARDENED AZURE INFRA", fr: "INFRA AZURE DURCIE" },
    repoUrl: "https://github.com/xoudev/hardened-azure-infrastructure",
    year: "2026",
    tags: ["Terraform", "Azure", "Entra ID OIDC", "Key Vault", "PostgreSQL", "Trivy", "GitHub Actions"],
    cv: {
      name: { en: "Hardened Azure Infrastructure", fr: "Hardened Azure Infrastructure" },
      stack: ["Terraform", "Azure", "Entra ID OIDC"],
      order: 2,
      line: {
        en: "Terraform 1.17 Azure landing zone delivered via secretless GitHub-to-Entra ID OIDC, Entra-authenticated remote state, private PostgreSQL, Key Vault firewall, and Trivy IaC gating.",
        fr: "Infrastructure Azure en Terraform 1.17 livrée par OIDC GitHub vers Entra ID (zéro secret), state distant Entra ID, PostgreSQL privé, pare-feu Key Vault et gate Trivy.",
      },
      link: "github.com/xoudev/hardened-azure-infrastructure",
    },
    excerpt: {
      en: "Azure infrastructure described in Terraform and shipped through a hardened GitHub Actions pipeline: zero long-lived cloud secrets thanks to Entra ID OIDC federation, private PostgreSQL without a public IP, default-deny Key Vault, and split CI runners.",
      fr: "Infrastructure Azure décrite en Terraform et livrée par un pipeline GitHub Actions durci : zéro secret longue durée grâce à la fédération OIDC vers Entra ID, PostgreSQL sans IP publique, Key Vault en refus par défaut et séparation stricte des runners CI.",
    },
    meta: {
      title: { en: "Hardened Azure Infrastructure, Terraform & OIDC", fr: "Hardened Azure Infrastructure, Terraform et OIDC" },
      description: {
        en: "Terraform 1.17 on Azure with secretless GitHub-to-Entra ID OIDC, private PostgreSQL Flexible Server, default-deny Key Vault, and split CI/CD runners.",
        fr: "Terraform 1.17 sur Azure avec OIDC GitHub vers Entra ID sans secret, PostgreSQL Flexible privé, Key Vault en Deny par défaut et runners CI/CD séparés.",
      },
    },
    facts: [
      { label: { en: "CONTEXT", fr: "CONTEXTE" }, value: { en: "Open-source Cloud Security & IaC lab built to host Hardened Flask App", fr: "Lab open-source Cloud Security et IaC conçu pour héberger Hardened Flask App" } },
      { label: { en: "ROLE", fr: "RÔLE" }, value: { en: "Sole author: Terraform architecture, Entra ID OIDC federation, CI/CD runner hardening", fr: "Auteur unique : architecture Terraform, fédération OIDC Entra ID, durcissement CI/CD" } },
      { label: { en: "DELIVERABLES", fr: "LIVRABLES" }, value: { en: "VNet + NSG + Private DNS, private PostgreSQL Flexible 16, Key Vault, Entra remote state bootstrap, SHA-pinned CI and guarded destroy workflow", fr: "VNet, NSG et DNS privé, PostgreSQL Flexible 16 privé, Key Vault, bootstrap du state Entra ID, CI épinglée par SHA et workflow destroy protégé" } },
      { label: { en: "OUTCOME", fr: "RÉSULTAT" }, value: { en: "Zero static secrets between GitHub and Azure (proven by deleting the client secret); Trivy IaC gate blocks misconfigurations before plan", fr: "Zéro secret statique entre GitHub et Azure (prouvé par la suppression du secret client) ; Trivy bloque toute dérive IaC avant le plan" } },
    ],
    body: {
      en: [
        "Hardened Azure Infrastructure is the cloud counterpart to Hardened Flask App: an Azure landing zone written in Terraform 1.17 with its lockfile committed, designed so security controls sit directly inside the IaC and the delivery pipeline rather than being patched on afterward. The network places workloads behind an explicit Deny-Internet-Inbound NSG rule, delegates a dedicated subnet to PostgreSQL Flexible Server 16 with public_network_access_enabled = false, and resolves the database strictly through an Azure Private DNS zone linked to the VNet.",
        "Identity and secret management eliminate static credentials wherever possible. Terraform stores its remote state in a dedicated Storage Account bootstrapped with TLS 1.2 minimum, disabled public blob access, native locking, and Entra ID authentication (use_azuread_auth) instead of storage keys. Between GitHub Actions and Azure, long-lived service principal secrets are replaced by OIDC federation: each job requests a 5-minute signed JWT whose exact sub claim is matched character-for-character against federated credentials for main and pull requests.",
        "The pipeline treats itself as part of the attack surface. Top-level permissions are empty (permissions: {}), every action is pinned by commit SHA, and runners are split by privilege: static checks (terraform fmt, validate, and blocking Trivy config scans) run on a disposable GitHub-hosted runner with zero cloud access, while plan and apply run on a dedicated self-hosted VPS runner (non-sudo user, no Docker socket, fork PRs excluded) whose static IP is the only address allowed through the Key Vault default-deny firewall. Speculative plans post as an updated compliance table on PRs, plan outputs are scrubbed from disk at job end, and the manual destroy workflow validates confirmation via an environment variable to prevent command injection.",
        "Every lesson was verified by breaking things on purpose: decoding a live JWT revealed GitHub's numeric repo/owner IDs inside sub, and deleting the old client secret proved that ARM_USE_OIDC was actually active rather than silently falling back. The README openly lists the remaining lab trade-offs (access policies before RBAC, database password in encrypted state before Entra managed identity, azurerm v4 migration) as a prioritised engineering backlog.",
      ],
      fr: [
        "Hardened Azure Infrastructure est le versant cloud de Hardened Flask App : une zone d'atterrissage Azure écrite en Terraform 1.17 (avec .terraform.lock.hcl commité), pensée pour intégrer les contrôles directement dans l'IaC et dans le pipeline. Le réseau protège le sous-réseau applicatif par une règle NSG explicite Deny-Internet-Inbound, délègue un sous-réseau dédié à PostgreSQL Flexible Server 16 avec public_network_access_enabled = false et assure la résolution uniquement via une zone DNS privée liée au VNet.",
        "La gestion des identités et des secrets chasse les identifiants statiques. Le state Terraform distant réside sur un Storage Account dédié initialisé en TLS 1.2 minimum, sans accès blob public, avec verrouillage natif et authentification Entra ID (use_azuread_auth) au lieu d'une clé de stockage. Entre GitHub Actions et Azure, aucun secret longue durée n'est stocké : la fédération OIDC délivre un jeton signé de 5 minutes dont le champ sub est vérifié caractère par caractère par Entra ID pour main et les pull requests.",
        "Le pipeline est traité comme une surface d'attaque critique. Le workflow part de permissions: {}, épingle toutes ses actions par SHA de commit et sépare les runners selon le moindre privilège : les contrôles statiques (terraform fmt, validate et Trivy config bloquant) tournent sur un runner GitHub jetable sans aucun accès cloud, tandis que plan et apply tournent sur un runner self-hosted dédié (utilisateur sans sudo ni socket Docker, PR de forks exclues) dont l'IP fixe est la seule autorisée par le pare-feu Deny par défaut du Key Vault. Les plans spéculatifs mettent à jour un unique tableau sur la PR, sont supprimés du disque en fin de job, et le workflow destroy passe la saisie par variable d'environnement pour éviter toute injection.",
        "Chaque mécanisme a été vérifié en conditions réelles : décodage d'un vrai JWT pour constater le format exact du claim sub, puis suppression complète de l'ancien secret client pour prouver que l'OIDC portait réellement l'authentification. Les risques acceptés du lab (access policies avant RBAC, mot de passe généré dans le state chiffré avant identité managée Entra, montée vers azurerm v4) sont documentés sans détour dans une feuille de route priorisée.",
      ],
    },
  },
  {
    slug: "hune",
    index: "003",
    category: "appsec",
    title: { en: "HUNE", fr: "HUNE" },
    image: "/hune.png",
    ownMark: true,
    year: "2026",
    tags: ["RMM", "mTLS", "Ed25519", "gRPC", "Apache Guacamole", "PostgreSQL RLS"],
    documents: [
      {
        label: { en: "Features", fr: "Fonctionnalités" },
        href: "/docs/hune-fonctionnalites.pdf",
        pages: 6,
        lang: "fr",
        cover: "/docs/covers/hune-fonctionnalites.jpg",
      },
    ],
    excerpt: {
      en: "An endpoint-management platform designed around one uncomfortable fact: an RMM is an attack tool that has not been used as one yet. Kaseya proved it in 2021. Hune is built so that a compromised server still cannot push code to the fleet.",
      fr: "Une plateforme de gestion de parc conçue autour d'un constat inconfortable : un RMM est un outil d'attaque qui n'a pas encore servi comme tel. Kaseya l'a prouvé en 2021. Hune est pensé pour qu'un serveur compromis ne puisse toujours pas pousser de code sur le parc.",
    },
    meta: {
      title: { en: "Hune, an RMM secure by design", fr: "Hune, un RMM sécurisé dès la conception" },
      description: {
        en: "Endpoint management designed against the Kaseya scenario: Ed25519 double signing, mTLS, remote access with no inbound port. A student lab project.",
        fr: "Gestion de parc pensée contre le scénario Kaseya : double signature Ed25519, mTLS, accès distant sans aucun port entrant. Projet étudiant mené en labo.",
      },
    },
    facts: [
      { label: { en: "CONTEXT", fr: "CONTEXTE" }, value: { en: "Student project, run in a lab at zero cost", fr: "Projet étudiant, mené en labo, à 0 €" } },
      { label: { en: "ROLE", fr: "RÔLE" }, value: { en: "Product design, security architecture, threat model", fr: "Conception produit, architecture de sécurité, modèle de menace" } },
      { label: { en: "DELIVERABLES", fr: "LIVRABLES" }, value: { en: "Functional specification: some fifty features across 11 domains, a five-role rights matrix, a seven-phase roadmap", fr: "Spécification fonctionnelle : une cinquantaine de fonctionnalités sur 11 domaines, une matrice de droits à cinq rôles, une feuille de route en sept phases" } },
      { label: { en: "STATUS", fr: "STATUT" }, value: { en: "Docker Compose and local VMs on a single tower; remote access only arrives in phase 3", fr: "Docker Compose et VM locales sur une tour ; l'accès distant n'arrive qu'en phase 3" } },
    ],
    body: {
      en: [
        "Hune is an endpoint-management platform (RMM) that brings together three jobs usually split across several tools: monitoring and maintaining machines, helping the people who use them, and proving that the ISMS actually works. What separates it from a classic RMM is that every piece of data an agent reports is used twice: once by the technician who fixes the problem, once by the security officer who has to demonstrate that the fix happened. A deployed patch becomes evidence attached to an ISO 27001 control, exportable to Toron.",
        "The design starts from the threat model rather than the feature list. An RMM is an administration tool that can become an attack tool: in 2021, the Kaseya VSA incident pushed ransomware to the customers of several managed-service providers through their own RMM. Hune is built so that a compromised server cannot push arbitrary code to the fleet. Commands carry two signatures: the API signs the dispatch, but the script itself must have been approved with an offline Ed25519 key through a dedicated CLI and a hardware key, and that signature never transits through the server. The agent checks both before it runs anything. Agents enrol over mTLS through step-ca with a one-time token, with the tenant and the device written into the certificate, so revocation is immediate.",
        "Remote access opens RDP, SSH and VNC sessions without a single inbound port on the endpoint. The agent calls the server, never the other way round: it opens an outbound gRPC stream over mTLS, Apache Guacamole speaks the protocols, and Hune only copies bytes between the two. Around it sits a separation of duties that makes one person insufficient: five roles, and nobody can both approve and execute. The administrator manages people but never acts on endpoints, so introducing new code on the fleet takes at least two people. Remote access itself only arrives in phase three, after signed scripts and the audit log, so the most sensitive function sits on a foundation that has already been proven.",
        "Part of the specification is a list of refusals. Hune will never hide its service, icon or files, disable an antivirus or an EDR, log keystrokes, capture the screen or the webcam without consent, watch a session without warning, extract passwords or cookies, uninstall without a trace, or open a tunnel to a target that is not listed, and it will publish the indicators defenders need to spot its agent. Today it is a student project at zero cost: everything runs in a lab on a single tower, with Docker Compose and local virtual machines.",
      ],
      fr: [
        "Hune est une plateforme de gestion de parc informatique (RMM) qui réunit trois métiers d'ordinaire éclatés entre plusieurs outils : superviser et maintenir les postes, aider leurs utilisateurs, et prouver que le SMSI fonctionne vraiment. Ce qui la distingue d'un RMM classique, c'est que chaque information remontée par un agent sert deux fois : une première pour le technicien qui corrige, une seconde pour le responsable sécurité qui doit démontrer que la correction a eu lieu. Un correctif déployé devient une preuve rattachée à une mesure ISO 27001, exportable vers Toron.",
        "La conception part du modèle de menace, pas de la liste de fonctionnalités. Un RMM est un outil d'administration qui peut devenir un outil d'attaque : en 2021, l'incident Kaseya VSA a propagé un rançongiciel chez les clients de plusieurs infogéreurs, par leur propre RMM. Hune est pensé pour qu'un serveur compromis ne puisse pas pousser de code arbitraire sur le parc. Les commandes portent deux signatures : l'API signe l'envoi, mais le script lui-même doit avoir été approuvé avec une clé Ed25519 hors ligne, via une CLI dédiée et une clé matérielle, et cette signature ne transite jamais par le serveur. L'agent vérifie les deux avant d'exécuter quoi que ce soit. L'enrôlement passe par mTLS auprès de step-ca avec un jeton à usage unique ; le client et l'appareil sont inscrits dans le certificat, et la révocation est immédiate.",
        "L'accès distant ouvre des sessions RDP, SSH et VNC sans qu'aucun port ne soit ouvert sur le poste. C'est l'agent qui appelle le serveur, jamais l'inverse : il ouvre un flux gRPC sortant chiffré en mTLS, Apache Guacamole parle les protocoles, et Hune ne fait que recopier des octets entre les deux. Autour, une séparation des tâches rend une seule personne insuffisante : cinq rôles, et personne ne peut à la fois approuver et exécuter. L'administrateur gère les personnes mais n'agit jamais sur les postes : introduire du code nouveau sur le parc demande donc au moins deux personnes. L'accès distant lui-même n'arrive qu'en phase 3, après les scripts signés et le journal d'audit, pour que la fonction la plus sensible repose sur un socle déjà prouvé.",
        "Une partie de la spécification est une liste de refus. Hune ne se cachera jamais (service, icône ou fichiers), ne désactivera ni antivirus ni EDR, n'enregistrera pas les frappes, ne capturera ni l'écran ni la webcam sans consentement, n'observera pas une session sans prévenir, n'extraira ni mots de passe ni cookies, ne se désinstallera pas sans trace et n'ouvrira pas de tunnel vers une cible non listée ; il publiera en outre les indicateurs qui permettent aux défenseurs de repérer son agent. Aujourd'hui, c'est un projet étudiant à 0 € : tout tourne en labo sur une tour, avec Docker Compose et des machines virtuelles locales.",
      ],
    },
  },
  {
    slug: "cyberlearn",
    index: "004",
    category: "appsec",
    cv: {
      name: { en: "CyberLearn", fr: "CyberLearn" },
      stack: ["Next.js 15", "Supabase", "PostgreSQL RLS"],
      order: 3,
      line: {
        en: "Full-stack cybersecurity learning platform; row-level-security authorisation, gamification, automated video pipeline.",
        fr: "Plateforme full-stack d'apprentissage de la cybersécurité ; autorisation par Row-Level Security, gamification, pipeline vidéo automatisé.",
      },
      link: "cyberlearn.fr",
    },
    title: { en: "CYBERLEARN", fr: "CYBERLEARN" },
    image: "/Log_principal_large.png",
    ownMark: true,
    liveUrl: "https://cyberlearn.fr",
    year: "2025",
    tags: ["Turborepo", "Next.js 15", "Supabase", "Prisma", "PostgreSQL RLS", "Remotion"],
    excerpt: {
      en: "The platform I keep coming back to. A full-stack cybersecurity learning environment where the hard part was never writing the lessons: it was making progress feel earned and keeping a multi-tenant database honest about who is allowed to read what.",
      fr: "La plateforme sur laquelle je reviens toujours. Un environnement full-stack d'apprentissage de la cybersécurité où le plus dur n'a jamais été de rédiger les leçons, mais de faire en sorte que la progression se mérite et de tenir une base multi-tenant rigoureuse sur les droits de lecture de chacun.",
    },
    meta: {
      title: { en: "CyberLearn, cybersecurity learning platform", fr: "CyberLearn, apprendre la cybersécurité" },
      description: {
        en: "Full-stack cybersecurity learning platform: PostgreSQL row-level-security authorisation, structured DevSecOps paths and a gamification layer.",
        fr: "Plateforme full-stack d'apprentissage de la cybersécurité : autorisation par Row Level Security PostgreSQL, parcours DevSecOps structurés, gamification.",
      },
    },
    facts: [
      { label: { en: "CONTEXT", fr: "CONTEXTE" }, value: { en: "Personal product, built and run solo", fr: "Produit personnel, conçu et opéré en solo" } },
      { label: { en: "ROLE", fr: "RÔLE" }, value: { en: "Architecture, full-stack development, security model", fr: "Architecture, développement full-stack, modèle de sécurité" } },
      { label: { en: "DELIVERABLES", fr: "LIVRABLES" }, value: { en: "Live platform, PostgreSQL RLS policy set, gamification layer, Remotion video pipeline", fr: "Plateforme en ligne, politiques RLS PostgreSQL, couche de gamification, pipeline vidéo Remotion" } },
      { label: { en: "OUTCOME", fr: "RÉSULTAT" }, value: { en: "Authorisation enforced at row level (fails closed); catalogue maintainable by one person", fr: "Autorisation appliquée au niveau des lignes (se referme en cas de doute) ; catalogue tenable par une seule personne" } },
    ],
    body: {
      en: [
        "CyberLearn is the project everything else orbits. It is a Turborepo monorepo on Next.js 15, with Supabase and Prisma underneath: a French-first platform for learning cybersecurity that is built as a product, not a demo. The interesting engineering was never the lesson content. It was the data model, the authorisation boundary, and the systems that decide what a learner sees and when.",
        "Authorisation is enforced in PostgreSQL through Row-Level Security, not in the application layer. The reasoning is the same one the rest of my work keeps arriving at: the application is not the only thing that can reach the database, so the application cannot be the only thing that enforces access. RLS hardening pushes the trust boundary down to the row, where it survives a compromised API route, a misused service key, or a query written by someone who forgot the tenant check. Getting the policies right, and proving they fail closed, was the part that took longest and mattered most.",
        "On top of that sits a gamification layer: streaks, quests, leagues, cosmetics, and an end-of-period \"wrapped\". The design constraint was to reward consistency without turning learning into a slot machine, using motivation systems that respect the learner's time rather than farming it. The content side runs a video pipeline built on Remotion and ElevenLabs, turning written scripts into narrated lessons, because content production is the real bottleneck for any learning platform and automating it is what makes a catalogue maintainable by one person.",
        "The catalogue itself was reorganised into structured DevOps and DevSecOps tracks, with sequenced paths rather than a flat list of topics. A learning platform is a schema problem disguised as a content problem: the decisions about progression, prerequisites, and how completion unlocks the next thing constrain everything the product can become later. Most of those decisions had to be made once and be correct, because migrating progression logic under live users is a cost that prototype environments never reveal.",
      ],
      fr: [
        "CyberLearn est le projet autour duquel tout le reste gravite. Un monorepo Turborepo sous Next.js 15, adossé à Supabase et Prisma : une plateforme « French-first » pour apprendre la cybersécurité, pensée comme un produit, pas comme une démo. L'ingénierie qui m'a vraiment intéressé n'a jamais résidé dans le contenu des leçons, mais dans le modèle de données, la frontière d'autorisation et tous les mécanismes qui décident de ce qu'un apprenant voit, et à quel moment.",
        "L'autorisation se joue dans PostgreSQL, via la Row-Level Security, et non dans la couche applicative. C'est le même raisonnement qui revient dans tout le reste de mon travail : l'application n'est pas la seule à pouvoir atteindre la base, elle ne peut donc pas être la seule à en faire respecter les accès. Le durcissement RLS fait descendre la frontière de confiance jusqu'à la ligne elle-même, où elle tient bon face à une route d'API compromise, à une clé de service détournée ou à une requête écrite par quelqu'un qui a oublié le filtrage par tenant. Écrire les bonnes politiques, et prouver qu'elles se referment en cas de doute, aura été la tâche la plus longue et la plus déterminante.",
        "Par-dessus se greffe une couche de gamification : séries, quêtes, ligues, cosmétiques et un « wrapped » de fin de période. Toute la difficulté tenait à récompenser la régularité sans transformer l'apprentissage en machine à sous, avec des ressorts de motivation qui respectent le temps de l'apprenant au lieu de le pressurer. Côté contenu, un pipeline vidéo bâti sur Remotion et ElevenLabs transforme les scripts en leçons narrées, car la production de contenu est le vrai goulet d'étranglement de toute plateforme d'apprentissage : l'automatiser, c'est ce qui rend un catalogue tenable par une seule personne.",
        "Le catalogue, lui, a été réorganisé en parcours DevOps et DevSecOps structurés, des cheminements séquencés plutôt qu'une simple liste de sujets. Une plateforme d'apprentissage est un problème de schéma déguisé en problème de contenu : les choix de progression, de prérequis et de déblocage d'une étape à la suivante conditionnent tout ce que le produit pourra devenir par la suite. La plupart de ces choix devaient être tranchés une bonne fois et tranchés juste, car migrer une logique de progression sous les pieds d'utilisateurs en production a un coût que les environnements de prototype ne laissent jamais soupçonner.",
      ],
    },
  },
  {
    slug: "zero-trust-architecture",
    index: "005",
    category: "devsecops",
    cv: {
      name: { en: "Zero Trust Architecture", fr: "Architecture Zero Trust" },
      stack: ["Stormshield SNS", "Wazuh XDR", "EBIOS RM"],
      order: 4,
      line: {
        en: "Final-year dossier, three-site supply-chain operation: 11-VLAN deny-by-default segmentation, hybrid AD tiering, SIEM and Ansible/PowerShell automation.",
        fr: "Dossier de fin d'études, activité logistique sur trois sites : segmentation 11 VLANs en refus par défaut, AD hybride en tiering, SIEM et automatisation Ansible/PowerShell.",
      },
    },
    title: { en: "ZERO TRUST ARCHITECTURE", fr: "ARCHITECTURE ZERO TRUST" },
    image: "/zero-trust.png",
    year: "2026",
    tags: ["Stormshield SNS", "Proxmox VE", "Wazuh XDR", "EBIOS RM", "ISO 27001", "NIS2"],
    excerpt: {
      en: "A final-year architecture dossier: Zero Trust and defence in depth for a three-site supply-chain operation. The target architecture was never the hard part. Justifying every choice against a risk analysis, a sovereignty constraint and a budget was.",
      fr: "Dossier d'architecture de fin d'études : Zero Trust et défense en profondeur pour une activité logistique sur trois sites. L'architecture cible n'a jamais été le plus dur. Justifier chaque choix face à une analyse de risques, à une contrainte de souveraineté et à un budget, si.",
    },
    meta: {
      title: { en: "Zero Trust: EBIOS RM and segmentation", fr: "Zero Trust : EBIOS RM et segmentation" },
      description: {
        en: "Final-year dossier: EBIOS RM analysis, 11 default-deny VLANs, a tiered hybrid AD and a SIEM baseline for a three-site supply-chain operation.",
        fr: "Dossier de fin d'études : analyse EBIOS RM, 11 VLANs en refus par défaut, AD hybride en tiering et socle SIEM pour une activité logistique sur trois sites.",
      },
    },
    facts: [
      { label: { en: "CONTEXT", fr: "CONTEXTE" }, value: { en: "Final-year dossier (Guardia, RNCP 37680): supply-chain operation, 3 sites, 150 users", fr: "Dossier de fin d'études (Guardia, RNCP 37680) : activité logistique, 3 sites, 150 utilisateurs" } },
      { label: { en: "ROLE", fr: "RÔLE" }, value: { en: "Sole author: risk analysis, target architecture, tooling comparison, costing, documentation", fr: "Auteur unique : analyse de risques, architecture cible, comparatif d'outillage, chiffrage, documentation" } },
      { label: { en: "DELIVERABLES", fr: "LIVRABLES" }, value: { en: "EBIOS RM analysis, 11-VLAN segmentation with deny-by-default flow matrix, hybrid AD tiering design, SIEM and supervision stack, 3 network diagrams, 12-phase roadmap", fr: "Analyse EBIOS RM, segmentation en 11 VLANs avec matrice de flux en refus par défaut, conception AD hybride en tiering, socle SIEM et supervision, 3 schémas réseau, feuille de route en 12 phases" } },
      { label: { en: "OUTCOME", fr: "RÉSULTAT" }, value: { en: "Critical EBIOS RM scenarios brought to an accepted residual level; bottom-up year-one budget; all 10 competencies of the qualification evidenced against concrete design decisions", fr: "Scénarios critiques EBIOS RM ramenés à un niveau résiduel accepté, budget de première année construit poste par poste, et les 10 compétences du titre adossées à des décisions de conception concrètes" } },
    ],
    body: {
      en: [
        "Designing a Zero Trust architecture for an operation that is already running is a different problem from designing for one that does not exist yet. The network in place has credentials, traffic flows and operational dependencies that keep the business alive, and the migration cannot break any of them. The reference frameworks describe the destination with precision. They say very little about how to get there without stopping the warehouses.",
        "So the dossier starts before the architecture. Assets were classified on availability, integrity and confidentiality, then run through a full EBIOS RM analysis across its five workshops, and a threat model expressed in MITRE ATT&CK terms. Only then did tool selection begin, and every choice had to survive a written comparison rather than a preference: a Stormshield NGFW because it carries ANSSI qualification, Proxmox VE for virtualisation, Wazuh for the SIEM, Teleport as the SSH bastion. Sovereignty was a stated selection criterion, not a slogan added at the end.",
        "The target architecture segments the estate into eleven VLANs with a flow matrix built the restrictive way: starting from nothing and opening only what a business function demonstrably needed, rather than preserving what the previous network happened to tolerate. The three sites are joined by a full-mesh IPSec IKEv2 tunnel set with AES-256-GCM and perfect forward secrecy, over dual-carrier links that fail over rather than fail. Identity is a hybrid Active Directory under a 0/1/2 tiering model, with hardened administration workstations, an SSH bastion and MFA on every sensitive path. Compute is a Proxmox cluster per site with distributed storage and high availability; backups follow a 3-2-1 strategy ending in immutable, sovereign-hosted object storage.",
        "Detection and operations were designed with the same discipline: a Wazuh XDR with rules mapped to specific ATT&CK techniques, Grafana and Prometheus for supervision with severity-routed alerting, CIS Benchmark hardening verified with a scanner rather than asserted, and the whole estate mapped against ISO 27001 Annex A and NIS2. Provisioning is automated with PowerShell for the directory and idempotent Ansible playbooks for the infrastructure. The part I would defend hardest is the conclusion: the architecture is largely sovereign but still leans on a US collaboration suite, and the dossier says so plainly, then costs out what removing that dependency would take. An architecture that hides its own trade-offs is not finished.",
      ],
      fr: [
        "Concevoir une architecture Zero Trust pour une activité déjà en marche n'a rien à voir avec le fait de la concevoir pour une organisation qui n'existe pas encore. Le réseau en place a ses identifiants, ses flux et ses dépendances opérationnelles qui font vivre l'entreprise, et la migration ne peut en casser aucun. Les référentiels décrivent la destination avec précision. Ils disent très peu de choses sur la façon d'y arriver sans arrêter les entrepôts.",
        "Le dossier commence donc avant l'architecture. Les actifs ont été classifiés selon la disponibilité, l'intégrité et la confidentialité, puis passés dans une analyse EBIOS RM complète sur ses cinq ateliers, doublée d'un modèle de menaces exprimé en langage MITRE ATT&CK. Le choix des outils n'est venu qu'ensuite, et chaque option devait survivre à un comparatif écrit plutôt qu'à une préférence : un pare-feu Stormshield parce qu'il porte une qualification ANSSI, Proxmox VE pour la virtualisation, Wazuh pour le SIEM, Teleport comme bastion SSH. La souveraineté était un critère de sélection assumé, pas un slogan ajouté à la fin.",
        "L'architecture cible découpe le parc en onze VLANs, avec une matrice de flux construite dans le bon sens : partir de rien et n'ouvrir que ce dont une fonction métier avait réellement besoin, au lieu de reconduire ce que le réseau précédent tolérait. Les trois sites sont reliés par un maillage complet de tunnels IPSec IKEv2 en AES-256-GCM avec confidentialité persistante, sur des liens à double opérateur qui basculent au lieu de tomber. L'identité repose sur un Active Directory hybride sous un modèle de tiering 0/1/2, avec postes d'administration durcis, bastion SSH et MFA sur tous les accès sensibles. Le calcul s'appuie sur un cluster Proxmox par site, en stockage distribué et haute disponibilité ; les sauvegardes suivent une stratégie 3-2-1 qui se termine dans un stockage objet immuable, hébergé en souverain.",
        "La détection et l'exploitation ont été traitées avec la même rigueur : un Wazuh XDR dont les règles sont rattachées à des techniques ATT&CK précises, Grafana et Prometheus pour la supervision avec un alerting routé par criticité, un durcissement CIS vérifié par scanner plutôt qu'affirmé, et l'ensemble cartographié sur l'annexe A d'ISO 27001 et sur NIS2. Le provisionnement est automatisé, en PowerShell pour l'annuaire et en playbooks Ansible idempotents pour l'infrastructure. Ce que je défendrais le plus, c'est la conclusion : l'architecture est largement souveraine mais reste adossée à une suite collaborative américaine, et le dossier le dit franchement, puis chiffre ce que coûterait la suppression de cette dépendance. Une architecture qui masque ses propres arbitrages n'est pas terminée.",
      ],
    },
  },
  {
    slug: "toron",
    index: "006",
    category: "grc",
    title: { en: "TORON", fr: "TORON" },
    image: "/toron.png",
    ownMark: true,
    year: "2026",
    tags: ["PostgreSQL RLS", "Better Auth", "Scaleway", "ISO 27001", "NIS2", "EBIOS RM"],
    documents: [
      {
        label: { en: "Features", fr: "Fonctionnalités" },
        href: "/docs/toron-fonctionnalites.pdf",
        pages: 6,
        lang: "fr",
        cover: "/docs/covers/toron-fonctionnalites.jpg",
      },
    ],
    excerpt: {
      en: "A compliance platform built on one idea: prove it once, cover everything. One internal control is mapped to every requirement it satisfies, across every framework, so a single piece of evidence serves ISO 27001, NIS2 and a customer's security questionnaire at the same time.",
      fr: "Une plateforme de conformité bâtie sur une seule idée : prouvez une fois, couvrez tout. Un contrôle interne est rattaché à toutes les exigences qu'il satisfait, dans tous les référentiels : une même preuve sert à ISO 27001, à NIS2 et au questionnaire sécurité d'un client.",
    },
    meta: {
      title: { en: "Toron, ISO 27001, NIS2 and GDPR compliance", fr: "Toron, conformité ISO 27001, NIS2 et RGPD" },
      description: {
        en: "Compliance platform for SMEs: one piece of evidence covers ISO 27001, NIS2 and the GDPR at once. Business rules, tenant isolation, a phased roadmap.",
        fr: "Plateforme de conformité pour PME et ETI : une même preuve couvre ISO 27001, NIS2 et le RGPD. Règles métier, isolation entre clients, feuille de route.",
      },
    },
    facts: [
      { label: { en: "CONTEXT", fr: "CONTEXTE" }, value: { en: "Personal product in development, for French SMEs and mid-sized companies", fr: "Produit personnel en développement, pour les PME et ETI françaises" } },
      { label: { en: "ROLE", fr: "RÔLE" }, value: { en: "Product design, functional specification, brand, architecture", fr: "Conception produit, spécification fonctionnelle, identité, architecture" } },
      { label: { en: "DELIVERABLES", fr: "LIVRABLES" }, value: { en: "Functional specification: 13 core modules, a 4-module GRC pack and a quality pack; design system; dashboard mock-ups", fr: "Spécification fonctionnelle : 13 modules de socle, un pack GRC de 4 modules et un pack qualité ; système de design ; maquettes du tableau de bord" } },
      { label: { en: "STATUS", fr: "STATUT" }, value: { en: "Five-phase roadmap; the first ships no feature, it proves tenant isolation", fr: "Feuille de route en cinq phases ; la première ne livre aucune fonctionnalité, elle prouve l'isolation entre clients" } },
    ],
    body: {
      en: [
        "Toron is a compliance platform for French SMEs and mid-sized companies. It covers ISO 27001, NIS2 through ANSSI's ReCyF and the GDPR on a single foundation, with ISO 9001 to follow, and it is hosted in the European Union on Scaleway. The whole product rests on one engine: frameworks are loaded as data, and every internal control is linked many-to-many to the requirements it satisfies. Everything else (assessments, risks, the action plan, the evidence vault) hangs off that mapping. Deposit a piece of evidence once and it counts for ISO 27001, for NIS2 and for the customer questionnaire that lands next month.",
        "Most of the design work went into business rules that refuse to let a compliance programme lie to itself. A requirement marked not applicable without a justification is rejected, and N/A never counts towards the score. A risk marked accepted without a signature stays \"acceptance pending\" and surfaces at management review. Lateness is computed, never typed in. A published document is immutable; any change is a new version. An expired piece of evidence flags the requirements it covers without changing their status, because that call belongs to a human. Every figure on a dashboard leads back to the data it came from.",
        "A compliance tool has to pass its own customers' supplier questionnaire, so its trust features are visible to the user, not buried in the code. Every export (Statement of Applicability, risk register, audit report, management-review minutes, incident declaration) is sealed with the SHA-256 fingerprint of the file, and a public page confirms it has not been altered. That seal is an integrity mark, not a qualified eIDAS signature, and the product says so. Tenants are isolated by PostgreSQL row-level security, backed by a test suite that attempts cross-tenant reads and writes with forged identifiers and blocks any merge when one succeeds. The audit log has no delete function.",
        "The roadmap runs in five phases, and none starts before the previous one meets its definition of done. The first ships no visible feature at all: its only job is to prove that a second tenant can read nothing of the first. Just as deliberate is the list of what Toron will never be: a vulnerability scanner, a phishing simulator, a full DPIA tool, a CMDB. Knowing where a product stops is part of the specification.",
      ],
      fr: [
        "Toron est une plateforme de conformité pour les PME et ETI françaises. Elle couvre ISO 27001, NIS2 via le ReCyF de l'ANSSI et le RGPD sur un socle unique, avant ISO 9001, et elle est hébergée dans l'Union européenne, chez Scaleway. Tout le produit repose sur un seul moteur : les référentiels sont chargés comme des données, et chaque contrôle interne est rattaché en n-n aux exigences qu'il satisfait. Le reste (évaluations, risques, plan d'action, coffre de preuves) s'accroche à ce rapprochement. Une preuve déposée une fois compte pour ISO 27001, pour NIS2 et pour le questionnaire client qui arrivera le mois prochain.",
        "L'essentiel de la conception est passé dans des règles métier qui empêchent un programme de conformité de se mentir à lui-même. Une exigence déclarée non applicable sans justification est refusée, et un « non applicable » ne compte jamais dans le score. Un risque « accepté » sans signature reste en « acceptation en attente » et remonte en revue de direction. Le retard est calculé, jamais saisi. Un document publié est immuable : toute modification crée une nouvelle version. Une preuve expirée signale les exigences qu'elle couvre sans changer leur statut, parce que cette décision revient à un humain. Chaque chiffre d'un tableau de bord mène à la donnée qui le produit.",
        "Un outil de conformité doit lui-même passer le questionnaire fournisseur de ses clients : ses garanties sont donc visibles par l'utilisateur, pas enfouies dans le code. Chaque export (déclaration d'applicabilité, registre des risques, rapport d'audit, PV de revue de direction, déclaration d'incident) est scellé avec l'empreinte SHA-256 du fichier, et une page publique confirme qu'il n'a pas été modifié. Ce poinçon est un sceau d'intégrité, pas une signature qualifiée eIDAS, et le produit le dit. Les clients sont isolés par la Row Level Security de PostgreSQL, adossée à une suite de tests qui tente des lectures et des écritures croisées avec des identifiants forgés et bloque toute fusion si l'une d'elles aboutit. Le journal d'audit n'a aucune fonction d'effacement.",
        "La feuille de route avance en cinq phases, et aucune ne démarre avant que la précédente ait rempli sa définition de terminé. La première ne livre aucune fonctionnalité visible : son seul objet est de prouver qu'un second client ne lit rien du premier. Tout aussi délibérée, la liste de ce que Toron ne sera jamais : un scanner de vulnérabilités, un simulateur d'hameçonnage, un outil d'AIPD complète, une CMDB. Savoir où un produit s'arrête fait partie de sa spécification.",
      ],
    },
  },
  {
    slug: "cryptographic-audit",
    index: "007",
    category: "appsec",
    title: { en: "CRYPTOGRAPHIC AUDIT", fr: "AUDIT CRYPTOGRAPHIQUE" },
    image: "/stm32-blue-pill.jpg",
    year: "2025",
    tags: ["Side-Channel", "STM32", "Timing Attack", "Python", "JTAG", "UART"],
    excerpt: {
      en: "Crappy Safe is not a creative name for vulnerable firmware: it is an accurate description. The password check compared characters in sequence and returned failure on the first mismatch. That single design decision turns the authentication routine into a measuring instrument.",
      fr: "« Crappy Safe » n'est pas un nom trouvé pour faire joli sur un firmware vulnérable : c'est une description exacte. La vérification du mot de passe comparait les caractères un à un et s'arrêtait sur un échec dès la première différence. Ce seul choix de conception suffit à transformer la routine d'authentification en instrument de mesure.",
    },
    meta: {
      title: { en: "Cryptographic audit of STM32 firmware", fr: "Audit cryptographique d'un firmware STM32" },
      description: {
        en: "Timing side-channel attack on STM32 firmware: the password recovered through median timing analysis, then fixed with a constant-time comparison.",
        fr: "Attaque temporelle par canal auxiliaire sur un firmware STM32 : mot de passe récupéré par analyse sur médiane, corrigé par comparaison en temps constant.",
      },
    },
    facts: [
      { label: { en: "CONTEXT", fr: "CONTEXTE" }, value: { en: "Hardware security lab: timing side-channel on an STM32 target", fr: "Lab de sécurité matérielle : canal auxiliaire temporel sur cible STM32" } },
      { label: { en: "ROLE", fr: "RÔLE" }, value: { en: "Attack design, instrumentation, measurement methodology, reporting", fr: "Conception de l'attaque, instrumentation, méthodologie de mesure, rédaction" } },
      { label: { en: "DELIVERABLES", fr: "LIVRABLES" }, value: { en: "Python recovery tool, UART/JTAG bring-up, 15-page report, hardening recommendations", fr: "Outil de récupération Python, mise en route UART/JTAG, rapport de 15 pages, recommandations de durcissement" } },
      { label: { en: "OUTCOME", fr: "RÉSULTAT" }, value: { en: "Full password recovery via median-based timing analysis; fix is constant-time comparison", fr: "Récupération complète du mot de passe par analyse temporelle sur médiane ; correctif : comparaison en temps constant" } },
    ],
    body: {
      en: [
        "Crappy Safe is not a creative name for vulnerable firmware: it is an accurate description. The password verification routine compared characters in sequence and returned failure the moment it found a mismatch. That design decision turns the authentication routine into a measuring instrument: query with a wrong first character, get a response in T₁ milliseconds. Query with a correct first character and a wrong second, get T₂ > T₁. The timing difference is the key. The algorithm is never touched; the attack reads what the hardware cannot help broadcasting.",
        "UART handled target communication and JTAG handled flashing, with a fix required up front for the clone chip's JTAG ID, which the toolchain refused to recognise. The measurement strategy was median averaging across repeated queries: median rather than mean, because timing distributions on embedded hardware are not Gaussian. Interrupt service routines and clock jitter produce outliers that skew the mean and flatten the signal below the noise floor. The correct estimator required looking at the actual distribution first. That step is absent from most side-channel tutorials, and skipping it is why naive implementations of the attack fail.",
        "The recovery runs as a loop: for each character position, iterate through the candidate set, send a prefixed query, collect N timing measurements, take the median, identify which candidate takes longest. That candidate is correct. Advance to the next position and repeat. The lab's difficulty levels introduced additional noise and active countermeasure attempts, which required adjusting N and detection thresholds rather than changing the fundamental method. The method is robust because the vulnerability is structural: you cannot make early-exit comparison constant-time by adding noise. The noise affects both candidates equally. The relative ordering survives.",
        "The remediation is constant-time string comparison: three lines of code, available in every standard library. The fifteen-page report in Word and LaTeX documents the full experimental arc: measurements that worked, the ones that required re-collection, and the parameter choices that revealed the underlying physics when they were wrong. The hardening recommendations cover constant-time comparison, authentication rate limiting, nonce-based challenge-response, and watchdog integration against fault injection. Documenting what to fix is only useful if the report also explains why the intuitive implementation was wrong, otherwise the next developer makes the same choice for the same reason.",
      ],
      fr: [
        "« Crappy Safe » n'est pas un nom trouvé pour faire joli sur un firmware vulnérable : c'est une description exacte. La routine de vérification du mot de passe comparait les caractères un à un et renvoyait un échec à l'instant précis où elle tombait sur une différence. Ce choix de conception transforme la routine d'authentification en instrument de mesure : interrogez-la avec un premier caractère faux, vous obtenez une réponse en T₁ millisecondes ; avec un premier caractère bon et un deuxième faux, vous obtenez T₂ > T₁. C'est l'écart de temps qui livre la clé. L'algorithme n'est jamais entamé : l'attaque se contente de lire ce que le matériel ne peut s'empêcher d'émettre.",
        "UART pour dialoguer avec la cible, JTAG pour le flashage, avec un correctif nécessaire dès le départ sur l'identifiant JTAG de la puce clonée, que la chaîne d'outils refusait de reconnaître. La mesure s'appuyait sur la médiane de requêtes répétées : la médiane et non la moyenne, car les distributions temporelles sur du matériel embarqué n'ont rien de gaussien. Les routines d'interruption et la gigue d'horloge génèrent des valeurs aberrantes qui faussent la moyenne et noient le signal sous le plancher de bruit. Choisir le bon estimateur supposait de regarder d'abord à quoi ressemblait la distribution réelle. Cette étape manque à la plupart des tutoriels sur les canaux auxiliaires, et c'est en la sautant que les implémentations naïves de l'attaque échouent.",
        "La récupération tourne en boucle : pour chaque position de caractère, parcourir les candidats possibles, envoyer une requête préfixée, relever N mesures de temps, en prendre la médiane et repérer le candidat le plus lent. C'est le bon. On passe alors à la position suivante et on recommence. Les niveaux de difficulté du lab ajoutaient du bruit et des tentatives de contre-mesures actives, ce qui obligeait à retoucher N et les seuils de détection, mais pas la méthode de fond. Celle-ci tient parce que la vulnérabilité est structurelle : ajouter du bruit ne rend pas une comparaison à sortie anticipée constante en temps. Le bruit pèse autant sur les deux candidats, et l'ordre relatif, lui, demeure.",
        "Le correctif tient en une comparaison de chaînes en temps constant : trois lignes de code, présentes dans n'importe quelle bibliothèque standard. Le rapport de quinze pages, sous Word et LaTeX, retrace tout le parcours expérimental : les mesures concluantes, celles qu'il a fallu refaire, et les choix de paramètres qui ont mis au jour la physique sous-jacente justement quand ils étaient mauvais. Les recommandations de durcissement couvrent la comparaison en temps constant, la limitation du débit d'authentification, le défi-réponse à base de nonce et l'ajout d'un watchdog contre l'injection de fautes. Dire ce qu'il faut corriger ne sert à rien si le rapport n'explique pas aussi pourquoi l'implémentation intuitive était fausse : sans cela, le développeur suivant referait le même choix pour les mêmes raisons.",
      ],
    },
  },
  {
    slug: "homelab-proxmox",
    index: "008",
    category: "devsecops",
    title: { en: "HOMELAB · PROXMOX", fr: "HOMELAB · PROXMOX" },
    year: "2026",
    tags: ["Proxmox", "Wazuh", "Self-hosted", "Linux", "Networking"],
    excerpt: {
      en: "A small Proxmox homelab on a laptop (Ryzen 7, 16 GB, 512 GB NVMe) running real workloads: game servers for friends, a Wazuh stack, and a provisioning box for testing.",
      fr: "Un petit homelab Proxmox sur un ordinateur portable (Ryzen 7, 16 Go, NVMe de 512 Go) qui fait tourner de vraies charges : des serveurs de jeu pour des amis, une stack Wazuh et une machine de provisionnement pour les tests.",
    },
    meta: {
      title: { en: "Proxmox homelab with Wazuh detection", fr: "Homelab Proxmox et détection Wazuh" },
      description: {
        en: "A Proxmox homelab running real workloads: game servers, a Wazuh detection stack, a provisioning box, segmentation and least privilege.",
        fr: "Homelab Proxmox en fonctionnement continu : serveurs de jeu, stack de détection Wazuh, machine de provisionnement, segmentation et moindre privilège.",
      },
    },
    facts: [
      { label: { en: "CONTEXT", fr: "CONTEXTE" }, value: { en: "Personal infrastructure, running continuously", fr: "Infrastructure personnelle, en fonctionnement continu" } },
      { label: { en: "ROLE", fr: "RÔLE" }, value: { en: "Sole operator: build, segmentation, detection, upkeep", fr: "Opérateur unique : montage, segmentation, détection, maintien" } },
      { label: { en: "DELIVERABLES", fr: "LIVRABLES" }, value: { en: "Proxmox host, game servers via playit.gg tunnel, Wazuh detection stack, provisioning box", fr: "Hôte Proxmox, serveurs de jeu via tunnel playit.gg, stack de détection Wazuh, machine de provisionnement" } },
      { label: { en: "OUTCOME", fr: "RÉSULTAT" }, value: { en: "Live detection engineering against real logs; least privilege and segmentation as muscle memory", fr: "Ingénierie de détection sur de vrais journaux ; moindre privilège et segmentation devenus des réflexes" } },
    ],
    body: {
      en: [
        "The homelab is where the infrastructure and detection skills get rehearsed on something low-stakes and genuinely real. It runs Proxmox on a single laptop (a Ryzen 7 7000-series, 16 GB of RAM, a 512 GB NVMe), deliberately modest, because the constraint is the lesson: you learn more squeezing real services onto limited hardware than you do with headroom to waste.",
        "It hosts a Cobblemon Minecraft server and other game servers for friends, exposed to the internet through a playit.gg tunnel so nothing at home has to be port-forwarded or directly reachable. Alongside the game servers runs a Wazuh stack, so the same box that serves friends is also where I practise detection engineering against real logs, plus a provisioning server used to stand up and tear down test environments on demand.",
        "Running services other people depend on, even for a game, teaches what coursework cannot: uptime, backups, and the immediate cost of a misconfiguration when someone is actually using the thing. It is also where least privilege, segmentation, and zero-trust thinking stop being slides and become muscle memory, applied to a network I own, can break, and have to fix.",
      ],
      fr: [
        "Le homelab, c'est là que mes compétences en infrastructure et en détection se rodent sur quelque chose à faible enjeu, mais bien réel. Il fait tourner Proxmox sur un unique ordinateur portable (un Ryzen 7 série 7000, 16 Go de RAM, un NVMe de 512 Go), volontairement modeste, parce que c'est la contrainte qui instruit : on apprend bien plus à faire tenir de vrais services sur du matériel limité qu'avec de la marge à gaspiller.",
        "Il héberge un serveur Minecraft Cobblemon et d'autres serveurs de jeu pour des amis, exposés sur Internet via un tunnel playit.gg, si bien que rien à la maison n'a besoin d'ouverture de port ni d'accès direct. À côté des serveurs de jeu tourne une stack Wazuh, de sorte que la machine qui rend service aux amis est aussi celle où je m'exerce à l'ingénierie de détection sur de vrais journaux, ainsi qu'un serveur de provisionnement pour monter et démonter des environnements de test à la demande.",
        "Faire tourner des services dont d'autres dépendent, même pour un jeu, vous apprend ce qu'aucun cours ne transmettra jamais : la disponibilité, les sauvegardes et le coût immédiat d'une erreur de configuration quand quelqu'un, là, maintenant, est en train de s'en servir. C'est aussi là que le moindre privilège, la segmentation et la logique Zero Trust cessent d'être des diapositives pour devenir des réflexes, sur un réseau qui m'appartient, que je peux casser et que je dois réparer.",
      ],
    },
  },
  {
    slug: "space-grc-mission",
    index: "009",
    category: "grc",
    title: { en: "SPACE GRC MISSION", fr: "MISSION GRC SPATIALE" },
    image: "/GuardianSpace.png",
    year: "2025",
    tags: ["ISO 27001", "NIS2", "EBIOS RM", "BCP/DRP", "LPM", "Crisis Response"],
    excerpt: {
      en: "Ransomware in a satellite company is not a ransomware problem. It is a question of which systems you can afford to lose, for how long, and what the answer looks like for systems where the answer is not measured in hours.",
      fr: "Un rançongiciel dans une entreprise de satellites n'est pas un problème de rançongiciel. C'est la question de savoir quels systèmes vous pouvez vous permettre de perdre, et pour combien de temps, et ce que devient cette réponse pour les systèmes où elle ne se compte plus en heures.",
    },
    meta: {
      title: { en: "Crisis GRC at a satellite operator", fr: "GRC de crise, opérateur de satellites" },
      description: {
        en: "Crisis simulation at a satellite operator: 4 risk scenarios, BCP and DRP with a 6-hour RTO, a RACI matrix, and ISO 27001, NIS2 and CER applied together.",
        fr: "Simulation de crise chez un opérateur de satellites : 4 scénarios de risque, PCA et PRA avec un RTO de 6 h, matrice RACI, ISO 27001, NIS2 et CER de front.",
      },
    },
    facts: [
      { label: { en: "CONTEXT", fr: "CONTEXTE" }, value: { en: "School crisis simulation (Guardia): satellite operator under ransomware", fr: "Simulation de crise (Guardia) : opérateur de satellites sous rançongiciel" } },
      { label: { en: "ROLE", fr: "RÔLE" }, value: { en: "GRC analyst: risk scenarios, continuity planning, governance redesign", fr: "Analyste GRC : scénarios de risque, plans de continuité, refonte de la gouvernance" } },
      { label: { en: "DELIVERABLES", fr: "LIVRABLES" }, value: { en: "4 risk scenarios, BCP/DRP with a 6-hour RTO on satellite control, RACI matrix, P1-P3 remediation roadmap", fr: "4 scénarios de risque, PCA/PRA avec RTO de 6 h sur le contrôle satellite, matrice RACI, feuille de route P1-P3" } },
      { label: { en: "OUTCOME", fr: "RÉSULTAT" }, value: { en: "ISO 27001 + NIS2 + CER applied jointly; the key finding was the unowned gap between civil and military postures", fr: "ISO 27001, NIS2 et CER appliqués de front ; constat clef : l'écart sans propriétaire entre postures civile et militaire" } },
    ],
    body: {
      en: [
        "Ransomware in a satellite company is not a ransomware problem. It is a question of which systems you can afford to lose, for how long, and what the answer looks like for systems where the answer is not measured in hours. Guardian Space: 800 employees, civil telecommunications satellites, military communications infrastructure, classified and unclassified assets sharing the same organisational context. The phishing campaign that seeded the incident had already succeeded by the time the crisis simulation began. The first task was not containment. It was understanding what was actually at risk.",
        "Four risk scenarios, chosen for their consequence asymmetry. R0 (the operations centre) had good visibility and tractable remediation paths. R2 (on-orbit satellites) introduced a constraint that changes every calculation: you cannot patch hardware in orbit during an active incident. Vulnerabilities in satellite firmware are not temporary exposures; they are facts of the deployment lifetime. R8 (ground-to-space communication links) is where the civil and military environments must intersect, and where French Military Programming Law obligations impose requirements with no civilian equivalent and no flexibility for interpretation. R9 (personnel) was the scenario every stakeholder wanted to discuss last. That instinct is itself a finding.",
        "Three regulatory frameworks applied simultaneously: ISO 27001 for the baseline management system, NIS2 Article 21 for sector-specific incident handling obligations, CER for critical infrastructure protection on the ground segment. The BCP/DRP set a six-hour RTO on satellite control functions: not an aspirational target, but one derived from what a longer outage would mean for active orbital missions. The RACI matrix was built before the remediation roadmap. Roadmaps are straightforward to produce. Accountability matrices are the artefact organisations consistently defer, and deferring them is why roadmaps often have no one responsible for seeing them through.",
        "The Cybersecurity Directorate proposed in the governance redesign reports directly to the C-suite, operates on a PDCA cycle with defined review cadences, and carries explicit ownership of every control domain. The P1/P2/P3 prioritisation was driven by two factors: consequence severity and current control maturity. The finding that ran through all four risk scenarios was the same: Guardian Space had security measures. Each team protected its own assets according to its own threat model. The military operations had one security posture; the civil operations had another. The gap between them had no owner, which made it the most reliable attack surface in the organisation.",
      ],
      fr: [
        "Un rançongiciel dans une entreprise de satellites n'est pas un problème de rançongiciel. C'est la question de savoir quels systèmes vous pouvez vous permettre de perdre, et pour combien de temps, et ce que devient cette réponse pour les systèmes où elle ne se compte plus en heures. Guardian Space : 800 collaborateurs, des satellites de télécommunications civils, une infrastructure de communications militaires, des actifs classifiés et non classifiés cohabitant dans le même contexte organisationnel. Quand la simulation de crise a démarré, la campagne de phishing à l'origine de l'incident avait déjà fait mouche. La première tâche n'était pas de contenir l'attaque, mais de comprendre ce qui était réellement exposé.",
        "Quatre scénarios de risque, retenus pour l'asymétrie de leurs conséquences. R0, le centre des opérations, offrait une bonne visibilité et des pistes de remédiation faciles à suivre. R2, les satellites en orbite, posait une contrainte qui rebat toutes les cartes : on ne corrige pas du matériel en orbite en plein incident. Les vulnérabilités du firmware satellite ne sont pas des expositions passagères, ce sont des données figées pour toute la durée de vie du déploiement. R8, les liaisons de communication sol-espace, est l'endroit où les mondes civil et militaire doivent se rejoindre, et où les obligations de la Loi de Programmation Militaire imposent des exigences sans équivalent civil et sans la moindre latitude d'interprétation. R9, le personnel, était le scénario que chaque partie prenante repoussait en fin de liste. Ce réflexe est, à lui seul, déjà un constat.",
        "Trois cadres réglementaires appliqués de front : ISO 27001 pour le système de management socle, l'article 21 de NIS2 pour les obligations sectorielles de gestion des incidents, et CER pour la protection des infrastructures critiques sur le segment sol. Le PCA/PRA fixait un RTO de six heures sur les fonctions de contrôle satellite : non pas une cible de principe, mais une cible déduite de ce qu'une interruption plus longue impliquerait pour des missions orbitales en cours. La matrice RACI a été dressée avant la feuille de route de remédiation. Produire une feuille de route est facile ; les matrices de responsabilité, elles, sont l'artefact que les organisations repoussent immanquablement, et c'est précisément ce report qui fait qu'une feuille de route se retrouve souvent sans personne pour la mener à terme.",
        "La Direction de la Cybersécurité prévue par la refonte de la gouvernance rend compte directement au comité de direction, fonctionne sur un cycle PDCA aux échéances de revue définies et assume la responsabilité explicite de chaque domaine de contrôle. La priorisation P1/P2/P3 reposait sur deux critères : la gravité des conséquences et la maturité actuelle des contrôles. Le constat qui traversait les quatre scénarios était toujours le même : Guardian Space ne manquait pas de mesures de sécurité. Chaque équipe protégeait ses propres actifs selon son propre modèle de menace. Les opérations militaires avaient leur posture de sécurité, les opérations civiles en avaient une autre. L'écart entre les deux n'avait, lui, aucun responsable attitré, ce qui en faisait la surface d'attaque la plus fiable de toute l'organisation.",
      ],
    },
  },
];

// Display order: core security work first, then side (creative) projects,
// each group by its index. Used by the fieldwork list and detail-page nav so
// they agree.
const tierRank = (w: WorkItem) => (w.tier === "side" ? 1 : 0);
export const orderedWork: WorkItem[] = [...work].sort(
  (a, b) => tierRank(a) - tierRank(b) || a.index.localeCompare(b.index),
);

// Adjacent-project navigation helper used in work/[slug] pages.
export function getAdjacentWork(
  slug: string
): { prev: WorkItem | null; next: WorkItem | null } {
  const idx = orderedWork.findIndex((w) => w.slug === slug);
  return {
    prev: idx > 0 ? orderedWork[idx - 1] : null,
    next: idx < orderedWork.length - 1 ? orderedWork[idx + 1] : null,
  };
}
