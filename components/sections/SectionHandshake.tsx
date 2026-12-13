"use client";

import { useEffect, useMemo, useRef, useState, useCallback } from "react";
import Link from "next/link";
import { gsap } from "@/lib/gsap";
import { softReveal } from "@/lib/softReveal";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { profile } from "@/profile";
import { clearances } from "@/content/clearances";
import { useT } from "@/lib/i18n";
import { localePath } from "@/lib/locale";
import { CV_DOC, docPath } from "@/lib/doc-routes";
import { section, sectionLabel } from "@/lib/sections";
import { playTone } from "@/lib/audio";
import { TWERK_BANNER, fireTwerk } from "@/components/EasterEgg";

type OutputLine = {
  type: "input" | "output" | "error" | "system";
  text: string;
  parts?: { text: string; color: string }[];
};

type I18n = ReturnType<typeof useT>;
type T = I18n["t"];
type Tr = I18n["tr"];

function buildWelcome(tr: Tr): OutputLine[] {
  return [
    {
      type: "system",
      text: tr(
        "nullsh v1.2 · interactive profile shell",
        "nullsh v1.2 · shell de profil interactif",
      ),
    },
    {
      type: "system",
      text: tr(
        'type a command or pick one below ("help" lists all).',
        "tapez une commande ou cliquez ci-dessous (« help » pour tout voir).",
      ),
    },
  ];
}

