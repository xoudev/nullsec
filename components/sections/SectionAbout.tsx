import { profile } from "@/profile";
import { getT } from "@/lib/i18n-static";
import type { Locale } from "@/lib/locale";
import { section, sectionLabel } from "@/lib/sections";

/**
 * The profile as a facts sheet and narrative on an inverted bone editorial
 * paper surface (RHYTHM 3 polarity shift). High-contrast WCAG AA palette:
 * void ink (#0F0F12) on bone (#F2EFE8) = 16.66:1, secondary metadata at
 * rgba(15,15,18,0.72) (>= 7.6:1), blood used strictly as a solid badge fill
 * behind void text (6.72:1) or as a structural rule.
 */
export function SectionAbout({ l }: { l: Locale }) {
  const { t, tr } = getT(l);

  const facts = [
    [tr("LOCATION", "LIEU"), `${profile.city}, ${profile.country}`],
    [tr("SCHOOL", "ÉCOLE"), "Guardia Cybersecurity School"],
    [tr("CURRENT", "EN POSTE"), tr("ISMS Apprentice · ISO 27001 PMO @ Arvato", "Alternant SMSI · PMO ISO 27001 @ Arvato")],
    [tr("PROGRAMME", "FORMATION"), tr("MSc Offensive / Defensive, 2026 - 2028", "Mastère offensif / défensif, 2026 - 2028")],
    [tr("FOCUS", "FOCUS"), tr("Security Engineering · DevSecOps · Cloud · GRC", "Ingénierie Sécurité · DevSecOps · Cloud · GRC")],
    [tr("AVAILABLE", "DISPO"), t(profile.available)],
  ] as const;

  const story = [
    tr(
      "Two years through computer science at EPSI (DevOps, systems and networks) before specialising in cybersecurity at Guardia. Starting with infrastructure, containers, and build pipelines turned out to be the best foundation for security engineering: you cannot reason about how a system fails until you have built one, broken a control on purpose, and watched what actually stops an attacker.",
      "Deux ans d'informatique à l'EPSI (DevOps, systèmes et réseaux) avant de basculer sur la cybersécurité à Guardia. Commencer par l'infrastructure, les conteneurs et les pipelines de build aura été la meilleure école d'ingénierie sécurité : on ne comprend comment un système cède qu'en l'ayant monté soi-même et en cassant volontairement ses contrôles pour vérifier ce qui tient vraiment.",
    ),
    tr(
      "My target role is Security Engineering and DevSecOps: container hardening, dynamic secrets with HashiCorp Vault, secretless cloud delivery through Terraform and Entra ID OIDC, blocking SAST/SCA/DAST CI pipelines, and active ramp-up on Kubernetes (K8s) security. Alongside those engineering labs, my apprenticeship at Arvato runs inside second-line Internal Control where I act as PMO for the ISO 27001 implementation (steering the certification roadmap across IT and business teams, 5 EBIOS RM risk analyses, JIRA/CVSS vulnerability triage, field audits), while pursuing an offensive/defensive Mastère through September 2028. Governance is my force multiplier: policies only matter when they translate into hardened pipelines, least-privilege infrastructure, and verifiable evidence.",
      "Mon cap prioritaire, c'est l'Ingénierie Sécurité et le DevSecOps : durcissement de conteneurs, secrets dynamiques avec HashiCorp Vault, déploiement cloud sans secret via Terraform et Entra ID OIDC, pipelines CI SAST/SCA/DAST bloquants, et montée en compétence active sur la sécurité Kubernetes (K8s). En parallèle de ces labs techniques, j'interviens chez Arvato comme PMO de l'implémentation ISO 27001 (pilotage de la feuille de route entre IT et métiers, 5 analyses EBIOS RM, priorisation de vulnérabilités JIRA/CVSS, audits terrain), tout en poursuivant un Mastère offensif et défensif jusqu'en septembre 2028. La gouvernance est un démultiplicateur : une politique n'a de valeur que traduite en pipelines durcis, en infrastructure au moindre privilège et en preuves vérifiables.",
    ),
  ];

  return (
    <section
      id="about"
      data-section-id={section("about").id}
      aria-label={tr("About", "À propos")}
      className="about-section about-section--bone"
      style={{
        padding: "clamp(4.5rem, 8.5vw, 8rem) clamp(1.5rem, 4vw, 3rem)",
        position: "relative",
      }}
    >
      <div className="about-eyebrow-row" aria-hidden="true">
        <span className="about-eyebrow-badge">
          {tr(sectionLabel("about", "en"), sectionLabel("about", "fr"))}
        </span>
        <span className="about-eyebrow-meta">
          {tr("DOSSIER · SECURITY ENGINEER & DEVSECOPS", "DOSSIER · INGÉNIEUR SÉCURITÉ & DEVSECOPS")}
        </span>
      </div>

      <div data-reveal="" style={{ "--reveal-y": "36px", "--reveal-duration": "0.8s" } as React.CSSProperties}>
        <p
          aria-label={t(profile.bio)}
          className="about-statement"
        >
          {t(profile.bio)}
        </p>

        <div className="about-grid">
          <dl className="about-facts" aria-label={tr("Profile facts", "Repères du profil")}>
            {facts.map(([label, value]) => (
              <div key={label} className="about-fact">
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>

          <div className="about-story">
            {story.map((text) => (
              <p key={text.slice(0, 24)} className="about-text">
                {text}
              </p>
            ))}
          </div>

          <div aria-hidden="true" className="ghost-year about-ghost" data-year={String(new Date().getFullYear())} />
        </div>
      </div>
    </section>
  );
}
