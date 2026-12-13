// Competence domains for the Toolkit section (its number: lib/sections.ts).
// Data-driven, mirrors the "content as data" pattern used by work / dispatches.
// `proof` is a short, truthful evidence line revealed on hover/focus; omit when
// there is nothing concrete to point at rather than inventing one.
// `proofHref` links to an internal case study when the skill is demonstrated there.
// Order reflects the target profile: DevSecOps, Cloud and Security Engineering first;
// GRC and governance as a complementary foundation.

import type { Localized } from "@/lib/i18n";

export type ToolkitEntry = {
  label: string;
  proof?: Localized<string>;
  proofHref?: string;
};

export type ToolkitDomain = {
  title: Localized<string>;
  entries: ToolkitEntry[];
};

export const toolkitDomains: ToolkitDomain[] = [
  {
    title: { en: "DEVSECOPS / CLOUD", fr: "DEVSECOPS / CLOUD" },
    entries: [
      {
        label: "Terraform",
        proof: {
          en: "Azure IaC, Entra ID remote state, Trivy gate · Hardened Azure",
          fr: "IaC Azure, state distant Entra ID, gate Trivy · Hardened Azure",
        },
        proofHref: "/work/hardened-azure-infrastructure",
      },
      {
        label: "Azure / Entra OIDC",
        proof: {
          en: "Secretless GitHub to Entra ID federation, Key Vault deny-by-default",
          fr: "Fédération GitHub vers Entra ID sans secret, Key Vault en Deny par défaut",
        },
        proofHref: "/work/hardened-azure-infrastructure",
      },
      {
        label: "HashiCorp Vault",
        proof: {
          en: "Dynamic PostgreSQL credentials (1h TTL) · Hardened Flask App",
          fr: "Identifiants PostgreSQL dynamiques (TTL 1 h) · Hardened Flask App",
        },
        proofHref: "/work/hardened-flask-app",
      },
      {
        label: "Docker & Seccomp",
        proof: {
          en: "Chainguard digest-pinned, non-root, read-only, cap_drop ALL, custom seccomp",
          fr: "Chainguard épinglée par digest, non-root, read-only, cap_drop ALL, seccomp custom",
        },
        proofHref: "/work/hardened-flask-app",
      },
      {
        label: "Kubernetes (K8s · learning)",
        proof: {
          en: "Actively learning K8s security: cluster hardening, RBAC, NetworkPolicies and pod isolation",
          fr: "En montée en compétence K8s : durcissement de clusters, RBAC, NetworkPolicies et isolation pods",
        },
      },
      {
        label: "GitHub Actions CI/CD",
        proof: {
          en: "SHA-pinned actions, split runners, SAST/SCA/DAST gates",
          fr: "Actions épinglées par SHA, runners séparés, gates SAST/SCA/DAST",
        },
        proofHref: "/work/hardened-flask-app",
      },
      {
        label: "Trivy & Semgrep",
        proof: {
          en: "Blocking Dockerfile, IaC, dependency and code scans + dated exceptions",
          fr: "Scans bloquants Dockerfile, IaC, dépendances et code + exceptions datées",
        },
        proofHref: "/work/hardened-flask-app",
      },
      {
        label: "Gitleaks & Hadolint",
        proof: {
          en: "Full git history secret scanning and Dockerfile linting in CI",
          fr: "Scan de secrets sur tout l'historique git et lint Dockerfile en CI",
        },
        proofHref: "/work/hardened-flask-app",
      },
      {
        label: "OWASP ZAP (DAST)",
        proof: {
          en: "Baseline scan against running container stack + justified rule exclusions",
          fr: "Scan baseline sur la stack en marche + exclusions de règles justifiées",
        },
        proofHref: "/work/hardened-flask-app",
      },
      {
        label: "CSP / HSTS",
        proof: {
          en: "Strict CSP, X-Frame-Options DENY, nosniff, COOP/CORP · Hardened Flask App",
          fr: "CSP stricte, X-Frame-Options DENY, nosniff, COOP/CORP · Hardened Flask App",
        },
        proofHref: "/work/hardened-flask-app",
      },
    ],
  },
  {
    title: { en: "INFRASTRUCTURE / NETWORK", fr: "INFRASTRUCTURE / RÉSEAU" },
    entries: [
      {
        label: "Stormshield",
        proof: {
          en: "CSNA certified (80%) · NGFW architecture design",
          fr: "Certifié CSNA (80 %) · conception d'architecture NGFW",
        },
        proofHref: "/work/zero-trust-architecture",
      },
      {
        label: "VLAN Segmentation",
        proof: {
          en: "11 VLANs, deny-by-default flow matrix + Azure VNet / NSG",
          fr: "11 VLANs, matrice de flux en refus par défaut + VNet / NSG Azure",
        },
        proofHref: "/work/zero-trust-architecture",
      },
      {
        label: "Proxmox VE",
        proof: {
          en: "Homelab hypervisor and 3-site HA cluster design",
          fr: "Hyperviseur du homelab et conception de cluster HA 3 sites",
        },
        proofHref: "/work/homelab-proxmox",
      },
      {
        label: "Linux",
        proof: {
          en: "CachyOS daily driver · cgroups, capabilities, self-hosted runner",
          fr: "CachyOS au quotidien · cgroups, capabilities, runner self-hosted",
        },
        proofHref: "/work/homelab-proxmox",
      },
      {
        label: "Active Directory",
        proof: {
          en: "Hybrid AD, 0/1/2 tiering, GPO hardening",
          fr: "AD hybride, tiering 0/1/2, durcissement par GPO",
        },
        proofHref: "/work/zero-trust-architecture",
      },
      {
        label: "IPSec VPN & Teleport",
        proof: {
          en: "Full-mesh IKEv2 across 3 sites and SSH bastion",
          fr: "Maillage complet IKEv2 sur 3 sites et bastion SSH",
        },
        proofHref: "/work/zero-trust-architecture",
      },
      {
        label: "Ansible",
        proof: {
          en: "Idempotent provisioning and hardening playbooks",
          fr: "Playbooks de provisionnement et durcissement idempotents",
        },
        proofHref: "/work/zero-trust-architecture",
      },
    ],
  },
  {
    title: { en: "APPSEC / DEFENSE", fr: "APPSEC / DÉFENSE" },
    entries: [
      {
        label: "PostgreSQL RLS",
        proof: {
          en: "Fail-closed row-level tenant isolation · CyberLearn & Toron",
          fr: "Isolation multi-tenant au niveau ligne (fail-closed) · CyberLearn et Toron",
        },
        proofHref: "/work/cyberlearn",
      },
      {
        label: "mTLS & Ed25519",
        proof: {
          en: "Offline double-signing and step-ca enrolment · Hune",
          fr: "Double signature hors ligne et enrôlement step-ca · Hune",
        },
        proofHref: "/work/hune",
      },
      {
        label: "Wazuh XDR",
        proof: {
          en: "Live SIEM detection engineering in the homelab",
          fr: "Ingénierie de détection SIEM sur vrais journaux dans le homelab",
        },
        proofHref: "/work/homelab-proxmox",
      },
      {
        label: "Grafana / Prometheus",
        proof: {
          en: "Supervision and severity-routed alerting · 3 sites",
          fr: "Supervision et alerting routé par criticité · 3 sites",
        },
        proofHref: "/work/zero-trust-architecture",
      },
      {
        label: "Side-Channel / STM32",
        proof: {
          en: "Median timing attack recovery via UART/JTAG · Cryptographic Audit",
          fr: "Attaque temporelle sur médiane via UART/JTAG · Audit Cryptographique",
        },
        proofHref: "/work/cryptographic-audit",
      },
      {
        label: "Burp Suite & Wireshark",
        proof: {
          en: "Web pentest and traffic analysis · Root-Me & labs",
          fr: "Pentest web et analyse de trafic · Root-Me et labs",
        },
      },
      {
        label: "Nmap / Metasploit / OSINT",
        proof: {
          en: "Recon, service mapping and exploitation labs · Root-Me",
          fr: "Reconnaissance, cartographie de services et labs · Root-Me",
        },
      },
    ],
  },
  {
    title: { en: "ENGINEERING / CODE", fr: "INGÉNIERIE / CODE" },
    entries: [
      {
        label: "Python (Flask · Pytest)",
        proof: {
          en: "Hardened API, Ruff lint, socket & error-leak unit tests",
          fr: "API durcie, lint Ruff, tests unitaires socket et non-fuite d'erreur",
        },
        proofHref: "/work/hardened-flask-app",
      },
      {
        label: "Bash & PowerShell",
        proof: {
          en: "Idempotent lab/bootstrap scripts (set -euo pipefail) & AD automation",
          fr: "Scripts idempotents (set -euo pipefail) et automatisation AD",
        },
        proofHref: "/work/hardened-azure-infrastructure",
      },
      {
        label: "TypeScript & Next.js 16",
        proof: {
          en: "Full-stack TypeScript monorepo · CyberLearn",
          fr: "Monorepo TypeScript full-stack · CyberLearn",
        },
        proofHref: "/work/cyberlearn",
      },
      {
        label: "React & Tailwind",
        proof: {
          en: "Component architecture and UI engineering · CyberLearn",
          fr: "Architecture composants et intégration UI · CyberLearn",
        },
        proofHref: "/work/cyberlearn",
      },
      {
        label: "Supabase & Prisma",
        proof: {
          en: "Data layer, PostgreSQL RLS and backend · CyberLearn",
          fr: "Couche de données, PostgreSQL RLS et backend · CyberLearn",
        },
        proofHref: "/work/cyberlearn",
      },
      {
        label: "Git & Supply-Chain",
        proof: {
          en: "SHA-pinned GitHub Actions, Dependabot, signed commits",
          fr: "GitHub Actions épinglées par SHA, Dependabot, commits signés",
        },
        proofHref: "/work/hardened-flask-app",
      },
      {
        label: "Typst (Docs-as-Code)",
        proof: {
          en: "Reproducible CV-as-code compiled from typed TypeScript source",
          fr: "CV-as-code reproductible compilé depuis les sources TypeScript",
        },
      },
    ],
  },
  {
    title: { en: "GRC / GOVERNANCE", fr: "GRC / GOUVERNANCE" },
    entries: [
      {
        label: "EBIOS RM",
        proof: {
          en: "5 risk analyses at Arvato + Space GRC Mission",
          fr: "5 analyses de risques chez Arvato + Mission GRC Spatiale",
        },
        proofHref: "/work/space-grc-mission",
      },
      {
        label: "ISO 27001 & NIS2",
        proof: {
          en: "ISMS alignment at Arvato + Toron compliance engine",
          fr: "Alignement SMSI chez Arvato + moteur de conformité Toron",
        },
        proofHref: "/work/toron",
      },
      {
        label: "MITRE ATT&CK",
        proof: {
          en: "Threat modelling and detection mapping · Zero Trust",
          fr: "Modélisation des menaces et cartographie des détections · Zero Trust",
        },
        proofHref: "/work/zero-trust-architecture",
      },
      {
        label: "Vulnerability Mgmt (CVSS)",
        proof: {
          en: "Contextual triage and SLA tracking in JIRA · Arvato",
          fr: "Priorisation contextuelle et suivi SLA sous JIRA · Arvato",
        },
      },
      {
        label: "PSSI & CIS Benchmark",
        proof: {
          en: "Security-policy drafting at Arvato · scanner-verified hardening",
          fr: "Rédaction de la PSSI chez Arvato · durcissement vérifié par scanner",
        },
        proofHref: "/work/zero-trust-architecture",
      },
    ],
  },
];

export const toolkitEntryCount = toolkitDomains.reduce(
  (n, d) => n + d.entries.length,
  0,
);

const EVIDENCE_CONTEXTS = ["Arvato", "CSNA", "Root-Me"];

export function domainEvidence(domain: ToolkitDomain): { contexts: string[]; works: string[] } {
  const contexts = EVIDENCE_CONTEXTS.filter((name) =>
    domain.entries.some((e) => e.proof?.en.includes(name) || e.proof?.fr.includes(name)),
  );
  const works: string[] = [];
  for (const e of domain.entries) {
    const slug = e.proofHref?.replace(/^\/work\//, "");
    if (slug && !works.includes(slug)) works.push(slug);
  }
  return { contexts, works };
}
