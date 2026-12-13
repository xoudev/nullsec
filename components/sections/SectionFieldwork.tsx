import { getT } from "@/lib/i18n-static";
import type { Locale } from "@/lib/locale";
import { section, sectionLabel } from "@/lib/sections";
import { DossierGrid } from "@/components/DossierGrid";
import { dossierCount } from "@/lib/dossiers";

/**
 * Fieldwork chapter: Awwwards-grade full-viewport (100svh on desktop) editorial
 * split showcase. All 9 security/DevSecOps dossiers sit in a scannable Swiss
 * index on the left while a monumental live preview stage on the right renders
 * animated architecture blueprints, framed artwork, or specification plates.
 */
export function SectionFieldwork({ l }: { l: Locale }) {
  const { tr } = getT(l);

  return (
    <section
      id="fieldwork"
      data-section-id={section("fieldwork").id}
      aria-label={tr("Fieldwork", "Travaux de terrain")}
      className="fieldwork-section"
      style={{
        backgroundColor: "var(--color-void)",
        position: "relative",
      }}
    >
      <DossierGrid
        l={l}
        header={{
          eyebrow: tr(sectionLabel("fieldwork", "en"), sectionLabel("fieldwork", "fr")),
          title: tr("Labs, tools and architectures.", "Labs, outils et architectures."),
          count: dossierCount(l),
        }}
      />
    </section>
  );
}
