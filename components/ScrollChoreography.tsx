"use client";

import { useEffect, useRef } from "react";
import type Lenis from "lenis";
import { gsap, loadScrollTrigger } from "@/lib/gsap";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { useScrollVelocity } from "@/hooks/useScrollVelocity";
import { useLenis } from "@/hooks/useLenis";
import { playTone } from "@/lib/audio";

type ChapterBound = {
  top: number;
  bottom: number;
  height: number;
  isTall: boolean;
  isFooter: boolean;
};

/**
 * Awwwards-grade scroll choreography synced to the unified Lenis + GSAP ticker:
 * 1. Locked-Wheel Chapter Snap (desktop >= 1024px):
 *    - Full-viewport chapters (Hero, Fieldwork, About, Dispatches, Off-Duty,
 *      Handshake, Footer) lock wheel input on gesture and glide cleanly in a
 *      single 0.85 s cubic-in-out sweep with zero double-motion or drift.
 *    - Tall chapters (KeyFigures + Experience, Toolkit, Clearance) allow 100%
 *      free smooth Lenis scrolling inside their bounds, then lock-glide cleanly
 *      into the adjacent chapter once you cross their top or bottom edge.
 * 2. Crisp section-arrival animations (masked h2 clip-path rise, Fieldwork
 *    index stagger + preview reveal, KeyFigures + About cascades).
 * 3. End-to-end scrubbed vertical rail in SectionExperience (0% -> 100%).
 */