function neofetch(): OutputLine[] {
  const logo = [
    "+---------+",
    "|  //  // |",
    "|  //  // |",
    "|  //  // |",
    "+---------+",
  ];
  const www = profile.siteUrl.replace(/^https?:\/\//, "");
  const info = [
    "visitor@nullsec",
    "---------------",
    `host    ${profile.fullName} · ${profile.city}`,
    "role    ISMS apprentice · ISO 27001 PMO @ Arvato",
    "focus   Security Engineering · DevSecOps · Cloud",
    "labs    hardened-flask-app · hardened-azure-infra",
    "stack   Terraform · OIDC · Vault · Docker · K8s",
    "shell   nullsh v1.2",
    `www     ${www}`,
  ];
  const W = 13;
  const rows = Math.max(logo.length, info.length);
  const out: OutputLine[] = [];
  for (let i = 0; i < rows; i++) {
    const l = (logo[i] ?? "").padEnd(W, " ");
    const r = info[i] ?? "";
    out.push({
      type: "output",
      text: l + r,
      parts: [
        { text: l, color: "var(--color-blood)" },
        { text: r, color: "var(--color-bone)" },
      ],
    });
  }
  const gap = " ".repeat(W);
  out.push({ type: "output", text: "", parts: [{ text: " ", color: "var(--color-bone)" }] });
  out.push({
    type: "output",
    text: gap + "███ ███ ███",
    parts: [
      { text: gap, color: "var(--color-bone)" },
      { text: "███", color: "var(--color-bone)" },
      { text: " ", color: "var(--color-bone)" },
      { text: "███", color: "var(--color-blood)" },
      { text: " ", color: "var(--color-bone)" },
      { text: "███", color: "var(--color-ash)" },
    ],
  });
  return out;
}

function runCommand(raw: string, t: T, tr: Tr, history: string[] = []): OutputLine[] {
  const cmd = raw.trim().toLowerCase();
  const argv = cmd.split(/\s+/);
  const bin = argv[0] ?? "";

  if (bin === "pwd") return [{ type: "output", text: "/home/visitor" }];
  if (bin === "cd") {
    return [{ type: "output", text: tr("nowhere to go. everything is right here.", "nulle part où aller : tout est déjà là.") }];
  }
  if (bin === "ls" || bin === "ll" || bin === "dir") {
    return [
      { type: "output", text: "identity/   experience/  fieldwork/  toolkit/" },
      { type: "output", text: "clearance/  about/       dispatches/ off-duty/" },
      { type: "output", text: "cv.pdf      pgp.txt      .well-known/" },
    ];
  }
  if (bin === "cat") {
    if (argv[1] === "cv.pdf") {
      return [{ type: "output", text: tr(`binary file. read it here: ${profile.siteUrl}${localePath("en", docPath(CV_DOC))}`, `fichier binaire. À lire ici : ${profile.siteUrl}${localePath("fr", docPath(CV_DOC))}`) }];
    }
    if (argv[1] === "pgp.txt") return [{ type: "output", text: profile.pgpKey }];
    if (!argv[1]) return [{ type: "error", text: tr("usage: cat <file>", "usage : cat <fichier>") }];
    return [{ type: "error", text: `cat: ${argv[1]}: ${tr("permission denied", "permission refusée")}` }];
  }
  if (bin === "echo") return [{ type: "output", text: raw.trim().replace(/^echo\s?/i, "") }];
  if (bin === "date") return [{ type: "output", text: new Date().toString() }];
  if (bin === "uptime") {
    return [{ type: "output", text: tr("up since 2023 · load average: caffeine", "en marche depuis 2023 · charge moyenne : caféine") }];
  }
  if (bin === "neofetch" || bin === "fetch") return neofetch();
  if (bin === "history") {
    if (!history.length) return [{ type: "output", text: tr("no history yet.", "aucun historique.") }];
    return history.map((h, i) => ({ type: "output" as const, text: `${String(i + 1).padStart(4, " ")}  ${h}` }));
  }
  if (bin === "man") {
    if (!argv[1]) return [{ type: "error", text: tr("what manual page do you want?", "quelle page de manuel voulez-vous ?") }];
    return [{ type: "output", text: tr(`no manual entry for ${argv[1]}. type "help".`, `pas de manuel pour ${argv[1]}. tapez « help ».`) }];
  }
  if (bin === "rm") {
    return [{ type: "error", text: tr("rm: read-only filesystem. grab the cv instead.", "rm : système en lecture seule. prenez plutôt le CV.") }];
  }
  if (bin === "twerk") {
    return [
      { type: "system", text: TWERK_BANNER },
      {
        type: "output",
        text: tr(
          "protocol status: nominal. opening incident 0xDA7CE.",
          "état du protocole : nominal. ouverture de l'incident 0xDA7CE.",
        ),
      },
    ];
  }
  if (bin === "exit" || bin === "logout" || bin === "quit") {
    return [{ type: "output", text: tr("there is no exit. just scroll.", "pas de sortie : il suffit de remonter.") }];
  }
  if (bin === "sudo") {
    if (cmd.includes("rm -rf")) return [{ type: "error", text: tr("nice try.", "joli essai.") }];
    if (cmd === "sudo su" || cmd === "sudo -i" || cmd === "sudo su -") {
      return [{ type: "error", text: tr("root on a portfolio? bold. denied.", "root sur un portfolio ? audacieux. refusé.") }];
    }
    return [{
      type: "error",
      text: tr(
        "visitor is not in the sudoers file. This incident will be reported.",
        "visitor n'est pas dans le fichier sudoers. L'incident sera signalé.",
      ),
    }];
  }

  switch (cmd) {
    case "help":
      return [
        { type: "output", text: tr("commands:", "commandes :") },
        { type: "output", text: tr("  whoami    identity & status", "  whoami    identité et statut") },
        { type: "output", text: tr("  labs      flagship DevSecOps repos", "  labs      dépôts DevSecOps phares") },
        { type: "output", text: tr("  xp / edu  experience & education", "  xp / edu  parcours et formation") },
        { type: "output", text: tr("  certs     CSNA & roadmap targets", "  certs     CSNA et objectifs") },
        { type: "output", text: tr("  skills    technical domains", "  skills    domaines techniques") },
        { type: "output", text: tr("  hire      availability & target role", "  hire      disponibilité et poste") },
        { type: "output", text: tr("  neofetch  system summary card", "  neofetch  fiche système") },
        { type: "output", text: tr("  email/pgp direct contact & key", "  email/pgp contact direct et clé") },
        { type: "output", text: tr("  cv/clear  resume link or reset", "  cv/clear  lien CV ou vider") },
      ];

    case "labs":
    case "projects":
      return [
        { type: "output", text: tr("[01] hardened-flask-app", "[01] hardened-flask-app") },
        { type: "output", text: tr("     Vault 1h DB creds · Chainguard · seccomp · 5-job CI", "     Vault 1 h · Chainguard · seccomp · CI 5 jobs") },
        { type: "output", text: "     https://github.com/xoudev/hardened-flask-app" },
        { type: "output", text: tr("[02] hardened-azure-infrastructure", "[02] hardened-azure-infrastructure") },
        { type: "output", text: tr("     Terraform 1.17 · secretless Entra OIDC · private PG", "     Terraform 1.17 · OIDC Entra sans secret · PG privé") },
        { type: "output", text: "     https://github.com/xoudev/hardened-azure-infrastructure" },
        { type: "output", text: tr("[03] hune · anti-Kaseya RMM (Ed25519 + outbound mTLS)", "[03] hune · RMM anti-Kaseya (Ed25519 + mTLS sortant)") },
      ];

    case "about":
    case "whoami":
      return [
        { type: "output", text: `${profile.fullName} · ${profile.city}, FR` },
        { type: "output", text: tr("Security Engineering & DevSecOps · ISO 27001 PMO @ Arvato", "Ingénierie Sécurité & DevSecOps · PMO ISO 27001 @ Arvato") },
        { type: "output", text: t(profile.bio) },
        { type: "output", text: tr(`full-time availability: ${profile.available.en}`, `disponibilité CDI : ${profile.available.fr}`) },
      ];

    case "hire":
      return [
        { type: "output", text: tr("now: ISMS apprentice & ISO 27001 PMO @ Arvato (2025-2028).", "actuel : alternant SMSI & PMO ISO 27001 @ Arvato (2025-2028).") },
        { type: "output", text: tr("study: Mastère Expert Cybersecurity @ Guardia (2026-2028).", "études : Mastère Expert Cybersécurité @ Guardia (2026-2028).") },
        { type: "output", text: tr(`open to full-time from ${profile.available.en}. happy to talk before then.`, `ouvert à un CDI dès ${profile.available.fr}. ravi d'échanger d'ici là.`) },
        { type: "output", text: tr("target: Security Engineer / DevSecOps (CI/CD, cloud IaC, K8s).", "cible : Ingénieur Sécurité / DevSecOps (CI/CD, IaC cloud, K8s).") },
        { type: "output", text: `mailto: ${profile.email}` },
      ];

    case "email":
      return [{ type: "output", text: profile.email }];

    case "pgp":
      return profile.pgpKey
        ? [{ type: "output", text: profile.pgpKey }]
        : [{ type: "output", text: tr("pgp key not yet uploaded.", "clé pgp pas encore mise en ligne.") }];

    case "cv":
      return [
        { type: "output", text: tr(`cv: ${profile.siteUrl}${localePath("en", docPath(CV_DOC))} (pdf: ${t(profile.cvUrl)})`, `cv : ${profile.siteUrl}${localePath("fr", docPath(CV_DOC))} (pdf : ${t(profile.cvUrl)})`) },
        { type: "output", text: tr("compiled from source: scripts/build-cv.mjs", "compilé depuis les sources : scripts/build-cv.mjs") },
      ];

    case "xp":
    case "experience":
      return profile.experience.flatMap((e, i) => [
        { type: "output" as const, text: `[${i + 1}] ${t(e.title)} · ${e.company} (${t(e.period)})` },
        ...t<readonly string[]>(e.focus).slice(0, 2).map((f) => ({ type: "output" as const, text: `    · ${f}` })),
      ]);

    case "edu":
    case "education":
      return profile.education.map((e) => ({
        type: "output" as const,
        text: `${e.period}  ${e.school} · ${t(e.degree)}`,
      }));

    case "certs":
    case "certifications":
      return [
        { type: "output" as const, text: tr("certifications & roadmap:", "certifications et trajectoire :") },
        ...clearances.map((c) => ({
          type: "output" as const,
          text:
            c.status === "GRANTED"
              ? `  [OK] ${t(c.title)} · ${c.date}${c.score ? ` · ${c.score}` : ""}`
              : `  [..] ${t(c.title)} · ${c.date}`,
        })),
      ];

    case "skills": {
      const s = profile.skills;
      return [
        { type: "output" as const, text: `devsecops  ${s.devSecOps.join(" · ")}` },
        { type: "output" as const, text: `security   ${s.cybersecurity.slice(0, 6).join(" · ")}` },
        { type: "output" as const, text: `infra      ${s.infrastructure.join(" · ")}` },
        { type: "output" as const, text: `dev        ${s.development.slice(0, 8).join(" · ")}` },
      ];
    }

    case "langs":
    case "languages":
      return profile.languages.map((l) => ({
        type: "output" as const,
        text: `${t(l.lang).padEnd(10)} ${t(l.level)}`,
      }));

    case "clear":
      return [{ type: "system", text: "__CLEAR__" }];

    case "":
      return [];

    default:
      return [
        {
          type: "error",
          text: tr(`command not found: ${raw.trim()}. type "help".`, `commande inconnue : ${raw.trim()}. tapez « help ».`),
        },
      ];
  }
}

const LINK_RE = /(https?:\/\/\S+|[\w.+-]+@[\w.-]+\.[a-z]{2,})/gi;

function renderWithLinks(text: string): React.ReactNode {
  const parts = text.split(LINK_RE);
  if (parts.length === 1) return text;
  return (
    <>
      {parts.map((part, i) => {
        if (i % 2 === 0) return part || null;
        const isEmail = !part.startsWith("http");
        return (
          <a
            key={i}
            href={isEmail ? `mailto:${part}` : part}
            target={isEmail ? undefined : "_blank"}
            rel="noopener noreferrer"
            style={{ color: "var(--color-blood)", textDecoration: "underline" }}
          >
            {part}
          </a>
        );
      })}
    </>
  );
}

const QUICK_COMMANDS = ["labs", "neofetch", "hire", "certs", "skills", "help", "clear"] as const;

export function SectionHandshake() {
  const sectionRef = useRef<HTMLElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const terminalRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const booted = useRef(false);
  const [output, setOutput] = useState<OutputLine[]>([]);
  const [inputVal, setInputVal] = useState("");
  const [copied, setCopied] = useState<"email" | "pgp" | null>(null);
  const history = useRef<string[]>([]);
  const historyPos = useRef(-1);
  const prefersReduced = useReducedMotion();
  const { t, tr, lp } = useT();

  const i18nRef = useRef({ t, tr });
  useEffect(() => {
    i18nRef.current = { t, tr };
  }, [t, tr]);

  const focusInput = useCallback(() => inputRef.current?.focus(), []);

  const copyValue = useCallback(async (kind: "email" | "pgp", value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      playTone("lock");
      setCopied(kind);
      window.setTimeout(() => setCopied((curr) => (curr === kind ? null : curr)), 2200);
    } catch {
      // Clipboard blocked: keep silent fallback
    }
  }, []);

  const bootLines = useMemo<OutputLine[]>(
    () => [
      ...buildWelcome(tr),
      { type: "input", text: "whoami" },
      ...runCommand("whoami", t, tr),
      { type: "input", text: "labs" },
      ...runCommand("labs", t, tr),
    ],
    [t, tr],
  );

  const lineColor = (type: OutputLine["type"]): string => {
    switch (type) {
      case "input":
        return "var(--color-bone)";
      case "error":
        return "var(--color-blood)";
      case "system":
        return "var(--color-ash)";
      default:
        return "rgba(242,239,232,0.78)";
    }
  };

  const renderLine = (line: OutputLine, i: number) => (
    <div
      key={i}
      style={{
        color: lineColor(line.type),
        userSelect: "text",
        whiteSpace: line.parts ? "pre" : "pre-wrap",
      }}
    >
      {line.type === "input" ? (
        <span>
          <span style={{ color: "var(--color-blood)" }}>visitor@nullsec:~$</span>{" "}
          {line.text}
        </span>
      ) : line.parts ? (
        line.parts.map((p, j) => (
          <span key={j} style={{ color: p.color }}>
            {p.text}
          </span>
        ))
      ) : (
        renderWithLinks(line.text)
      )}
    </div>
  );

  useEffect(() => {
    if (terminalRef.current) {
      terminalRef.current.scrollTop = terminalRef.current.scrollHeight;
    }
  }, [output]);

  useEffect(() => {
    const initialRun = (): OutputLine[] => [
      { type: "input", text: "whoami" },
      ...runCommand("whoami", i18nRef.current.t, i18nRef.current.tr),
      { type: "input", text: "labs" },
      ...runCommand("labs", i18nRef.current.t, i18nRef.current.tr),
    ];

    if (prefersReduced) {
      setOutput([...buildWelcome(i18nRef.current.tr), ...initialRun()]);
      return softReveal([gridRef.current]);
    }

    const timers: ReturnType<typeof setTimeout>[] = [];

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting || booted.current) return;
        booted.current = true;
        observer.disconnect();

        if (gridRef.current) {
          gsap.fromTo(
            gridRef.current,
            { opacity: 0, y: 18 },
            { opacity: 1, y: 0, duration: 0.65, ease: "power2.out" },
          );
        }

        const welcome = buildWelcome(i18nRef.current.tr);
        welcome.forEach((line, i) => {
          timers.push(
            setTimeout(() => {
              setOutput((prev) => [...prev, line]);
            }, 220 + i * 220),
          );
        });
        timers.push(
          setTimeout(() => {
            setOutput((prev) => [...prev, ...initialRun()]);
          }, 220 + welcome.length * 220 + 240),
        );
      },
      { threshold: 0.15 },
    );

    if (sectionRef.current) observer.observe(sectionRef.current);
    return () => {
      observer.disconnect();
      timers.forEach(clearTimeout);
    };
  }, [prefersReduced]);

  const execute = useCallback((raw: string) => {
    const { t: tt, tr: ttr } = i18nRef.current;
    if (raw.trim().toLowerCase().split(/\s+/)[0] === "twerk") fireTwerk();
    if (raw.trim()) {
      history.current.push(raw);
      historyPos.current = -1;
    }
    const result = runCommand(raw, tt, ttr, history.current);
    const isClear = result.some((l) => l.text === "__CLEAR__");
    setOutput((prev) =>
      isClear
        ? buildWelcome(ttr)
        : [...prev, { type: "input" as const, text: raw }, ...result],
    );
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const raw = inputVal;
    setInputVal("");
    execute(raw);
  };

  const handleInputKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
    const h = history.current;
    if (e.key === "ArrowUp") {
      if (!h.length) return;
      e.preventDefault();
      historyPos.current =
        historyPos.current === -1
          ? h.length - 1
          : Math.max(0, historyPos.current - 1);
      setInputVal(h[historyPos.current]);
    } else if (e.key === "ArrowDown") {
      if (historyPos.current === -1) return;
      e.preventDefault();
      historyPos.current += 1;
      if (historyPos.current >= h.length) {
        historyPos.current = -1;
        setInputVal("");
      } else {
        setInputVal(h[historyPos.current]);
      }
    }
  };

  return (
    <section
      id="handshake"
      ref={sectionRef}
      data-section-id={section("handshake").id}
      aria-label={tr("Contact and interactive shell", "Contact et shell interactif")}
      className="hs-section"
    >
      {/* Eyebrow */}
      <div className="hs-eyebrow" aria-hidden="true">
        {tr(sectionLabel("handshake", "en"), sectionLabel("handshake", "fr"))}
      </div>

      {/* Two-column editorial contact + focused interactive shell */}
      <div ref={gridRef} className="hs-grid">
        {/* ── Left column: Direct editorial contact sheet ── */}
        <div className="hs-left">
          <h2 className="hs-heading">
            {tr("Let's talk ", "Discutons ")}
            <span style={{ color: "var(--color-blood)" }}>
              {tr("security", "sécurité")}
            </span>
            {tr(" or engineering.", " ou projets.")}
          </h2>

          <p className="hs-lead">
            {tr(
              `ISMS apprentice and ISO 27001 PMO at Arvato. Happy to talk security engineering, DevSecOps, or labs today, and open to full-time roles from ${profile.available.en}.`,
              `Alternant SMSI et PMO ISO 27001 chez Arvato. Disponible pour échanger autour de l'ingénierie sécurité, du DevSecOps ou de mes labs, et ouvert à un CDI dès ${profile.available.fr}.`,
            )}
          </p>

          {/* Direct email strip with 1-click copy CTA */}
          <div className="hs-email-bar">
            <a
              href={`mailto:${profile.email}`}
              className="hs-email-link"
            >
              {profile.email}
            </a>
            <button
              type="button"
              onClick={() => void copyValue("email", profile.email)}
              className="hs-copy-cta"
              data-cursor="copy"
            >
              {copied === "email"
                ? tr("COPIED ✓", "COPIÉ ✓")
                : tr("COPY EMAIL", "COPIER")}
            </button>
          </div>

          {/* Direct channels list (Swiss hairline rows with Bone sweep hover) */}
          <div
            className="hs-channels"
            role="list"
            aria-label={tr("Direct links", "Liens directs")}
          >
            <Link href={lp(docPath(CV_DOC))} className="hs-channel-row" role="listitem">
              <span className="hs-channel-idx">01</span>
              <span className="hs-channel-label">
                {tr("CURRICULUM VITAE", "CURRICULUM VITAE")}
              </span>
              <span className="hs-channel-meta">
                {tr("PDF · 1 PAGE (EN/FR)", "PDF · 1 PAGE (FR/EN)")}
              </span>
            </Link>

            <a
              href={profile.github}
              target="_blank"
              rel="noopener noreferrer"
              className="hs-channel-row"
              role="listitem"
            >
              <span className="hs-channel-idx">02</span>
              <span className="hs-channel-label">GITHUB</span>
              <span className="hs-channel-meta">github.com/{profile.handle}</span>
            </a>

            <a
              href={profile.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="hs-channel-row"
              role="listitem"
            >
              <span className="hs-channel-idx">03</span>
              <span className="hs-channel-label">LINKEDIN</span>
              <span className="hs-channel-meta">in/jordan-turnaco</span>
            </a>

            <button
              type="button"
              onClick={() => void copyValue("pgp", profile.pgpKey)}
              className="hs-channel-row hs-channel-btn"
              role="listitem"
              data-cursor="pgp"
            >
              <span className="hs-channel-idx">04</span>
              <span className="hs-channel-label">
                {tr("PGP PUBLIC KEY", "CLÉ PUBLIQUE PGP")}
              </span>
              <span className="hs-channel-meta">
                {copied === "pgp"
                  ? tr("COPIED TO CLIPBOARD ✓", "COPIÉE ✓")
                  : tr("COPY KEY BLOCK", "COPIER LE BLOC")}
              </span>
            </button>
          </div>

          {/* Grounded location / availability meta */}
          <div className="hs-status-row">
            <span>{`${profile.city.toUpperCase()}, FR`}</span>
            <span>{tr(`FULL-TIME · ${profile.available.en.toUpperCase()}`, `CDI · ${profile.available.fr.toUpperCase()}`)}</span>
          </div>
        </div>

        {/* ── Right column: Focused, proportion-locked interactive shell ── */}
        <div className="hs-right">
          <div className="hs-term-frame">
            {/* Matte Swiss console bar */}
            <div className="hs-term-head" aria-hidden="true">
              <div className="hs-term-head-left">
                <span className="hs-term-mark" />
                <span className="hs-term-title">NULLSH // SHELL</span>
              </div>
              <span className="hs-term-host">visitor@nullsec:~</span>
            </div>

            {/* Scrollable log — data-lenis-prevent keeps wheel inside console */}
            <div
              ref={terminalRef}
              className="terminal-scroll hs-term-body"
              role="log"
              aria-label={tr("Interactive terminal", "Terminal interactif")}
              aria-live="polite"
              data-lenis-prevent=""
              onClick={focusInput}
            >
              <div className="terminal-log">
                <div aria-hidden="true" className="terminal-ghost">
                  {bootLines.map(renderLine)}
                </div>
                <div className="terminal-lines">{output.map(renderLine)}</div>
              </div>

              <form
                onSubmit={handleSubmit}
                className="terminal-input-row hs-term-input-row"
                aria-label={tr("Terminal input", "Saisie du terminal")}
              >
                <label htmlFor="terminal-input" className="hs-term-prompt">
                  visitor@nullsec:~$
                </label>
                <span className="hs-term-mirror">
                  <span aria-hidden="true" style={{ whiteSpace: "pre", color: "var(--color-bone)" }}>
                    {inputVal}
                  </span>
                  <span aria-hidden="true" className="terminal-cursor">▋</span>
                  <input
                    id="terminal-input"
                    ref={inputRef}
                    type="text"
                    value={inputVal}
                    onChange={(e) => setInputVal(e.target.value)}
                    onKeyDown={handleInputKey}
                    autoComplete="off"
                    autoCorrect="off"
                    autoCapitalize="none"
                    spellCheck={false}
                    data-1p-ignore="true"
                    data-lpignore="true"
                    data-bwignore="true"
                    data-protonpass-ignore="true"
                    aria-label={tr("Terminal command input", "Saisie de commande du terminal")}
                    className="hs-term-input"
                  />
                </span>
              </form>
            </div>

            {/* Docked command strip inside the frame bottom */}
            <div
              className="hs-term-bar"
              aria-label={tr("Quick commands", "Commandes rapides")}
              role="group"
            >
              {QUICK_COMMANDS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => execute(c)}
                  className="hs-term-cmd"
                >
                  {c}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
