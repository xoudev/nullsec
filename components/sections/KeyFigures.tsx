import Link from "next/link";
import { profile } from "@/profile";
import { clearances } from "@/content/clearances";
import { getT } from "@/lib/i18n-static";
import type { Locale } from "@/lib/locale";

/**
 * Five verifiable figures right under the hero, set on an inverted bone
 * audit-sheet surface to break the dark vertical rhythm (RHYTHM 3) and anchor
 * the Security Engineering / DevSecOps positioning immediately.
 *
 * Every figure maps directly to a verifiable artefact in the portfolio:
 * - 0: zero static secrets between GitHub Actions and Azure (OIDC federation);
 * - 7: blocking security controls in hardened-flask-app CI (Gitleaks, Hadolint,
 *      Trivy, Ruff, Pytest, Semgrep, OWASP ZAP);
 * - 80%: Stormshield CSNA exam score (content/clearances.ts);
 * - 5: EBIOS RM risk analyses led at Arvato (profile.ts);
 * - Sept 2028: full-time availability (profile.available).
 */

const held = clearances.find((c) => c.status === "GRANTED" && c.score);

export function KeyFigures({ l }: { l: Locale }) {
  const { t, tr, lp } = getT(l);

  const score = held?.score ? tr(held.score, held.score.replace("%", "\u202F%")) : null;

  const figures: { value: string; label: React.ReactNode }[] = [
    {
      value: "0",
      label: (
        <>
          {tr("long-lived secrets between GitHub and Azure (", "secret longue durée entre GitHub et Azure (")}
          <Link href={lp("/work/hardened-azure-infrastructure")} className="key-figures-link">
            {tr("OIDC", "OIDC")}
          </Link>
          {")"}
        </>
      ),
    },
    {
      value: "7",
      label: (
        <>
          {tr("blocking CI security gates in ", "contrôles CI sécurité bloquants sur ")}
          <Link href={lp("/work/hardened-flask-app")} className="key-figures-link">
            Hardened Flask App
          </Link>
        </>
      ),
    },
    ...(score
      ? [{ value: score, label: tr("on the Stormshield CSNA exam", "à la certification CSNA Stormshield") }]
      : []),
    {
      value: "5",
      label: tr("EBIOS RM risk analyses delivered at Arvato", "analyses de risques EBIOS RM menées chez Arvato"),
    },
    {
      value: t(profile.available),
      label: tr("available full-time (apprentice @ Arvato)", "disponible en CDI (alternant @ Arvato)"),
    },
  ];

  return (
    <div className="key-figures key-figures--inverted" role="region" aria-labelledby="key-figures-title">
      <div className="key-figures-header">
        <h2 id="key-figures-title" className="key-figures-title">
          <span aria-hidden="true">{"// "}</span>
          {tr("Key metrics", "En chiffres")}
        </h2>
        <span className="key-figures-note" aria-hidden="true">
          {tr("CODE · CLOUD · GOVERNANCE", "CODE · CLOUD · GOUVERNANCE")}
        </span>
      </div>
      <ul className="key-figures-list">
        {figures.map((f) => (
          <li key={f.value} className="key-figures-item">
            <span className="key-figures-value">{f.value}</span>{" "}
            <span className="key-figures-label">{f.label}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
