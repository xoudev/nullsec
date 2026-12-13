"use client";

import Image from "next/image";
import Link from "next/link";
import { useT } from "@/lib/i18n";
import type { WorkItem } from "@/content/work";
import { docPath, docSlug } from "@/lib/doc-routes";
import { VideoPlayer } from "@/components/VideoPlayer";
import { parseYouTube } from "@/lib/youtube";
import { architectures } from "@/content/architecture";
import { ArchitectureDiagram } from "@/components/ArchitectureDiagram";

export function WorkArticle({
  item,
  prev,
  next,
}: {
  item: WorkItem;
  prev: WorkItem | null;
  next: WorkItem | null;
}) {
  const { t, tr, lp } = useT();

  const title = t(item.title);
  const body = t(item.body);
  const diagram = architectures[item.slug];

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
        <Link href={lp("/work")} className="hover-to-bone">
          {tr("fieldwork", "travaux")}
        </Link>
      </nav>

      {/* Header */}
      <header>
        <div
          aria-hidden="true"
          style={{
            fontFamily: "var(--font-jetbrains-mono)",
            fontSize: "0.75rem",
            color: "var(--color-ash)",
            letterSpacing: "0.1em",
            marginBottom: "1.25rem",
          }}
        >
          {item.index}
        </div>

        <h1
          style={{
            fontFamily: "var(--font-instrument-serif)",
            fontStyle: "italic",
            fontSize: "clamp(2.8rem, 7.5vw, 7rem)",
            lineHeight: 0.88,
            color: "var(--color-bone)",
            letterSpacing: "-0.025em",
            margin: "0 0 clamp(1.5rem, 3vw, 2.5rem)",
          }}
        >
          {title}
        </h1>

        {/* Meta row */}
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: "1.5rem",
            alignItems: "center",
            fontFamily: "var(--font-jetbrains-mono)",
            fontSize: "0.75rem",
            letterSpacing: "0.06em",
            marginBottom: "clamp(2rem, 4vw, 3.5rem)",
          }}
        >
          <span style={{ color: "var(--color-blood)" }}>[{item.year}]</span>
          {item.tags.map((tag) => (
            <span key={tag} style={{ color: "var(--color-ash)" }}>
              {tag}
            </span>
          ))}
        </div>

        <div
          aria-hidden="true"
          style={{
            height: "1px",
            backgroundColor: "rgba(107,107,107,0.25)",
            marginBottom: "clamp(2.5rem, 5vw, 4rem)",
          }}
        />
      </header>

      {/* Interactive engineering architecture diagram for core DevSecOps/AppSec projects */}
      {diagram && <ArchitectureDiagram diagram={diagram} />}

      {/* ── Two-column body ── */}
      <div className={item.video ? "article-grid article-grid--video" : "article-grid"}>
        {/* The project in motion: a card at the head of the side column (on
            a phone, before the reading), not a screen-wide film; full screen
            is one press away for the detail. */}
        {item.video && (
          <figure className="work-video">
            <VideoPlayer
              media={
                "youtube" in item.video
                  ? { kind: "youtube", video: parseYouTube(item.video.youtube), poster: item.video.poster }
                  : { kind: "file", sources: item.video.sources, poster: item.video.poster, audio: item.video.audio }
              }
              title={tr(`${title}, demo`, `${title}, démo`)}
            />
            <figcaption>{t(item.video.caption)}</figcaption>
          </figure>
        )}

        {/* Body copy */}
        <section className="article-body" aria-label={tr("Case study", "Étude de cas")}>
          {/* Fast fact sheet — the 20-second read before the essay. */}
          {item.facts && item.facts.length > 0 && (
            <dl
              style={{
                display: "grid",
                gridTemplateColumns: "minmax(6rem, 8rem) 1fr",
                gap: "0.6rem 1.25rem",
                margin: "0 0 clamp(2.5rem, 5vw, 3.5rem)",
                paddingBottom: "clamp(2rem, 4vw, 3rem)",
                borderBottom: "1px solid rgba(107,107,107,0.2)",
              }}
            >
              {item.facts.map((f) => (
                <div key={t(f.label)} style={{ display: "contents" }}>
                  <dt
                    style={{
                      fontFamily: "var(--font-jetbrains-mono)",
                      fontSize: "0.75rem",
                      letterSpacing: "0.12em",
                      color: "var(--color-blood)",
                      paddingTop: "0.15rem",
                    }}
                  >
                    {t(f.label)}
                  </dt>
                  <dd
                    style={{
                      margin: 0,
                      fontFamily: "var(--font-sans)",
                      fontSize: "clamp(0.85rem, 1vw, 0.95rem)",
                      lineHeight: 1.5,
                      color: "var(--color-bone)",
                    }}
                  >
                    {t(f.value)}
                  </dd>
                </div>
              ))}
            </dl>
          )}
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
          aria-label={tr("Project metadata", "Fiche technique du projet")}
        >
          {/* Project image — small, contained, void bg so white logos read cleanly.
              No asset yet → a typographic placeholder cover generated from the
              project's own index + title (never a fabricated screenshot). */}
          {/* The video card above stands in for the typographic cover. */}
          {item.image ? (
            <div
              style={{
                backgroundColor: "var(--color-void)",
                border: "1px solid rgba(107,107,107,0.18)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                padding: "1.25rem",
                marginBottom: "clamp(1.5rem, 2.5vw, 2rem)",
              }}
            >
              <Image
                src={item.image}
                alt=""
                width={320}
                height={180}
                style={{
                  maxWidth: "100%",
                  height: "auto",
                  maxHeight: "140px",
                  objectFit: "contain",
                  // Third-party artwork conforms to the 4-colour system, same
                  // treatment as the off-duty photography. A project's own
                  // mark keeps its colours (see WorkItem.ownMark).
                  filter: item.ownMark ? undefined : "grayscale(1) contrast(1.05)",
                }}
              />
            </div>
          ) : item.video ? null : (
            <div
              aria-hidden="true"
              style={{
                position: "relative",
                overflow: "hidden",
                backgroundColor: "var(--color-void)",
                border: "1px solid rgba(107,107,107,0.18)",
                minHeight: "clamp(120px, 22vw, 168px)",
                padding: "1.1rem 1.25rem",
                marginBottom: "clamp(1.5rem, 2.5vw, 2rem)",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
              }}
            >
              <span
                style={{
                  position: "relative",
                  zIndex: 1,
                  fontFamily: "var(--font-jetbrains-mono)",
                  fontSize: "0.75rem",
                  color: "var(--color-blood)",
                  letterSpacing: "0.12em",
                }}
              >
                {item.index} {"//"}
              </span>

              {/* Oversized ghost index, the cover's only graphic. Generated
                  content (.cover-ghost in globals.css), like the dispatch
                  ghosts: as DOM text it was text at 1.1:1 contrast. */}
              <span
                className="cover-ghost"
                data-numeral={item.index}
                style={{
                  position: "absolute",
                  right: "-0.5rem",
                  bottom: "-2.2rem",
                  fontFamily: "var(--font-instrument-serif)",
                  fontStyle: "italic",
                  fontSize: "clamp(6rem, 16vw, 9rem)",
                  lineHeight: 1,
                  color: "rgba(107,107,107,0.10)",
                  letterSpacing: "-0.03em",
                  userSelect: "none",
                }}
              />

              <span
                style={{
                  position: "relative",
                  zIndex: 1,
                  fontFamily: "var(--font-jetbrains-mono)",
                  fontSize: "0.75rem",
                  color: "var(--color-ash)",
                  letterSpacing: "0.06em",
                }}
              >
                {`// ${title.toLowerCase()}`}
              </span>
            </div>
          )}

          {/* Live / source / document links — only when the project has them */}
          {(item.liveUrl || item.repoUrl || item.documents?.length) && (
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                gap: "0.75rem 1.25rem",
                marginBottom: "clamp(1.5rem, 2.5vw, 2rem)",
              }}
            >
              {item.liveUrl && (
                <a
                  href={item.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "0.5rem",
                    fontFamily: "var(--font-jetbrains-mono)",
                    fontSize: "0.8rem",
                    color: "var(--color-blood)",
                    letterSpacing: "0.08em",
                    textDecoration: "none",
                  }}
                >
                  {tr("[ live → ]", "[ en ligne → ]")}
                </a>
              )}
              {item.repoUrl && (
                <a
                  href={item.repoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "0.5rem",
                    fontFamily: "var(--font-jetbrains-mono)",
                    fontSize: "0.8rem",
                    color: "var(--color-blood)",
                    letterSpacing: "0.08em",
                    textDecoration: "none",
                  }}
                >
                  {tr("[ source → ]", "[ code source → ]")}
                </a>
              )}
              {item.documents?.map((doc) => (
                <Link
                  key={doc.href}
                  href={lp(docPath(docSlug(doc.href)))}
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "0.5rem",
                    fontFamily: "var(--font-jetbrains-mono)",
                    fontSize: "0.8rem",
                    color: "var(--color-blood)",
                    letterSpacing: "0.08em",
                    textDecoration: "none",
                  }}
                >
                  {tr(
                    `[ pdf · ${doc.label.en.toLowerCase()}${doc.lang === "fr" ? " (fr)" : ""} · ${doc.pages} pp. → ]`,
                    `[ pdf · ${doc.label.fr.toLowerCase()}${doc.lang === "en" ? " (en)" : ""} · ${doc.pages} p. → ]`,
                  )}
                </Link>
              ))}
            </div>
          )}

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
            {t(item.excerpt)}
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

          {/* Stack label */}
          <div
            style={{
              fontFamily: "var(--font-jetbrains-mono)",
              fontSize: "0.75rem",
              color: "var(--color-ash)",
              letterSpacing: "0.15em",
              marginBottom: "1rem",
            }}
          >
            {tr("STACK", "STACK")}
          </div>

          {/* Tags — vertical list */}
          <ul
            aria-label={tr("Technologies used", "Technologies utilisées")}
            style={{
              listStyle: "none",
              padding: 0,
              margin: "0 0 clamp(2.5rem, 4vw, 3.5rem)",
              display: "flex",
              flexDirection: "column",
              gap: "0.55rem",
            }}
          >
            {item.tags.map((tag) => (
              <li
                key={tag}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "0.75rem",
                }}
              >
                <span
                  aria-hidden="true"
                  style={{
                    display: "block",
                    width: 5,
                    height: 5,
                    borderRadius: "50%",
                    backgroundColor: "var(--color-blood)",
                    flexShrink: 0,
                  }}
                />
                <span
                  style={{
                    fontFamily: "var(--font-jetbrains-mono)",
                    fontSize: "0.8rem",
                    color: "var(--color-ash)",
                    letterSpacing: "0.04em",
                  }}
                >
                  {tag}
                </span>
              </li>
            ))}
          </ul>

          {/* Year — large ghost */}
          <div aria-hidden="true" className="ghost-year" data-year={item.year} />
        </aside>
      </div>

      {/* Bottom divider */}
      <div
        aria-hidden="true"
        style={{
          height: "1px",
          backgroundColor: "rgba(107,107,107,0.25)",
          margin: "clamp(3rem, 6vw, 5rem) 0",
        }}
      />

      {/* Project navigation */}
      <nav
        aria-label={tr("Adjacent projects", "Navigation entre les projets")}
        style={{
          display: "flex",
          justifyContent: "space-between",
          gap: "2rem",
        }}
      >
        {prev ? (
          <Link
            href={lp(`/work/${prev.slug}`)}
            aria-label={`${tr("Previous project", "Projet précédent")} : ${t(
              prev.title,
            )}`}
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
                fontFamily: "var(--font-sans)",
                fontSize: "clamp(0.85rem, 1.1vw, 1rem)",
                letterSpacing: "0.03em",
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
            href={lp(`/work/${next.slug}`)}
            aria-label={`${tr("Next project", "Projet suivant")} : ${t(
              next.title,
            )}`}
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
                fontFamily: "var(--font-sans)",
                fontSize: "clamp(0.85rem, 1.1vw, 1rem)",
                letterSpacing: "0.03em",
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
