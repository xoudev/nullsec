"use client";

import { useEffect, useState } from "react";
import { useT } from "@/lib/i18n";
import type { ArchDiagram, ArchNode } from "@/content/architecture";
import { playTone } from "@/lib/audio";
import { useReducedMotion } from "@/hooks/useReducedMotion";

function centerOf(n: ArchNode) {
  return { x: n.x + n.w / 2, y: n.y + n.h / 2 };
}

function edgePath(from: ArchNode, to: ArchNode, route?: "bottom") {
  const a = centerOf(from);
  const b = centerOf(to);

  if (route === "bottom") {
    const x1 = a.x;
    const y1 = from.y + from.h;
    const x2 = b.x;
    const y2 = to.y + to.h;
    const railY = Math.max(y1, y2) + 34;
    return {
      d: `M ${x1} ${y1} L ${x1} ${railY} L ${x2} ${railY} L ${x2} ${y2}`,
      mx: (x1 + x2) / 2,
      my: railY,
    };
  }

  const dx = b.x - a.x;
  const dy = b.y - a.y;

  let x1 = a.x;
  let y1 = a.y;
  let x2 = b.x;
  let y2 = b.y;

  if (Math.abs(dx) >= Math.abs(dy)) {
    x1 = dx >= 0 ? from.x + from.w : from.x;
    x2 = dx >= 0 ? to.x : to.x + to.w;
  } else {
    y1 = dy >= 0 ? from.y + from.h : from.y;
    y2 = dy >= 0 ? to.y : to.y + to.h;
  }

  return {
    d: `M ${x1} ${y1} L ${x2} ${y2}`,
    mx: (x1 + x2) / 2,
    my: (y1 + y2) / 2,
  };
}

