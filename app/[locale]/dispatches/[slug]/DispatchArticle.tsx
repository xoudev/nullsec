"use client";

import Link from "next/link";
import { useT } from "@/lib/i18n";
import type { Dispatch } from "@/content/dispatches";

export function DispatchArticle({
  post,
  prev,
  next,
}: {
  post: Dispatch;
  prev: Dispatch | null;
  next: Dispatch | null;
}) {
  const { t, tr, lp, locale } = useT();

  const formatDate = (iso: string): string =>
    new Date(iso).toLocaleDateString(locale === "fr" ? "fr-FR" : "en-GB", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });

  const formatYear = (iso: string): string =>
    new Date(iso).getFullYear().toString();

  const body = t(post.body);

  return (
    <main
      id="main-content"
      tabIndex={-1}
      style={{
        minHeight: "100svh",
        backgroundColor: "var(--color-void)",
        color: "var(--color-bone)",
        padding: "clamp(1.5rem, 4vw, 3rem)",
      }}
    >
      {/* Top nav */}
      <nav
        aria-label={tr("Breadcrumb", "Fil d'Ariane")}
        style={{
          display: "flex",
          alignItems: "center",
          gap: "0.6rem",
          marginBottom: "clamp(4rem, 8vw, 7rem)",
          fontFamily: "var(--font-jetbrains-mono)",
          fontSize: "0.8rem",
          letterSpacing: "0.06em",
        }}
      >
        <Link href={lp("/")} className="hover-to-bone">
          ← NULLSEC
        </Link>
        <span aria-hidden="true" style={{ color: "var(--color-ash)" }}>
          /
        </span>
        <Link href={lp("/dispatches")} className="hover-to-bone">
          {tr("dispatches", "dépêches")}
        </Link>
      </nav>

      {/* Header */}
      <header>
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            gap: "0.75rem 1.5rem",
            fontFamily: "var(--font-jetbrains-mono)",
            fontSize: "0.75rem",
            color: "var(--color-ash)",
            letterSpacing: "0.06em",
            marginBottom: "1.25rem",
          }}
        >
          <span style={{ color: "var(--color-blood)", letterSpacing: "0.1em" }}>
            {t(post.tag)}
          </span>
          <time dateTime={post.date}>{formatDate(post.date)}</time>
          <span aria-label={`${post.readTime} ${tr("read", "de lecture")}`}>
            {post.readTime} {tr("read", "de lecture")}
          </span>
        </div>

        <h1
          style={{
            fontFamily: "var(--font-instrument-serif)",
            fontStyle: "italic",
            fontSize: "clamp(2.2rem, 6vw, 5.5rem)",
            lineHeight: 0.92,
            color: "var(--color-bone)",
            letterSpacing: "-0.02em",
            margin: "0 0 clamp(2rem, 4vw, 3rem)",
            maxWidth: "62rem",
          }}
        >
          {t(post.title)}
        </h1>

        <div
          aria-hidden="true"
          style={{
            height: "1px",
            backgroundColor: "rgba(107,107,107,0.25)",
            marginBottom: "clamp(2.5rem, 5vw, 4rem)",
          }}
        />
      </header>

      {/* ── Two-column body ── */}
      <div className="article-grid">
        {/* Body copy */}
        <section aria-label={tr("Article body", "Corps de l'article")}>
          {body.map((paragraph, i) => (
            <p
              key={i}
              style={{
                fontFamily: "var(--font-sans)",
                fontSize: "clamp(1rem, 1.15vw, 1.1rem)",
                color: "rgba(242,239,232,0.82)",
                lineHeight: 1.82,
                margin: 0,
                marginBottom: i < body.length - 1 ? "1.9rem" : 0,
              }}
            >
              {paragraph}
            </p>
          ))}
        </section>

        {/* Sticky sidebar */}
        <aside
          className="article-sidebar"
          aria-label={tr("Article metadata", "Métadonnées de l'article")}
        >
          {/* Pull quote */}
          <blockquote
            style={{
              margin: "0 0 clamp(2rem, 3vw, 2.5rem)",
              padding: "0 0 0 1.25rem",
              borderLeft: "2px solid var(--color-blood)",
              fontFamily: "var(--font-instrument-serif)",
              fontStyle: "italic",
              fontSize: "clamp(1rem, 1.3vw, 1.15rem)",
              color: "rgba(242,239,232,0.65)",
              lineHeight: 1.65,
            }}
          >
            {t(post.excerpt)}
          </blockquote>

          {/* Divider */}
          <div
            aria-hidden="true"
            style={{
              height: "1px",
              backgroundColor: "rgba(107,107,107,0.2)",
              marginBottom: "clamp(1.5rem, 2.5vw, 2rem)",
            }}
          />

          {/* Scope / Topic label */}
          <div
            style={{
              fontFamily: "var(--font-jetbrains-mono)",
              fontSize: "0.75rem",
              color: "var(--color-ash)",
              letterSpacing: "0.15em",
              marginBottom: "0.6rem",
            }}
          >
            {tr("DOMAIN", "DOMAINE")}
          </div>
          <div
            style={{
              fontFamily: "var(--font-jetbrains-mono)",
              fontSize: "0.8rem",
              color: "var(--color-blood)",
              letterSpacing: "0.08em",
              marginBottom: "clamp(1.5rem, 2.5vw, 2rem)",
            }}
          >
            {t(post.tag)}
          </div>

          {/* Published label */}
          <div
            style={{
              fontFamily: "var(--font-jetbrains-mono)",
              fontSize: "0.75rem",
              color: "var(--color-ash)",
              letterSpacing: "0.15em",
              marginBottom: "0.6rem",
            }}
          >
            {tr("PUBLISHED", "PUBLIÉ")}
          </div>
          <time
            dateTime={post.date}
            style={{
              display: "block",
              fontFamily: "var(--font-jetbrains-mono)",
              fontSize: "0.8rem",
              color: "var(--color-bone)",
              letterSpacing: "0.04em",
              marginBottom: "clamp(1.5rem, 2.5vw, 2rem)",
            }}
          >
            {formatDate(post.date)}
          </time>

          {/* Read time label */}
          <div
            style={{
              fontFamily: "var(--font-jetbrains-mono)",
              fontSize: "0.75rem",
              color: "var(--color-ash)",
              letterSpacing: "0.15em",
              marginBottom: "0.6rem",
            }}
          >
            {tr("READ TIME", "TEMPS DE LECTURE")}
          </div>
          <div
            style={{
              fontFamily: "var(--font-jetbrains-mono)",
              fontSize: "0.8rem",
              color: "var(--color-bone)",
              letterSpacing: "0.04em",
              marginBottom: "clamp(2.5rem, 4vw, 3.5rem)",
            }}
          >
            {post.readTime}
          </div>

          {/* Year — large ghost */}
          <div aria-hidden="true" className="ghost-year" data-year={formatYear(post.date)} />
        </aside>
      </div>

      {/* Divider */}
      <div
        aria-hidden="true"
        style={{
          height: "1px",
          backgroundColor: "rgba(107,107,107,0.25)",
          margin: "clamp(3rem, 6vw, 5rem) 0",
        }}
      />

      {/* Dispatch navigation */}
      <nav
        aria-label={tr("Adjacent dispatches", "Autres dépêches")}
        style={{
          display: "flex",
          justifyContent: "space-between",
          gap: "2rem",
        }}
      >
        {prev ? (
          <Link
            href={lp(`/dispatches/${prev.slug}`)}
            aria-label={`${tr("Previous", "Précédent")} : ${t(prev.title)}`}
            style={{
              textDecoration: "none",
              display: "flex",
              flexDirection: "column",
              gap: "0.35rem",
            }}
          >
            <span
              style={{
                fontFamily: "var(--font-jetbrains-mono)",
                fontSize: "0.75rem",
                color: "var(--color-ash)",
                letterSpacing: "0.08em",
              }}
            >
              ← {tr("prev", "précédent")}
            </span>
            <span
              className="hover-to-blood"
              style={{
                fontFamily: "var(--font-instrument-serif)",
                fontStyle: "italic",
                fontSize: "clamp(0.9rem, 1.2vw, 1.1rem)",
              }}
            >
              {t(prev.title)}
            </span>
          </Link>
        ) : (
          <div />
        )}

        {next ? (
          <Link
            href={lp(`/dispatches/${next.slug}`)}
            aria-label={`${tr("Next", "Suivant")} : ${t(next.title)}`}
            style={{
              textDecoration: "none",
              display: "flex",
              flexDirection: "column",
              alignItems: "flex-end",
              gap: "0.35rem",
            }}
          >
            <span
              style={{
                fontFamily: "var(--font-jetbrains-mono)",
                fontSize: "0.75rem",
                color: "var(--color-ash)",
                letterSpacing: "0.08em",
              }}
            >
              {tr("next", "suivant")} →
            </span>
            <span
              className="hover-to-blood"
              style={{
                fontFamily: "var(--font-instrument-serif)",
                fontStyle: "italic",
                fontSize: "clamp(0.9rem, 1.2vw, 1.1rem)",
                textAlign: "right",
              }}
            >
              {t(next.title)}
            </span>
          </Link>
        ) : (
          <div />
        )}
      </nav>
    </main>
  );
}
