import type { Localized } from "@/lib/i18n";

export type ArchNode = {
  id: string;
  x: number; // SVG coordinate in 0..800
  y: number; // SVG coordinate in 0..360
  w: number;
  h: number;
  tag: string; // short mono eyebrow, e.g. "CONTAINER"
  title: string;
  subtitle: Localized<string>;
  role: Localized<string>;
  controls: Localized<string[]>;
  riskMitigated: Localized<string>;
  snippet?: {
    file: string;
    code: string;
  };
  sourceLabel?: string;
  sourceUrl?: string;
};

export type ArchEdge = {
  from: string;
  to: string;
  label: Localized<string>;
  dashed?: boolean;
  route?: "bottom";
};

export type ThreatStep = {
  nodeId: string;
  edgeIndex?: number;
  attack: Localized<string>;
  verdict: Localized<string>;
  detail: Localized<string>;
};

export type ArchDiagram = {
  eyebrow: Localized<string>;
  title: Localized<string>;
  caption: Localized<string>;
  nodes: ArchNode[];
  edges: ArchEdge[];
  threatPath?: {
    label: Localized<string>;
    steps: ThreatStep[];
  };
};

const FLASK_REPO = "https://github.com/xoudev/hardened-flask-app/blob/main";
const AZURE_REPO = "https://github.com/xoudev/hardened-azure-infrastructure/blob/main";

