"use client";

import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { usePathname, useRouter } from "next/navigation";
import type Lenis from "lenis";
import { profile } from "@/profile";
import { orderedWork } from "@/content/work";
import { SECTION_LIST } from "@/lib/sections";
import { CV_DOC, docPath } from "@/lib/doc-routes";
import { useLocale, useT } from "@/lib/i18n";
import { useLenis } from "@/hooks/useLenis";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { getMuted, onMuteChange, playTone, toggleMute } from "@/lib/audio";

export const OPEN_PALETTE_EVENT = "nullsec:open-palette";
export const REPLAY_INTRO_EVENT = "nullsec:replay-intro";

export function openCommandPalette() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(OPEN_PALETTE_EVENT));
  }
}

type CommandGroup = "actions" | "labs" | "sections";

type CommandAction =
  | { kind: "route"; href: string }
  | { kind: "external"; url: string }
  | { kind: "copy"; value: string; label: string }
  | { kind: "locale" }
  | { kind: "audio" }
  | { kind: "intro" }
  | { kind: "section"; id: string; key: string };

type CommandItem = {
  id: string;
  group: CommandGroup;
  title: string;
  meta: string;
  keywords: string;
  shortcut?: string;
  action: CommandAction;
};

const subscribeMute = (cb: () => void) => onMuteChange(() => cb());

