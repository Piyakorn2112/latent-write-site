import { Button, Text } from "@stephantechlab/ui";
import { Download, BookOpen } from "lucide-react";
import { GITHUB } from "./Chrome";
import { useReveal, stagger } from "../lib/useReveal";
import { TechStrip } from "./Evidence";

/* ─────────────────────────────────────────────────────────────────────────
   The close, then the edges.

   This section shows the real APP ICON rather than the orb. The orb is the
   product's live mark and it belongs in the chrome; what belongs above a
   download button is the thing that will actually land in the reader's Dock.
   It is also the last honest detail the page can offer — this is what you are
   about to install, at roughly the size you will see it.
   ───────────────────────────────────────────────────────────────────────── */

export function CloseBand() {
  const { ref, shown } = useReveal(0.2);

  return (
    <section className="band" ref={ref} style={{ textAlign: "center" }}>
      <div className="wrap wrap--narrow">
        <div className="reveal" data-shown={shown} style={{ display: "grid", placeItems: "center" }}>
          {/* Two authored captures, not one filtered: the icon is drawn per
              scheme. <picture> means only the matching one is ever fetched. */}
          <picture>
            <source srcSet="/app-icon-dark.png" media="(prefers-color-scheme: dark)" />
            <img
              src="/app-icon-light.png"
              alt="The Latent Write app icon"
              width={1024}
              height={1024}
              loading="lazy"
              decoding="async"
              className="close__icon"
            />
          </picture>
        </div>

        <Text
          role="heading"
          as="h2"
          className="reveal"
          data-shown={shown}
          style={{ ...stagger(1), marginTop: "var(--space-8)" }}
        >
          Open it. Start chapter one.{" "}
          <span style={{ color: "var(--muted)" }}>The rest is held for you.</span>
        </Text>

        <p
          className="lede reveal"
          data-shown={shown}
          style={{ ...stagger(2), marginInline: "auto", marginTop: "var(--space-5)" }}
        >
          Free. Local-first. macOS desktop. Bring your own Claude CLI for the
          Renderer workspace; everything else runs on your machine.
        </p>

        <div
          className="reveal close__cta"
          data-shown={shown}
          style={stagger(3)}
        >
          <Button asChild size="lg" icon={<Download size={17} />}>
            <a href={GITHUB} target="_blank" rel="noopener noreferrer">
              Download for macOS
            </a>
          </Button>
          <Button asChild size="lg" variant="secondary" icon={<BookOpen size={17} />}>
            <a href="https://rendererframework.com" target="_blank" rel="noopener noreferrer">
              Read the Renderer manual
            </a>
          </Button>
        </div>

        <Text
          role="caption"
          tone="faint"
          as="p"
          className="reveal"
          data-shown={shown}
          style={{ ...stagger(4), marginTop: "var(--space-6)", fontFamily: "var(--font-mono)", letterSpacing: "0.04em" }}
        >
          No account · No telemetry · Files stay on your disk
        </Text>
      </div>

      <style>{`
        /* The icon is a 1024px master; this is the Dock-ish size it is drawn
           for. No border or radius — the artwork brings its own silhouette. */
        .close__icon {
          display: block;
          width: clamp(96px, 11vw, 132px);
          height: auto;
          /* A very soft, mostly-downward shadow — the icon should sit ON the
             page, not float above it. drop-shadow rather than box-shadow so it
             follows the artwork's own silhouette instead of squaring off around
             a transparent PNG. The blur radius here is a sigma, so it is about
             half what the equivalent box-shadow number would be. */
          filter:
            drop-shadow(0 1px 1px rgba(10, 10, 15, 0.05))
            drop-shadow(0 8px 18px rgba(10, 10, 15, 0.10));
        }
        @media (prefers-color-scheme: dark) {
          /* On the dark ground the same alpha disappears; lift it and keep the
             throw short so it reads as contact rather than as a glow. */
          .close__icon {
            filter:
              drop-shadow(0 1px 1px rgba(0, 0, 0, 0.4))
              drop-shadow(0 10px 22px rgba(0, 0, 0, 0.45));
          }
        }
        .close__cta {
          display: flex;
          flex-wrap: wrap;
          gap: var(--space-3);
          justify-content: center;
          margin-top: clamp(2rem, 4vw, 2.75rem);
        }
      `}</style>
    </section>
  );
}

/* ── What it doesn't do ──────────────────────────────────────────────────
   Kept, and kept prominent. A product page that names its own limits is doing
   something the rest of the page cannot do for it. */

const EDGES = [
  "Local-first by design, with no account, no subscription and no telemetry. Your manuscript and its analysis stay on your machine and the editor never phones home.",
  "The core is story analysis, not an AI chat assistant. The optional Claude renderer is a separate, Pro-gated workflow you opt into.",
  "macOS only for now. Windows and Linux are on the list, but not built.",
  "Analysis is heuristic: fast and useful, not authoritative. Treat speaker attribution and entity classification as a first pass, not a final answer.",
  "The Renderer workspace needs Claude CLI installed locally and an API key you supply. The editor itself runs without it.",
  "World-data extraction gets better as your manuscript grows. Early chapters give it less to work with.",
  "The app’s glass surfaces use backdrop-filter. Beautiful on M-series Macs, heavier on older Intel hardware, and toggleable in preferences.",
];

export function EdgesBand() {
  const { ref, shown } = useReveal(0.15);
  return (
    <section id="edges" className="band band--soft" ref={ref} style={{ paddingBlock: "clamp(3.5rem, 7vw, 5rem)" }}>
      <div className="wrap">
        <div className="reveal" data-shown={shown} style={{ maxWidth: "40ch" }}>
          <Text role="subheading" as="h2" style={{ marginTop: "var(--space-3)" }}>
            Things the editor doesn’t do, and is open about not doing.
          </Text>
        </div>

        <ul className="edges reveal" data-shown={shown} style={{ ...stagger(1), marginTop: "clamp(2rem, 4vw, 2.75rem)" }}>
          {EDGES.map((e) => (
            <li key={e}>{e}</li>
          ))}
        </ul>
      </div>

      {/* The credits ride along with the caveats instead of taking a band of
          their own. Both are small print, and small print belongs together at
          the bottom rather than interrupting the argument twice. */}
      <TechStrip />

      <style>{`
        .edges {
          list-style: none;
          columns: 2;
          column-gap: clamp(2rem, 5vw, 4rem);
        }
        @media (max-width: 760px) { .edges { columns: 1; } }
        .edges li {
          break-inside: avoid;
          font-family: var(--font-prose);
          font-size: var(--text-sm);
          line-height: var(--leading-relaxed);
          color: var(--muted);
          padding-left: var(--space-4);
          margin-bottom: var(--space-4);
          position: relative;
        }
        .edges li::before {
          content: "";
          position: absolute;
          left: 0;
          top: 0.72em;
          width: 7px;
          height: 1px;
          background: var(--border-strong);
        }
      `}</style>
    </section>
  );
}
