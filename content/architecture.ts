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
        snippet: {
          file: "spec/dual-signature-contract.txt",
          code: `# Two independent Ed25519 signatures required on endpoint:\n1. script_sig   = Ed25519(offline_hw_key, sha256(script_body))\n2. dispatch_sig = Ed25519(hune_api_key, job_envelope)\n# Compromised server holds (2) only -> cannot forge (1)`,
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
        snippet: {
          file: "spec/agent-refusal-list.txt",
          code: `# Endpoint invariants (non-negotiable):\n- Inbound listening ports : 0 (outbound gRPC over mTLS only)\n- Verify BOTH Ed25519 signatures before exec\n- Never hide service/icon, never disable AV/EDR, never record silently`,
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

  "zero-trust-architecture": {
    eyebrow: { en: "// INTERACTIVE ARCHITECTURE", fr: "// ARCHITECTURE INTERACTIVE" },
    title: {
      en: "Three-site Zero Trust segmentation, tiered AD and sovereign resilience",
      fr: "Segmentation Zero Trust 3 sites, AD en tiering et résilience souveraine",
    },
    caption: {
      en: "Select a node to inspect the EBIOS RM controls, flow matrix boundaries, and residual sovereignty trade-offs.",
      fr: "Sélectionnez un nœud pour inspecter les mesures issues d'EBIOS RM, la matrice de flux et les arbitrages de souveraineté.",
    },
    nodes: [
      {
        id: "sites",
        x: 18,
        y: 34,
        w: 212,
        h: 108,
        tag: "01 // WAN MESH",
        title: "3 SITES IPSEC",
        subtitle: { en: "AES-256-GCM · IKEv2", fr: "AES-256-GCM · IKEv2" },
        role: {
          en: "Links three operational logistics sites (150 users) via full-mesh IPSec IKEv2 tunnels over dual-carrier links.",
          fr: "Relie trois sites logistiques en exploitation (150 utilisateurs) en maillage complet IPSec IKEv2 sur double opérateur.",
        },
        controls: {
          en: [
            "Full-mesh IPSec IKEv2 with AES-256-GCM encryption and Perfect Forward Secrecy",
            "Dual-carrier failover links to protect warehouse dispatch availability",
            "Zero unencrypted inter-site transport; traffic enters site firewalls only",
          ],
          fr: [
            "Maillage IPSec IKEv2 complet en AES-256-GCM avec Perfect Forward Secrecy",
            "Liens double opérateur en bascule automatique pour la continuité logistique",
            "Aucun transport inter-sites en clair ; chaque flux passe par le pare-feu de site",
          ],
        },
        riskMitigated: {
          en: "WAN eavesdropping, single-link warehouse outage, and flat inter-site lateral propagation.",
          fr: "Écoute WAN, coupure d'exploitation sur panne opérateur et propagation latérale à plat entre sites.",
        },
      },
      {
        id: "stormshield",
        x: 334,
        y: 34,
        w: 212,
        h: 108,
        tag: "02 // PERIMETER",
        title: "STORMSHIELD SNS",
        subtitle: { en: "11 VLANs · Deny all", fr: "11 VLANs · Deny all" },
        role: {
          en: "ANSSI-qualified NGFW enforcing an 11-VLAN segmentation built from zero with a strict deny-by-default flow matrix.",
          fr: "Pare-feu NGFW qualifié ANSSI appliquant une segmentation en 11 VLANs bâtie sur une matrice de flux en refus par défaut.",
        },
        controls: {
          en: [
            "11 isolated VLANs (users, servers, admin, DMZ, IoT/warehouse, backup, supervision)",
            "Deny-by-default inter-VLAN matrix opening only documented business flows",
            "Selected through written comparative evaluation prioritizing ANSSI qualification",
          ],
          fr: [
            "11 VLANs isolés (utilisateurs, serveurs, admin, DMZ, entrepôt, sauvegardes, supervision)",
            "Matrice inter-VLAN en refus par défaut n'ouvrant que les flux métier justifiés",
            "Choisi via comparatif écrit intégrant la qualification ANSSI comme critère",
          ],
        },
        riskMitigated: {
          en: "Unrestricted east-west pivoting from a compromised warehouse or office workstation.",
          fr: "Mouvement latéral est-ouest depuis un poste bureautique ou logistique compromis.",
        },
        snippet: {
          file: "dossier/flow-matrix-policy.txt",
          code: `# 11-VLAN Zero Trust baseline (Stormshield SNS):\nDEFAULT_POLICY : DENY ALL INTER-VLAN\nVLAN_USERS  -> VLAN_ADMIN   : DENY (must pass Teleport + MFA)\nVLAN_USERS  -> VLAN_BACKUP  : DENY (isolated WORM target)\nVLAN_IOT    -> VLAN_AD_T0   : DENY`,
        },
      },
      {
        id: "ad-tier",
        x: 650,
        y: 34,
        w: 212,
        h: 108,
        tag: "03 // IDENTITY",
        title: "HYBRID AD 0/1/2",
        subtitle: { en: "PAW · MFA · Teleport", fr: "PAW · MFA · Teleport" },
        role: {
          en: "Separates directory identity into strict 0/1/2 tiers with hardened admin workstations, MFA, and a Teleport SSH bastion.",
          fr: "Découpe l'Active Directory hybride en tiers 0/1/2 stricts avec postes d'administration durcis, MFA et bastion SSH Teleport.",
        },
        controls: {
          en: [
            "Tier 0 (Domain Controllers & PKI) strictly isolated from Tier 1 servers and Tier 2 endpoints",
            "Privileged Access Workstations (PAW) + Teleport SSH bastion with session recording",
            "Automated directory provisioning via PowerShell and MFA on all sensitive paths",
          ],
          fr: [
            "Tier 0 (contrôleurs de domaine et PKI) isolé des serveurs Tier 1 et postes Tier 2",
            "Postes d'administration durcis (PAW) et bastion SSH Teleport avec journalisation",
            "Provisionnement annuaire automatisé en PowerShell et MFA sur tout accès sensible",
          ],
        },
        riskMitigated: {
          en: "Credential harvesting on user machines escalating to full Domain Admin compromise.",
          fr: "Vol d'identifiants sur un poste utilisateur remontant jusqu'à la compromission du domaine.",
        },
      },
      {
        id: "proxmox",
        x: 18,
        y: 230,
        w: 212,
        h: 112,
        tag: "04 // COMPUTE",
        title: "PROXMOX VE HA",
        subtitle: { en: "CIS · Ansible · 3 sites", fr: "CIS · Ansible · 3 sites" },
        role: {
          en: "Runs distributed, high-availability virtualisation clusters per site provisioned with idempotent Ansible playbooks.",
          fr: "Exécute un cluster de virtualisation haute disponibilité par site, provisionné par playbooks Ansible idempotents.",
        },
        controls: {
          en: [
            "Distributed storage and cluster HA on each operational site",
            "CIS Benchmark hardening verified by automated scanner rather than manual checklists",
            "Idempotent Ansible playbooks ensuring repeatable, auditable server baselines",
          ],
          fr: [
            "Stockage distribué et haute disponibilité sur chaque site d'exploitation",
            "Durcissement CIS Benchmark vérifié par scanner automatisé plutôt que déclaratif",
            "Playbooks Ansible idempotents garantissant un socle serveur reproductible",
          ],
        },
        riskMitigated: {
          en: "Configuration drift across sites and unhardened host operating systems.",
          fr: "Dérive de configuration entre sites et systèmes hôtes insuffisamment durcis.",
        },
      },
      {
        id: "wazuh",
        x: 334,
        y: 230,
        w: 212,
        h: 112,
        tag: "05 // DETECTION",
        title: "WAZUH XDR",
        subtitle: { en: "MITRE ATT&CK · Grafana", fr: "MITRE ATT&CK · Grafana" },
        role: {
          en: "Centralizes security telemetry with rules mapped to MITRE ATT&CK techniques alongside Prometheus and Grafana alerting.",
          fr: "Centralise la télémétrie sécurité avec règles mappées sur MITRE ATT&CK, complétée par Prometheus et Grafana.",
        },
        controls: {
          en: [
            "Wazuh XDR detection rules mapped to concrete MITRE ATT&CK techniques from EBIOS RM",
            "Prometheus and Grafana supervision with severity-routed alerting",
            "Full control mapping against ISO 27001 Annex A and NIS2 requirements",
          ],
          fr: [
            "Règles Wazuh XDR rattachées aux techniques MITRE ATT&CK issues d'EBIOS RM",
            "Supervision Prometheus et Grafana avec routage d'alertes par criticité",
            "Cartographie complète sur l'annexe A d'ISO 27001 et les exigences NIS2",
          ],
        },
        riskMitigated: {
          en: "Silent dwell time during multi-day lateral movement and blind infrastructure failures.",
          fr: "Présence silencieuse prolongée lors d'un mouvement latéral et pannes non détectées.",
        },
      },
      {
        id: "backup",
        x: 650,
        y: 230,
        w: 212,
        h: 112,
        tag: "06 // RESILIENCE",
        title: "3-2-1 IMMUTABLE",
        subtitle: { en: "Sovereign S3 · WORM", fr: "S3 souverain · WORM" },
        role: {
          en: "Protects recovery point objectives through a 3-2-1 backup chain ending in immutable, sovereign-hosted object storage.",
          fr: "Garantit la reprise d'activité via une chaîne 3-2-1 aboutissant dans un stockage objet immuable hébergé en souverain.",
        },
        controls: {
          en: [
            "3-2-1 backup architecture isolated on a dedicated backup VLAN with no user access",
            "Immutable sovereign object storage (WORM) resistant to ransomware deletion",
            "Honest dossier conclusion costing out exit from the remaining US collaboration suite",
          ],
          fr: [
            "Stratégie 3-2-1 isolée sur VLAN dédié sans aucun accès depuis les postes utilisateurs",
            "Stockage objet souverain immuable (WORM) résistant à l'effacement par rançongiciel",
            "Conclusion transparente chiffrant la sortie de la suite collaborative américaine restante",
          ],
        },
        riskMitigated: {
          en: "Ransomware backup wiping and unrecoverable multi-site operational shutdown.",
          fr: "Destruction des sauvegardes par rançongiciel et arrêt prolongé des trois sites.",
        },
      },
    ],
    edges: [
      { from: "sites", to: "stormshield", label: { en: "IPSec IKEv2", fr: "IPSec IKEv2" } },
      { from: "stormshield", to: "ad-tier", label: { en: "VLANs · MFA", fr: "VLANs · MFA" } },
      { from: "stormshield", to: "proxmox", label: { en: "flow matrix", fr: "matrice flux" } },
      { from: "proxmox", to: "wazuh", label: { en: "ATT&CK logs", fr: "logs ATT&CK" }, dashed: true },
      { from: "ad-tier", to: "wazuh", label: { en: "Tier 0 audit", fr: "audit Tier 0" }, dashed: true },
      { from: "proxmox", to: "backup", label: { en: "3-2-1 WORM", fr: "3-2-1 WORM" }, dashed: true, route: "bottom" },
    ],
    threatPath: {
      label: { en: "Lateral movement & ransomware containment", fr: "Simulation pivot latéral et rançongiciel" },
      steps: [
        {
          nodeId: "stormshield",
          edgeIndex: 2,
          attack: { en: "1. Compromised workstation scans internal subnets", fr: "1. Un poste compromis scanne les sous-réseaux" },
          verdict: { en: "BLOCKED BY 11-VLAN MATRIX", fr: "BLOQUÉ PAR MATRICE 11 VLANS" },
          detail: {
            en: "Stormshield SNS enforces deny-by-default inter-VLAN rules; admin and backup subnets reject direct traffic from user VLANs.",
            fr: "Stormshield SNS applique le refus par défaut inter-VLAN ; les VLANs admin et sauvegarde rejettent tout flux direct utilisateur.",
          },
        },
        {
          nodeId: "ad-tier",
          edgeIndex: 1,
          attack: { en: "2. Attempt to escalate to Domain Admin", fr: "2. Tentative d'élévation vers Domain Admin" },
          verdict: { en: "STOPPED BY AD TIERING", fr: "ARRÊTÉ PAR LE TIERING AD" },
          detail: {
            en: "Tier 0 credentials never authenticate on Tier 2 endpoints; administration requires a hardened PAW, MFA, and Teleport bastion.",
            fr: "Aucun compte Tier 0 ne s'authentifie sur un poste Tier 2 ; l'administration impose PAW durci, MFA et bastion Teleport.",
          },
        },
        {
          nodeId: "wazuh",
          edgeIndex: 3,
          attack: { en: "3. Quiet credential dumping & lateral probing", fr: "3. Dumping discret et reconnaissance latérale" },
          verdict: { en: "FLAGGED IN WAZUH XDR", fr: "DÉTECTÉ DANS WAZUH XDR" },
          detail: {
            en: "Firewall deny logs and host telemetry correlate against ATT&CK rules in Wazuh with severity-routed Grafana alerts.",
            fr: "Les logs de refus pare-feu et la télémétrie hôte déclenchent les règles ATT&CK dans Wazuh avec alerte routée par criticité.",
          },
        },
        {
          nodeId: "backup",
          edgeIndex: 5,
          attack: { en: "4. Ransomware attempts to wipe backups", fr: "4. Le rançongiciel tente d'effacer les sauvegardes" },
          verdict: { en: "PRESERVED BY IMMUTABLE WORM", fr: "PRÉSERVÉ PAR WORM IMMUABLE" },
          detail: {
            en: "Off-site sovereign object storage enforces immutability under the 3-2-1 plan, preserving clean recovery points.",
            fr: "Le stockage objet souverain applique l'immutabilité dans la chaîne 3-2-1 et protège les points de restauration.",
          },
        },
      ],
    },
  },

  cyberlearn: {
    eyebrow: { en: "// INTERACTIVE ARCHITECTURE", fr: "// ARCHITECTURE INTERACTIVE" },
    title: {
      en: "Row-level database isolation and automated lesson pipeline",
      fr: "Isolation PostgreSQL par ligne (RLS) et pipeline de contenu",
    },
    caption: {
      en: "Select a node to inspect how CyberLearn enforces fail-closed multi-tenant authorisation directly inside PostgreSQL.",
      fr: "Sélectionnez un nœud pour inspecter comment CyberLearn impose une autorisation multi-tenant fail-closed directement dans PostgreSQL.",
    },
    nodes: [
      {
        id: "nextjs",
        x: 18,
        y: 124,
        w: 212,
        h: 116,
        tag: "01 // APPLICATION",
        title: "NEXT.JS 15 APP",
        subtitle: { en: "Turborepo · DevSecOps", fr: "Turborepo · DevSecOps" },
        role: {
          en: "French-first learning platform delivering sequenced DevOps and DevSecOps tracks, streaks, quests, and learner analytics.",
          fr: "Plateforme d'apprentissage French-first proposant des parcours DevOps et DevSecOps séquencés, quêtes et suivi de progression.",
        },
        controls: {
          en: [
            "Structured progression schema enforcing prerequisites across sequenced tracks",
            "Treats the application layer as untrusted on its own for data isolation",
            "Monorepo architecture keeping shared types and validation in sync",
          ],
          fr: [
            "Schéma de progression structuré garantissant les prérequis entre parcours",
            "Ne fait jamais confiance à la seule couche applicative pour isoler les données",
            "Architecture monorepo maintenant types et validations synchronisés",
          ],
        },
        riskMitigated: {
          en: "Broken progression state and inconsistent client/server validation rules.",
          fr: "Incohérences de progression et règles de validation divergentes entre client et serveur.",
        },
      },
      {
        id: "supabase-auth",
        x: 334,
        y: 36,
        w: 212,
        h: 112,
        tag: "02 // IDENTITY",
        title: "SUPABASE AUTH",
        subtitle: { en: "Signed JWT · auth.uid()", fr: "JWT signé · auth.uid()" },
        role: {
          en: "Authenticates learners and attaches a cryptographically verified session identity to every database request.",
          fr: "Authentifie les apprenants et attache une identité de session vérifiée cryptographiquement à chaque requête base.",
        },
        controls: {
          en: [
            "Verified JWT claims mapped directly into PostgreSQL session context",
            "Strict separation between user-scoped client keys and privileged server paths",
          ],
          fr: [
            "Claims JWT vérifiés injectés directement dans le contexte de session PostgreSQL",
            "Séparation stricte entre clés utilisateur et chemins serveur privilégiés",
          ],
        },
        riskMitigated: {
          en: "Forged user IDs passed in request parameters or client-side session tampering.",
          fr: "Falsification d'identifiant utilisateur dans les paramètres ou manipulation de session.",
        },
      },
      {
        id: "remotion",
        x: 334,
        y: 230,
        w: 212,
        h: 112,
        tag: "03 // MEDIA PIPELINE",
        title: "REMOTION + TTS",
        subtitle: { en: "Scripts · ElevenLabs", fr: "Scripts · ElevenLabs" },
        role: {
          en: "Compiles written technical scripts into narrated lesson videos so a solo maintainer can sustain a full catalogue.",
          fr: "Transforme des scripts techniques en leçons vidéo narrées afin qu'un créateur solo puisse maintenir tout le catalogue.",
        },
        controls: {
          en: [
            "Version-controlled lesson scripts compiled reproducibly into video assets",
            "Decoupled from live learner database credentials and production user data",
          ],
          fr: [
            "Scripts de leçons versionnés et compilés de manière reproductible en médias vidéo",
            "Totalement découplé des identifiants de base de production et des données apprenants",
          ],
        },
        riskMitigated: {
          en: "Content pipeline coupling with production database secrets.",
          fr: "Couplage du pipeline de génération média avec les secrets de base de production.",
        },
      },
      {
        id: "pg-rls",
        x: 650,
        y: 124,
        w: 212,
        h: 116,
        tag: "04 // TRUST BOUNDARY",
        title: "POSTGRESQL RLS",
        subtitle: { en: "Fail-closed · Prisma", fr: "Fail-closed · Prisma" },
        role: {
          en: "Pushes authorisation all the way down to individual database rows so queries fail closed by default.",
          fr: "Descend la frontière d'autorisation jusqu'à chaque ligne PostgreSQL pour que toute requête se referme par défaut.",
        },
        controls: {
          en: [
            "Row-Level Security enabled across tenant tables with explicit ownership predicates",
            "Survives a buggy API route or an engineer forgetting a WHERE user_id clause",
            "Tested explicitly to verify cross-tenant reads and mutations fail closed",
          ],
          fr: [
            "Row-Level Security activée sur les tables utilisateur avec prédicats explicites",
            "Résiste à une route d'API boguée ou à un filtre WHERE user_id oublié",
            "Politiques testées pour prouver que toute lecture ou écriture croisée échoue",
          ],
        },
        riskMitigated: {
          en: "IDOR data leaks and cross-tenant exposure caused by application-layer authorisation bugs.",
          fr: "Fuites IDOR et exposition inter-utilisateurs dues à un bug d'autorisation applicative.",
        },
        snippet: {
          file: "supabase/rls-policy.sql",
          code: `ALTER TABLE learner_progress ENABLE ROW LEVEL SECURITY;\n\nCREATE POLICY "learner_own_rows"\n  ON learner_progress FOR ALL\n  USING (auth.uid() = user_id)\n  WITH CHECK (auth.uid() = user_id);`,
        },
      },
    ],
    edges: [
      { from: "nextjs", to: "supabase-auth", label: { en: "JWT session", fr: "session JWT" } },
      { from: "supabase-auth", to: "pg-rls", label: { en: "auth.uid()", fr: "auth.uid()" } },
      { from: "nextjs", to: "pg-rls", label: { en: "scoped query", fr: "requête filtrée" } },
      { from: "remotion", to: "nextjs", label: { en: "video assets", fr: "médias vidéo" }, dashed: true },
    ],
    threatPath: {
      label: { en: "IDOR & buggy API route walkthrough", fr: "Simulation IDOR et route API boguée" },
      steps: [
        {
          nodeId: "nextjs",
          edgeIndex: 2,
          attack: { en: "1. API route forgets tenant filter on learner_id", fr: "1. Une route API oublie le filtre sur learner_id" },
          verdict: { en: "DEFENCE DOES NOT RELY ON APP", fr: "DÉFENSE NON LIMITÉE À L'APP" },
          detail: {
            en: "Even if a route handler omits the WHERE user_id predicate, the request still hits PostgreSQL under the learner's JWT context.",
            fr: "Même si un handler omet le filtre WHERE user_id, la requête arrive dans PostgreSQL sous le contexte JWT de l'apprenant.",
          },
        },
        {
          nodeId: "pg-rls",
          edgeIndex: 1,
          attack: { en: "2. Query tries to read another learner's rows", fr: "2. La requête tente de lire les lignes d'un tiers" },
          verdict: { en: "FAIL-CLOSED AT ROW LEVEL", fr: "BLOQUÉ AU NIVEAU DES LIGNES" },
          detail: {
            en: "PostgreSQL RLS evaluates auth.uid() = user_id on every row and silently drops unauthorized records before they leave the engine.",
            fr: "La RLS PostgreSQL évalue auth.uid() = user_id sur chaque ligne et écarte tout enregistrement non autorisé avant sortie.",
          },
        },
      ],
    },
  },
};