export function ScrollChoreography() {
  const prefersReduced = useReducedMotion();
  const velocityRef = useScrollVelocity();
  const lenisRef = useRef<Lenis | null>(null);

  useLenis((lenis) => {
    lenisRef.current = lenis;
  }, [], 0);

  useEffect(() => {
    const rail = document.querySelector<HTMLElement>("[data-exp-rail]");
    const expList = document.querySelector<HTMLElement>(".exp-list");
    const expEntries = [...document.querySelectorAll<HTMLElement>(".exp-entry")];
    const periodReadout = document.querySelector<HTMLElement>("[data-exp-period]");

    let lastActive = -1;
    const setActiveEntry = (idx: number) => {
      if (idx === lastActive) return;
      lastActive = idx;
      expEntries.forEach((el, j) => el.toggleAttribute("data-active", j === idx));
      const period = expEntries[idx]?.dataset.period;
      if (periodReadout && period) {
        periodReadout.textContent = period;
      }
    };

    if (prefersReduced) {
      if (rail) rail.style.transform = "scaleY(1)";
      setActiveEntry(0);
      return;
    }

    let mounted = true;
    let ctx: ReturnType<typeof gsap.context> | undefined;
    let velRaf = 0;

    loadScrollTrigger().then((ScrollTrigger) => {
      if (!mounted) return;
      ctx = gsap.context(() => {
        // 1. Subtle Hero scrubbed depth exit
        const hero = document.querySelector<HTMLElement>('section[data-section-id="01"]');
        if (hero && window.innerWidth >= 768) {
          const heroInner = hero.querySelectorAll<HTMLElement>(
            "h1, .hero-display, .hero-rule, [data-hero-foot], .bs-stage",
          );
          if (heroInner.length) {
            gsap.to(heroInner, {
              y: -26,
              opacity: 0.48,
              ease: "none",
              scrollTrigger: {
                trigger: hero,
                start: "top top",
                end: "bottom top",
                scrub: true,
              },
            });
          }
        }

        // 2. Experience timeline: 0% -> 100% end-to-end rail + active-role sync
        if (rail && expList) {
          gsap.fromTo(
            rail,
            { scaleY: 0 },
            {
              scaleY: 1,
              ease: "none",
              scrollTrigger: {
                trigger: expList,
                start: "top 75%",
                end: "bottom 94%",
                scrub: true,
                onUpdate: (self) => {
                  if (!expEntries.length) return;
                  const p = self.progress;
                  const idx = p < 0.44 ? 0 : p < 0.78 ? Math.min(1, expEntries.length - 1) : expEntries.length - 1;
                  setActiveEntry(idx);
                },
              },
            },
          );
        }

        // 3. Choreographed masked clip-path rise on all chapter display headlines (02..09)
        const chapterHeadings = document.querySelectorAll<HTMLElement>(
          'section[data-section-id]:not([data-section-id="01"]) h2',
        );
        chapterHeadings.forEach((h2) => {
          gsap.fromTo(
            h2,
            { y: 42, opacity: 0, clipPath: "inset(0 0 100% 0)" },
            {
              y: 0,
              opacity: 1,
              clipPath: "inset(0 0 0% 0)",
              duration: 0.85,
              ease: "expo.out",
              clearProps: "clipPath,transform",
              scrollTrigger: {
                trigger: h2,
                start: "top 86%",
                once: true,
              },
            },
          );
        });

        // 4. Fieldwork editorial split arrival: index rows cascade + right stage reveal
        const fwSection = document.querySelector<HTMLElement>("#fieldwork");
        if (fwSection) {
          const fwRows = fwSection.querySelectorAll<HTMLElement>(".fws-row");
          const fwPreview = fwSection.querySelector<HTMLElement>(".fws-preview-pane");
          if (fwRows.length) {
            gsap.fromTo(
              fwRows,
              { x: -18, opacity: 0 },
              {
                x: 0,
                opacity: 1,
                duration: 0.55,
                stagger: 0.04,
                ease: "power3.out",
                clearProps: "transform",
                scrollTrigger: {
                  trigger: fwSection,
                  start: "top 82%",
                  once: true,
                },
              },
            );
          }
          if (fwPreview) {
            gsap.fromTo(
              fwPreview,
              { opacity: 0, y: 24 },
              {
                opacity: 1,
                y: 0,
                duration: 0.75,
                delay: 0.12,
                ease: "expo.out",
                clearProps: "transform",
                scrollTrigger: {
                  trigger: fwSection,
                  start: "top 82%",
                  once: true,
                },
              },
            );
          }
        }

        // 5. KeyFigures staggered metrics arrival
        const kfItems = document.querySelectorAll<HTMLElement>(".key-figures-item");
        if (kfItems.length) {
          gsap.fromTo(
            kfItems,
            { y: 26, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.65,
              stagger: 0.07,
              ease: "power3.out",
              clearProps: "transform",
              scrollTrigger: {
                trigger: ".key-figures",
                start: "top 88%",
                once: true,
              },
            },
          );
        }

        // 6. About statement + facts staggered cascade
        const aboutStatement = document.querySelector<HTMLElement>(".about-statement");
        if (aboutStatement) {
          gsap.fromTo(
            aboutStatement,
            { y: 36, opacity: 0, clipPath: "inset(0 0 100% 0)" },
            {
              y: 0,
              opacity: 1,
              clipPath: "inset(0 0 0% 0)",
              duration: 0.9,
              ease: "expo.out",
              clearProps: "clipPath,transform",
              scrollTrigger: {
                trigger: aboutStatement,
                start: "top 86%",
                once: true,
              },
            },
          );
        }
        const aboutFacts = document.querySelectorAll<HTMLElement>(".about-facts .about-fact");
        if (aboutFacts.length) {
          gsap.fromTo(
            aboutFacts,
            { y: 18, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.55,
              stagger: 0.055,
              ease: "power3.out",
              clearProps: "transform",
              scrollTrigger: {
                trigger: ".about-facts",
                start: "top 88%",
                once: true,
              },
            },
          );
        }

        // 7. Subtle vertical parallax on decorative ghost numerals
        if (window.innerWidth >= 768) {
          document.querySelectorAll<HTMLElement>(".ghost-year, .dispatch-number").forEach((el) => {
            gsap.fromTo(
              el,
              { y: 18 },
              {
                y: -18,
                ease: "none",
                scrollTrigger: {
                  trigger: el,
                  start: "top bottom",
                  end: "bottom top",
                  scrub: true,
                },
              },
            );
          });
        }
      });

      requestAnimationFrame(() => ScrollTrigger.refresh());
    });

    // 8. True Locked-Wheel Chapter Snap (desktop >= 1024px)
    //    Locks wheel input during full-screen chapter transitions so every
    //    section frames edge-to-edge cleanly in one fluid 0.85 s glide, while
    //    allowing natural interior scrolling inside tall chapters (Experience,
    //    Toolkit, Clearance).
    let lockUntil = 0;
    let accumDelta = 0;
    let accumTimer = 0;
    let lastAbsDelta = 0;
    let lastEventAt = 0;

    const getChapters = (): ChapterBound[] => {
      const sy = window.scrollY;
      const vh = window.innerHeight;
      const rectOf = (el: HTMLElement | null) => {
        if (!el) return null;
        const r = el.getBoundingClientRect();
        const top = Math.round(r.top + sy);
        const height = Math.round(r.height);
        return { top, bottom: top + height, height };
      };

      const chapters: ChapterBound[] = [];
      const hero = rectOf(document.querySelector<HTMLElement>('main > section[data-section-id="01"]'));
      if (hero) chapters.push({ ...hero, isTall: hero.height > vh + 44, isFooter: false });

      // Group KeyFigures + Experience into one coherent tall chapter so Hero
      // glides cleanly to the KeyFigures metrics header + Experience opening,
      // and scrolls freely through Arvato -> Minkey before locking to Fieldwork.
      const kf = rectOf(document.querySelector<HTMLElement>("main > .key-figures"));
      const exp = rectOf(document.querySelector<HTMLElement>('main > section[data-section-id="02"]'));
      if (kf && exp) {
        const height = exp.bottom - kf.top;
        chapters.push({ top: kf.top, bottom: exp.bottom, height, isTall: height > vh + 44, isFooter: false });
      } else if (exp) {
        chapters.push({ ...exp, isTall: exp.height > vh + 44, isFooter: false });
      }

      const rest = document.querySelectorAll<HTMLElement>(
        'main > section[data-section-id]:not([data-section-id="01"]):not([data-section-id="02"])',
      );
      rest.forEach((el) => {
        const b = rectOf(el);
        if (b) chapters.push({ ...b, isTall: b.height > vh + 44, isFooter: false });
      });

      const footer = rectOf(document.querySelector<HTMLElement>("footer.site-footer"));
      if (footer) {
        chapters.push({ ...footer, isTall: false, isFooter: true });
      }
      return chapters;
    };

    const glideTo = (targetY: number) => {
      const lenis = lenisRef.current;
      const vh = window.innerHeight;
      const maxScroll = Math.max(0, document.documentElement.scrollHeight - vh);
      const clamped = Math.max(0, Math.min(maxScroll, Math.round(targetY)));

      lockUntil = performance.now() + 920;
      accumDelta = 0;
      playTone("tick");

      if (lenis) {
        lenis.scrollTo(clamped, {
          duration: 0.85,
          easing: (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
          lock: true,
          force: true,
        });
      } else {
        window.scrollTo({ top: clamped, behavior: "smooth" });
      }
    };

    const onWheel = (e: WheelEvent) => {
      if (window.innerWidth < 1024 || e.ctrlKey) return;
      if (document.documentElement.dataset.entryPending === "1") return;
      if (document.querySelector(".cmd-backdrop, .index-backdrop, .entry-gate")) return;

      // Allow scrolling inside the interactive terminal log when it has room
      const term = (e.target as HTMLElement | null)?.closest<HTMLElement>(".terminal-scroll");
      if (term && term.scrollHeight > term.clientHeight + 2) {
        const atTop = term.scrollTop <= 1;
        const atBottom = term.scrollTop + term.clientHeight >= term.scrollHeight - 1;
        if ((e.deltaY < 0 && !atTop) || (e.deltaY > 0 && !atBottom)) return;
      }

      const now = performance.now();
      const absDelta = Math.abs(e.deltaY);
      const dt = now - lastEventAt;
      lastEventAt = now;

      // Actively gliding between chapters: strictly lock mouse wheel input
      if (now < lockUntil) {
        e.preventDefault();
        e.stopImmediatePropagation();
        lastAbsDelta = absDelta;
        return;
      }

      // Absorb lingering touchpad inertial tail right after a glide finishes
      if (now < lockUntil + 220 && dt < 70 && absDelta <= lastAbsDelta + 2) {
        e.preventDefault();
        e.stopImmediatePropagation();
        lastAbsDelta = absDelta;
        return;
      }
      lastAbsDelta = absDelta;

      if (absDelta < 2) return;

      const chapters = getChapters();
      if (!chapters.length) return;

      const vh = window.innerHeight;
      const sy = Math.round(window.scrollY);
      const maxScroll = Math.max(0, document.documentElement.scrollHeight - vh);
      const dir = e.deltaY > 0 ? 1 : -1;

      // Find active chapter containing viewport center/top
      let idx = chapters.findIndex((c) => sy >= c.top - 12 && sy < c.bottom - 12);
      if (sy >= maxScroll - 8) idx = chapters.length - 1;
      if (idx === -1) idx = 0;
      const cur = chapters[idx];

      // Tall chapters (KeyFigures+Experience, Toolkit, Clearance):
      // Scroll freely inside, lock-glide cleanly once at top or bottom edge.
      if (cur.isTall) {
        if (dir > 0 && sy + vh < cur.bottom - 18) {
          accumDelta = 0;
          return;
        }
        if (dir < 0 && sy > cur.top + 18) {
          accumDelta = 0;
          return;
        }
      }

      // Full-screen chapter or boundary of tall chapter: lock wheel & snap cleanly
      e.preventDefault();
      e.stopImmediatePropagation();

      accumDelta += e.deltaY;
      window.clearTimeout(accumTimer);
      accumTimer = window.setTimeout(() => {
        accumDelta = 0;
      }, 140);

      if (Math.abs(accumDelta) < 18) return;

      const nextIdx = idx + dir;
      if (nextIdx < 0 || nextIdx >= chapters.length) {
        accumDelta = 0;
        return;
      }

      const target = chapters[nextIdx];
      let targetY: number;
      if (dir > 0) {
        targetY = target.isFooter ? maxScroll : target.top;
      } else {
        targetY = target.isTall ? Math.max(target.top, target.bottom - vh) : target.top;
      }

      glideTo(targetY);
    };

    // PageDown / PageUp chapter navigation on desktop
    const onKeyDown = (e: KeyboardEvent) => {
      if (window.innerWidth < 1024) return;
      if (e.key !== "PageDown" && e.key !== "PageUp") return;
      if (document.documentElement.dataset.entryPending === "1") return;
      if (document.querySelector(".cmd-backdrop, .index-backdrop, .entry-gate")) return;
      const active = document.activeElement;
      if (active && (active.tagName === "INPUT" || active.tagName === "TEXTAREA")) return;

      const chapters = getChapters();
      if (!chapters.length) return;
      const vh = window.innerHeight;
      const sy = Math.round(window.scrollY);
      const maxScroll = Math.max(0, document.documentElement.scrollHeight - vh);
      let idx = chapters.findIndex((c) => sy >= c.top - 12 && sy < c.bottom - 12);
      if (sy >= maxScroll - 8) idx = chapters.length - 1;
      if (idx === -1) idx = 0;

      const dir = e.key === "PageDown" ? 1 : -1;
      const nextIdx = Math.max(0, Math.min(chapters.length - 1, idx + dir));
      if (nextIdx === idx) return;

      e.preventDefault();
      const target = chapters[nextIdx];
      glideTo(target.isFooter ? maxScroll : target.top);
    };

    window.addEventListener("wheel", onWheel, { passive: false, capture: true });
    window.addEventListener("keydown", onKeyDown);

    // 9. Subtle velocity-driven kinetic skew on decorative ghost numerals (desktop only)
    if (window.innerWidth >= 768) {
      let currentSkew = 0;
      const targets = [...document.querySelectorAll<HTMLElement>(".dispatch-number")];
      const tick = () => {
        if (!mounted) return;
        const targetSkew = Math.max(-2.4, Math.min(2.4, (velocityRef.current ?? 0) * 0.07));
        currentSkew += (targetSkew - currentSkew) * 0.14;
        if (Math.abs(currentSkew) > 0.02 || Math.abs(targetSkew) > 0.02) {
          const val = `${currentSkew.toFixed(2)}deg`;
          for (const el of targets) el.style.setProperty("--vel-skew", val);
        }
        velRaf = requestAnimationFrame(tick);
      };
      velRaf = requestAnimationFrame(tick);
    }

    return () => {
      mounted = false;
      window.clearTimeout(accumTimer);
      window.removeEventListener("wheel", onWheel, true);
      window.removeEventListener("keydown", onKeyDown);
      if (velRaf) cancelAnimationFrame(velRaf);
      ctx?.revert();
    };
  }, [prefersReduced, velocityRef]);

  return null;
}
