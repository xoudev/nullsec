"use client";

import { useRef } from "react";
import Link from "next/link";
import { useReducedMotion } from "@/hooks/useReducedMotion";

type HeroActionsProps = {
  email: string;
  cvHref: string;
  labels: {
    labs: string;
    contact: string;
    cv: string;
  };
};

const MAX_PULL = 5;

function useMagnetic() {
  const prefersReduced = useReducedMotion();
  const fineRef = useRef<boolean | null>(null);

  const onPointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (prefersReduced || e.pointerType !== "mouse") return;
    if (fineRef.current === null) {
      fineRef.current = window.matchMedia("(pointer: fine)").matches;
    }
    if (!fineRef.current) return;
    const el = e.currentTarget;
    const r = el.getBoundingClientRect();
    const dx = ((e.clientX - (r.left + r.width / 2)) / (r.width / 2)) * MAX_PULL;
    const dy = ((e.clientY - (r.top + r.height / 2)) / (r.height / 2)) * MAX_PULL;
    el.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
  };

  const onPointerLeave = (e: React.PointerEvent<HTMLElement>) => {
    e.currentTarget.style.transform = "";
  };

  return { onPointerMove, onPointerLeave };
}

export function HeroActions({ email, cvHref, labels }: HeroActionsProps) {
  const mag = useMagnetic();

  return (
    <div className="hero-actions">
      <a
        href="#fieldwork"
        data-cursor="inspect"
        className="hero-cta hero-cta--primary"
        onPointerMove={mag.onPointerMove}
        onPointerLeave={mag.onPointerLeave}
      >
        <span>{labels.labs}</span>
      </a>
      <a
        href={`mailto:${email}`}
        data-cursor="mail"
        className="hero-cta hero-cta--secondary"
        onPointerMove={mag.onPointerMove}
        onPointerLeave={mag.onPointerLeave}
      >
        <span>{labels.contact}</span>
      </a>
      <Link
        href={cvHref}
        data-cursor="read"
        className="hero-cta hero-cta--ghost"
        onPointerMove={mag.onPointerMove}
        onPointerLeave={mag.onPointerLeave}
      >
        <span>{labels.cv}</span>
      </Link>
    </div>
  );
}
