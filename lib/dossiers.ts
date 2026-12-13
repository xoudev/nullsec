import { getT } from "@/lib/i18n-static";
import type { Locale } from "@/lib/locale";
import { orderedWork, type WorkItem } from "@/content/work";
import { architectures } from "@/content/architecture";

export type Exhibit = { label: string; live?: boolean };

export function exhibits(item: WorkItem, tr: (en: string, fr: string) => string): Exhibit[] {
  return [
    ...(architectures[item.slug] ? [{ label: tr("Interactive schema", "Schéma interactif") }] : []),
    ...(item.documents ?? []).map((d) => ({ label: `PDF · ${d.pages} pages` })),
    ...(item.video ? [{ label: tr("Video demo", "Démo vidéo") }] : []),
    ...(item.repoUrl ? [{ label: tr("Source code", "Code source") }] : []),
    ...(item.liveUrl ? [{ label: tr("Live", "En ligne"), live: true }] : []),
  ];
}

const pad = (n: number) => String(n).padStart(2, "0");

export function dossierCount(l: Locale): string {
  const { tr } = getT(l);
  const pieces = orderedWork.reduce((n, w) => n + exhibits(w, tr).length, 0);
  return `${pad(orderedWork.length)} ${tr("FILES", "DOSSIERS")} · ${pad(pieces)} ${tr("EXHIBITS", "PIÈCES JOINTES")}`;
}