export function ArchitectureDiagram({ diagram }: { diagram: ArchDiagram }) {
  const { t, tr } = useT();
  const prefersReduced = useReducedMotion();
  const [selectedId, setSelectedId] = useState<string>(diagram.nodes[0]?.id ?? "");
  const [inspectorTab, setInspectorTab] = useState<"controls" | "snippet">("controls");
  const [simStep, setSimStep] = useState<number | null>(null);
  const [simAuto, setSimAuto] = useState(false);

  const threatSteps = diagram.threatPath?.steps ?? [];
  const currentStep = simStep !== null ? threatSteps[simStep] : null;
  const effectiveId = currentStep ? currentStep.nodeId : selectedId;
  const active = diagram.nodes.find((n) => n.id === effectiveId) ?? diagram.nodes[0];

  // Auto-step once through the threat scenario (stops cleanly at the last step, never loops endlessly)
  useEffect(() => {
    if (!simAuto || simStep === null || !threatSteps.length || simStep >= threatSteps.length - 1) return;
    const id = window.setTimeout(() => {
      playTone("lock");
      setSimStep((prev) => {
        if (prev === null) return null;
        const next = Math.min(prev + 1, threatSteps.length - 1);
        if (next >= threatSteps.length - 1) setSimAuto(false);
        return next;
      });
    }, 3400);
    return () => window.clearTimeout(id);
  }, [simAuto, simStep, threatSteps.length]);

  if (!active) return null;

  const nodeMap = new Map(diagram.nodes.map((n) => [n.id, n]));

  const selectManualNode = (id: string) => {
    playTone("tick");
    setSimStep(null);
    setSimAuto(false);
    setSelectedId(id);
  };

  const toggleSimulation = () => {
    if (!threatSteps.length) return;
    if (simStep !== null) {
      playTone("tick");
      setSimStep(null);
      setSimAuto(false);
      return;
    }
    playTone("lock");
    setInspectorTab("controls");
    setSimStep(0);
    setSimAuto(!prefersReduced);
  };

  const stepSimulation = (delta: number) => {
    if (simStep === null || !threatSteps.length) return;
    playTone("lock");
    setSimAuto(false);
    setSimStep((prev) => {
      if (prev === null) return 0;
      return Math.max(0, Math.min(threatSteps.length - 1, prev + delta));
    });
  };

  const hasSnippet = Boolean(active.snippet);
  const activeTab = hasSnippet ? inspectorTab : "controls";

  return (
    <section
      className="arch-panel"
      aria-label={t(diagram.title)}
    >
      <div className="arch-head">
        <div>
          <div className="arch-eyebrow" aria-hidden="true">{t(diagram.eyebrow)}</div>
          <h2 className="arch-title">{t(diagram.title)}</h2>
        </div>
        <div className="arch-head-right">
          <p className="arch-caption">{t(diagram.caption)}</p>
          {threatSteps.length > 0 && (
            <div className="arch-sim-controls">
              <button
                type="button"
                onClick={toggleSimulation}
                className="arch-sim-btn"
                data-running={simStep !== null ? "" : undefined}
              >
                {simStep !== null
                  ? tr("[ ■ STOP SIMULATION ]", "[ ■ ARRÊTER LA SIMULATION ]")
                  : tr("[ ▶ SIMULATE THREAT PATH ]", "[ ▶ SIMULER UN CHEMIN D'ATTAQUE ]")}
              </button>
              {simStep !== null && (
                <div className="arch-sim-stepper" role="group" aria-label={tr("Simulation steps", "Étapes de simulation")}>
                  <button
                    type="button"
                    onClick={() => stepSimulation(-1)}
                    disabled={simStep <= 0}
                    className="arch-step-btn"
                    aria-label={tr("Previous threat step", "Étape précédente")}
                  >
                    ←
                  </button>
                  <span className="arch-step-count" aria-hidden="true">
                    {`${simStep + 1} / ${threatSteps.length}`}
                  </span>
                  <button
                    type="button"
                    onClick={() => stepSimulation(1)}
                    disabled={simStep >= threatSteps.length - 1}
                    className="arch-step-btn"
                    aria-label={tr("Next threat step", "Étape suivante")}
                  >
                    →
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Tactile node tabs: immediate keyboard and mobile access (>= 44px touch targets) */}
      <div className="arch-tabs" role="tablist" aria-label={tr("Architecture nodes", "Composants de l'architecture")}>
        {diagram.nodes.map((node) => {
          const isSelected = node.id === active.id;
          return (
            <button
              key={node.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => selectManualNode(node.id)}
              className="arch-tab"
              data-active={isSelected ? "" : undefined}
            >
              <span className="arch-tab-num" aria-hidden="true">{node.tag.slice(0, 2)}</span>
              <span>{node.title}</span>
            </button>
          );
        })}
      </div>

      <div className="arch-grid">
        {/* Interactive SVG schematic */}
        <div className="arch-canvas">
          <svg
            viewBox="0 0 880 404"
            className="arch-svg"
            role="img"
            aria-label={t(diagram.title)}
          >
            <defs>
              <marker
                id="arch-arrow"
                viewBox="0 0 10 10"
                refX="8"
                refY="5"
                markerWidth="6"
                markerHeight="6"
                orient="auto-start-reverse"
              >
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#8A8A8A" />
              </marker>
              <marker
                id="arch-arrow-hot"
                viewBox="0 0 10 10"
                refX="8"
                refY="5"
                markerWidth="6"
                markerHeight="6"
                orient="auto-start-reverse"
              >
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#FF6B1A" />
              </marker>
            </defs>

            {/* Subtle structural grid lines */}
            <pattern id="arch-grid" width="32" height="32" patternUnits="userSpaceOnUse">
              <path d="M 32 0 L 0 0 0 32" fill="none" stroke="rgba(138,138,138,0.08)" strokeWidth="1" />
            </pattern>
            <rect width="880" height="404" fill="url(#arch-grid)" />

            {/* Layer 1: Edge paths (+ animated signal flow on active edges) */}
            {diagram.edges.map((edge, idx) => {
              const from = nodeMap.get(edge.from);
              const to = nodeMap.get(edge.to);
              if (!from || !to) return null;
              const p = edgePath(from, to, edge.route);
              const isSimEdge = currentStep?.edgeIndex === idx;
              const isHot = isSimEdge || (simStep === null && (edge.from === active.id || edge.to === active.id));
              return (
                <g key={`line-${idx}`}>
                  <path
                    d={p.d}
                    fill="none"
                    stroke={isHot ? "#FF6B1A" : "rgba(138,138,138,0.45)"}
                    strokeWidth={isHot ? 1.8 : 1.1}
                    strokeDasharray={edge.dashed ? "5 4" : undefined}
                    markerEnd={isHot ? "url(#arch-arrow-hot)" : "url(#arch-arrow)"}
                    className="arch-edge"
                  />
                  {isHot && !prefersReduced && (
                    <path
                      d={p.d}
                      fill="none"
                      stroke="#F2EFE8"
                      strokeWidth="2.2"
                      strokeDasharray="18 72"
                      className="arch-edge-pulse"
                    />
                  )}
                </g>
              );
            })}

            {/* Layer 2: Interactive nodes */}
            {diagram.nodes.map((node) => {
              const isSelected = node.id === active.id;
              return (
                <g
                  key={node.id}
                  role="button"
                  tabIndex={0}
                  aria-pressed={isSelected}
                  aria-label={`${node.title}: ${t(node.subtitle)}`}
                  onClick={() => selectManualNode(node.id)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      selectManualNode(node.id);
                    }
                  }}
                  className="arch-node"
                  data-active={isSelected ? "" : undefined}
                >
                  <rect
                    x={node.x}
                    y={node.y}
                    width={node.w}
                    height={node.h}
                    fill={isSelected ? "#17171C" : "#0F0F12"}
                    stroke={isSelected ? "#FF6B1A" : "rgba(138,138,138,0.42)"}
                    strokeWidth={isSelected ? 2 : 1}
                  />
                  {isSelected && (
                    <>
                      <path d={`M ${node.x - 4} ${node.y + 8} V ${node.y - 4} H ${node.x + 8}`} fill="none" stroke="#FF6B1A" strokeWidth="1.5" />
                      <path d={`M ${node.x + node.w - 8} ${node.y - 4} H ${node.x + node.w + 4} V ${node.y + 8}`} fill="none" stroke="#FF6B1A" strokeWidth="1.5" />
                      <path d={`M ${node.x - 4} ${node.y + node.h - 8} V ${node.y + node.h + 4} H ${node.x + 8}`} fill="none" stroke="#FF6B1A" strokeWidth="1.5" />
                      <path d={`M ${node.x + node.w - 8} ${node.y + node.h + 4} H ${node.x + node.w + 4} V ${node.y + node.h - 8}`} fill="none" stroke="#FF6B1A" strokeWidth="1.5" />
                    </>
                  )}
                  <text
                    x={node.x + 12}
                    y={node.y + 22}
                    fill={isSelected ? "#FF6B1A" : "#8A8A8A"}
                    fontSize="9.5"
                    fontFamily="var(--font-jetbrains-mono), monospace"
                    letterSpacing="0.08em"
                  >
                    {node.tag}
                  </text>
                  <text
                    x={node.x + 12}
                    y={node.y + 47}
                    fill="#F2EFE8"
                    fontSize="13.5"
                    fontWeight="700"
                    fontFamily="var(--font-inter), sans-serif"
                    letterSpacing="0.02em"
                  >
                    {node.title}
                  </text>
                  <text
                    x={node.x + 12}
                    y={node.y + 68}
                    fill="#8A8A8A"
                    fontSize="9.5"
                    fontFamily="var(--font-jetbrains-mono), monospace"
                  >
                    {t(node.subtitle)}
                  </text>
                </g>
              );
            })}

            {/* Layer 3: Edge labels rendered above nodes so pills never clip */}
            {diagram.edges.map((edge, idx) => {
              const from = nodeMap.get(edge.from);
              const to = nodeMap.get(edge.to);
              if (!from || !to) return null;
              const p = edgePath(from, to, edge.route);
              const isSimEdge = currentStep?.edgeIndex === idx;
              const isHot = isSimEdge || (simStep === null && (edge.from === active.id || edge.to === active.id));
              const txt = t(edge.label);
              const pillW = Math.max(74, Math.min(100, txt.length * 6.2 + 16));
              return (
                <g key={`label-${idx}`} style={{ pointerEvents: "none" }}>
                  <rect
                    x={p.mx - pillW / 2}
                    y={p.my - 9.5}
                    width={pillW}
                    height="19"
                    fill="#0F0F12"
                    stroke={isHot ? "rgba(255,107,26,0.75)" : "rgba(138,138,138,0.32)"}
                    strokeWidth="1"
                  />
                  <text
                    x={p.mx}
                    y={p.my + 3}
                    textAnchor="middle"
                    fill={isHot ? "#F2EFE8" : "#8A8A8A"}
                    fontSize="9"
                    fontFamily="var(--font-jetbrains-mono), monospace"
                    letterSpacing="0.03em"
                  >
                    {txt}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Inspector detail panel */}
        <div className="arch-inspector" role="tabpanel" aria-live="polite">
          {currentStep && (
            <div className="arch-threat-banner">
              <div className="arch-threat-top">
                <span className="arch-threat-badge">{t(currentStep.verdict)}</span>
                <span className="arch-threat-step">
                  {`${tr("STEP", "ÉTAPE")} ${(simStep ?? 0) + 1}/${threatSteps.length}`}
                </span>
              </div>
              <div className="arch-threat-attack">{t(currentStep.attack)}</div>
              <p className="arch-threat-detail">{t(currentStep.detail)}</p>
            </div>
          )}

          <div className="arch-inspector-head">
            <span className="arch-inspector-tag">{active.tag}</span>
            <h3 className="arch-inspector-title">{active.title}</h3>
            <p className="arch-inspector-role">{t(active.role)}</p>
          </div>

          {hasSnippet && (
            <div className="arch-subtabs" role="tablist" aria-label={tr("Node details", "Détails du nœud")}>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === "controls"}
                data-active={activeTab === "controls" ? "" : undefined}
                onClick={() => {
                  playTone("tick");
                  setInspectorTab("controls");
                }}
                className="arch-subtab"
              >
                {tr("CONTROLS", "CONTRÔLES")}
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === "snippet"}
                data-active={activeTab === "snippet" ? "" : undefined}
                onClick={() => {
                  playTone("tick");
                  setInspectorTab("snippet");
                }}
                className="arch-subtab"
              >
                {tr("CONFIG PROOF", "PREUVE CONFIG")}
              </button>
            </div>
          )}

          {activeTab === "snippet" && active.snippet ? (
            <div className="arch-snippet-box">
              <div className="arch-snippet-file">{`// ${active.snippet.file}`}</div>
              <pre className="arch-snippet-code">
                <code>{active.snippet.code}</code>
              </pre>
            </div>
          ) : (
            <div className="arch-inspector-block">
              <div className="arch-inspector-label">
                {tr("// HARDENING CONTROLS", "// MESURES DE DURCISSEMENT")}
              </div>
              <ul className="arch-inspector-list">
                {t(active.controls).map((item) => (
                  <li key={item}>
                    <span className="arch-bullet" aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="arch-inspector-block arch-inspector-risk">
            <div className="arch-inspector-label">
              {tr("// RISK MITIGATED", "// RISQUE MITIGÉ")}
            </div>
            <p className="arch-inspector-risk-text">{t(active.riskMitigated)}</p>
          </div>

          {active.sourceUrl && active.sourceLabel && (
            <a
              href={active.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="arch-source-link"
              data-cursor="source ↗"
            >
              {tr(`[ inspect ${active.sourceLabel} on GitHub ↗ ]`, `[ inspecter ${active.sourceLabel} sur GitHub ↗ ]`)}
            </a>
          )}
        </div>
      </div>
    </section>
  );
}
