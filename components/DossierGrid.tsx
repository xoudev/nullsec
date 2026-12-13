"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { getT } from "@/lib/i18n-static";
import type { Locale } from "@/lib/locale";
import { orderedWork, type WorkCategory, type WorkItem } from "@/content/work";
import { architectures, type ArchDiagram, type ArchNode } from "@/content/architecture";
import { exhibits } from "@/lib/dossiers";
import { parseYouTube, youtubeThumbnail } from "@/lib/youtube";
import { playTone } from "@/lib/audio";

type FilterKey = "all" | "devsecops" | "appsec" | "grc";

type HeaderMeta = {
  eyebrow: string;
  title: string;
  count: string;
};

type Visual =
  | { kind: "mark" | "print" | "photo" | "poster"; src: string }
  | { kind: "arch"; diagram: ArchDiagram }
  | { kind: "type" };

function visualOf(item: WorkItem): Visual {
  const arch = architectures[item.slug];
  if (arch) return { kind: "arch", diagram: arch };
  if (item.image) {
    if (item.ownMark) return { kind: "mark", src: item.image };
    if (/\.(jpe?g|webp)$/i.test(item.image)) return { kind: "photo", src: item.image };
    return { kind: "print", src: item.image };
  }
  const v = item.video;
  if (v) {
    const poster = "youtube" in v ? (v.poster ?? youtubeThumbnail(parseYouTube(v.youtube))) : v.poster;
    return { kind: "poster", src: poster };
  }
  return { kind: "type" };
}

function miniEdgePath(from: ArchNode, to: ArchNode, route?: "bottom"): string {
  const ax = from.x + from.w / 2;
  const ay = from.y + from.h / 2;
  const bx = to.x + to.w / 2;
  const by = to.y + to.h / 2;

  if (route === "bottom") {
    const y1 = from.y + from.h;
    const y2 = to.y + to.h;
    const railY = Math.max(y1, y2) + 34;
    return `M ${ax} ${y1} L ${ax} ${railY} L ${bx} ${railY} L ${bx} ${y2}`;
  }

  const dx = bx - ax;
  const dy = by - ay;
  if (Math.abs(dx) >= Math.abs(dy)) {
    const x1 = dx >= 0 ? from.x + from.w : from.x;
    const x2 = dx >= 0 ? to.x : to.x + to.w;
    return `M ${x1} ${ay} L ${x2} ${by}`;
  }
  const y1 = dy >= 0 ? from.y + from.h : from.y;
  const y2 = dy >= 0 ? to.y : to.y + to.h;
  return `M ${ax} ${y1} L ${bx} ${y2}`;
}

function LiveArchStage({ diagram, index }: { diagram: ArchDiagram; index: string }) {
  const nodeMap = new Map(diagram.nodes.map((n) => [n.id, n]));
  return (
    <span className="fws-arch">
      <svg
        viewBox="0 0 880 404"
        className="fws-arch-svg"
        preserveAspectRatio="xMidYMid meet"
        aria-hidden="true"
      >
        {diagram.edges.map((edge, idx) => {
          const from = nodeMap.get(edge.from);
          const to = nodeMap.get(edge.to);
          if (!from || !to) return null;
          const d = miniEdgePath(from, to, edge.route);
          return (
            <g key={idx}>
              <path
                d={d}
                fill="none"
                className="fws-arch-edge-base"
                strokeDasharray={edge.dashed ? "8 6" : undefined}
              />
              <path
                d={d}
                fill="none"
                className="fws-arch-edge-hot"
                style={{ animationDelay: `${idx * 0.22}s` }}
              />
            </g>
          );
        })}
        {diagram.nodes.map((node, ni) => (
          <g key={node.id} className="fws-arch-node" data-lead-node={ni === 1 ? "" : undefined}>
            <rect x={node.x} y={node.y} width={node.w} height={node.h} />
            <text x={node.x + 16} y={node.y + 32} className="fws-arch-tag">
              {node.tag}
            </text>
            <text x={node.x + 16} y={node.y + 66} className="fws-arch-title">
              {node.title}
            </text>
          </g>
        ))}
      </svg>
      <span className="fws-visual-badge">{`// LIVE ARCHITECTURE · ${index}`}</span>
    </span>
  );
}

const pad = (n: number) => String(n).padStart(2, "0");

const FILTERS: { key: FilterKey; en: string; fr: string; match: (c: WorkCategory) => boolean }[] = [
  { key: "all", en: "ALL", fr: "TOUS", match: () => true },
  { key: "devsecops", en: "DEVSECOPS & CLOUD", fr: "DEVSECOPS & CLOUD", match: (c) => c === "devsecops" },
  { key: "appsec", en: "APPSEC & HARDWARE", fr: "APPSEC & HARDWARE", match: (c) => c === "appsec" },
  { key: "grc", en: "GRC", fr: "GRC", match: (c) => c === "grc" },
];

