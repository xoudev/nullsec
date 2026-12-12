import { profile } from "@/profile";
import { getT } from "@/lib/i18n-static";
import type { Locale } from "@/lib/locale";
import { section, sectionLabel } from "@/lib/sections";

const MONO = "var(--font-jetbrains-mono)";

/**
 * Asymmetric split composition (RHYTHM 3): sticky heading + scroll-scrubbed
 * progress rail on the left (desktop), timeline entries on the right.
 */
export function SectionExperience({ l }: { l: Locale }) {
  const { t, tr } = getT(l);

  return (
    <section
      id="experience"
      data-section-id={section("experience").id}
      aria-label={tr("Experience", "Expérience")}
      className="exp-section"
      style={{
        backgroundColor: "var(--color-void)",
        padding: "clamp(3.25rem, 6vw, 5.5rem) clamp(1.5rem, 4vw, 3rem)",
        position: "relative",
      }}
    >
      <div className="exp-layout">
        {/* Sticky left column on desktop */}
        <div className="exp-sticky">
          <div className="exp-label-row">
            <span
              aria-hidden="true"
              style={{
                fontFamily: MONO,
                fontSize: "0.75rem",
                color: "var(--color-blood)",
                letterSpacing: "0.1em",
                whiteSpace: "nowrap",
              }}
            >
              {tr(sectionLabel("experience", "en"), sectionLabel("experience", "fr"))}
            </span>
            <span
              aria-hidden="true"
              style={{
                fontFamily: MONO,
                fontSize: "0.75rem",
                color: "var(--color-ash)",
                letterSpacing: "0.1em",
                whiteSpace: "nowrap",
              }}
            >
              {`${String(profile.experience.length).padStart(2, "0")} ${tr("ROLES · SINCE 2024", "RÔLES · DEPUIS 2024")}`}
            </span>
          </div>

          <h2
            style={{
              fontFamily: "var(--font-instrument-serif)",
              fontStyle: "italic",
              fontSize: "clamp(2rem, 4.4vw, 3.6rem)",
              lineHeight: 1.02,
              letterSpacing: "-0.02em",
              color: "var(--color-bone)",
              margin: "0 0 1.5rem",
              maxWidth: "16ch",
              textWrap: "balance",
            }}
          >
            {tr(
              "From code to security.",
              "Du développement à la sécurité.",
            )}
          </h2>

          <p
            style={{
              fontFamily: MONO,
              fontSize: "0.8rem",
              lineHeight: 1.7,
              color: "var(--color-ash)",
              maxWidth: "34ch",
              margin: 0,
            }}
          >
            {tr(
              "// Production ISMS exposure at Arvato paired with hands-on DevSecOps and cloud security engineering.",
              "// Exposition SMSI réelle chez Arvato, complétée par de l'ingénierie DevSecOps et sécurité cloud.",
            )}
          </p>

          {/* Scrubbed active-period telemetry readout synced by ScrollChoreography */}
          <div className="exp-period-readout" aria-hidden="true">
            <span className="exp-period-label">{tr("// ACTIVE WINDOW", "// PÉRIODE ACTIVE")}</span>
            <span className="exp-period-value" data-exp-period="">
              {t(profile.experience[0].period)}
            </span>
          </div>
        </div>

        {/* Right column: timeline with scroll-linked vertical progress rail */}
        <div className="exp-timeline">
          <div className="exp-rail-track" aria-hidden="true">
            <div className="exp-rail-fill" data-exp-rail="" />
          </div>

          <div className="exp-list">
            {profile.experience.map((xp, i) => {
              const current = i === 0;
              return (
                <div
                  key={xp.company}
                  className="exp-entry"
                  data-period={t(xp.period)}
                  data-active={current ? "" : undefined}
                  data-reveal=""
                  style={{ "--reveal-delay": `${i * 0.08}s` } as React.CSSProperties}
                >
                  <span className="exp-node" aria-hidden="true" />

                  {/* Meta row */}
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "baseline",
                      flexWrap: "wrap",
                      gap: "0.5rem 1.5rem",
                      marginBottom: "clamp(0.75rem, 1.6vw, 1.1rem)",
                    }}
                  >
                    <span style={{ fontFamily: MONO, fontSize: "0.75rem", color: "var(--color-ash)", letterSpacing: "0.1em", textTransform: "uppercase" }}>
                      {t(xp.period)}
                      {current && (
                        <span style={{ color: "var(--color-blood)", marginLeft: "0.9rem" }}>{tr("// CURRENT", "// EN COURS")}</span>
                      )}
                    </span>
                    <span style={{ fontFamily: MONO, fontSize: "0.75rem", color: "var(--color-blood)", letterSpacing: "0.08em" }}>
                      {xp.company}
                    </span>
                  </div>

                  {/* Role title */}
                  <h3
                    style={{
                      fontFamily: "var(--font-instrument-serif)",
                      fontSize: "clamp(1.85rem, 3.8vw, 3rem)",
                      fontWeight: 400,
                      lineHeight: 1.05,
                      letterSpacing: "-0.015em",
                      color: "var(--color-bone)",
                      margin: "0 0 clamp(1rem, 2vw, 1.4rem)",
                    }}
                  >
                    {t(xp.title)}
                  </h3>

                  {"scope" in xp && (
                    <p
                      style={{
                        fontFamily: MONO,
                        fontSize: "0.8rem",
                        color: "var(--color-ash)",
                        letterSpacing: "0.04em",
                        margin: "-0.3rem 0 clamp(1rem, 2vw, 1.4rem)",
                      }}
                    >
                      <span style={{ color: "var(--color-blood)" }}>{tr("// SCOPE ", "// PÉRIMÈTRE ")}</span>
                      {t(xp.scope)}
                    </p>
                  )}

                  {/* Responsibilities */}
                  <div style={{ display: "flex", flexWrap: "wrap", gap: "0.55rem 1.75rem", maxWidth: "85ch" }}>
                    {t<readonly string[]>(xp.focus).map((f) => (
                      <span
                        key={f}
                        style={{
                          display: "inline-flex",
                          alignItems: "baseline",
                          gap: "0.5rem",
                          fontFamily: MONO,
                          fontSize: "clamp(0.8rem, 0.9vw, 0.875rem)",
                          color: "rgba(242,239,232,0.76)",
                          letterSpacing: "0.02em",
                          lineHeight: 1.6,
                        }}
                      >
                        <span aria-hidden="true" style={{ width: 4, height: 4, backgroundColor: "var(--color-blood)", flexShrink: 0, transform: "translateY(-0.15em)" }} />
                        {f}
                      </span>
                    ))}
                  </div>
                </div>
              );
            })}
            <div style={{ borderTop: "1px solid rgba(107,107,107,0.2)", height: 0 }} />
          </div>
        </div>
      </div>

      {/* Footer */}
      <div
        aria-hidden="true"
        style={{
          display: "flex",
          justifyContent: "space-between",
          marginTop: "clamp(1.5rem, 3vw, 2.5rem)",
          fontFamily: MONO,
          fontSize: "0.75rem",
          color: "var(--color-ash)",
          letterSpacing: "0.08em",
        }}
      >
        <span>{`// ${tr(section("experience").en, section("experience").fr)}`}</span>
        <span>{"// ENV prod.nullsec"}</span>
      </div>
    </section>
  );
}
