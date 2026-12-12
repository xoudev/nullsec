"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { profile } from "@/profile";
import { useT } from "@/lib/i18n";
import { CV_DOC, docPath } from "@/lib/doc-routes";
import { playTone } from "@/lib/audio";

/**
 * Monumental editorial-brutalist footer shared across all routes:
 * one-click email & PGP clipboard copy, live Paris local telemetry clock,
 * direct contact links, full-bleed NULLSEC wordmark, and honest colophon.
 */
export function SiteFooter() {
  const { tr, lp } = useT();
  const pathname = usePathname();
  const [copied, setCopied] = useState<"email" | "pgp" | null>(null);
  const [parisTime, setParisTime] = useState<string>("");

  useEffect(() => {
    const fmt = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Europe/Paris",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
    });
    const tick = () => setParisTime(fmt.format(new Date()));
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, []);

  const copy = async (kind: "email" | "pgp", value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      playTone("lock");
      setCopied(kind);
      window.setTimeout(() => setCopied((c) => (c === kind ? null : c)), 2200);
    } catch {
      // Clipboard blocked: fall back silently
    }
  };

  const links = [
    { label: "email", href: `mailto:${profile.email}` },
    { label: "github", href: profile.github },
    { label: "linkedin", href: profile.linkedin },
    { label: "cv", href: lp(docPath(CV_DOC)) },
    { label: "rss", href: "/feed.xml" },
  ];

  return (
    <footer aria-label={tr("Site footer", "Pied de page")} className="site-footer">
      {/* Top action strip: instant copy controls + links + live Paris clock */}
      <div className="sf-top">
        <div className="sf-actions">
          <button
            type="button"
            onClick={() => void copy("email", profile.email)}
            className="sf-copy-btn"
            data-copied={copied === "email" ? "" : undefined}
            data-cursor="copy"
          >
            {copied === "email"
              ? tr("[ EMAIL COPIED ✓ ]", "[ EMAIL COPIÉ ✓ ]")
              : `[ ${profile.email} ]`}
          </button>
          <button
            type="button"
            onClick={() => void copy("pgp", profile.pgpKey)}
            className="sf-copy-btn sf-copy-btn--ghost"
            data-copied={copied === "pgp" ? "" : undefined}
            data-cursor="pgp"
          >
            {copied === "pgp"
              ? tr("[ PGP COPIED ✓ ]", "[ PGP COPIÉE ✓ ]")
              : tr("[ COPY PGP KEY ]", "[ COPIER CLÉ PGP ]")}
          </button>
        </div>

        <div className="sf-meta-right">
          <nav aria-label={tr("Contact links", "Liens de contact")} className="sf-links">
            {links.map(({ label, href }) =>
              href.startsWith("/") && !/\.\w+$/.test(href) ? (
                <Link key={label} href={href} className="sf-link">
                  [ {label} ]
                </Link>
              ) : (
                <a
                  key={label}
                  href={href}
                  target={href.startsWith("http") ? "_blank" : undefined}
                  rel="noopener noreferrer"
                  className="sf-link"
                >
                  [ {label} ]
                </a>
              ),
            )}
          </nav>
          <span className="sf-clock" aria-hidden="true">
            {`PARIS, FR · ${parisTime || "--:--:--"}`}
          </span>
        </div>
      </div>

      {/* Monumental full-width wordmark */}
      <div className="sf-wordmark-wrap" aria-hidden="true">
        <span className="sf-wordmark">
          NULLSEC<span className="sf-wordmark-dot">.</span>
        </span>
      </div>

      {/* Quiet colophon */}
      <div className="sf-colophon">
        <span>
          {`© ${new Date().getFullYear()} ${profile.fullName.toUpperCase()} · ${tr("SECURITY ENGINEERING & DEVSECOPS", "INGÉNIERIE SÉCURITÉ & DEVSECOPS")}`}
        </span>
        <div className="sf-colophon-right">
          <span>
            {tr("// cookieless analytics · no ad trackers", "// analytics sans cookies · sans traceurs pub")}
          </span>
          <span>
            {tr("// 4 colours · 3 typefaces", "// 4 couleurs · 3 typographies")}
          </span>
          {pathname !== "/en" && pathname !== "/fr" && (
            <Link href={lp("/")} className="sf-link">
              {"// NULLSEC ←"}
            </Link>
          )}
        </div>
      </div>
    </footer>
  );
}
