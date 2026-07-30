import { Surface, Text, Divider } from "@stephantechlab/ui";
import { PenLine, Brain, Workflow } from "lucide-react";
import { useReveal, stagger } from "../lib/useReveal";

/* ─────────────────────────────────────────────────────────────────────────
   The narrative arc: the problem, the shape of the tool, the thesis.

   The Problem band is deliberately the ONE stretch of prose on this page that
   wears no marks. Four scenarios, plain, unhelped — which is what a novel in
   any other editor looks like. Everything after #intelligence is marked. That
   contrast is the argument the page is making, so it is built into the
   typography rather than asserted in a sentence.
   ───────────────────────────────────────────────────────────────────────── */

/* ★ The tag is the SPAN, not an ordinal.
   These were numbered 01 to 04, which is furniture: the numbers said nothing
   except that there were four of them. Every scenario already names the two
   points it stretches between, and the distance between those points is the
   entire problem this product exists for. So the tag prints the span the writer
   would have to hold in their head. Same class, same mono register, same
   ordered-list semantics (a screen reader takes list position from the element,
   not from the printed text, so nothing regresses). */
const SCENARIOS: { ref: string; text: string }[] = [
  {
    ref: "09 → 40",
    text: "By chapter forty, you can’t remember which minor character you named in chapter nine.",
  },
  {
    ref: "12 → 89",
    text: "The image you planted as foreshadowing in chapter twelve is supposed to pay off in chapter eighty-nine. You hope you’ll remember.",
  },
  {
    // This one spans books rather than chapters, so it says so.
    ref: "BK. 1 → 2",
    text: "Your timeline assumes the war started in autumn. Three chapters in book two assume it started in spring.",
  },
  {
    ref: "06 → 93",
    text: "A scene from chapter six contradicts a scene from chapter ninety-three. Neither of you knew until a beta reader pointed it out.",
  },
];

export function ProblemBand() {
  const { ref, shown } = useReveal();
  return (
    <section id="problem" className="band band--soft" ref={ref}>
      <div className="wrap">
        <div className="reveal" data-shown={shown} style={{ maxWidth: "34ch" }}>
          <Text role="heading" as="h2">
            A long novel outruns the writer who started it.
          </Text>
        </div>

        <p
          className="lede reveal"
          data-shown={shown}
          style={{ ...stagger(1), marginTop: "var(--space-6)" }}
        >
          Every editor on the market is built for the paragraph in front of you.
          But long-form fiction is held together by everything you can’t see at
          once: the names, the timeline, the throughlines, the implicit contract
          with the reader on page one that you still have to honour on page nine
          hundred.
        </p>

        {/* Four unmarked fragments. Numbered in the mono register so the
            typography says "these are cases", and set in prose so they read as
            manuscript rather than as feature bullets. */}
        <ol className="scenarios" style={{ marginTop: "clamp(3rem, 5vw, 4.5rem)" }}>
          {SCENARIOS.map((s, i) => (
            <li
              key={s.ref}
              className="reveal scenario"
              data-shown={shown}
              style={stagger(i + 2)}
            >
              <span className="scenario__n">{s.ref}</span>
              <p className="scenario__body">{s.text}</p>
            </li>
          ))}
        </ol>

        <div
          className="reveal"
          data-shown={shown}
          style={{ ...stagger(6), marginTop: "clamp(3rem, 5vw, 4.5rem)", maxWidth: "44ch" }}
        >
          <Divider />
          <Text
            role="subheading"
            as="p"
            style={{
              marginTop: "var(--space-6)",
              fontFamily: "var(--font-prose)",
              fontWeight: 400,
            }}
          >
            A novel needs an editor that knows the whole novel.
          </Text>
        </div>
      </div>

      <style>{`
        .scenarios {
          list-style: none;
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
          gap: clamp(1.5rem, 3vw, 2.5rem);
        }
        .scenario {
          padding-left: var(--space-4);
          border-left: 1px solid var(--border-strong);
        }
        .scenario__n {
          display: block;
          font-family: var(--font-mono);
          font-size: var(--text-2xs);
          letter-spacing: var(--tracking-wide);
          color: var(--label);
          margin-bottom: var(--space-3);
          white-space: nowrap;
        }
        .scenario__body {
          font-family: var(--font-prose);
          font-size: var(--text-sm);
          line-height: var(--leading-relaxed);
          color: var(--fg);
        }
      `}</style>
    </section>
  );
}

