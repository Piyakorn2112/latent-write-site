import { Text, Badge, Divider, Button } from "@stephantechlab/ui";
import {
  Eye,
  Gauge as GaugeIcon,
  Users,
  Clock,
  Wand2,
  FileOutput,
  MessageSquare,
  FileText,
  BookOpen,
  Zap,
  KeyRound,
} from "lucide-react";
import { useReveal, stagger } from "../lib/useReveal";
import { Orb } from "./Orb";

/* ─────────────────────────────────────────────────────────────────────────
   Capabilities — six things the editor does while you keep writing.

   Each row pairs a claim with the READOUT that backs it, in the mono register.
   The readout is not a StatCard: half of these are configurations rather than
   figures ("live + snapshot", "whole-novel scan"), and the kit's StatCard is
   for a single headline NUMBER. Dressing a phrase as a metric is how a page
   starts inventing numbers to fill the box.
   ───────────────────────────────────────────────────────────────────────── */

const FEATURES = [
  {
    icon: Eye,
    label: "Highlight layer",
    title: "Two rendering paths, sharing one page.",
    body: "The paragraph under your caret runs a live resolver, updating entity names as you type. Everything else uses the settled analysis snapshot. The page never blinks, the highlight never lags.",
    /* a two-tier split, so it is drawn as two tiers */
    stack: ["live", "cached"],
    detail: "Active paragraph live, settled chapters cached",
  },
  {
    icon: GaugeIcon,
    label: "Converge on idle",
    title: "Fast while you type. Full depth the moment you stop.",
    body: "There is no quality setting to pick, because picking one is a decision you shouldn’t have to make mid-sentence. While the keys are moving, a fast pass keeps the page responsive. Stay still for a beat and the same text re-runs at full depth, and the deeper answer quietly replaces the shallow one.",
    readout: "1.6 s to full depth",
    detail: "Fast pass on the keystroke · deep pass once you pause",
    /* This row gets the live mark instead of a static figure — see below. */
    live: true,
  },
  {
    icon: Users,
    label: "World data",
    title: "Every name, place and faction, surfaced.",
    body: "A full-manuscript scan extracts every title-case entity, scores context, resolves aliases and buckets them into characters, places, factions and other. Manual edits feed the highlighter and timeline directly.",
    /* a scope claim, so the scope is named rather than asserted */
    readout: "whole-novel scan",
    list: ["characters", "places", "factions", "other"],
    detail: "Heuristic, with an optional semantic assist in Electron",
  },
  {
    icon: Clock,
    label: "Story graph",
    title: "Every chapter, placed and classified.",
    body: "Every chapter placed on the book’s tension line and classified by the job it does: climax, pivot, buildup, resolution, expository, breather or standard, with the beats found inside each one floating above it. A static base layer plus a dynamic detail layer cached by visible chapter window keeps it smooth at full-length-novel scale.",
    /* the seven roles are real and defined in StoryGraphBand; naming them
       here is a callback for a reader who has been paying attention */
    readout: "7 chapter roles",
    list: ["climax", "pivot", "buildup", "resolution", "expository", "breather", "standard"],
    detail: "Static + dynamic layers, cached by viewport",
  },
  {
    icon: Wand2,
    label: "Adaptive annotation",
    title: "Correct it once. It remembers next time.",
    body: "When you fix a speaker attribution, the system logs the prediction trace, builds a bias model and feeds it back into future inference. Your feedback becomes training data for your specific manuscript.",
    /* a transformation, so the arrow belongs IN the readout */
    from: "1 correction",
    to: "a persistent, per-novel bias",
    detail: "Logged as a prediction trace, fed back into future inference",
  },
  {
    icon: FileOutput,
    label: "Export & review",
    title: "Print-ready PDF. Remote prose review.",
    body: "Export chapters or the full novel with print-tuned typography. Renderer review runs against a remote evaluation model and surfaces flags directly in the analysis panel.",
    /* two parallel outputs, not a sequence */
    pair: ["PDF export", "prose review"],
    detail: "Electron save dialog, or browser print",
  },
];

