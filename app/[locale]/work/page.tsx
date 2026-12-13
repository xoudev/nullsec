import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DossierGrid } from "@/components/DossierGrid";
import { profile } from "@/profile";
import { LOCALES, isLocale, localePath, type Locale } from "@/lib/locale";
import { ogBase } from "@/lib/seo";
import { section, sectionLabel } from "@/lib/sections";

/* ─── Static generation ─── */
export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

const COPY = {
  en: {
    title: "Fieldwork",
    metaTitle: "Security engineering and DevSecOps projects",
    heading: "Labs, tools and architectures.",
    intro:
      "Case studies across DevSecOps, cloud IaC, container hardening, AppSec, homelab detection, and GRC. Each file follows the same structure: context, role, deliverables, and verifiable outcome.",
    description: `Projects by ${profile.fullName}: Hardened Flask App (Vault & CI/CD), Hardened Azure Infrastructure (Terraform & OIDC), Hune, CyberLearn, Zero Trust, Toron.`,
  },
  fr: {
    title: "Travaux de terrain",
    metaTitle: "Projets ingénierie sécurité et DevSecOps",
    heading: "Labs, outils et architectures.",
    intro:
      "Études de cas en DevSecOps, IaC cloud, durcissement conteneur, AppSec, détection homelab et GRC. Chaque dossier suit la même trame : contexte, rôle, livrables et résultat vérifiable.",
    description: `Projets de ${profile.fullName} : Hardened Flask App (Vault et CI/CD), Hardened Azure Infrastructure (Terraform et OIDC), Hune, CyberLearn, Zero Trust, Toron.`,
  },
} as const;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const l: Locale = isLocale(locale) ? locale : "en";
  const c = COPY[l];
  const base = profile.siteUrl;
  return {
    title: c.metaTitle,
    description: c.description,
    alternates: {
      canonical: `${base}/${l}/work`,
      languages: {
        en: `${base}/en/work`,
        fr: `${base}/fr/work`,
        "x-default": `${base}/en/work`,
      },
    },
    // og:image comes from app/[locale]/work/opengraph-image.
    openGraph: {
      ...ogBase(l),
      title: `${c.metaTitle} · ${profile.fullName}`,
      description: c.description,
      url: `${base}/${l}/work`,
    },
  };
}

/* ─── Page ─── */
export default async function WorkIndexPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const l: Locale = locale;
  const c = COPY[l];

  return (
    <main
      id="main-content"
      tabIndex={-1}
      style={{
        minHeight: "100svh",
        backgroundColor: "var(--color-void)",
        color: "var(--color-bone)",
        padding: "clamp(1.5rem, 4vw, 3rem)",
      }}
    >
      {/* Top nav */}
      <nav
        aria-label={l === "fr" ? "Navigation du site" : "Site navigation"}
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "clamp(3rem, 7vw, 6rem)",
        }}
      >
        <Link
          href={localePath(l, "/")}
          className="hover-to-bone"
          style={{
            fontFamily: "var(--font-jetbrains-mono)",
            fontSize: "0.8rem",
            letterSpacing: "0.06em",
          }}
        >
          ← NULLSEC
        </Link>
        <span
          aria-hidden="true"
          style={{
            fontFamily: "var(--font-jetbrains-mono)",
            fontSize: "0.75rem",
            color: "var(--color-blood)",
            letterSpacing: "0.1em",
          }}
        >
          {sectionLabel("fieldwork", l)}
        </span>
      </nav>

      {/* Header */}
      <header style={{ marginBottom: "clamp(2.5rem, 5vw, 4rem)", maxWidth: "62rem" }}>
        <div
          aria-hidden="true"
          style={{
            fontFamily: "var(--font-jetbrains-mono)",
            fontSize: "0.75rem",
            color: "var(--color-blood)",
            letterSpacing: "0.1em",
            marginBottom: "1.25rem",
          }}
        >
          {`// ${section("fieldwork")[l]}`}
        </div>
        <h1
          style={{
            fontFamily: "var(--font-instrument-serif)",
            fontStyle: "italic",
            fontSize: "clamp(2.4rem, 6vw, 5rem)",
            lineHeight: 0.95,
            letterSpacing: "-0.02em",
            color: "var(--color-bone)",
            margin: "0 0 clamp(1.25rem, 2.5vw, 2rem)",
            maxWidth: "18ch",
          }}
        >
          {c.heading}
        </h1>
        <p
          style={{
            fontFamily: "var(--font-sans)",
            fontSize: "clamp(0.95rem, 1.15vw, 1.1rem)",
            color: "rgba(242,239,232,0.72)",
            lineHeight: 1.7,
            margin: 0,
            maxWidth: "60ch",
          }}
        >
          {c.intro}
        </p>
      </header>

      {/* The cards, as on the homepage, stacked on a phone (the index is the list). */}
      <DossierGrid l={l} stack />
    </main>
  );
}
