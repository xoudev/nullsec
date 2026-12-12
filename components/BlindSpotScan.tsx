"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useT } from "@/lib/i18n";
import { playTone } from "@/lib/audio";
import { HeroFluidCanvas, type FluidPulseHandler } from "@/components/HeroFluidCanvas";

/**
 * Hero interactive backdrop combining:
 * - Real-time GPU Navier-Stokes Liquid Obsidian & Molten Ember shader (OGL)
 * - Clean single-layer Perimeter Attack-Surface Notes (00/06 -> 06/06 verified)
 *   that trigger a fluid vortex bloom when swept or tapped.
 */

type Note = {
  id: string;
  asset: { en: string; fr: string };
  gap: { en: string; fr: string };
  fix: { en: string; fr: string };
  col: "a" | "b";
  y: string;
};

const NOTES: Note[] = [
  {
    id: "img",
    asset: { en: "container image", fr: "image conteneur" },
    gap: { en: "mutable :latest tag", fr: "tag :latest mutable" },
    fix: { en: "pinned sha256 digest", fr: "digest sha256 épinglé" },
    col: "a",
    y: "24%",
  },
  {
    id: "ci",
    asset: { en: "github workflow", fr: "workflow github" },
    gap: { en: "permissions: write-all", fr: "permissions trop larges" },
    fix: { en: "contents: read + sha pin", fr: "contents: read + sha" },
    col: "b",
    y: "35%",
  },
  {
    id: "creds",
    asset: { en: "db credentials", fr: "identifiants base" },
    gap: { en: "static env var", fr: "variable d'env statique" },
    fix: { en: "vault 1h dynamic ttl", fr: "ttl dynamique vault 1h" },
    col: "a",
    y: "47%",
  },
  {
    id: "pg",
    asset: { en: "postgres server", fr: "serveur postgres" },
    gap: { en: "public endpoint", fr: "exposé sur Internet" },
    fix: { en: "private vnet · 0 public ip", fr: "vnet privé · 0 ip pub." },
    col: "b",
    y: "58%",
  },
  {
    id: "iam",
    asset: { en: "privileged account", fr: "compte à privilèges" },
    gap: { en: "no owner", fr: "sans propriétaire" },
    fix: { en: "oidc + least privilege", fr: "oidc + moindre privilège" },
    col: "a",
    y: "70%",
  },
  {
    id: "risk",
    asset: { en: "accepted risk", fr: "risque accepté" },
    gap: { en: "never signed", fr: "jamais signé" },
    fix: { en: "ebios rm formal sign-off", fr: "validation ebios rm" },
    col: "b",
    y: "81%",
  },
];

const GAP = 32;
const LOCK_RADIUS = 115;

function inkRight(hero: HTMLElement): number {
  const left = hero.getBoundingClientRect().left;
  let right = 0;
  for (const root of hero.querySelectorAll("h1, h1 + p")) {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      if (!walker.currentNode.textContent?.trim()) continue;
      const range = document.createRange();
      range.selectNodeContents(walker.currentNode);
      for (const r of range.getClientRects()) right = Math.max(right, r.right - left);
    }
  }
  return right;
}

function fitColumns(stage: HTMLElement, hero: HTMLElement) {
  if (window.innerWidth < 1024) return;
  const width = hero.getBoundingClientRect().width;
  const ink = inkRight(hero) + GAP;
  const notes = (col: "a" | "b") =>
    [...stage.querySelectorAll<HTMLElement>(`.bs-note[data-col="${col}"]`)];
  const widest = (els: HTMLElement[]) => Math.max(0, ...els.map((n) => n.offsetWidth));
  const colA = Math.max(width * 0.58, ink);
  stage.style.setProperty("--col-a", `${colA}px`);
  stage.toggleAttribute("data-no-a", colA + widest(notes("a")) > width * 0.91);
  stage.toggleAttribute("data-no-b", width * 0.91 - widest(notes("b")) < ink);
}

