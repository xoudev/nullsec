# NULLSEC Design Direction

Reading this as: Security Engineer and DevSecOps portfolio for technical recruiters and engineering leads, in an editorial-brutalist Swiss telemetry language, dial ENERGY 3 / RHYTHM 3 / MOTION 3.

## Dials

- **ENERGY 3**: Editorial-brutalist presence with high typographic contrast, a daily 50/50 Swiss split-door entry gate with audio selection, a GPU-driven Kinetic Flip-Dot Matrix hero (`OGL`), inverted Bone paper chapters (`KeyFigures` + `About`), a `100svh` editorial split showcase for all 9 security/DevSecOps dossiers with animated SVG schematics, interactive threat-path diagrams on case studies, and a minimal Floating Corner HUD paired with a slide-over index drawer and global `⌘K` command palette.
- **RHYTHM 3**: Deliberate variation across chapters (full-screen split-door entry into WebGL Flip-Dot + perimeter scan hero, inverted Bone figures strip, sticky split experience timeline with scrubbed active window, full-screen editorial split showcase for Fieldwork, checkerboard toolkit, interactive clearance radar and verifiable CSNA PDF exhibit, inverted Bone editorial About sheet, Swiss inverted-hover dispatches with domain tags, optical scope, Swiss split contact sheet with interactive nullsh console, monumental wordmark footer).
- **MOTION 3**: Purposeful choreography driven by GSAP + Lenis on a single ticker: 3-beat EntryGate-to-Hero handoff, locked-wheel chapter snap on `100svh` sections with free interior scroll on tall chapters, scrubbed Experience timeline progress, GPU Flip-Dot trail and scroll cascade wave, micro-cube cursor trail with automatic contrast inversion over Blood surfaces, seamless 90px-period SVG packet pulses, and crisp page curtain transitions.

## Palette (4 Colours, No Gradients)

| Token | Hex | Role | Verified WCAG AA Contrast |
| --- | --- | --- | --- |
| `--color-void` | `#0F0F12` | Primary dark canvas and ink on bone | `16.66:1` against bone, `6.72:1` against blood |
| `--color-bone` | `#F2EFE8` | Primary light ink and inverted audit-sheet canvas | `16.66:1` against void |
| `--color-blood` | `#FF6B1A` | Single deliberate accent (signals, focus, active states, solid CTA fill) | `6.72:1` on void; never used as text on bone (`2.48:1` FAIL) |
| `--color-ash` | `#8A8A8A` | Secondary metadata on void | `5.54:1` on void |

On `--color-bone` surfaces, secondary metadata uses `rgba(15, 15, 18, 0.72)` (`>= 7.6:1` contrast) and `--color-blood` appears only as a structural rule or a solid background behind `--color-void` text (`6.72:1`).

## Typography (3 Typefaces)

- **Instrument Serif Italic (`--font-display`)**: Editorial headlines, key figures, entry gate doors, and chapter statements. Contrasts technical mono telemetry with human editorial authority.
- **Inter (`--font-sans`)**: Long-form case studies, technical dispatches, and bold uppercase dossier titles for rapid scanning.
- **JetBrains Mono (`--font-mono`)**: Indices, domain tags, CLI commands, architectural node labels, and bracketed controls `[ action ]`.

## Identity Motif & Structural Decisions

- **Corners and geometry**: Strict `0px` border radius on cards, frames, buttons, cursor cubes, and inputs to reinforce technical precision (no pill buttons, no decorative gradients, no macOS traffic-light dots).
- **Survey marks and kinetic cubes**: Corner brackets, square survey markers, the WebGL Flip-Dot cube matrix, and the micro-cube cursor trail unify the entry gate, hero, fieldwork showcase, and optical scope.
- **Evidence over claims**: Every skill points to a real repository, case study, or production role; every engineering case study opens with an interactive architecture diagram linking nodes directly to source files on GitHub; every technical dispatch is grounded directly in shipped repos, certifications, or Arvato PMO ISO 27001 field work.
- **Accessibility and restraint**: Full keyboard navigation (`Tab`, `Enter`, `Space`, `Escape`, `⌘K`), autofill-safe search combobox in the command palette, high-contrast `:focus-visible` outlines, >= 44px touch targets on mobile, and complete `prefers-reduced-motion` fallbacks.
