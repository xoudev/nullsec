"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type Lenis from "lenis";
import { gsap } from "@/lib/gsap";
import { useT } from "@/lib/i18n";
import { useLenis } from "@/hooks/useLenis";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { playAmbient, playTone, preloadSound, setMuted, unlockAudio } from "@/lib/audio";
import { REPLAY_INTRO_EVENT } from "@/components/CommandPalette";

export const ENTRY_DAY_KEY = "nullsec_entry_day";

function localToday(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

type GatePhase = "hidden" | "loading" | "ready" | "exiting";
type HoverSide = "sound" | "mute" | null;

/**
 * Awwwards 50/50 Swiss Split-Door Entry Gate with a choreographed 3-beat
 * GSAP handoff directly into the live Hero:
 *
 * Act 1 (0 -> 100%): Hydraulic Blood (#FF6B1A) monolith sweeps upward across
 * the left half while the center seam draws top-to-bottom and a monumental
 * Swiss italic counter ticks to 100%.
 * Act 2 (Ready): Elastic 50/50 split with 60fps pointer parallax, colossal
 * corner numerals (01 / 02), and automatic Void/Blood CustomCursor inversion.
 * Act 3 (Exit Handoff): The chosen door surges to 100% width, sweeps upward
 * like a theater shutter with a Web Audio whoosh, and directly drives the live
 * Hero beneath it (camera de-zoom 1.075 -> 1.0, masked headline rise, rule
 * draw-in, perimeter radar notes & HUD cascade).
 */
export function EntryGate() {
  const { tr } = useT();
  const prefersReduced = useReducedMotion();
  const [phase, setPhase] = useState<GatePhase>("hidden");
  const [progress, setProgress] = useState(0);
  const [hovered, setHovered] = useState<HoverSide>(null);

  const gateRef = useRef<HTMLDivElement>(null);
  const doorsRef = useRef<HTMLDivElement>(null);
  const soundDoorRef = useRef<HTMLButtonElement>(null);
  const muteDoorRef = useRef<HTMLButtonElement>(null);
  const lenisRef = useRef<Lenis | null>(null);
  const tlRef = useRef<gsap.core.Timeline | null>(null);

  useLenis((lenis) => {
    lenisRef.current = lenis;
  }, [], 0);

  const startGate = useCallback(() => {
    tlRef.current?.kill();
    tlRef.current = null;
    document.documentElement.dataset.entryPending = "1";
    lenisRef.current?.stop();
    setHovered(null);

    if (prefersReduced) {
      setProgress(100);
      setPhase("ready");
      return;
    }

    setProgress(0);
    setPhase("loading");
  }, [prefersReduced]);

  // Show once per local calendar day (or when ?intro=1 is passed)
  useEffect(() => {
    let shouldShow = false;
    try {
      const forced = new URLSearchParams(window.location.search).get("intro") === "1";
      const seen = localStorage.getItem(ENTRY_DAY_KEY);
      shouldShow = forced || seen !== localToday();
    } catch {
      shouldShow = false;
    }

    let bootRaf = 0;
    if (shouldShow) {
      bootRaf = requestAnimationFrame(() => startGate());
    } else {
      delete document.documentElement.dataset.entryPending;
    }

    const onReplay = () => startGate();
    window.addEventListener(REPLAY_INTRO_EVENT, onReplay);
    return () => {
      cancelAnimationFrame(bootRaf);
      window.removeEventListener(REPLAY_INTRO_EVENT, onReplay);
      tlRef.current?.kill();
    };
  }, [startGate]);

  // Act 1: Calibrated 1.05 s Swiss hydraulic sweep (00 -> 100)
  useEffect(() => {
    if (phase !== "loading") return;
    const duration = 1050;
    const t0 = performance.now();
    let raf = 0;

    const frame = (now: number) => {
      const raw = Math.min(1, (now - t0) / duration);
      const eased = 1 - Math.pow(1 - raw, 4);
      setProgress(Math.min(100, Math.round(eased * 100)));
      if (raw < 1) {
        raf = requestAnimationFrame(frame);
      } else {
        setPhase("ready");
      }
    };

    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [phase]);

  // Subtle 60fps pointer parallax on headlines & colossal corner numerals (CSS vars, 0 re-renders)
  useEffect(() => {
    if (phase !== "ready" || prefersReduced) return;
    const gate = gateRef.current;
    if (!gate) return;

    let tx = 0;
    let ty = 0;
    let cx = 0;
    let cy = 0;
    let raf = 0;

    const onMove = (e: MouseEvent) => {
      tx = (e.clientX / Math.max(window.innerWidth, 1) - 0.5) * 2;
      ty = (e.clientY / Math.max(window.innerHeight, 1) - 0.5) * 2;
    };
    const tick = () => {
      cx += (tx - cx) * 0.08;
      cy += (ty - cy) * 0.08;
      gate.style.setProperty("--epx", cx.toFixed(4));
      gate.style.setProperty("--epy", cy.toFixed(4));
      raf = requestAnimationFrame(tick);
    };

    window.addEventListener("mousemove", onMove, { passive: true });
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("mousemove", onMove);
    };
  }, [phase, prefersReduced]);

  useEffect(() => {
    if (phase === "ready") {
      requestAnimationFrame(() => soundDoorRef.current?.focus());
    }
  }, [phase]);

  const enterSite = useCallback(
    (withAudio: boolean) => {
      if (phase === "exiting" || phase === "hidden") return;

      try {
        localStorage.setItem(ENTRY_DAY_KEY, localToday());
      } catch {
        // storage unavailable
      }

      setHovered(null);
      setPhase("exiting");

      if (withAudio) {
        setMuted(false);
        unlockAudio();
        void preloadSound("/click.mp3");
        void playAmbient("/sound.mp3");
        playTone("boot");
      } else {
        setMuted(true);
      }

      const gate = gateRef.current;
      const doors = doorsRef.current;
      const chosenDoor = withAudio ? soundDoorRef.current : muteDoorRef.current;
      const otherDoor = withAudio ? muteDoorRef.current : soundDoorRef.current;

      // Reduced motion fallback: fast clean dissolve
      if (prefersReduced || !gate || !doors || !chosenDoor || !otherDoor) {
        window.setTimeout(() => {
          delete document.documentElement.dataset.entryPending;
          setPhase("hidden");
          lenisRef.current?.start();
        }, 200);
        return;
      }

      // Query live Hero targets beneath the gate for the synchronized handoff
      const hero = document.querySelector<HTMLElement>("section#identity");
      const heroLabel = hero?.querySelector<HTMLElement>("[data-hero-label]") ?? null;
      const heroH1 = hero?.querySelector<HTMLElement>("h1") ?? null;
      const heroLines = hero ? [...hero.querySelectorAll<HTMLElement>(".hero-line")] : [];
      const heroRule = hero?.querySelector<HTMLElement>(".hero-rule") ?? null;
      const heroFoot = hero?.querySelector<HTMLElement>("[data-hero-foot]") ?? null;
      const heroNotes = hero ? [...hero.querySelectorAll<HTMLElement>(".bs-head, .bs-note")] : [];
      const chrome = [...document.querySelectorAll<HTMLElement>(".corner-hud, .chapter-rail")];

      const isDesktop = window.innerWidth >= 768;

      // Pre-stage the live Hero while the opaque doors still cover 100% of screen
      if (hero) gsap.set(hero, { scale: 1.075, opacity: 0.85, transformOrigin: "50% 45%" });
      if (heroLabel) gsap.set(heroLabel, { y: 18, opacity: 0 });
      if (heroH1) gsap.set(heroH1, { y: 28, opacity: 0 });
      if (heroLines.length) {
        // Cancel initial CSS keyframe animation so GSAP drives the entrance cleanly
        gsap.set(heroLines, { animation: "none", yPercent: 114 });
      }
      if (heroRule) gsap.set(heroRule, { scaleX: 0, transformOrigin: "left center" });
      if (heroFoot) gsap.set(heroFoot, { y: 26, opacity: 0 });
      if (heroNotes.length) gsap.set(heroNotes, { y: 14, opacity: 0 });
      if (chrome.length) gsap.set(chrome, { y: -12, opacity: 0 });

      const chosenLines = [...chosenDoor.querySelectorAll<HTMLElement>(".entry-line")];
      const chosenMeta = [...chosenDoor.querySelectorAll<HTMLElement>(".entry-door-tag, .entry-door-cue, .entry-door-ghost")];
      const otherInner = otherDoor.querySelector<HTMLElement>(".entry-door-inner");
      const otherGhost = otherDoor.querySelector<HTMLElement>(".entry-door-ghost");
      const topBar = gate.querySelector<HTMLElement>(".entry-chrome-top");
      const seam = gate.querySelector<HTMLElement>(".entry-center-seam");

      const tl = gsap.timeline({
        onComplete: () => {
          // Leave Hero & chrome DOM pristine so ScrollChoreography owns them cleanly
          const allTargets = [hero, heroLabel, heroH1, ...heroLines, heroRule, heroFoot, ...heroNotes, ...chrome].filter(Boolean);
          if (allTargets.length) {
            gsap.set(allTargets, { clearProps: "transform,opacity,animation,transformOrigin" });
          }
          delete document.documentElement.dataset.entryPending;
          setPhase("hidden");
          lenisRef.current?.start();
        },
      });
      tlRef.current = tl;

      // ── BEAT 1 (0.00s -> 0.50s): Chosen door surges to 100% width/height ──
      if (topBar) tl.to(topBar, { y: -18, opacity: 0, duration: 0.26, ease: "power2.in" }, 0);
      if (seam) tl.to(seam, { opacity: 0, duration: 0.18, ease: "power2.in" }, 0);
      if (otherInner) tl.to(otherInner, { opacity: 0, duration: 0.2, ease: "power2.in" }, 0);
      if (otherGhost) tl.to(otherGhost, { opacity: 0, duration: 0.2, ease: "power2.in" }, 0);

      // Claim full screen smoothly (disable CSS flex transition during GSAP drive)
      gsap.set([chosenDoor, otherDoor], { transition: "none" });
      tl.to(chosenDoor, { flexGrow: 18, duration: 0.52, ease: "power4.inOut" }, 0);
      tl.to(otherDoor, { flexGrow: 0.0001, padding: 0, borderWidth: 0, duration: 0.52, ease: "power4.inOut" }, 0);

      // Chosen headline clips cleanly upward out of its mask while door expands
      if (chosenMeta.length) {
        tl.to(chosenMeta, { opacity: 0, y: -12, duration: 0.28, ease: "power2.in" }, 0.08);
      }
      if (chosenLines.length) {
        tl.to(chosenLines, { yPercent: -115, duration: 0.4, stagger: 0.05, ease: "power3.in" }, 0.1);
      }

      // ── BEAT 2 (0.48s -> 1.42s): Full-bleed curtain lifts upward + whoosh ──
      tl.call(() => {
        if (withAudio) playTone("whoosh");
      }, [], 0.48);

      tl.to(
        doors,
        {
          yPercent: -104,
          duration: isDesktop ? 0.94 : 0.8,
          ease: "power4.inOut",
        },
        0.48,
      );

      // ── BEAT 3 (0.64s -> 1.72s): Synchronized Hero camera settle & typography rise ──
      if (hero) {
        tl.to(hero, { scale: 1, opacity: 1, duration: 1.1, ease: "expo.out" }, 0.62);
      }
      if (heroLines.length) {
        tl.to(heroLines, { yPercent: 0, duration: 0.98, stagger: 0.09, ease: "expo.out" }, 0.68);
      }
      if (heroLabel) {
        tl.to(heroLabel, { y: 0, opacity: 1, duration: 0.68, ease: "power3.out" }, 0.76);
      }
      if (heroH1) {
        tl.to(heroH1, { y: 0, opacity: 1, duration: 0.75, ease: "power3.out" }, 0.74);
      }
      if (heroRule) {
        tl.to(heroRule, { scaleX: 1, duration: 0.85, ease: "expo.out" }, 0.84);
      }
      if (heroFoot) {
        tl.to(heroFoot, { y: 0, opacity: 1, duration: 0.74, ease: "power3.out" }, 0.88);
      }
      if (heroNotes.length) {
        tl.to(heroNotes, { y: 0, opacity: 1, duration: 0.6, stagger: 0.048, ease: "power3.out" }, 0.92);
      }
      if (chrome.length) {
        tl.to(chrome, { y: 0, opacity: 1, duration: 0.58, stagger: 0.05, ease: "power3.out" }, 0.96);
      }
    },
    [phase, prefersReduced],
  );

  useEffect(() => {
    if (phase !== "ready") return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        enterSite(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [enterSite, phase]);

  if (phase === "hidden") return null;

  const isReady = phase === "ready";
  const showDoorContent = phase === "ready" || phase === "exiting";
  const pct = String(progress).padStart(2, "0");

  return (
    <div
      ref={gateRef}
      className="entry-gate"
      data-phase={phase}
      data-hover={hovered ?? undefined}
      role="dialog"
      aria-modal="true"
      aria-label={tr("Choose audio mode to enter NULLSEC", "Choisir le mode audio pour entrer sur NULLSEC")}
    >
      {/* Ultra-minimal edge-pinned top chrome (Cappen-inspired negative space) */}
      <div className="entry-chrome-top" aria-hidden="true">
        <span className="entry-chrome-left">JORDAN TURNACO</span>
        <span className="entry-stamp">
          NULLSEC<span className="entry-stamp-dot">.</span>
        </span>
        <span className="entry-chrome-right">DEVSECOPS · 2026</span>
      </div>

      {/* Razor vertical seam drawing top-to-bottom during Act 1 */}
      <span
        className="entry-center-seam"
        style={{ transform: `scaleY(${progress / 100})` }}
        aria-hidden="true"
      />

      {/* Act 1 calibrated Swiss counter (dissolves cleanly at 100%) */}
      <div className="entry-boot-counter" data-done={phase !== "loading" ? "" : undefined} aria-hidden="true">
        <span className="entry-boot-num">{pct}</span>
        <span className="entry-boot-sym">%</span>
      </div>

      {/* 50 / 50 Full-Bleed Architectural Split Doors (lifted upward as one curtain in Beat 2) */}
      <div ref={doorsRef} className="entry-doors">
        {/* LEFT DOOR: Vivid Blood (#FF6B1A) -> Enter with sound */}
        <button
          ref={soundDoorRef}
          type="button"
          disabled={!isReady}
          onClick={() => enterSite(true)}
          onMouseEnter={() => isReady && setHovered("sound")}
          onMouseLeave={() => setHovered((cur) => (cur === "sound" ? null : cur))}
          className="entry-door entry-door--sound"
          data-cursor={tr("sound ▶", "son ▶")}
          data-cursor-free=""
        >
          {/* Hydraulic Blood monolith rising 0 -> 100% in Act 1 */}
          <span
            className="entry-door-fill"
            style={{ transform: `scaleY(${progress / 100})` }}
            aria-hidden="true"
          />

          {/* Colossal background ghost numeral with subtle mouse parallax */}
          <span className="entry-door-ghost" data-visible={showDoorContent ? "" : undefined} aria-hidden="true">
            01
          </span>

          <span className="entry-door-inner" data-visible={showDoorContent ? "" : undefined}>
            <span className="entry-door-tag entry-door-tag--pill" aria-hidden="true">
              <span className="entry-eq">
                <i /><i /><i />
              </span>
              <span>{tr("01 · SOUND RECOMMENDED", "01 · SON RECOMMANDÉ")}</span>
            </span>

            <span className="entry-door-headline">
              <span className="entry-line-clip">
                <span className="entry-line">{tr("Enter", "Entrer")}</span>
              </span>
              <span className="entry-line-clip">
                <span className="entry-line entry-line--2">{tr("with sound", "avec le son")}</span>
              </span>
            </span>

            <span className="entry-door-cue" aria-hidden="true">
              <span>{tr("CLICK OR PRESS ENTER", "CLIQUER OU ENTRÉE")}</span>
              <span className="entry-cue-arrow">→</span>
            </span>
          </span>
        </button>

        {/* RIGHT DOOR: Deep Void (#0F0F12) -> Enter in silence */}
        <button
          ref={muteDoorRef}
          type="button"
          disabled={!isReady}
          onClick={() => enterSite(false)}
          onMouseEnter={() => isReady && setHovered("mute")}
          onMouseLeave={() => setHovered((cur) => (cur === "mute" ? null : cur))}
          className="entry-door entry-door--mute"
          data-cursor={tr("silence", "silence")}
          data-cursor-free=""
        >
          <span className="entry-door-ghost" data-visible={showDoorContent ? "" : undefined} aria-hidden="true">
            02
          </span>

          <span className="entry-door-inner" data-visible={showDoorContent ? "" : undefined}>
            <span className="entry-door-tag" aria-hidden="true">
              <span className="entry-mute-dash" />
              <span>{tr("02 · SILENT MODE", "02 · MODE SILENCIEUX")}</span>
            </span>

            <span className="entry-door-headline">
              <span className="entry-line-clip">
                <span className="entry-line">{tr("Enter", "Entrer")}</span>
              </span>
              <span className="entry-line-clip">
                <span className="entry-line entry-line--2">{tr("in silence", "en silence")}</span>
              </span>
            </span>

            <span className="entry-door-cue" aria-hidden="true">
              <span>{tr("PRESS ESC", "TOUCHE ÉCHAP")}</span>
              <span className="entry-cue-arrow">→</span>
            </span>
          </span>
        </button>
      </div>
    </div>
  );
}
