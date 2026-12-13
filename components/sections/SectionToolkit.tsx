"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { gsap } from "@/lib/gsap";
import { softReveal } from "@/lib/softReveal";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { Fragment } from "react";
import { toolkitDomains, toolkitEntryCount } from "@/content/toolkit";
import type { Localized } from "@/lib/i18n";

/** Per domain: where its proofs come from (computed on the server, see
 *  app/[locale]/page.tsx, so the case studies' text never ships here). */
export type ToolkitEvidence = {
  contexts: string[];
  works: { slug: string; title: Localized<string> }[];
}[];
import { useT } from "@/lib/i18n";
import { section, sectionLabel } from "@/lib/sections";

// Initial clip for the bone title panel's reveal, depending on which side it sits.
// Percent units throughout so GSAP interpolates the wipe cleanly.
function hiddenClip(side: "left" | "right") {
  return side === "left" ? "inset(0% 100% 0% 0%)" : "inset(0% 0% 0% 100%)";
}

// Glyphs cycled during the hover "decode" scramble on domain titles.
const SCRAMBLE_GLYPHS = "ABCDEFGHKMNPRSTUVWXYZ0123456789#%/&";

// Animate `el`'s text from scrambled glyphs to `text`, locking in left-to-right.
// Character count stays constant (only letters/digits scramble) to limit reflow.
// Returns a cancel function that restores the final text.
function runScramble(el: HTMLElement, text: string): () => void {
  const chars = [...text];
  const lockStep = 26; // ms between each character locking in
  const start = performance.now();
  let raf = 0;
  const frame = (now: number) => {
    const t = now - start;
    let allLocked = true;
    let out = "";
    for (let i = 0; i < chars.length; i++) {
      const c = chars[i];
      if (c === " " || c === "/") { out += c; continue; }
      if (t >= 90 + i * lockStep) {
        out += c;
      } else {
        allLocked = false;
        out += SCRAMBLE_GLYPHS[Math.floor(Math.random() * SCRAMBLE_GLYPHS.length)];
      }
    }
    el.textContent = out;
    if (allLocked) { el.textContent = text; return; }
    raf = requestAnimationFrame(frame);
  };
  raf = requestAnimationFrame(frame);
  return () => { cancelAnimationFrame(raf); el.textContent = text; };
}