export function CapabilitiesBand() {
  const { ref, shown } = useReveal(0.05);

  return (
    <section id="capabilities" className="band" ref={ref} data-shown={shown}>
      <div className="wrap">
        <div className="reveal" data-shown={shown} style={{ maxWidth: "34ch" }}>
          <Text role="heading" as="h2" style={{ marginTop: "var(--space-3)" }}>
            Six things the editor does{" "}
            <span style={{ color: "var(--muted)" }}>while you keep writing.</span>
          </Text>
        </div>

        <ol className="caps" style={{ marginTop: "clamp(2.5rem, 5vw, 4rem)" }}>
          {FEATURES.map((f, i) => (
            <li key={f.label} className="reveal cap" data-shown={shown} style={stagger(i, 60)}>
              <div className="cap__head">
                <span className="cap__n">{String(i + 1).padStart(2, "0")}</span>
                <f.icon size={15} style={{ color: "var(--accent)" }} />
                <Text role="caption" tone="muted" as="span" style={{ fontWeight: 500 }}>
                  {f.label}
                </Text>
              </div>

              <div className="cap__body">
                <div>
                  <Text role="subheading" as="h3" style={{ marginBottom: "var(--space-3)" }}>
                    {f.title}
                  </Text>
                  <p className="body-prose">{f.body}</p>
                </div>

                <div className="cap__readout">
                  {/* ── the one capability that can SHOW itself ──
                      Converge-on-idle is a timing, and the orb's energy is
                      exactly that timing made visible: it rests low, springs to
                      full, holds, and settles. Same component, same spring,
                      same reduced-motion handling as the mark in the nav — only
                      the cadence is overridden, to roughly the 1.6 s window the
                      copy beside it is describing. No other capability on this
                      list could wear this, because the mark IS this mechanism. */}
                  {f.live && (
                    <Orb
                      size={38}
                      energy={0.3}
                      occasional
                      cadence={{ restMin: 2.4, restJit: 1.6, holdMin: 1.6, holdJit: 0.8 }}
                      label=""
                      className="cap__orb"
                    />
                  )}
                  {f.readout && (
                    <Text role="mono" as="div" className="cap__value">
                      {f.readout}
                    </Text>
                  )}
                  {f.stack && (
                    <div className="cap__stack">
                      <span className="cap__value">{f.stack[0]}</span>
                      <span className="cap__value cap__value--dim">{f.stack[1]}</span>
                    </div>
                  )}
                  {f.from && (
                    <div className="cap__from">
                      <span className="cap__value">{f.from}</span>
                      <span className="cap__arrow" aria-hidden>→</span>
                      <Text role="caption" tone="muted" as="span">{f.to}</Text>
                    </div>
                  )}
                  {f.pair && (
                    <div className="cap__pair">
                      {f.pair.map((p) => (
                        <span key={p} className="cap__value cap__value--sm">{p}</span>
                      ))}
                    </div>
                  )}
                  {f.list && (
                    <div className="cap__list">
                      {f.list.map((l) => (
                        <span key={l}>{l}</span>
                      ))}
                    </div>
                  )}
                  <Divider style={{ margin: "var(--space-3) 0" }} />
                  <Text role="caption" tone="faint" as="p">
                    {f.detail}
                  </Text>
                </div>
              </div>
            </li>
          ))}
        </ol>
      </div>

      <style>{`
        .caps { list-style: none; }
        .cap { padding-block: clamp(1.75rem, 3.5vw, 2.5rem); }
        .cap + .cap { border-top: 1px solid var(--border); }

        .cap__head {
          display: flex;
          align-items: center;
          gap: var(--space-3);
          margin-bottom: var(--space-5);
        }
        .cap__n {
          font-family: var(--font-mono);
          font-size: var(--text-2xs);
          color: var(--faint);
        }

        .cap__body {
          display: grid;
          grid-template-columns: minmax(0, 1fr) minmax(200px, 260px);
          gap: clamp(1.5rem, 4vw, 3.5rem);
          align-items: start;
        }
        @media (max-width: 760px) {
          .cap__body { grid-template-columns: 1fr; gap: var(--space-5); }
        }

        /* The readout hangs on a hairline rather than sitting in a box — six
           boxed metric cards down a page reads as six identical adverts. */
        .cap__readout { border-left: 1px solid var(--border); padding-left: var(--space-5); }
        .cap__orb { margin-bottom: var(--space-3); }
        /* ★ Six rows, six readout SHAPES.
           The shell above (number, icon, label, title, body) is identical on
           every row on purpose: that repetition is the ledger rhythm. What was
           wrong was the readout, where all six were the same mono-line-plus-
           caption unit with only the words swapped, which is one skeleton
           repeated six times. Each row's data genuinely has a different shape,
           so the composition follows it: a two-tier split stacks, a
           transformation carries its arrow, parallel outputs sit side by side,
           an enumerable set enumerates, and one row shows a live orb. */
        .cap__value {
          font-size: var(--text-xl);
          letter-spacing: -0.02em;
          color: var(--fg);
          font-family: var(--font-mono);
        }
        .cap__value--dim { color: var(--faint); }
        .cap__value--sm { font-size: var(--text-lg); }

        .cap__stack { display: flex; flex-direction: column; line-height: 1.2; }
        .cap__from { display: flex; align-items: baseline; flex-wrap: wrap; gap: var(--space-2); }
        .cap__arrow { color: var(--accent); }
        .cap__pair { display: flex; flex-wrap: wrap; gap: var(--space-2) var(--space-4); }
        .cap__list {
          display: flex;
          flex-wrap: wrap;
          gap: 4px 10px;
          margin-top: var(--space-2);
          font-family: var(--font-mono);
          font-size: var(--text-2xs);
          color: var(--label);
        }
      `}</style>
    </section>
  );
}

