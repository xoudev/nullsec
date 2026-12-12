"use client";

import { useEffect } from "react";

/**
 * One scroll-reveal for every server-rendered section.
 *
 * Nothing is hidden before hydration or without JavaScript. Elements already
 * above or approaching the viewport (including after anchor jumps or fast Lenis
 * scrolling) are revealed generously ahead of the bottom edge so no dossier
 * card or dispatch row ever sits visibly blank inside the viewport.
 */
export function Reveal() {
  useEffect(() => {
    const root = document.documentElement;
    const els = [...document.querySelectorAll<HTMLElement>("[data-reveal]:not([data-revealed])")];
    if (!els.length || !("IntersectionObserver" in window)) return;

    const revealVisibleOrPassed = () => {
      const vh = window.innerHeight;
      for (const el of els) {
        if (el.hasAttribute("data-revealed")) continue;
        const r = el.getBoundingClientRect();
        if (r.top < vh + 240) el.setAttribute("data-revealed", "");
      }
    };

    revealVisibleOrPassed();

    root.classList.add("reveal-armed");
    let raf = requestAnimationFrame(() => {
      raf = requestAnimationFrame(() => root.classList.add("reveal-ready"));
    });

    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting && e.boundingClientRect.top > window.innerHeight + 220) continue;
          e.target.setAttribute("data-revealed", "");
          io.unobserve(e.target);
        }
      },
      { threshold: 0.01, rootMargin: "0px 0px 260px 0px" },
    );
    for (const el of els) if (!el.hasAttribute("data-revealed")) io.observe(el);

    window.addEventListener("hashchange", revealVisibleOrPassed);
    window.addEventListener("scroll", revealVisibleOrPassed, { passive: true });
    window.addEventListener("resize", revealVisibleOrPassed, { passive: true });

    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
      window.removeEventListener("hashchange", revealVisibleOrPassed);
      window.removeEventListener("scroll", revealVisibleOrPassed);
      window.removeEventListener("resize", revealVisibleOrPassed);
      root.classList.remove("reveal-armed", "reveal-ready");
    };
  }, []);

  return null;
}