export function BlindSpotScan() {
  const { tr } = useT();
  const stageRef = useRef<HTMLDivElement>(null);
  const hintRef = useRef<HTMLSpanElement>(null);
  const pulseRef = useRef<FluidPulseHandler | null>(null);
  const verifiedSet = useRef<Set<string>>(new Set());
  const [verifiedIds, setVerifiedIds] = useState<string[]>([]);

  const registerPulse = useCallback((fn: FluidPulseHandler | null) => {
    pulseRef.current = fn;
  }, []);

  useEffect(() => {
    const stage = stageRef.current;
    const hint = hintRef.current;
    const hero = stage?.parentElement;
    if (!stage || !hint || !hero) return;

    const touchFirst =
      navigator.maxTouchPoints > 0 || window.matchMedia("(hover: none), (pointer: coarse)").matches;
    hint.dataset.input = touchFirst ? "touch" : "mouse";

    let noteCenters: { id: string; cx: number; cy: number; w: number; h: number }[] = [];

    const layout = () => {
      fitColumns(stage, hero);
      const r = hero.getBoundingClientRect();
      noteCenters = [...stage.querySelectorAll<HTMLElement>(".bs-note[data-note-id]")]
        .filter((el) => el.offsetWidth > 0)
        .map((el) => {
          const nr = el.getBoundingClientRect();
          return {
            id: el.dataset.noteId ?? "",
            cx: nr.left - r.left + nr.width / 2,
            cy: nr.top - r.top + nr.height / 2,
            w: Math.max(1, r.width),
            h: Math.max(1, r.height),
          };
        });
    };

    const checkVerify = (lx: number, ly: number, radius = LOCK_RADIUS) => {
      let changed = false;
      for (const nc of noteCenters) {
        if (!nc.id || verifiedSet.current.has(nc.id)) continue;
        if (Math.hypot(lx - nc.cx, ly - nc.cy) <= radius) {
          verifiedSet.current.add(nc.id);
          changed = true;
          pulseRef.current?.(nc.cx / nc.w, 1 - nc.cy / nc.h);
        }
      }
      if (changed) {
        playTone("lock");
        setVerifiedIds([...verifiedSet.current]);
      }
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      hint.dataset.input = "mouse";
      const r = hero.getBoundingClientRect();
      checkVerify(e.clientX - r.left, e.clientY - r.top);
    };

    const onClick = (e: MouseEvent) => {
      if ((e.target as Element | null)?.closest("a, button, input, label, [role='button']")) return;
      const r = hero.getBoundingClientRect();
      const lx = e.clientX - r.left;
      const ly = e.clientY - r.top;
      pulseRef.current?.(lx / Math.max(1, r.width), 1 - ly / Math.max(1, r.height));
      checkVerify(lx, ly, touchFirst ? 260 : 180);
    };

    let sizeFrame = 0;
    const ro = new ResizeObserver(() => {
      cancelAnimationFrame(sizeFrame);
      sizeFrame = requestAnimationFrame(layout);
    });
    ro.observe(hero);

    layout();
    void document.fonts?.ready.then(layout);

    hero.addEventListener("pointermove", onMove, { passive: true });
    hero.addEventListener("click", onClick);

    return () => {
      cancelAnimationFrame(sizeFrame);
      ro.disconnect();
      hero.removeEventListener("pointermove", onMove);
      hero.removeEventListener("click", onClick);
    };
  }, []);

  const verifiedCount = verifiedIds.length;
  const allHardened = verifiedCount === NOTES.length;

  return (
    <>
      <HeroFluidCanvas onRegisterPulse={registerPulse} />

      <div ref={stageRef} className="bs-stage" aria-hidden="true">
        <div className="bs-head">
          <span className="bs-head-title">
            {allHardened
              ? tr("// PERIMETER HARDENED", "// PÉRIMÈTRE DURCI")
              : tr("// ATTACK SURFACE RADAR", "// RADAR SURFACE D'ATTAQUE")}
          </span>
          <span className="bs-head-score" data-complete={allHardened ? "" : undefined}>
            {`${String(verifiedCount).padStart(2, "0")} / ${String(NOTES.length).padStart(2, "0")} ${tr("VERIFIED", "VÉRIFIÉS")}`}
          </span>
        </div>

        {NOTES.map((n) => {
          const isVerified = verifiedIds.includes(n.id);
          return (
            <span
              key={n.id}
              data-note-id={n.id}
              data-col={n.col}
              data-verified={isVerified ? "" : undefined}
              className="bs-note"
              style={{ "--ny": n.y } as React.CSSProperties}
            >
              <span className="bs-asset">{tr(n.asset.en, n.asset.fr)}</span>
              <span className="bs-detail">
                {isVerified ? `✓ ${tr(n.fix.en, n.fix.fr)}` : tr(n.gap.en, n.gap.fr)}
              </span>
            </span>
          );
        })}
      </div>

      <span ref={hintRef} aria-hidden="true" className="blindspot-hint">
        <span className="blindspot-hint-mouse">
          {allHardened
            ? tr("// 06/06 verified · all clear", "// 06/06 vérifiés · périmètre durci")
            : tr("// sweep cursor to verify", "// balayez le curseur pour vérifier")}
        </span>
        <span className="blindspot-hint-touch">{tr("// tap to ripple", "// touchez l'écran")}</span>
      </span>
    </>
  );
}