/* ═════════════════════════════════════════════════════════════════════════
   Renderer — the pipeline living inside the workspace.

   Renderer keeps its OWN amber accent rather than borrowing the site's blue.
   It is a separate product that Latent Write hosts, and letting it read as a
   guest is more honest than repainting it to match.
   ═════════════════════════════════════════════════════════════════════════ */

const RENDERER_ITEMS = [
  {
    icon: MessageSquare,
    title: "Claude sessions",
    body: "Project-backed persistent sessions with streaming responses. Thinking, tool use and file-change lanes rendered in real time.",
  },
  {
    icon: FileText,
    title: "File tree & preview",
    body: "Browse and preview every project file (drafts, anchors, context packets, scan reports) without leaving the editor.",
  },
  {
    icon: BookOpen,
    title: "Slash commands",
    body: "/draft, /review, /assemble, /scan and more. The full Renderer pipeline exposed as conversational commands.",
  },
  {
    icon: Zap,
    title: "File-change events",
    body: "When Claude writes or modifies a file, the workspace refreshes automatically. File-tree updates are narrow and project-scoped.",
  },
  {
    icon: KeyRound,
    title: "Your key, your account",
    /* This was never stated anywhere on the page, and it is a real
       differentiator: nothing is metered or proxied through us, which is what
       makes the local-first claim hold even for the one part of the product
       that talks to a model. */
    body: "Renderer runs on the Claude CLI you install and the API key you supply. Nothing is proxied or metered through us, and the editor works without it.",
  },
];

const FILES = [
  "NOVEL_CONFIGURATION.md",
  "NAMING_REFERENCE.md",
  "STORY_PRIMARY.txt",
  "anchors/",
  "drafts/",
  "scene-bank/",
];