export function SectionToolkit({ evidence }: { evidence: ToolkitEvidence }) {
  const sectionRef = useRef<HTMLElement>(null);
  const rowRefs = useRef<(HTMLDivElement | null)[]>([]);
  const titleRefs = useRef<(HTMLDivElement | null)[]>([]);
  // entryRefs.current[domainIndex][entryIndex]
  const entryRefs = useRef<HTMLElement[][]>([]);
  const titleTextRefs = useRef<(HTMLHeadingElement | null)[]>([]);
  const indexRefs = useRef<(HTMLDivElement | null)[]>([]);
  const scrambleCancels = useRef<(() => void)[]>([]);
  const prefersReduced = useReducedMotion();
  const { t, tr, lp } = useT();
  // Two variants of the hint, once for the whole section — CSS shows the
  // right one per input type ("hover" makes no sense on a touchscreen).
  const hintFine = tr("// hover a skill for its own proof", "// survolez une compétence pour voir sa preuve");
  const hintCoarse = tr("// tap a skill for its own proof", "// touchez une compétence pour voir sa preuve");

  // [domainIndex, entryIndex] of the entry currently hovered/focused — drives proof reveal.
  const [active, setActive] = useState<[number, number] | null>(null);

  useEffect(() => {
    const rows = rowRefs.current;

    // Reduced motion — including a runtime flip to "reduce" while rows are still
    // below the fold: force the visible resting state so nothing stays stuck in a
    // hidden start state, then bail before wiring any scroll animation.
    if (prefersReduced) {
      // Resting state (no wipe / no slide), then a soft opacity fade per row.
      titleRefs.current.forEach((el) => el && gsap.set(el, { clipPath: "inset(0% 0% 0% 0%)" }));
      entryRefs.current.forEach((items) =>
        items?.forEach((el) => el && gsap.set(el, { y: 0 })),
      );
      return softReveal(rows);
    }

    // Lock hidden initial states (section is below the fold, so this runs before it
    // scrolls in; the one-frame first-paint flash is occluded by the preloader).
    titleRefs.current.forEach((cell, i) => {
      if (cell) gsap.set(cell, { clipPath: hiddenClip(i % 2 === 0 ? "left" : "right") });
    });
    entryRefs.current.forEach((items) => {
      items?.forEach((el) => { if (el) gsap.set(el, { opacity: 0, y: 14 }); });
    });

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const i = rows.indexOf(entry.target as HTMLDivElement);
          if (i === -1) return;

          const title = titleRefs.current[i];
          if (title) {
            gsap.to(title, {
              clipPath: "inset(0% 0% 0% 0%)",
              duration: 0.7,
              ease: "expo.out",
            });
          }

          const items = entryRefs.current[i]?.filter(Boolean) ?? [];
          if (items.length) {
            gsap.to(items, {
              opacity: 1,
              y: 0,
              duration: 0.55,
              ease: "power3.out",
              stagger: 0.045,
              delay: 0.12,
            });
          }

          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.2, rootMargin: "0px 0px -50px 0px" },
    );

    rows.forEach((row) => { if (row) observer.observe(row); });

    const titlesSnapshot = titleRefs.current;
    const entriesSnapshot = entryRefs.current;

    return () => {
      observer.disconnect();
      titlesSnapshot.forEach((el) => el && gsap.killTweensOf(el));
      entriesSnapshot.forEach((items) => items?.forEach((el) => el && gsap.killTweensOf(el)));
    };
  }, [prefersReduced]);

  // Cancel any in-flight title scrambles on unmount.
  useEffect(() => () => { scrambleCancels.current.forEach((c) => c()); }, []);

  // Hover the bone title panel: decode the title + highlight its index chip with AA contrast (void on blood = 6.72:1).
  const enterTitle = (d: number) => {
    const idx = indexRefs.current[d];
    if (idx) {
      idx.style.backgroundColor = "var(--color-blood)";
      idx.style.color = "var(--color-void)";
    }
    if (prefersReduced) return;
    const h = titleTextRefs.current[d];
    if (!h) return;
    scrambleCancels.current[d]?.();
    scrambleCancels.current[d] = runScramble(h, t(toolkitDomains[d].title));
  };
  const leaveTitle = (d: number) => {
    const idx = indexRefs.current[d];
    if (idx) {
      idx.style.backgroundColor = "transparent";
      idx.style.color = "rgba(15,15,18,0.72)";
    }
  };

  return (
    <section
      id="toolkit"
      ref={sectionRef}
      data-section-id={section("toolkit").id}
      aria-label={tr("Toolkit: competence domains", "Outillage : domaines de compétences")}
      style={{
        backgroundColor: "var(--color-void)",
        padding: "clamp(4rem, 8vw, 8rem) clamp(1.5rem, 4vw, 3rem)",
        position: "relative",
      }}
    >
      {/* Header: label, count and display line (.sec-head in globals.css
          keeps the count out of the HUD's corner). */}
      <div className="sec-head" style={{ rowGap: "clamp(2.5rem, 5vw, 4rem)", marginBottom: "1.1rem" }}>
        <span
          aria-hidden="true"
          className="sec-label"
          style={{
            fontFamily: "var(--font-jetbrains-mono)",
            fontSize: "0.75rem",
            color: "var(--color-blood)",
            letterSpacing: "0.1em",
            whiteSpace: "nowrap",
          }}
        >
          {tr(sectionLabel("toolkit", "en"), sectionLabel("toolkit", "fr"))}
        </span>
        <span
          aria-hidden="true"
          className="sec-count"
          style={{
            fontFamily: "var(--font-jetbrains-mono)",
            fontSize: "0.75rem",
            color: "var(--color-ash)",
            letterSpacing: "0.1em",
            whiteSpace: "nowrap",
          }}
        >
          {tr(
            `${toolkitEntryCount} ENTRIES · ${String(toolkitDomains.length).padStart(2, "0")} DOMAINS`,
            `${toolkitEntryCount} ENTRÉES · ${String(toolkitDomains.length).padStart(2, "0")} DOMAINES`,
          )}
        </span>

        {/* Display quote */}
        <h2
          className="sec-title"
          style={{
            fontFamily: "var(--font-instrument-serif)",
            fontStyle: "italic",
            fontSize: "clamp(2rem, 5.5vw, 4.5rem)",
            lineHeight: 1.0,
            color: "var(--color-bone)",
            letterSpacing: "-0.02em",
            margin: 0,
            maxWidth: "20ch",
          }}
        >
          {tr("Security and engineering stack.", "Stack technique et sécurité.")}
        </h2>
      </div>
      <p aria-hidden="true" className="toolkit-hint">
        <span className="toolkit-hint-fine">{hintFine}</span>
        <span className="toolkit-hint-coarse">{hintCoarse}</span>
      </p>

      {/* Top rule */}
      <div
        aria-hidden="true"
        style={{ height: "1px", backgroundColor: "rgba(107,107,107,0.2)" }}
      />

      {/* ── Domain checkerboard ── */}
      <div>
        {toolkitDomains.map((domain, d) => {
          const side = d % 2 === 0 ? "left" : "right";

          const activeEntry =
            active && active[0] === d ? domain.entries[active[1]] : null;
          const proofHint = activeEntry?.proof
            ? `// ${t(activeEntry.proof)}${activeEntry.proofHref ? "  →" : ""}`
            : null;

          return (
            <div
              key={t(domain.title)}
              ref={(el) => { rowRefs.current[d] = el; }}
              className="toolkit-row"
              data-title-side={side}
            >
              {/* Title panel (bone) */}
              <div
                ref={(el) => { titleRefs.current[d] = el; }}
                className="toolkit-cell toolkit-title"
                style={{ willChange: "clip-path" }}
                onMouseEnter={() => enterTitle(d)}
                onMouseLeave={() => leaveTitle(d)}
              >
                <div
                  ref={(el) => { indexRefs.current[d] = el; }}
                  aria-hidden="true"
                  style={{
                    alignSelf: "flex-start",
                    fontFamily: "var(--font-jetbrains-mono)",
                    fontSize: "0.75rem",
                    color: "rgba(15,15,18,0.72)",
                    letterSpacing: "0.12em",
                    marginBottom: "0.85rem",
                    padding: "0.15em 0.45em",
                    marginLeft: "-0.45em",
                    transition: "color 0.2s ease, background-color 0.2s ease",
                  }}
                >
                  {String(d + 1).padStart(2, "0")} {"//"}
                </div>
                <h3
                  ref={(el) => { titleTextRefs.current[d] = el; }}
                  style={{
                    fontFamily: "var(--font-instrument-serif)",
                    fontSize: "clamp(1.7rem, 3.6vw, 3.1rem)",
                    fontWeight: 400,
                    lineHeight: 1.02,
                    color: "var(--color-void)",
                    letterSpacing: "-0.01em",
                    margin: 0,
                  }}
                >
                  {t(domain.title)}
                </h3>
              </div>

              {/* Entries panel (void) */}
              <div className="toolkit-cell toolkit-entries">
                <ul
                  aria-label={t(domain.title)}
                  style={{
                    listStyle: "none",
                    margin: 0,
                    padding: 0,
                    display: "flex",
                    flexWrap: "wrap",
                    gap: "0.55rem 1.25rem",
                  }}
                >
                  {domain.entries.map((entry, e) => {
                    const isActive = active?.[0] === d && active?.[1] === e;
                    const setRef = (el: HTMLElement | null) => {
                      if (!el) return;
                      if (!entryRefs.current[d]) entryRefs.current[d] = [];
                      entryRefs.current[d][e] = el;
                    };
                    const enter = () => setActive([d, e]);
                    const leave = () =>
                      setActive((cur) => (cur && cur[0] === d && cur[1] === e ? null : cur));

                    const itemStyle: React.CSSProperties = {
                      fontFamily: "var(--font-jetbrains-mono)",
                      fontSize: "clamp(0.78rem, 0.85vw, 0.875rem)",
                      letterSpacing: "0.04em",
                      textTransform: "uppercase",
                      color: isActive ? "var(--color-blood)" : "var(--color-bone)",
                      textDecoration: "none",
                      whiteSpace: "nowrap",
                      transform: isActive ? "translateX(3px)" : "translateX(0)",
                      transition: "color 0.18s ease, transform 0.18s ease",
                      willChange: "transform",
                      display: "inline-block",
                    };

                    return (
                      <li key={entry.label}>
                        {entry.proofHref ? (
                          <Link
                            href={lp(entry.proofHref)}
                            ref={setRef}
                            aria-label={entry.proof ? `${entry.label}: ${t(entry.proof)}` : entry.label}
                            onMouseEnter={enter}
                            onMouseLeave={leave}
                            onFocus={enter}
                            onBlur={leave}
                            className="toolkit-entry"
                            style={itemStyle}
                          >
                            {entry.label}
                          </Link>
                        ) : (
                          <span
                            ref={setRef}
                            onMouseEnter={enter}
                            onMouseLeave={leave}
                            // Focusable so keyboard users can reveal the proof
                            // hint exactly like hover does.
                            tabIndex={entry.proof ? 0 : undefined}
                            onFocus={enter}
                            onBlur={leave}
                            className="toolkit-entry"
                            style={itemStyle}
                          >
                            {entry.label}
                            {/* Proof reaches the accessible tree even though the
                                animated hint line is aria-hidden. */}
                            {entry.proof && (
                              <span className="sr-only">: {t(entry.proof)}</span>
                            )}
                          </span>
                        )}
                      </li>
                    );
                  })}
                </ul>

                {/* One slot, two layers stacked in the same grid cell (so the
                    height never jumps): the domain's evidence, always visible,
                    and the hovered/focused entry's own proof over it. The
                    proofs used to appear only on hover: most visitors never
                    saw that every skill is backed. */}
                <div className="toolkit-proof-slot">
                  <p className="toolkit-evidence" data-hidden={proofHint ? "" : undefined}>
                    <span aria-hidden="true">{"// "}</span>
                    {tr("proof: ", "preuves : ")}
                    {(() => {
                      const ev = evidence[d] ?? { contexts: [], works: [] };
                      const items = [
                        ...ev.contexts.map((c) => ({ key: c, label: c, href: null as string | null })),
                        ...ev.works.map((w) => ({
                          key: w.slug,
                          label: t(w.title),
                          href: lp(`/work/${w.slug}`),
                        })),
                      ];
                      return items.map((it, k) => (
                        <Fragment key={it.key}>
                          {k > 0 && ", "}
                          {it.href ? (
                            <Link href={it.href} className="toolkit-evidence-link">{it.label}</Link>
                          ) : (
                            it.label
                          )}
                        </Fragment>
                      ));
                    })()}
                  </p>
                  <div aria-hidden="true" className="toolkit-entry-proof" data-hidden={proofHint ? undefined : ""}>
                    {proofHint}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Bottom rule */}
      <div
        aria-hidden="true"
        style={{ height: "1px", backgroundColor: "rgba(107,107,107,0.2)" }}
      />

      {/* Footer row */}
      <div
        aria-hidden="true"
        style={{
          display: "flex",
          justifyContent: "space-between",
          marginTop: "clamp(1.25rem, 2.5vw, 2rem)",
          fontFamily: "var(--font-jetbrains-mono)",
          fontSize: "0.75rem",
          color: "var(--color-ash)",
          letterSpacing: "0.08em",
        }}
      >
        <span>{`// INDEX ${section("toolkit").id}`}</span>
        <span>{"// ENV prod.nullsec"}</span>
      </div>
    </section>
  );
}
