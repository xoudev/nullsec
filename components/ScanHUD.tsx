"use client";

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import type Lenis from "lenis";
import { useLenis } from "@/hooks/useLenis";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { useLocale, useT } from "@/lib/i18n";
import { CV_DOC, docPath } from "@/lib/doc-routes";
import { SECTION_LIST, section } from "@/lib/sections";
import { openCommandPalette } from "@/components/CommandPalette";
import {
  getMuted, onMuteChange, toggleMute,
  getVolume, onVolumeChange, setVolume,
  playClick, playTone,
} from "@/lib/audio";

/**
 * Editorial floating corner HUD + full-height slide-over index drawer.
 *
 * Replaces any SaaS-style horizontal navbar to preserve full-bleed brutalist
 * immersion while staying compact enough (38px tall in top-right margin) to
 * never overlap underlying headlines, metrics, or project cards.
 */

const subscribeMute = (cb: () => void) => onMuteChange(() => cb());
const subscribeVolume = (cb: () => void) => onVolumeChange(() => cb());

export function ScanHUD() {
  const prefersReduced = useReducedMotion();
  const { locale, setLocale } = useLocale();
  const { tr, lp } = useT();
  const pathname = usePathname();
  const router = useRouter();
  const muted = useSyncExternalStore(subscribeMute, getMuted, () => false);
  const vol = useSyncExternalStore(subscribeVolume, getVolume, () => 20);

  const [menuOpen, setMenuOpen] = useState(false);
  const [activeId, setActiveId] = useState("01");

  const barRef = useRef<HTMLSpanElement>(null);
  const ttfbRef = useRef<HTMLSpanElement>(null);
  const lenisRef = useRef<Lenis | null>(null);

  const isHome = pathname === "/en" || pathname === "/fr";

  // Close drawer on Escape & lock Lenis while open
  useEffect(() => {
    if (!menuOpen) return;
    lenisRef.current?.stop();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      lenisRef.current?.start();
    };
  }, [menuOpen]);

  // Global click sound on interactive elements
  useEffect(() => {
    const INTERACTIVE = "a, button, [role='button'], input, label";
    const handler = (e: MouseEvent) => {
      if ((e.target as Element)?.closest(INTERACTIVE)) {
        playClick("/click.mp3");
      }
    };
    document.addEventListener("click", handler);
    return () => document.removeEventListener("click", handler);
  }, []);

  // Real TTFB from Navigation Timing
  useEffect(() => {
    if (!menuOpen) return;
    const nav = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
    if (nav && ttfbRef.current) {
      ttfbRef.current.textContent = `${Math.max(0, Math.round(nav.responseStart - nav.requestStart))}ms`;
    }
  }, [menuOpen]);

  // Top 2px live scroll progress hairline via direct DOM mutation
  useEffect(() => {
    const update = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      if (barRef.current) barRef.current.style.transform = `scaleX(${ratio})`;
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update, { passive: true });
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [pathname]);

  const routeActiveId = useMemo(() => {
    if (isHome) return null;
    const rest = pathname.replace(/^\/(en|fr)(?=\/|$)/, "");
    if (rest.startsWith("/work")) return section("fieldwork").id;
    if (rest.startsWith("/dispatches")) return section("dispatches").id;
    return "00";
  }, [isHome, pathname]);

  const currentActiveId = routeActiveId ?? activeId;

  // Active section tracker
  useEffect(() => {
    if (!isHome) return;

    const sections = document.querySelectorAll<HTMLElement>("section[data-section-id]");
    if (!sections.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const id = (entry.target as HTMLElement).dataset.sectionId ?? "01";
            setActiveId(id);
          }
        }
      },
      { rootMargin: "-35% 0px -60% 0px", threshold: 0 },
    );

    sections.forEach((s) => observer.observe(s));
    return () => observer.disconnect();
  }, [isHome, pathname]);

  useLenis((lenis) => { lenisRef.current = lenis; }, [], 0);

  const navigateSection = (id: string, key: string) => {
    setMenuOpen(false);
    playTone("tick");
    if (!isHome) {
      router.push(`${lp("/")}#${key}`);
      return;
    }
    const target = document.querySelector<HTMLElement>(`[data-section-id="${id}"]`);
    if (!target) return;
    requestAnimationFrame(() => {
      if (!prefersReduced && lenisRef.current) {
        lenisRef.current.start();
        lenisRef.current.scrollTo(target, { offset: 0, duration: 1.05 });
      } else {
        target.scrollIntoView({ behavior: prefersReduced ? "auto" : "smooth" });
      }
    });
  };

  const total = String(SECTION_LIST.length).padStart(2, "0");
  const SEGMENTS = 10;
  const filled = muted ? 0 : Math.round((vol / 100) * SEGMENTS);

  return (
    <>
      {/* 2px full-width scroll progress hairline at very top edge */}
      <div className="top-progress" aria-hidden="true">
        <span ref={barRef} className="top-progress-fill" />
      </div>

      {/* Ultra-compact floating corner editorial controls (no full navbar bar) */}
      <div
        className="corner-hud"
        role="region"
        aria-label={tr("Quick controls", "Contrôles rapides")}
      >
        <span className="chud-counter" aria-hidden="true">
          <span className="chud-counter-num">{currentActiveId}</span>
          <span>{`/${total}`}</span>
        </span>

        <button
          type="button"
          onClick={() => openCommandPalette()}
          className="chud-btn"
          aria-label={tr("Open command palette (Ctrl+K)", "Ouvrir la palette de commandes (Ctrl+K)")}
          data-cursor="search"
        >
          ⌘K
        </button>

        <button
          type="button"
          onClick={() => setLocale(locale === "fr" ? "en" : "fr")}
          className="chud-btn chud-lang"
          aria-label={locale === "fr" ? "Switch to English" : "Passer en français"}
          data-cursor={locale === "fr" ? "EN" : "FR"}
        >
          {locale.toUpperCase()}
        </button>

        <button
          type="button"
          onClick={() => {
            playTone("switch");
            setMenuOpen((o) => !o);
          }}
          aria-expanded={menuOpen}
          aria-controls="nullsec-index-drawer"
          className="chud-btn chud-menu-btn"
          data-open={menuOpen ? "" : undefined}
        >
          {menuOpen ? tr("CLOSE", "FERMER") : tr("INDEX", "INDEX")}
        </button>
      </div>

      {/* Right-edge chapter rail (desktop >= 1120px, homepage only) */}
      {isHome && (
        <nav
          className="chapter-rail"
          aria-label={tr("Chapters", "Chapitres")}
        >
          {SECTION_LIST.map((s) => {
            const isCurrent = activeId === s.id;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => navigateSection(s.id, s.key)}
                className="chapter-rail-dot"
                data-active={isCurrent ? "" : undefined}
                aria-label={`${s.id} ${tr(s.en, s.fr)}`}
                aria-current={isCurrent ? "location" : undefined}
                data-cursor={s.id}
              >
                <span className="chapter-rail-tick" aria-hidden="true" />
                <span className="chapter-rail-tip" aria-hidden="true">
                  {`${s.id} · ${tr(s.en, s.fr)}`}
                </span>
              </button>
            );
          })}
        </nav>
      )}

      {/* Full-height architectural slide-over Index & Telemetry Drawer */}
      {menuOpen && (
        <div
          className="index-backdrop"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setMenuOpen(false);
          }}
        >
          <aside
            id="nullsec-index-drawer"
            className="index-drawer"
            role="dialog"
            aria-modal="true"
            aria-label={tr("Navigation and system telemetry", "Navigation et télémétrie")}
            data-lenis-prevent=""
          >
            <div className="idrawer-head">
              <Link
                href={lp("/")}
                onClick={() => setMenuOpen(false)}
                className="idrawer-brand"
              >
                <span className="thud-mark" aria-hidden="true" />
                <span>NULLSEC // INDEX</span>
              </Link>
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                className="idrawer-close"
              >
                [ ESC ]
              </button>
            </div>

            <nav aria-label={tr("Homepage chapters", "Chapitres du portfolio")} className="idrawer-nav">
              {SECTION_LIST.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => navigateSection(s.id, s.key)}
                  className="idrawer-link"
                  data-active={isHome && activeId === s.id ? "" : undefined}
                >
                  <span className="idrawer-num">{s.id}</span>
                  <span className="idrawer-name">{tr(s.en, s.fr)}</span>
                  <span className="idrawer-key" aria-hidden="true">{`[${Number(s.id)}]`}</span>
                </button>
              ))}
            </nav>

            <div className="idrawer-actions">
              <Link
                href={lp(docPath(CV_DOC))}
                onClick={() => setMenuOpen(false)}
                className="idrawer-cv"
              >
                {tr("[ OPEN CV (INTERACTIVE + PDF) → ]", "[ OUVRIR LE CV (LECTEUR + PDF) → ]")}
              </Link>
            </div>

            <div className="idrawer-controls">
              {/* Volume + Mute */}
              <div className="idrawer-row">
                <span>{tr("// AUDIO", "// AUDIO")}</span>
                <div className="idrawer-audio-group">
                  <div className="thud-vol-wrap">
                    <span aria-hidden="true" className="thud-vol-bars">
                      {"["}
                      {Array.from({ length: SEGMENTS }, (_, i) => (
                        <span
                          key={i}
                          style={{ color: i < filled ? "var(--color-blood)" : "rgba(138,138,138,0.35)" }}
                        >
                          {i < filled ? "=" : "-"}
                        </span>
                      ))}
                      {"]"}
                    </span>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      step={5}
                      value={vol}
                      onChange={(e) => setVolume(Number(e.target.value))}
                      aria-label={tr(`Volume: ${vol}%`, `Volume : ${vol}%`)}
                      className="thud-vol-range"
                    />
                  </div>
                  <button type="button" onClick={toggleMute} className="idrawer-mini-btn">
                    {muted ? tr("[ UNMUTE ]", "[ ACTIVER ]") : tr("[ MUTE ]", "[ COUPER ]")}
                  </button>
                </div>
              </div>

              {/* Language */}
              <div className="idrawer-row">
                <span>{tr("// LOCALE", "// LANGUE")}</span>
                <div className="idrawer-lang-group">
                  <button
                    type="button"
                    onClick={() => setLocale("en")}
                    aria-pressed={locale === "en"}
                    className="idrawer-mini-btn"
                    data-active={locale === "en" ? "" : undefined}
                  >
                    EN
                  </button>
                  <button
                    type="button"
                    onClick={() => setLocale("fr")}
                    aria-pressed={locale === "fr"}
                    className="idrawer-mini-btn"
                    data-active={locale === "fr" ? "" : undefined}
                  >
                    FR
                  </button>
                </div>
              </div>

              {/* Real Telemetry */}
              <div className="idrawer-telemetry" aria-hidden="true">
                <span>
                  {"TTFB "}
                  <strong ref={ttfbRef}>--</strong>
                </span>
                <span>{`BUILD ${process.env.NEXT_PUBLIC_BUILD_ID ?? "local"}`}</span>
              </div>
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