export const architectures: Record<string, ArchDiagram> = {
  "hardened-flask-app": {
    eyebrow: { en: "// INTERACTIVE ARCHITECTURE", fr: "// ARCHITECTURE INTERACTIVE" },
    title: {
      en: "Runtime hardening, dynamic secrets and CI gates",
      fr: "Durcissement runtime, secrets dynamiques et portes CI",
    },
    caption: {
      en: "Select a node to inspect the hardening controls, mitigated risk and source file on GitHub.",
      fr: "Sélectionnez un nœud pour inspecter les mesures de durcissement, le risque mitigé et le fichier source sur GitHub.",
    },
    nodes: [
      {
        id: "client",
        x: 18,
        y: 124,
        w: 212,
        h: 98,
        tag: "01 // INGRESS",
        title: "CLIENT",
        subtitle: { en: "127.0.0.1:5000 only", fr: "127.0.0.1:5000 seul" },
        role: {
          en: "Single entry point on the frontend-net bridge, bound to localhost so nothing is exposed on the host network.",
          fr: "Seul point d'entrée sur le réseau frontend-net, lié à localhost pour n'exposer aucun port sur le réseau de l'hôte.",
        },
        controls: {
          en: [
            "Strict HTTP headers on every response (including 404/500): CSP, X-Frame-Options DENY, nosniff, COOP/CORP, no-store",
            "Werkzeug / Python Server banner stripped and replaced with api-gateway",
            "Generic error payloads: stack traces stay in logs, verified by pytest",
          ],
          fr: [
            "En-têtes HTTP stricts sur chaque réponse (y compris 404/500) : CSP, X-Frame-Options DENY, nosniff, COOP/CORP, no-store",
            "Bannière Werkzeug / Python masquée et remplacée par api-gateway",
            "Réponses d'erreur génériques : les traces restent dans les journaux, vérifié par pytest",
          ],
        },
        riskMitigated: {
          en: "Server fingerprinting, clickjacking, MIME sniffing, and exception detail leakage to clients.",
          fr: "Empreinte serveur, détournement de clic, MIME sniffing et fuite de détails d'exception côté client.",
        },
        snippet: {
          file: "app/security.py",
          code: `response.headers["Content-Security-Policy"] = "default-src 'none'"\nresponse.headers["X-Frame-Options"] = "DENY"\nresponse.headers["X-Content-Type-Options"] = "nosniff"\nresponse.headers["Cache-Control"] = "no-store"\nresponse.headers["Server"] = "api-gateway"`,
        },
        sourceLabel: "app/security.py",
        sourceUrl: `${FLASK_REPO}/app/security.py`,
      },
      {
        id: "flask",
        x: 334,
        y: 108,
        w: 212,
        h: 130,
        tag: "02 // RUNTIME",
        title: "FLASK API",
        subtitle: { en: "Chainguard · UID 65532", fr: "Chainguard · UID 65532" },
        role: {
          en: "Minimal Python API built in a multi-stage Dockerfile from a Chainguard base pinned by SHA-256 digest, locked down at runtime.",
          fr: "API Python minimale construite en multi-stage sur une image Chainguard épinglée par digest SHA-256, verrouillée à l'exécution.",
        },
        controls: {
          en: [
            "Non-root user (UID 65532), read-only root filesystem, tmpfs mounted noexec,nosuid,nodev",
            "cap_drop: ALL, no-new-privileges, custom seccomp profile blocking 12 sensitive syscalls",
            "cgroups limits: 256 MB RAM, 0.5 CPU, 50 PIDs max, allowlist .dockerignore",
          ],
          fr: [
            "Utilisateur non-root (UID 65532), système de fichiers en lecture seule, tmpfs noexec,nosuid,nodev",
            "cap_drop: ALL, no-new-privileges, profil seccomp personnalisé bloquant 12 appels système sensibles",
            "Limites cgroups : 256 Mo RAM, 0,5 CPU, 50 processus max, .dockerignore en liste blanche",
          ],
        },
        riskMitigated: {
          en: "Container breakout, binary drop/execution after RCE, supply-chain tag tampering, and fork-bomb DoS.",
          fr: "Évasion de conteneur, dépôt ou exécution de binaire après compromission, réécriture de tag d'image et fork bomb.",
        },
        snippet: {
          file: "docker-compose.yml",
          code: `user: "65532:65532"\nread_only: true\ntmpfs: ["/tmp:noexec,nosuid,nodev"]\ncap_drop: [ALL]\nsecurity_opt:\n  - no-new-privileges:true\n  - seccomp:./seccomp-profile.json`,
        },
        sourceLabel: "Dockerfile · seccomp",
        sourceUrl: `${FLASK_REPO}/Dockerfile`,
      },
      {
        id: "vault",
        x: 650,
        y: 30,
        w: 212,
        h: 104,
        tag: "03 // SECRETS",
        title: "HASHICORP VAULT",
        subtitle: { en: "DB engine · vault-net", fr: "Moteur DB · vault-net" },
        role: {
          en: "Issues a brand-new PostgreSQL role and password on every API call over an internal-only Docker network (no internet egress).",
          fr: "Délivre un nouvel utilisateur et mot de passe PostgreSQL à chaque appel API, sur un réseau Docker internal sans sortie Internet.",
        },
        controls: {
          en: [
            "Dynamic credentials with 1h default TTL (24h max), automatic revocation on expiry",
            "Vault token mounted via Docker secrets (/run/secrets), absent from docker inspect",
            "Isolated on vault-net and db-net (both marked internal: true)",
          ],
          fr: [
            "Identifiants dynamiques avec TTL par défaut d'1 h (24 h max), révocation automatique à l'expiration",
            "Jeton Vault monté via Docker secrets (/run/secrets), invisible dans docker inspect",
            "Isolé sur vault-net et db-net (tous deux en mode internal: true)",
          ],
        },
        riskMitigated: {
          en: "Static database password compromise in source code, images, or environment variables.",
          fr: "Compromission d'un mot de passe de base statique dans le code, l'image ou les variables d'environnement.",
        },
        snippet: {
          file: "app/services/vault.py",
          code: `# Ephemeral SELECT-only PostgreSQL role per request\n# Token mounted from /run/secrets (absent from env)\nlease = client.secrets.database.generate_credentials(\n    name="readonly-role"  # default_ttl=1h, max_ttl=24h\n)`,
        },
        sourceLabel: "app/services/vault.py",
        sourceUrl: `${FLASK_REPO}/app/services/vault.py`,
      },
      {
        id: "postgres",
        x: 650,
        y: 224,
        w: 212,
        h: 104,
        tag: "04 // DATA",
        title: "POSTGRESQL 16",
        subtitle: { en: "db-net · SELECT only", fr: "db-net · SELECT seul" },
        role: {
          en: "Stores application records with zero host port exposure, accepting only least-privilege ephemeral roles created by Vault.",
          fr: "Héberge les données sans aucun port exposé sur l'hôte, n'acceptant que les rôles temporaires au moindre privilège créés par Vault.",
        },
        controls: {
          en: [
            "Reachable only from db-net (internal: true), healthcheck gating app startup",
            "Ephemeral roles limited strictly to SELECT on the single required table",
            "Database image pinned by digest and audited weekly via Dependabot + Trivy",
          ],
          fr: [
            "Joignable uniquement depuis db-net (internal: true), démarrage applicatif conditionné au healthcheck",
            "Rôles éphémères limités strictement au droit SELECT sur l'unique table requise",
            "Image épinglée par digest et auditée chaque semaine via Dependabot et Trivy",
          ],
        },
        riskMitigated: {
          en: "Direct database exposure and lateral privilege escalation if a single query credential leaks.",
          fr: "Exposition directe de la base et élévation de privilèges en cas de fuite d'un identifiant.",
        },
        snippet: {
          file: "docker-compose.yml",
          code: `networks:\n  db-net:\n    internal: true   # zero internet egress\n  vault-net:\n    internal: true\n# PostgreSQL exposes no host port`,
        },
        sourceLabel: "docker-compose.yml",
        sourceUrl: `${FLASK_REPO}/docker-compose.yml`,
      },
      {
        id: "ci",
        x: 334,
        y: 294,
        w: 212,
        h: 78,
        tag: "05 // PIPELINE",
        title: "DEVSECOPS CI",
        subtitle: { en: "7 gates · SHA-pinned", fr: "7 gates · SHA épinglé" },
        role: {
          en: "Multi-stage GitHub Actions pipeline chaining secret detection, linting, SAST, SCA, full stack integration, and live DAST.",
          fr: "Pipeline GitHub Actions chaîné combinant détection de secrets, lint, SAST, SCA, test d'intégration complet et DAST.",
        },
        controls: {
          en: [
            "Gitleaks, Hadolint, Trivy (config/fs/image), Ruff, Pytest, Semgrep, OWASP ZAP baseline",
            "All third-party actions pinned by commit SHA, token scoped to contents: read",
            "Dated .trivyignore exceptions that expire and fail the build to force review",
          ],
          fr: [
            "Gitleaks, Hadolint, Trivy (config/fs/image), Ruff, Pytest, Semgrep, OWASP ZAP baseline",
            "Toutes les actions tierces épinglées par SHA de commit, jeton limité à contents: read",
            "Exceptions .trivyignore datées qui expirent et cassent la CI pour forcer la revue",
          ],
        },
        riskMitigated: {
          en: "Merging leaked secrets, unpatched HIGH/CRITICAL CVEs, or insecure runtime headers.",
          fr: "Fusion de secrets exposés, de CVE HIGH/CRITICAL non corrigées ou d'en-têtes HTTP dégradés.",
        },
        snippet: {
          file: ".github/workflows/ci.yml",
          code: `permissions:\n  contents: read\n# 7 blocking gates, third-party actions pinned by SHA:\n# Gitleaks · Hadolint · Trivy · Ruff · Pytest · Semgrep · ZAP`,
        },
        sourceLabel: ".github/workflows/ci.yml",
        sourceUrl: `${FLASK_REPO}/.github/workflows/ci.yml`,
      },
    ],
    edges: [
      { from: "client", to: "flask", label: { en: "HTTP :5000", fr: "HTTP :5000" } },
      { from: "flask", to: "vault", label: { en: "1. vault creds", fr: "1. creds Vault" } },
      { from: "vault", to: "postgres", label: { en: "2. CREATE ROLE", fr: "2. CREATE ROLE" }, dashed: true },
      { from: "flask", to: "postgres", label: { en: "3. SELECT", fr: "3. SELECT" } },
      { from: "ci", to: "flask", label: { en: "SAST/SCA/DAST", fr: "SAST/SCA/DAST" }, dashed: true },
    ],
    threatPath: {
      label: { en: "RCE & credential exfiltration walkthrough", fr: "Simulation RCE et exfiltration d'identifiants" },
      steps: [
        {
          nodeId: "client",
          edgeIndex: 0,
          attack: { en: "1. Recon & header/stacktrace probing", fr: "1. Reconnaissance et fuite de stacktrace" },
          verdict: { en: "BLOCKED AT INGRESS", fr: "BLOQUÉ À L'INGRESS" },
          detail: {
            en: "Werkzeug banner is stripped, responses carry strict CSP/no-store headers, and exceptions never leave server logs.",
            fr: "La bannière Werkzeug est masquée, chaque réponse porte des en-têtes CSP/no-store stricts et les traces restent côté serveur.",
          },
        },
        {
          nodeId: "flask",
          edgeIndex: 0,
          attack: { en: "2. Binary drop & ptrace container breakout", fr: "2. Dépôt de binaire et évasion via ptrace" },
          verdict: { en: "CONTAINED AT RUNTIME", fr: "CONFINÉ AU RUNTIME" },
          detail: {
            en: "Rootfs is read-only, /tmp is noexec/nosuid, container runs UID 65532 with cap_drop: ALL and custom seccomp blocking ptrace/reboot.",
            fr: "Rootfs en lecture seule, /tmp en noexec/nosuid, exécution UID 65532 avec cap_drop: ALL et seccomp bloquant ptrace/reboot.",
          },
        },
        {
          nodeId: "vault",
          edgeIndex: 1,
          attack: { en: "3. Dump static DB password from env/image", fr: "3. Extraction d'un mot de passe DB statique" },
          verdict: { en: "ZERO STATIC SECRET", fr: "ZÉRO SECRET STATIQUE" },
          detail: {
            en: "No static password exists. Vault issues a 1h TTL SELECT-only role over internal vault-net, automatically revoked on expiry.",
            fr: "Aucun mot de passe statique n'existe. Vault génère un rôle SELECT valable 1 h sur vault-net internal, révoqué automatiquement.",
          },
        },
        {
          nodeId: "ci",
          edgeIndex: 4,
          attack: { en: "4. Supply-chain CVE or leaked token PR", fr: "4. PR avec CVE critique ou secret exposé" },
          verdict: { en: "REJECTED BY 7 CI GATES", fr: "REJETÉ PAR 7 GATES CI" },
          detail: {
            en: "Gitleaks, Hadolint, Trivy, Semgrep and OWASP ZAP fail the pipeline before merge; actions are SHA-pinned under contents: read.",
            fr: "Gitleaks, Hadolint, Trivy, Semgrep et OWASP ZAP bloquent la fusion ; toutes les actions sont épinglées par SHA sous contents: read.",
          },
        },
      ],
    },
  },

  "hardened-azure-infrastructure": {
    eyebrow: { en: "// INTERACTIVE ARCHITECTURE", fr: "// ARCHITECTURE INTERACTIVE" },
    title: {
      en: "Secretless OIDC pipeline and private Azure landing zone",
      fr: "Pipeline OIDC sans secret et zone Azure privée",
    },
    caption: {
      en: "Select a node to inspect the Terraform controls, identity boundary and source file on GitHub.",
      fr: "Sélectionnez un nœud pour inspecter les contrôles Terraform, la frontière d'identité et le fichier source sur GitHub.",
    },
    nodes: [
      {
        id: "gh-static",
        x: 18,
        y: 34,
        w: 212,
        h: 102,
        tag: "01 // CI STATIQUE",
        title: "GITHUB RUNNER",
        subtitle: { en: "Ephemeral · 0 secret", fr: "Jetable · zéro secret" },
        role: {
          en: "Runs fmt, validate and Trivy IaC config scans on a disposable GitHub-hosted runner with zero cloud credentials.",
          fr: "Exécute fmt, validate et Trivy config sur un runner GitHub jetable dépourvu de tout accès au cloud.",
        },
        controls: {
          en: [
            "Workflow-level permissions: {} then strict minimum per job",
            "Trivy config blocks any HIGH or CRITICAL Azure misconfiguration before plan",
            "All GitHub Actions pinned by commit SHA; Terraform 1.17.1 + lockfile committed",
          ],
          fr: [
            "permissions: {} au niveau du workflow puis strict nécessaire par job",
            "Trivy config bloque toute mauvaise configuration HIGH ou CRITICAL avant le plan",
            "Actions épinglées par SHA de commit ; Terraform 1.17.1 et .terraform.lock.hcl commités",
          ],
        },
        riskMitigated: {
          en: "Credential exposure during untrusted PR linting and IaC drift before deployment.",
          fr: "Exposition d'identifiants pendant les contrôles statiques et déploiement d'IaC mal configuré.",
        },
        sourceLabel: "terraform-ci.yml",
        sourceUrl: `${AZURE_REPO}/.github/workflows/terraform-ci.yml`,
      },
      {
        id: "oidc-runner",
        x: 18,
        y: 230,
        w: 212,
        h: 112,
        tag: "02 // OIDC + PLAN",
        title: "SELF-HOSTED VPS",
        subtitle: { en: "OIDC JWT 5m · fixed IP", fr: "JWT OIDC 5m · IP fixe" },
        role: {
          en: "Executes speculative plans on PRs and applies on main using short-lived GitHub-to-Entra ID OIDC federation.",
          fr: "Exécute le plan spéculatif sur PR et l'apply sur main via la fédération OIDC GitHub vers Entra ID (sans secret statique).",
        },
        controls: {
          en: [
            "Zero stored Azure client secret: Entra ID verifies JWT iss, aud and exact sub claim",
            "Dedicated non-sudo Linux user without Docker socket access; fork PRs excluded",
            "Single-run concurrency lock (never cancels active apply); plan file deleted at job end",
          ],
          fr: [
            "Aucun secret client Azure stocké : Entra ID vérifie iss, aud et le claim sub caractère par caractère",
            "Utilisateur Linux dédié sans sudo ni socket Docker ; PR issues de forks exclues",
            "Verrou concurrency sans annulation d'un apply en cours ; fichier plan purgé en fin de job",
          ],
        },
        riskMitigated: {
          en: "Long-lived service principal secret theft and state corruption from parallel runs.",
          fr: "Vol de secret de Service Principal longue durée et corruption du state par exécutions concurrentes.",
        },
        snippet: {
          file: "terraform-ci.yml",
          code: `permissions:\n  id-token: write   # Entra ID OIDC JWT (5m)\n  contents: read\n# Zero AZURE_CLIENT_SECRET stored in GitHub`,
        },
        sourceLabel: "terraform-ci.yml",
        sourceUrl: `${AZURE_REPO}/.github/workflows/terraform-ci.yml`,
      },
      {
        id: "vnet",
        x: 334,
        y: 34,
        w: 212,
        h: 108,
        tag: "03 // NETWORK",
        title: "VNET 10.0.0.0/16",
        subtitle: { en: "NSG Deny · Private DNS", fr: "NSG Deny · DNS privé" },
        role: {
          en: "Segments workload traffic from the delegated database subnet and resolves PostgreSQL strictly through Azure Private DNS.",
          fr: "Sépare le sous-réseau applicatif du sous-réseau base délégué et résout PostgreSQL uniquement via DNS privé Azure.",
        },
        controls: {
          en: [
            "Explicit Deny-Internet-Inbound NSG rule (priority 4096) on snet-workload-private",
            "Dedicated snet-db (10.0.2.0/24) delegated to Microsoft.DBforPostgreSQL/flexibleServers",
            "Private DNS zone linked to VNet before database creation via explicit dependency",
          ],
          fr: [
            "Règle NSG explicite Deny-Internet-Inbound (priorité 4096) sur snet-workload-private",
            "Sous-réseau dédié snet-db (10.0.2.0/24) délégué à Microsoft.DBforPostgreSQL/flexibleServers",
            "Zone DNS privée liée au VNet avant création de la base par dépendance explicite",
          ],
        },
        riskMitigated: {
          en: "Unwanted inbound internet traffic and public DNS resolution of internal data tiers.",
          fr: "Trafic Internet entrant non sollicité et exposition DNS publique des couches de données internes.",
        },
        sourceLabel: "network.tf",
        sourceUrl: `${AZURE_REPO}/network.tf`,
      },
      {
        id: "pg",
        x: 650,
        y: 34,
        w: 212,
        h: 108,
        tag: "04 // DATABASE",
        title: "POSTGRESQL 16",
        subtitle: { en: "No public IP · VNet", fr: "0 IP publique · VNet" },
        role: {
          en: "Managed PostgreSQL Flexible Server injected directly into the private VNet with connection auditing enabled.",
          fr: "Serveur PostgreSQL Flexible managé injecté directement dans le VNet privé avec journalisation des connexions activée.",
        },
        controls: {
          en: [
            "public_network_access_enabled = false: unreachable from the public internet",
            "PostgreSQL audit parameters log_connections and log_checkpoints enabled",
            "20-character complex password generated by Terraform random_password, never hardcoded",
          ],
          fr: [
            "public_network_access_enabled = false : injoignable depuis Internet",
            "Paramètres de journalisation log_connections et log_checkpoints activés",
            "Mot de passe complexe de 20 caractères généré par random_password, jamais écrit dans le code",
          ],
        },
        riskMitigated: {
          en: "Internet brute-force attacks against database ports and blind database access.",
          fr: "Attaques par force brute depuis Internet et accès base de données non journalisés.",
        },
        snippet: {
          file: "database.tf",
          code: `resource "azurerm_postgresql_flexible_server" "db" {\n  public_network_access_enabled = false\n  delegated_subnet_id           = azurerm_subnet.db.id\n  private_dns_zone_id           = azurerm_private_dns_zone.pg.id\n}`,
        },
        sourceLabel: "database.tf",
        sourceUrl: `${AZURE_REPO}/database.tf`,
      },
      {
        id: "keyvault",
        x: 334,
        y: 230,
        w: 212,
        h: 112,
        tag: "05 // SECRETS",
        title: "AZURE KEY VAULT",
        subtitle: { en: "Firewall Deny + expiry", fr: "Pare-feu Deny + exp." },
        role: {
          en: "Stores generated infrastructure secrets behind a default-deny IP firewall with soft-delete retention and secret expiry.",
          fr: "Stocke les secrets générés derrière un pare-feu Deny par défaut avec soft-delete et date d'expiration.",
        },
        controls: {
          en: [
            "network_acls default_action = Deny, restricted to operator/runner IP range",
            "Secret stored with explicit expiration_date and content_type metadata",
            "Random suffix with region keepers to survive Azure's 7-day soft-delete name hold",
          ],
          fr: [
            "network_acls default_action = Deny, restreint à l'IP opérateur/runner",
            "Secret stocké avec date d'expiration (expiration_date) et métadonnées explicites",
            "Suffixe aléatoire avec keepers sur la région pour survivre à la rétention soft-delete de 7 jours",
          ],
        },
        riskMitigated: {
          en: "Unrestricted vault network access and secrets living indefinitely without rotation tracking.",
          fr: "Accès réseau ouvert au coffre et secrets sans échéance de rotation.",
        },
        snippet: {
          file: "keyvault.tf",
          code: `network_acls {\n  default_action = "Deny"\n  bypass         = "None"\n  ip_rules       = [var.runner_ip_cidr]\n}`,
        },
        sourceLabel: "keyvault.tf",
        sourceUrl: `${AZURE_REPO}/keyvault.tf`,
      },
      {
        id: "state",
        x: 650,
        y: 230,
        w: 212,
        h: 112,
        tag: "06 // STATE",
        title: "REMOTE STATE",
        subtitle: { en: "Entra ID · TLS 1.2", fr: "Entra ID · TLS 1.2" },
        role: {
          en: "Dedicated Azure Storage Account holding the encrypted Terraform state with native blob locking and no shared access key.",
          fr: "Compte de stockage Azure dédié hébergeant le state Terraform chiffré avec verrouillage natif et sans clé partagée.",
        },
        controls: {
          en: [
            "use_azuread_auth = true: authenticated through Entra ID rather than storage keys",
            "Bootstrapped via script with TLS 1.2 minimum and public blob access disabled",
            "Manual destroy workflow guarded against command injection via env variable check",
          ],
          fr: [
            "use_azuread_auth = true : authentification Entra ID au lieu d'une clé de stockage statique",
            "Initialisé par script avec TLS 1.2 minimum et accès blob public désactivé",
            "Workflow de destruction manuel protégé contre l'injection de commande via variable d'environnement",
          ],
        },
        riskMitigated: {
          en: "Storage account key leakage and accidental state exposure or concurrent corruption.",
          fr: "Fuite de clé de compte de stockage, exposition publique du state ou corruption concurrente.",
        },
        sourceLabel: "backend.tf",
        sourceUrl: `${AZURE_REPO}/backend.tf`,
      },
    ],
    edges: [
      { from: "gh-static", to: "oidc-runner", label: { en: "gate pass", fr: "gate OK" } },
      { from: "oidc-runner", to: "keyvault", label: { en: "IP allowlist", fr: "IP autorisée" } },
      { from: "oidc-runner", to: "vnet", label: { en: "ARM + OIDC", fr: "ARM + OIDC" } },
      { from: "vnet", to: "pg", label: { en: "snet-db", fr: "snet-db" } },
      { from: "pg", to: "keyvault", label: { en: "generated pwd", fr: "mdp généré" }, dashed: true },
      { from: "oidc-runner", to: "state", label: { en: "Entra lock", fr: "verrou Entra" }, dashed: true, route: "bottom" },
    ],
    threatPath: {
      label: { en: "Cloud CI & public exposure walkthrough", fr: "Simulation CI cloud et exposition publique" },
      steps: [
        {
          nodeId: "gh-static",
          edgeIndex: 0,
          attack: { en: "1. Untrusted PR pushes insecure Terraform", fr: "1. PR non fiable avec IaC mal configuré" },
          verdict: { en: "BLOCKED PRE-PLAN", fr: "BLOQUÉ AVANT PLAN" },
          detail: {
            en: "Ephemeral runner holds zero cloud access; Trivy config blocks HIGH/CRITICAL Azure misconfigurations before OIDC runs.",
            fr: "Le runner jetable n'a aucun accès cloud ; Trivy config bloque toute dérive HIGH/CRITICAL avant l'étape OIDC.",
          },
        },
        {
          nodeId: "oidc-runner",
          edgeIndex: 2,
          attack: { en: "2. Steal long-lived Azure SP secret", fr: "2. Vol d'un secret Service Principal Azure" },
          verdict: { en: "NO SECRET TO STEAL", fr: "AUCUN SECRET À VOLER" },
          detail: {
            en: "GitHub exchanges a short-lived OIDC JWT validated by Entra ID on iss, aud and exact sub claim; fork PRs are excluded.",
            fr: "GitHub échange un JWT OIDC éphémère validé par Entra ID sur iss, aud et le claim sub exact ; les PR de forks sont exclues.",
          },
        },
        {
          nodeId: "pg",
          edgeIndex: 3,
          attack: { en: "3. Direct internet scan on PostgreSQL :5432", fr: "3. Scan Internet direct sur PostgreSQL :5432" },
          verdict: { en: "UNREACHABLE (0 PUBLIC IP)", fr: "INJOIGNABLE (0 IP PUBLIQUE)" },
          detail: {
            en: "public_network_access_enabled = false injects PostgreSQL into delegated snet-db behind NSG Deny-Internet-Inbound.",
            fr: "public_network_access_enabled = false isole PostgreSQL dans snet-db derrière la règle NSG Deny-Internet-Inbound.",
          },
        },
        {
          nodeId: "state",
          edgeIndex: 5,
          attack: { en: "4. Storage key leak or concurrent apply", fr: "4. Fuite de clé Storage ou apply concurrent" },
          verdict: { en: "ENTRA LOCK ENFORCED", fr: "VERROU ENTRA APPLIQUÉ" },
          detail: {
            en: "Remote state authenticates with use_azuread_auth = true (no shared access key), TLS 1.2 min, and single-run concurrency lock.",
            fr: "Le state distant utilise use_azuread_auth = true (sans clé partagée), TLS 1.2 minimum et un verrou d'exécution unique.",
          },
        },
      ],
    },
  },

  hune: {
    eyebrow: { en: "// INTERACTIVE ARCHITECTURE", fr: "// ARCHITECTURE INTERACTIVE" },
    title: {
      en: "Anti-Kaseya trust boundary: double signing and outbound mTLS",
      fr: "Frontière anti-Kaseya : double signature et mTLS sortant",
    },
    caption: {
      en: "Select a node to inspect how Hune blocks arbitrary code push even if the central server is compromised.",
      fr: "Sélectionnez un nœud pour voir comment Hune bloque l'exécution arbitraire même si le serveur central est compromis.",
    },
    nodes: [
      {
        id: "offline-cli",
        x: 18,
        y: 124,
        w: 212,
        h: 116,
        tag: "01 // APPROVAL",
        title: "OFFLINE CLI",
        subtitle: { en: "Ed25519 hardware key", fr: "Clé matérielle Ed25519" },
        role: {
          en: "Approves scripts offline with a hardware-backed Ed25519 key that never touches the RMM server.",
          fr: "Approuve les scripts hors ligne avec une clé matérielle Ed25519 qui ne transite jamais par le serveur RMM.",
        },
        controls: {
          en: [
            "Separation of duties across 5 roles: no single person can both approve and execute",
            "Detached Ed25519 signature bound to exact script content",
          ],
          fr: [
            "Séparation des tâches sur 5 rôles : personne ne peut à la fois approuver et exécuter",
            "Signature Ed25519 détachée liée au contenu exact du script",
          ],
        },
        riskMitigated: {
          en: "Mass ransomware dispatch following central RMM server compromise (Kaseya VSA scenario).",
          fr: "Propagation massive de rançongiciel après compromission du serveur RMM (scénario Kaseya VSA).",
        },
      },
      {
        id: "hune-api",
        x: 334,
        y: 36,
        w: 212,
        h: 112,
        tag: "02 // CONTROL PLANE",
        title: "HUNE SERVER",
        subtitle: { en: "API + Guacamole relay", fr: "API + relais Guacamole" },
        role: {
          en: "Signs the dispatch envelope, enforces PostgreSQL RLS across tenants, and relays RDP/SSH/VNC streams via Apache Guacamole.",
          fr: "Signe l'enveloppe d'envoi, isole les tenants via PostgreSQL RLS et relaie RDP/SSH/VNC via Apache Guacamole.",
        },
        controls: {
          en: [
            "Second signature on dispatch: server alone cannot forge an approved script",
            "Every patch action outputs an ISO 27001 evidence record exportable to Toron",
          ],
          fr: [
            "Seconde signature sur l'envoi : le serveur seul ne peut forger un script approuvé",
            "Chaque correctif produit une preuve ISO 27001 exportable vers Toron",
          ],
        },
        riskMitigated: {
          en: "Cross-tenant drift and silent administrative actions without audit trails.",
          fr: "Fuites inter-clients et actions d'administration sans trace d'audit.",
        },
      },
      {
        id: "step-ca",
        x: 334,
        y: 230,
        w: 212,
        h: 108,
        tag: "03 // PKI",
        title: "STEP-CA PKI",
        subtitle: { en: "One-time token · mTLS", fr: "Jeton unique · mTLS" },
        role: {
          en: "Enrols each endpoint with a client certificate embedding tenant and device identity for immediate revocation.",
          fr: "Enrôle chaque poste avec un certificat client embarquant l'identité du tenant et de l'appareil pour révocation immédiate.",
        },
        controls: {
          en: [
            "One-time enrolment token, short-lived mutual TLS certificates",
            "Tenant and device claims bound inside the certificate",
          ],
          fr: [
            "Jeton d'enrôlement à usage unique, certificats mTLS courts",
            "Identifiants client et poste inscrits directement dans le certificat",
          ],
        },
        riskMitigated: {
          en: "Rogue agent impersonation and lingering credentials on decommissioned hosts.",
          fr: "Usurpation d'agent et identifiants persistants sur des machines retirées du parc.",
        },
      },
      {
        id: "agent",
        x: 650,
        y: 124,
        w: 212,
        h: 116,
        tag: "04 // ENDPOINT",
        title: "FLEET AGENT",
        subtitle: { en: "0 inbound port · gRPC", fr: "0 port entrant · gRPC" },
        role: {
          en: "Opens an outbound mTLS gRPC stream to Hune and verifies both signatures locally before executing any command.",
          fr: "Ouvre un flux gRPC sortant en mTLS vers Hune et vérifie localement les deux signatures avant toute exécution.",
        },
        controls: {
          en: [
            "Dual signature check (offline key + API dispatch) enforced on the endpoint",
            "Explicit refusal list: never hides service, disables EDR, or records silently",
          ],
          fr: [
            "Double vérification de signature (clé hors ligne + API) appliquée sur le poste",
            "Liste explicite de refus : ne cache jamais son service, ne désactive jamais l'EDR",
          ],
        },
        riskMitigated: {
          en: "Inbound attack surface on managed endpoints and stealth abuse of remote tools.",
          fr: "Surface d'attaque entrante sur les postes et détournement furtif de l'outil distant.",
        },
      },
    ],
    edges: [
      { from: "offline-cli", to: "hune-api", label: { en: "signed script", fr: "script signé" } },
      { from: "step-ca", to: "agent", label: { en: "mTLS cert", fr: "cert mTLS" }, dashed: true },
      { from: "agent", to: "hune-api", label: { en: "outbound gRPC", fr: "gRPC sortant" } },
    ],
    threatPath: {
      label: { en: "Compromised RMM server scenario (Kaseya)", fr: "Scénario serveur RMM compromis (Kaseya)" },
      steps: [
        {
          nodeId: "hune-api",
          edgeIndex: 0,
          attack: { en: "1. Attacker compromises central Hune server", fr: "1. L'attaquant compromet le serveur central" },
          verdict: { en: "CANNOT FORGE APPROVAL", fr: "APPROBATION IMPOSSIBLE À FORGER" },
          detail: {
            en: "The server only holds its dispatch key. The offline Ed25519 approval key never leaves the hardware operator CLI.",
            fr: "Le serveur ne détient que sa clé d'envoi. La clé d'approbation Ed25519 reste hors ligne sur le poste opérateur.",
          },
        },
        {
          nodeId: "agent",
          edgeIndex: 2,
          attack: { en: "2. Server pushes unsigned ransomware script", fr: "2. Envoi d'un script malveillant non signé" },
          verdict: { en: "REJECTED ON ENDPOINT", fr: "REJETÉ SUR LE POSTE" },
          detail: {
            en: "Fleet agent verifies both Ed25519 signatures locally before execution and listens on zero inbound ports.",
            fr: "L'agent vérifie localement les deux signatures Ed25519 avant toute exécution et n'ouvre aucun port entrant.",
          },
        },
      ],
    },
  },
};