const CATEGORY_LABELS: Record<WorkCategory, { en: string; fr: string }> = {
  devsecops: { en: "DEVSECOPS", fr: "DEVSECOPS" },
  appsec: { en: "APPSEC", fr: "APPSEC" },
  grc: { en: "GRC", fr: "GRC" },
};

export function DossierGrid({
  l,
  stack = false,
  header,
}: {
  l: Locale;
  stack?: boolean;
  header?: HeaderMeta;
}) {
  const { t, tr, lp } = getT(l);
  const [filter, setFilter] = useState<FilterKey>("all");
  const [activeSlug, setActiveSlug] = useState<string>(orderedWork[0]?.slug ?? "");

  const items = useMemo(() => {
    const active = FILTERS.find((f) => f.key === filter) ?? FILTERS[0];
    return orderedWork.filter((w) => active.match(w.category));
  }, [filter]);

  // Keep activeSlug always inside the current filtered list.
  useEffect(() => {
    if (!items.some((i) => i.slug === activeSlug) && items[0]) {
      setActiveSlug(items[0].slug);
    }
  }, [items, activeSlug]);

  const activeIdx = Math.max(0, items.findIndex((i) => i.slug === activeSlug));
  const activeItem = items[activeIdx] ?? items[0];

  const selectIndex = (nextIdx: number) => {
    if (!items.length) return;
    const clamped = (nextIdx + items.length) % items.length;
    const next = items[clamped];
    if (!next || next.slug === activeSlug) return;
    playTone("tick");
    setActiveSlug(next.slug);
  };

  if (!activeItem) return null;

  const activeVisual = visualOf(activeItem);
  const activeSheet = activeItem.documents?.find((d) => d.cover)?.cover;
  const activeExhibits = exhibits(activeItem, tr);
  const activeCat = CATEGORY_LABELS[activeItem.category];

  return (
    <div className={`fws-shell${stack ? " fws-shell--page" : ""}`}>
      {/* Top editorial bar: chapter label + display title + inline filters */}
      <div className="fws-topbar">
        {header && (
          <div className="fws-head">
            <div className="fws-eyebrow" aria-hidden="true">
              <span>{header.eyebrow}</span>
              <span className="fws-eyebrow-sep">{"//"}</span>
              <span className="fws-eyebrow-count">{header.count}</span>
            </div>
            <h2 className="fws-title">{header.title}</h2>
          </div>
        )}

        <div
          className="fws-filters"
          role="group"
          aria-label={tr("Filter projects by domain", "Filtrer les projets par domaine")}
        >
          {FILTERS.map((f) => {
            const isActive = f.key === filter;
            const n = orderedWork.filter((w) => f.match(w.category)).length;
            return (
              <button
                key={f.key}
                type="button"
                aria-pressed={isActive}
                onClick={() => {
                  if (f.key === filter) return;
                  playTone("switch");
                  setFilter(f.key);
                }}
                className="fws-filter-btn"
                data-active={isActive ? "" : undefined}
              >
                <span>{tr(f.en, f.fr)}</span>
                <span className="fws-filter-n" aria-hidden="true">{pad(n)}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Editorial Split Stage: Swiss Index (left) + Monumental Preview (right) */}
      <div className="fws-split">
        {/* LEFT PANE: High-contrast scannable Swiss index */}
        <nav
          aria-label={tr("Selected projects", "Projets sélectionnés")}
          className="fws-index-pane"
        >
          <div className="fws-index-head" aria-hidden="true">
            <span>NO.</span>
            <span>{tr("DOSSIER", "DOSSIER")}</span>
            <span>{tr("DOMAIN · YEAR", "DOMAINE · ANNÉE")}</span>
          </div>

          <ul className="fws-list">
            {items.map((item) => {
              const isSelected = item.slug === activeItem.slug;
              const cat = CATEGORY_LABELS[item.category];
              return (
                <li key={item.slug} className="fws-row" data-selected={isSelected ? "" : undefined}>
                  <Link
                    href={lp(`/work/${item.slug}`)}
                    className="fws-row-link"
                    data-cursor="open →"
                    onMouseEnter={() => {
                      if (item.slug !== activeSlug) {
                        playTone("tick");
                        setActiveSlug(item.slug);
                      }
                    }}
                    onFocus={() => {
                      if (item.slug !== activeSlug) setActiveSlug(item.slug);
                    }}
                  >
                    <span className="fws-row-num">{item.index}</span>
                    <span className="fws-row-main">
                      <span className="fws-row-title">{t(item.title)}</span>
                      <span className="fws-row-stack">{item.tags.slice(0, 3).join(" · ")}</span>
                    </span>
                    <span className="fws-row-meta">
                      <span className="fws-row-cat">{tr(cat.en, cat.fr)}</span>
                      <span className="fws-row-year">{item.year}</span>
                      <span className="fws-row-arrow" aria-hidden="true">↗</span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* RIGHT PANE: Monumental live preview stage */}
        <article
          className="fws-preview-pane"
          aria-live="polite"
          aria-label={t(activeItem.title)}
        >
          {/* Telemetry strip */}
          <div className="fws-preview-strip">
            <div className="fws-preview-id">
              <span className="fws-preview-dot" aria-hidden="true" />
              <span>{`${tr("FILE", "DOSSIER")} ${activeItem.index}`}</span>
              <span className="fws-preview-cat">{tr(activeCat.en, activeCat.fr)}</span>
              <span className="fws-preview-year">{`[${activeItem.year}]`}</span>
            </div>

            <div className="fws-preview-pager">
              <span className="fws-pager-count" aria-hidden="true">
                <strong>{pad(activeIdx + 1)}</strong>
                <span>{` / ${pad(items.length)}`}</span>
              </span>
              <div className="fws-pager-btns" role="group" aria-label={tr("Switch previewed project", "Changer de projet affiché")}>
                <button
                  type="button"
                  onClick={() => selectIndex(activeIdx - 1)}
                  className="fws-pager-btn"
                  aria-label={tr("Previous project", "Projet précédent")}
                >
                  ←
                </button>
                <button
                  type="button"
                  onClick={() => selectIndex(activeIdx + 1)}
                  className="fws-pager-btn"
                  aria-label={tr("Next project", "Projet suivant")}
                >
                  →
                </button>
              </div>
            </div>
          </div>

          {/* Monumental Visual Frame (keyed for crisp curtain reveal on switch) */}
          <Link
            key={activeItem.slug}
            href={lp(`/work/${activeItem.slug}`)}
            className="fws-stage-visual"
            data-kind={activeVisual.kind}
            data-cursor-lock=""
          >
            {activeVisual.kind === "arch" ? (
              <LiveArchStage diagram={activeVisual.diagram} index={activeItem.index} />
            ) : activeVisual.kind === "mark" && activeSheet ? (
              <span className="fws-dual-plate" aria-hidden="true">
                <span className="fws-dual-mark">
                  <Image
                    src={activeVisual.src}
                    alt=""
                    fill
                    sizes="(min-width: 1024px) 22vw, 45vw"
                    style={{ objectFit: "contain", padding: "14%" }}
                  />
                </span>
                <span className="fws-dual-sheet">
                  <Image
                    src={activeSheet}
                    alt=""
                    fill
                    sizes="(min-width: 1024px) 22vw, 45vw"
                    style={{ objectFit: "cover", objectPosition: "top" }}
                  />
                  <span className="fws-sheet-tag">{tr("SPEC · PDF", "SPÉC · PDF")}</span>
                </span>
              </span>
            ) : activeVisual.kind === "type" ? (
              <span className="fws-spec-plate" aria-hidden="true">
                <span className="fws-spec-ghost">{activeItem.index}</span>
                <span className="fws-spec-rows">
                  {activeItem.facts.slice(0, 3).map((fact) => (
                    <span key={fact.label.en} className="fws-spec-row">
                      <span className="fws-spec-k">{t(fact.label)}</span>
                      <span className="fws-spec-v">{t(fact.value)}</span>
                    </span>
                  ))}
                </span>
                <span className="fws-visual-badge">{`// INFRASTRUCTURE SPEC · ${activeItem.index}`}</span>
              </span>
            ) : (
              <span className="fws-media-plate" aria-hidden="true">
                <Image
                  src={activeVisual.src}
                  alt=""
                  fill
                  sizes="(min-width: 1024px) 50vw, 94vw"
                  style={{
                    objectFit: activeVisual.kind === "photo" || activeVisual.kind === "poster" ? "cover" : "contain",
                    padding: activeVisual.kind === "mark" ? "12%" : activeVisual.kind === "print" ? "4%" : "0",
                  }}
                />
                {activeItem.liveUrl && (
                  <span className="fws-visual-badge">{`// LIVE · ${activeItem.liveUrl.replace(/^https?:\/\//, "")}`}</span>
                )}
              </span>
            )}

            <span className="fws-corners" aria-hidden="true">
              <i /><i /><i /><i />
            </span>
          </Link>

          {/* Editorial caption & primary CTA */}
          <div className="fws-preview-body">
            <div className="fws-preview-title-row">
              <h3 className="fws-preview-title">{t(activeItem.title)}</h3>
              {activeExhibits.length > 0 && (
                <div className="fws-preview-exhibits">
                  {activeExhibits.map((e) => (
                    <span key={e.label} className="fws-exhibit-chip" data-live={e.live ? "" : undefined}>
                      {e.label}
                    </span>
                  ))}
                </div>
              )}
            </div>

            <p className="fws-preview-desc">{t(activeItem.meta.description)}</p>

            <div className="fws-preview-foot">
              <span className="fws-preview-tags">
                {activeItem.tags.slice(0, 4).join("  ·  ")}
              </span>
              <Link href={lp(`/work/${activeItem.slug}`)} className="fws-open-cta">
                <span>{tr("OPEN DOSSIER", "OUVRIR LE DOSSIER")}</span>
                <span aria-hidden="true">→</span>
              </Link>
            </div>
          </div>
        </article>
      </div>
    </div>
  );
}