export function CommandPalette() {
  const { locale, toggle: toggleLocale } = useLocale();
  const { t, tr, lp } = useT();
  const router = useRouter();
  const pathname = usePathname();
  const prefersReduced = useReducedMotion();
  const muted = useSyncExternalStore(subscribeMute, getMuted, () => false);

  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const [feedback, setFeedback] = useState<string | null>(null);

  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const lenisRef = useRef<Lenis | null>(null);
  const lastFocusRef = useRef<HTMLElement | null>(null);
  const feedbackTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const isHome = pathname === "/en" || pathname === "/fr";

  useLenis((lenis) => { lenisRef.current = lenis; }, [], 0);

  const close = useCallback(() => {
    setOpen(false);
    setQuery("");
    setActiveIndex(0);
    lenisRef.current?.start();
    const prev = lastFocusRef.current;
    lastFocusRef.current = null;
    if (prev && prev.isConnected) {
      requestAnimationFrame(() => prev.focus());
    }
  }, []);

  const showToast = useCallback((msg: string) => {
    setFeedback(msg);
    if (feedbackTimer.current) clearTimeout(feedbackTimer.current);
    feedbackTimer.current = setTimeout(() => setFeedback(null), 2200);
  }, []);

  const copyText = useCallback(
    async (value: string, label: string) => {
      try {
        await navigator.clipboard.writeText(value);
        playTone("lock");
        showToast(label);
      } catch {
        showToast(tr("Clipboard blocked by browser", "Presse-papiers bloqué par le navigateur"));
      }
    },
    [showToast, tr],
  );

  const jumpToSection = useCallback(
    (id: string, key: string) => {
      close();
      if (isHome) {
        const target = document.querySelector<HTMLElement>(`[data-section-id="${id}"]`);
        if (target) {
          if (!prefersReduced && lenisRef.current) {
            lenisRef.current.scrollTo(target, { offset: 0, duration: 1.05 });
          } else {
            target.scrollIntoView({ behavior: prefersReduced ? "auto" : "smooth" });
          }
        }
        return;
      }
      router.push(`${lp("/")}#${key}`);
    },
    [close, isHome, lp, prefersReduced, router],
  );

  const executeAction = useCallback(
    (action: CommandAction) => {
      switch (action.kind) {
        case "route":
          close();
          router.push(action.href);
          break;
        case "external":
          close();
          window.open(action.url, "_blank", "noopener,noreferrer");
          break;
        case "copy":
          void copyText(action.value, action.label);
          break;
        case "locale":
          close();
          toggleLocale();
          break;
        case "audio":
          toggleMute();
          showToast(muted ? tr("AUDIO ON", "AUDIO ACTIVÉ") : tr("AUDIO MUTED", "AUDIO COUPÉ"));
          break;
        case "intro":
          close();
          window.dispatchEvent(new CustomEvent(REPLAY_INTRO_EVENT));
          break;
        case "section":
          jumpToSection(action.id, action.key);
          break;
      }
    },
    [close, copyText, jumpToSection, muted, router, showToast, toggleLocale, tr],
  );

  const commands = useMemo<CommandItem[]>(() => {
    const actions: CommandItem[] = [
      {
        id: "act-cv",
        group: "actions",
        title: tr("Open CV (interactive reader & PDF)", "Ouvrir le CV (lecteur interactif & PDF)"),
        meta: "PDF · TYPST",
        keywords: "cv resume curriculum pdf download",
        shortcut: "CV",
        action: { kind: "route", href: lp(docPath(CV_DOC)) },
      },
      {
        id: "act-email",
        group: "actions",
        title: tr("Copy contact email", "Copier l'adresse email"),
        meta: profile.email,
        keywords: "email mail contact hire recruiter",
        shortcut: "COPY",
        action: { kind: "copy", value: profile.email, label: tr("EMAIL COPIED", "EMAIL COPIÉ") },
      },
      {
        id: "act-pgp",
        group: "actions",
        title: tr("Copy PGP public key", "Copier la clé publique PGP"),
        meta: "ED25519 · PGP",
        keywords: "pgp gpg key public crypto verify security",
        shortcut: "PGP",
        action: { kind: "copy", value: profile.pgpKey, label: tr("PGP KEY COPIED", "CLÉ PGP COPIÉE") },
      },
      {
        id: "act-github",
        group: "actions",
        title: tr("Open GitHub repositories", "Ouvrir les dépôts GitHub"),
        meta: "github.com/xoudev",
        keywords: "github git code source repo labs",
        shortcut: "↗",
        action: { kind: "external", url: profile.github },
      },
      {
        id: "act-linkedin",
        group: "actions",
        title: tr("Open LinkedIn profile", "Ouvrir le profil LinkedIn"),
        meta: "linkedin.com/in/jordan-turnaco",
        keywords: "linkedin network recruiter profile",
        shortcut: "↗",
        action: { kind: "external", url: profile.linkedin },
      },
      {
        id: "act-lang",
        group: "actions",
        title: locale === "fr" ? "Switch language to English (EN)" : "Passer le site en Français (FR)",
        meta: `${locale.toUpperCase()} -> ${locale === "fr" ? "EN" : "FR"}`,
        keywords: "language langue english french fr en i18n",
        shortcut: locale === "fr" ? "EN" : "FR",
        action: { kind: "locale" },
      },
      {
        id: "act-audio",
        group: "actions",
        title: muted ? tr("Unmute ambient & tactile audio", "Activer l'audio ambiant et tactile") : tr("Mute audio", "Couper l'audio"),
        meta: muted ? "AUDIO OFF" : "AUDIO ON",
        keywords: "audio sound mute volume son",
        shortcut: muted ? "ON" : "OFF",
        action: { kind: "audio" },
      },
      {
        id: "act-intro",
        group: "actions",
        title: tr("Replay full-screen entry animation", "Rejouer l'animation d'entrée plein écran"),
        meta: "INTRO · AUDIO GATE",
        keywords: "intro animation preloader boot entry son audio",
        shortcut: "▶",
        action: { kind: "intro" },
      },
    ];

    const labs: CommandItem[] = orderedWork.map((item) => ({
      id: `lab-${item.slug}`,
      group: "labs",
      title: `${item.index} · ${t(item.title)}`,
      meta: item.tags.slice(0, 3).join(" · "),
      keywords: `${t(item.title)} ${item.slug} ${item.category} ${item.tags.join(" ")} ${item.year}`,
      shortcut: item.year,
      action: { kind: "route", href: lp(`/work/${item.slug}`) },
    }));

    const sections: CommandItem[] = SECTION_LIST.map((s) => ({
      id: `sec-${s.id}`,
      group: "sections",
      title: `${s.id} // ${tr(s.en, s.fr)}`,
      meta: tr("Jump to section", "Aller à la section"),
      keywords: `${s.id} ${s.en} ${s.fr} ${s.key} section`,
      shortcut: String(Number(s.id)),
      action: { kind: "section", id: s.id, key: s.key },
    }));

    return [...actions, ...labs, ...sections];
  }, [locale, lp, muted, t, tr]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return commands;
    const terms = q.split(/\s+/);
    return commands.filter((c) => {
      const hay = `${c.title} ${c.meta} ${c.keywords}`.toLowerCase();
      return terms.every((term) => hay.includes(term));
    });
  }, [commands, query]);

  // Global Cmd+K / Ctrl+K shortcut + custom event trigger
  useEffect(() => {
    const openPalette = () => {
      lastFocusRef.current = document.activeElement as HTMLElement | null;
      setOpen(true);
      setQuery("");
      setActiveIndex(0);
      lenisRef.current?.stop();
      playTone("switch");
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (open) close();
        else openPalette();
      } else if (e.key === "Escape" && open) {
        e.preventDefault();
        close();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener(OPEN_PALETTE_EVENT, openPalette);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener(OPEN_PALETTE_EVENT, openPalette);
    };
  }, [close, open]);

  useEffect(() => {
    if (open) {
      requestAnimationFrame(() => inputRef.current?.focus());
    }
  }, [open]);

  // Keep active row scrolled into view inside the palette list
  useEffect(() => {
    if (!open || !listRef.current) return;
    const activeEl = listRef.current.querySelector<HTMLElement>('[data-selected="true"]');
    activeEl?.scrollIntoView({ block: "nearest" });
  }, [activeIndex, open]);

  useEffect(() => {
    return () => {
      if (feedbackTimer.current) clearTimeout(feedbackTimer.current);
    };
  }, []);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!filtered.length) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      playTone("tick");
      setActiveIndex((i) => (i + 1) % filtered.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      playTone("tick");
      setActiveIndex((i) => (i - 1 + filtered.length) % filtered.length);
    } else if (e.key === "Enter") {
      e.preventDefault();
      const target = filtered[activeIndex];
      if (target) executeAction(target.action);
    }
  };

  if (!open) {
    return feedback ? (
      <div className="cmd-toast" role="status" aria-live="polite">
        <span className="cmd-toast-dot" aria-hidden="true" />
        {feedback}
      </div>
    ) : null;
  }

  const groupLabels: Record<CommandGroup, string> = {
    actions: tr("// QUICK ACTIONS", "// ACTIONS RAPIDES"),
    labs: tr("// SECURITY LABS & PROJECTS", "// LABS SÉCURITÉ & PROJETS"),
    sections: tr("// HOMEPAGE SECTIONS (KEYS 1-9)", "// SECTIONS ACCUEIL (TOUCHES 1-9)"),
  };

  const groups: CommandGroup[] = ["actions", "labs", "sections"];
  let flatIdx = -1;

  return (
    <>
      <div
        className="cmd-backdrop"
        onMouseDown={(e) => {
          if (e.target === e.currentTarget) close();
        }}
      >
        <div
          className="cmd-dialog"
          role="dialog"
          aria-modal="true"
          aria-label={tr("Command palette", "Palette de commandes")}
          onKeyDown={handleKeyDown}
        >
          <div className="cmd-header" role="search">
            <span className="cmd-prompt" aria-hidden="true">{"NULLSEC // >"}</span>
            <input
              ref={inputRef}
              id="nullsec-palette-query"
              name="nullsec-palette-query"
              type="search"
              role="combobox"
              aria-expanded="true"
              aria-controls="nullsec-palette-list"
              aria-autocomplete="list"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setActiveIndex(0);
              }}
              placeholder={tr(
                "Filter labs (Terraform, OIDC, Seccomp), CV, chapters...",
                "Filtrer : Terraform, OIDC, Seccomp, CV, chapitres...",
              )}
              aria-label={tr("Filter commands", "Filtrer les commandes")}
              className="cmd-input"
              autoComplete="off"
              autoCorrect="off"
              autoCapitalize="none"
              spellCheck={false}
              enterKeyHint="go"
              data-1p-ignore="true"
              data-lpignore="true"
              data-bwignore="true"
              data-protonpass-ignore="true"
              data-form-type="other"
            />
            <button
              type="button"
              onClick={close}
              className="cmd-esc"
              aria-label={tr("Close command palette", "Fermer la palette de commandes")}
            >
              [ ESC ]
            </button>
          </div>

          <div
            id="nullsec-palette-list"
            ref={listRef}
            className="cmd-list"
            role="listbox"
            data-lenis-prevent=""
            onClick={(e) => {
              const btn = (e.target as HTMLElement).closest<HTMLButtonElement>("button[data-cmd-id]");
              const id = btn?.dataset.cmdId;
              if (!id) return;
              const match = filtered.find((c) => c.id === id);
              if (match) executeAction(match.action);
            }}
          >
            {filtered.length === 0 ? (
              <div className="cmd-empty">
                {tr(
                  `No match for "${query}". Try "vault", "terraform", "cv", or "email".`,
                  `Aucun résultat pour « ${query} ». Essayez « vault », « terraform », « cv » ou « email ».`,
                )}
              </div>
            ) : (
              groups.map((grp) => {
                const groupItems = filtered.filter((c) => c.group === grp);
                if (!groupItems.length) return null;
                return (
                  <div key={grp} className="cmd-group">
                    <div className="cmd-group-label" aria-hidden="true">{groupLabels[grp]}</div>
                    {groupItems.map((item) => {
                      flatIdx += 1;
                      const idx = flatIdx;
                      const selected = idx === activeIndex;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          role="option"
                          aria-selected={selected}
                          data-selected={selected ? "true" : undefined}
                          data-cmd-id={item.id}
                          className="cmd-item"
                          onMouseEnter={() => setActiveIndex(idx)}
                        >
                          <span className="cmd-item-main">
                            <span className="cmd-item-title">{item.title}</span>
                            <span className="cmd-item-meta">{item.meta}</span>
                          </span>
                          {item.shortcut && (
                            <span className="cmd-item-key" aria-hidden="true">
                              {item.shortcut}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                );
              })
            )}
          </div>

          <div className="cmd-footer" aria-hidden="true">
            <span>{tr("↑↓ NAVIGATE · ↵ RUN · ESC CLOSE", "↑↓ NAVIGUER · ↵ EXÉCUTER · ESC FERMER")}</span>
            <span>{`${filtered.length} ${tr("COMMANDS", "COMMANDES")}`}</span>
          </div>
        </div>
      </div>
      {feedback && (
        <div className="cmd-toast" role="status" aria-live="polite">
          <span className="cmd-toast-dot" aria-hidden="true" />
          {feedback}
        </div>
      )}
    </>
  );
}