/* ── The shape of the tool ─────────────────────────────────────────────── */

const BLOCKS = [
  {
    icon: PenLine,
    label: "The surface",
    title: "A page that quietly watches itself.",
    body: "Type. The text stays clean. In the background, eight subsystems are reading along, naming characters, tracking who spoke, watching for scenes that drift. The highlight layer paints the active paragraph live, and the rest settles in about 44 ms without you asking for anything.",
  },
  {
    icon: Brain,
    label: "The memory",
    title: "Your novel, remembered.",
    body: "World-data extraction finds every character, place and faction. The story graph maps how chapters connect. Adaptive annotation learns from a single correction. The editor’s understanding of your novel deepens with each chapter you write.",
  },
  {
    icon: Workflow,
    label: "The pipeline",
    title: "Renderer, sitting next to the page.",
    body: "The full Renderer framework lives inside the workspace. Claude sessions, slash commands, the project file tree. Draft, review, assemble, without leaving the editor or losing context.",
  },
];

export function ShapeBand() {
  const { ref, shown } = useReveal();
  return (
    <section className="band" ref={ref}>
      <div className="wrap">
        <div className="reveal" data-shown={shown} style={{ maxWidth: "38ch" }}>
          <Text role="heading" as="h2" style={{ marginTop: "var(--space-3)" }}>
            A writing surface, an analyst and a production pipeline.{" "}
            <span style={{ color: "var(--muted)" }}>One window.</span>
          </Text>
        </div>

        <div className="grid grid--3" style={{ marginTop: "clamp(2.5rem, 5vw, 4rem)" }}>
          {BLOCKS.map((b, i) => (
            <Surface
              key={b.label}
              material="none"
              border
              radius="lg"
              padding={6}
              className="reveal"
              data-shown={shown}
              style={stagger(i, 90)}
            >
              <div className="block__head">
                <b.icon size={16} />
                <Text role="caption" tone="muted" as="span" style={{ fontWeight: 500 }}>
                  {b.label}
                </Text>
              </div>
              <Text role="subheading" as="h3" style={{ marginBottom: "var(--space-3)" }}>
                {b.title}
              </Text>
              <p
                style={{
                  fontFamily: "var(--font-prose)",
                  fontSize: "var(--text-sm)",
                  lineHeight: "var(--leading-relaxed)",
                  color: "var(--muted)",
                }}
              >
                {b.body}
              </p>
            </Surface>
          ))}
        </div>

        {/* The thesis, as the CONCLUSION of the three blocks rather than a band
            of its own. One sentence and a list does not fill a screen, and a
            near-empty band between two full ones reads as a pause with nothing
            in it. */}
        <div
          id="thesis"
          className="reveal shape-thesis"
          data-shown={shown}
          style={stagger(3, 90)}
        >
          <p className="shape-thesis__line">
            Eight subsystems share one state root, and everything they read and
            write is just files in your directory. Nothing about your novel
            lives somewhere you can’t open.
          </p>
          <p className="shape-thesis__list">
            Editor · Analysis · World Data · Story Graph · Adaptive · Renderer ·
            Glass · Shell
          </p>
        </div>
      </div>

      <style>{`
        .shape-thesis {
          margin-top: clamp(2.5rem, 5vw, 4rem);
          padding-left: clamp(1.25rem, 3vw, 2rem);
          border-left: 2px solid var(--accent);
          max-width: 62ch;
        }
        .shape-thesis__line {
          font-family: var(--font-prose);
          font-size: clamp(1.05rem, 2vw, 1.35rem);
          line-height: 1.6;
          letter-spacing: -0.01em;
          color: var(--fg);
        }
        .shape-thesis__list {
          margin-top: var(--space-5);
          font-family: var(--font-mono);
          font-size: var(--text-2xs);
          letter-spacing: var(--tracking-wide);
          color: var(--label);
        }
        .block__head {
          display: flex;
          align-items: center;
          gap: var(--space-2);
          margin-bottom: var(--space-5);
          color: var(--accent);
        }
      `}</style>
    </section>
  );
}
