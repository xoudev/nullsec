import type { Localized } from "@/lib/i18n";

export const radarAxes = [
  "GOVERNANCE",
  "NETWORK",
  "DEFENSE",
  "RISK",
  "AUDIT",
  "COMPLIANCE",
] as const;

export type RadarAxis  = typeof radarAxes[number];
export type RadarValues = Record<RadarAxis, number>;

export type ClearanceStatus = "GRANTED" | "PENDING" | "EXPIRED" | "REVOKED";

export type Clearance = {
  status: ClearanceStatus;
  date: string;           // display format: YYYY.MM
  level: string;          // zero-padded display number, e.g. "01"
  title: Localized<string>; // FR must avoid em-dashes (owner rule)
  issuer: string;
  credentialId: string | null;
  credentialUrl: string | null; // links to issuer verification page; null = no link
  validates: Localized<string>; // one-line summary of what the cert covers
  radar: RadarValues;           // axis values 0–100
  score?: string;               // optional exam score for an obtained cert, e.g. "80%"
  /** How the CV names a target (scripts/build-cv.mjs), when the display
   *  title is too long or set in capitals. Defaults to the title. */
  cvName?: string;
  /** When it lapses, YYYY.MM like `date`: a certification is a dated claim. */
  expires?: string;
  /** The certificate itself, when it can be shown: the PDF under /public,
   *  its page count, its first page as an image (the entry's exhibit, under
   *  public/docs/covers) and its language when it has only one. Read in the
   *  site's reader, /<locale>/docs/<file name> (lib/documents.ts). */
  document?: { href: string; pages: number; cover: string; lang?: "en" | "fr" };
};

export const clearances: Clearance[] = [
  {
    status: "GRANTED",
    date: "2026.03",
    level: "01",
    title: {
      en: "CSNA · STORMSHIELD NETWORK ADMINISTRATOR",
      fr: "CSNA · STORMSHIELD NETWORK ADMINISTRATOR",
    },
    issuer: "STORMSHIELD",
    credentialId: null,
    credentialUrl: null,
    validates: {
      en: "stormshield network security, firewall administration, policy management",
      fr: "sécurité réseau Stormshield, administration des pare-feu, gestion des politiques de filtrage",
    },
    score: "80%",
    // Issued 2026-05-19, three years.
    expires: "2029.05",
    document: {
      href: "/docs/certificat-csna.pdf",
      pages: 1,
      cover: "/docs/covers/certificat-csna.jpg",
      lang: "en",
    },
    radar: {
      GOVERNANCE: 20,
      NETWORK:    80,
      DEFENSE:    85,
      RISK:       30,
      AUDIT:      10,
      COMPLIANCE: 25,
    },
  },
  // Roadmap targets — [PENDING] shows trajectory, which matters as much as the
  // held cert on a 21-year-old profile. Dates are targets, not bookings.
  {
    status: "PENDING",
    date: "→ 2027",
    level: "02",
    title: {
      en: "AZ-104 · MICROSOFT AZURE ADMINISTRATOR",
      fr: "AZ-104 · MICROSOFT AZURE ADMINISTRATOR",
    },
    cvName: "AZ-104",
    issuer: "MICROSOFT",
    credentialId: null,
    credentialUrl: null,
    validates: {
      en: "Azure identities and RBAC, virtual networking, compute, storage, governance and monitoring",
      fr: "identités et RBAC Azure, réseaux virtuels, compute, stockage, gouvernance et supervision",
    },
    radar: {
      GOVERNANCE: 65,
      NETWORK:    85,
      DEFENSE:    70,
      RISK:       50,
      AUDIT:      45,
      COMPLIANCE: 60,
    },
  },
  {
    status: "PENDING",
    date: "→ 2027",
    level: "03",
    title: {
      en: "SC-500 · CLOUD & AI SECURITY ENGINEER",
      fr: "SC-500 · CLOUD & AI SECURITY ENGINEER",
    },
    cvName: "SC-500",
    issuer: "MICROSOFT",
    credentialId: null,
    credentialUrl: null,
    validates: {
      en: "end-to-end cloud and AI security controls, Entra ID, Defender for Cloud, Sentinel, threat protection",
      fr: "contrôles de sécurité cloud et IA de bout en bout, Entra ID, Defender for Cloud, Sentinel, détection",
    },
    radar: {
      GOVERNANCE: 75,
      NETWORK:    75,
      DEFENSE:    95,
      RISK:       80,
      AUDIT:      70,
      COMPLIANCE: 75,
    },
  },
  {
    status: "PENDING",
    date: "→ 2028",
    level: "04",
    title: {
      en: "CKA · CERTIFIED KUBERNETES ADMINISTRATOR",
      fr: "CKA · CERTIFIED KUBERNETES ADMINISTRATOR",
    },
    cvName: "CKA",
    issuer: "CLOUD NATIVE COMPUTING FOUNDATION",
    credentialId: null,
    credentialUrl: null,
    validates: {
      en: "Kubernetes cluster architecture, RBAC, NetworkPolicies, workloads, hardening and troubleshooting",
      fr: "architecture de clusters Kubernetes, RBAC, NetworkPolicies, workloads, durcissement et diagnostic",
    },
    radar: {
      GOVERNANCE: 45,
      NETWORK:    90,
      DEFENSE:    85,
      RISK:       60,
      AUDIT:      55,
      COMPLIANCE: 50,
    },
  },
];