export function RendererBand() {
  const { ref, shown } = useReveal(0.1);

  return (
    <section id="renderer" className="band band--soft rnd" ref={ref} data-shown={shown}>
      <div className="wrap">
        <div className="reveal" data-shown={shown} style={{ maxWidth: "40ch" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "var(--space-3)" }}>
            <img
              src="/renderer-logo.svg"
              alt="Renderer"
              style={{ height: 20, width: "auto", filter: "var(--rnd-logo-filter, none)" }}
            />
            <Badge tone="accent">Pro</Badge>
          </div>
          <Text role="heading" as="h2" style={{ marginTop: "var(--space-4)" }}>
            Renderer lives inside the editor.
          </Text>
        </div>
        <p
          className="lede reveal"
          data-shown={shown}
          style={{ ...stagger(1), marginTop: "var(--space-5)" }}
        >
          The same long-form drafting pipeline used to write a full-length novel,
          integrated as a first-class workspace inside Latent Write, so drafting,
          reviewing and assembling never costs you a context switch.
        </p>

        <div className="rnd__grid" style={{ marginTop: "clamp(2.5rem, 5vw, 4rem)" }}>
          {/* the workspace, as a window */}
          <div className="win reveal" data-shown={shown} style={{ ...stagger(2), minWidth: 0 }}>
            <div className="win__bar">
              <img
                src="/renderer-logo.svg"
                alt=""
                style={{ height: 11, width: "auto", filter: "var(--rnd-logo-filter, none)", opacity: 0.65 }}
              />
              <span className="win__title" style={{ flex: 1 }}>
                Renderer workspace
              </span>
              <span className="rnd__model">opus-4</span>
              <span className="rnd__live" aria-label="connected" />
            </div>

            <div className="rnd__body">
              <div className="rnd__files">
                {FILES.map((f, i) => (
                  <div key={f} className={`rnd__file${i === 4 ? " rnd__file--on" : ""}`}>
                    {f}
                  </div>
                ))}
              </div>

              <div className="rnd__pane">
                <Text role="mono" tone="faint" as="div" style={{ fontSize: "var(--text-2xs)" }}>
                  drafts/ch030_v2.txt
                </Text>
                <div className="rnd__draft prose">
                  The spare room had been empty since the spring. Ifian asked to use
                  the table in the third week of autumn. Not to sleep in, since he had the
                  room above the flour-shed, but a place to write that could be left
                  between sessions without needing to be cleared.
                </div>
                <div className="rnd__cmds">
                  {["/draft", "/review", "/assemble", "/scan"].map((c) => (
                    <span key={c} className="rnd__cmd">
                      {c}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* what it gives you */}
          <div className="rnd__items">
            {/* ── a hairline list, not boxed cards ──
                This file already rejected the boxed form for its own six
                capability rows, in as many words: six boxed metric cards down a
                page reads as six identical adverts. Four boxed cards three
                sections later is the same shape re-imported, and it was the
                page's one duplicate skeleton. Same rows, same amber, on rules
                instead of in boxes. */}
            {RENDERER_ITEMS.map((item, i) => (
              <div
                key={item.title}
                className="reveal rnd__item"
                data-shown={shown}
                style={stagger(i + 3, 70)}
              >
                <div className="rnd__itemHead">
                  <item.icon size={14} />
                  <Text role="caption" as="h3" style={{ fontWeight: 600 }}>
                    {item.title}
                  </Text>
                </div>
                <Text role="caption" tone="muted" as="p" style={{ fontFamily: "var(--font-prose)", lineHeight: "var(--leading-relaxed)" }}>
                  {item.body}
                </Text>
              </div>
            ))}
            <Button asChild variant="secondary" size="sm" className="reveal" data-shown={shown} style={stagger(7, 70)}>
              <a href="https://rendererframework.com" target="_blank" rel="noopener noreferrer">
                Read the Renderer manual
              </a>
            </Button>
          </div>
        </div>
      </div>

      <style>{`
        /* The logo ships dark-on-transparent, so it needs inverting on the
           dark ground rather than the other way round. */
        @media (prefers-color-scheme: dark) {
          .rnd { --rnd-logo-filter: invert(1); }
        }

        .rnd__grid {
          display: grid;
          grid-template-columns: minmax(0, 1.25fr) minmax(260px, 0.75fr);
          gap: clamp(1.25rem, 2.5vw, 2rem);
          align-items: start;
        }
        @media (max-width: 900px) {
          .rnd__grid { grid-template-columns: 1fr; }
        }

        .rnd__model {
          font-family: var(--font-mono);
          font-size: var(--text-2xs);
          padding: 2px 8px;
          border-radius: var(--radius-pill);
          color: var(--renderer);
          background: color-mix(in srgb, var(--renderer) 14%, transparent);
          flex-shrink: 0;
        }
        .rnd__live {
          width: 6px; height: 6px; border-radius: 999px;
          background: var(--success);
          flex-shrink: 0;
        }

        .rnd__body {
          display: flex;
          gap: clamp(var(--space-4), 2vw, var(--space-6));
          padding: clamp(var(--space-4), 2.5vw, var(--space-6));
        }
        .rnd__files { width: 150px; flex-shrink: 0; }
        @media (max-width: 560px) { .rnd__files { display: none; } }
        .rnd__file {
          font-family: var(--font-mono);
          font-size: var(--text-2xs);
          padding: 4px var(--space-2);
          border-radius: var(--radius-sm);
          color: var(--faint);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .rnd__file--on {
          color: var(--fg);
          background: color-mix(in srgb, var(--renderer) 12%, transparent);
        }

        .rnd__pane { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: var(--space-3); }
        .rnd__draft {
          font-size: var(--text-sm);
          line-height: var(--leading-relaxed);
          color: var(--muted);
          padding: var(--space-4);
          border-radius: var(--radius-md);
          background: var(--bg-soft);
        }
        .rnd__cmds { display: flex; gap: var(--space-2); flex-wrap: wrap; }
        .rnd__cmd {
          font-family: var(--font-mono);
          font-size: var(--text-2xs);
          padding: 3px 9px;
          border-radius: var(--radius-pill);
          color: var(--renderer);
          border: 1px solid color-mix(in srgb, var(--renderer) 30%, transparent);
        }

        .rnd__items { display: flex; flex-direction: column; align-items: stretch; }
        .rnd__item { padding-block: var(--space-4); }
        .rnd__item + .rnd__item { border-top: 1px solid var(--border); }
        /* Amber on the glyph only. The frame, type roles and radii stay byte
           identical to every other window and card on the page: the ONLY thing
           carrying "this is a guest product" is the accent hue, which is the
           right and sufficient signal. Changing the bones as well would make
           Renderer a second design system rather than a guest inside this one. */
        .rnd__itemHead {
          display: flex;
          align-items: center;
          gap: var(--space-2);
          margin-bottom: var(--space-2);
          color: var(--renderer);
        }
      `}</style>
    </section>
  );
}
