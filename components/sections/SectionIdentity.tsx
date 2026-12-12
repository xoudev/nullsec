import { profile } from "@/profile";
import { getT } from "@/lib/i18n-static";
import type { Locale } from "@/lib/locale";
import { BlindSpotScan } from "@/components/BlindSpotScan";
import { HeroActions } from "@/components/HeroActions";
import { section, sectionLabel } from "@/lib/sections";
import { CV_DOC, docPath } from "@/lib/doc-routes";

/**
 * Full-screen hero painted straight from HTML (LCP intact) with masked
 * display entrance, magnetic primary actions, and the interactive
 * BlindSpotScan detect-and-remediate perimeter map.
 */
export function SectionIdentity({ l }: { l: Locale }) {
  const { t, tr, lp } = getT(l);

  return (
    <section
      id="identity"
      data-section-id={section("identity").id}
      aria-label={tr("Identity", "Identité")}
      className="hero-section"
      style={{
        minHeight:       "100svh",
        backgroundColor: "var(--color-void)",
        display:         "flex",
        flexDirection:   "column",
        padding:         "clamp(1.5rem, 4vw, 3rem)",
        position:        "relative",
        overflow:        "hidden",
      }}
    >
      {/* Interactive blind-spot perimeter map under the headline */}
      <BlindSpotScan />

      {/* Section number */}
      <div
        aria-hidden="true"
        data-hero-label=""
        style={{
          position:      "absolute",
          top:           "clamp(1.25rem, 3vw, 2.25rem)",
          left:          "clamp(1.5rem, 4vw, 3rem)",
          fontFamily:    "var(--font-jetbrains-mono)",
          fontSize:      "0.75rem",
          color:         "var(--color-blood)",
          letterSpacing: "0.1em",
          zIndex:        2,
        }}
      >
        {tr(sectionLabel("identity", "en"), sectionLabel("identity", "fr"))}
      </div>

      {/* Title block */}
      <div
        style={{
          flex:           1,
          display:        "flex",
          flexDirection:  "column",
          justifyContent: "center",
          padding:        "clamp(3rem, 6vw, 4rem) 0 clamp(1.75rem, 3.5vw, 2.75rem)",
          position:       "relative",
          zIndex:         2,
        }}
      >
        <h1
          style={{
            margin:     "0 0 clamp(1.25rem, 2.6vw, 2.25rem)",
            fontWeight: 400,
          }}
        >
          <span
            style={{
              display:       "block",
              fontFamily:    "var(--font-sans)",
              fontSize:      "clamp(1.6rem, 3.2vw, 3rem)",
              lineHeight:    1.05,
              letterSpacing: "-0.02em",
              color:         "var(--color-bone)",
            }}
          >
            {profile.fullName}
          </span>
          <span className="sr-only">, </span>
          <span
            style={{
              display:       "block",
              marginTop:     "0.7rem",
              fontFamily:    "var(--font-jetbrains-mono)",
              fontSize:      "clamp(0.75rem, 1vw, 0.875rem)",
              letterSpacing: "0.14em",
              textTransform: "uppercase",
              color:         "var(--color-blood)",
            }}
          >
            {tr("Security Engineering · DevSecOps", "Ingénierie Sécurité · DevSecOps")}
          </span>
        </h1>

        <p style={{ margin: 0 }}>
          <span
            className="hero-display"
            style={{
              display:       "block",
              fontFamily:    "var(--font-instrument-serif)",
              fontStyle:     "italic",
              fontSize:      "clamp(3.6rem, 10.2vw, 13.5rem)",
              lineHeight:    0.88,
              color:         "var(--color-bone)",
              letterSpacing: "-0.025em",
            }}
          >
            <span className="hero-line-mask">
              <span className="hero-line hero-line--1">
                {tr("Build, harden,", "Construire, durcir,")}
              </span>
            </span>{" "}
            <span className="hero-line-mask">
              <span className="hero-line hero-line--2">
                {tr("verify", "vérifier")}
                <span style={{ color: "var(--color-blood)" }}>.</span>
              </span>
            </span>
          </span>
          <span
            aria-hidden="true"
            className="hero-rule"
            style={{
              display:         "block",
              height:          "2px",
              width:           "clamp(6rem, 20vw, 20rem)",
              backgroundColor: "var(--color-blood)",
              marginTop:       "clamp(1.25rem, 3vw, 2.25rem)",
            }}
          />
        </p>
      </div>

      {/* Bottom row: metadata + magnetic primary actions + scroll cue */}
      <div
        data-hero-foot=""
        style={{
          position:       "relative",
          display:        "flex",
          alignItems:     "flex-end",
          justifyContent: "space-between",
          zIndex:         2,
        }}
      >
        <div
          style={{
            position:      "relative",
            zIndex:        1,
            fontFamily:    "var(--font-jetbrains-mono)",
            fontSize:      "clamp(0.75rem, 0.9vw, 0.85rem)",
            color:         "var(--color-ash)",
            letterSpacing: "0.06em",
            lineHeight:    1.8,
          }}
        >
          <div>
            {"// "}{profile.handle}
            {" · "}{profile.city.toLowerCase()}
            {tr(" · full-time from ", " · CDI dès ")}{t(profile.available).toLowerCase()}
          </div>
          <div>
            {tr(
              "// containers · terraform oidc · ci/cd gates · isms @ arvato",
              "// conteneurs · terraform oidc · gates ci/cd · smsi @ arvato",
            )}
          </div>

          <HeroActions
            email={profile.email}
            cvHref={lp(docPath(CV_DOC))}
            labels={{
              labs: tr("[ inspect security labs ]", "[ voir les labs sécurité ]"),
              contact: tr("[ contact me ]", "[ me contacter ]"),
              cv: tr("[ read CV ]", "[ lire le CV ]"),
            }}
          />
        </div>

        <div
          aria-hidden="true"
          className="hero-scroll-arrow"
          style={{
            fontFamily:    "var(--font-jetbrains-mono)",
            fontSize:      "clamp(1rem, 2vw, 1.5rem)",
            color:         "var(--color-ash)",
            paddingBottom: "0.25rem",
          }}
        >
          ↓
        </div>
      </div>
    </section>
  );
}
