import { Surface, Text, StatCard, Divider } from "@stephantechlab/ui";
import { Check, Lock, WifiOff, KeyRound, HardDrive } from "lucide-react";
import { useReveal, stagger } from "../lib/useReveal";

/* ─────────────────────────────────────────────────────────────────────────
   Evidence, then the deal.

   The four figures use the kit's StatCard, which is built against the generic
   "AI dashboard" tile: no icon, the label is the heading, and colour lives in
   the data rather than the chrome. Exactly ONE card takes `emphasis` — the
   dogfooded manuscript, which is the only claim here that a reader cannot get
   from any other novel-writing tool.
   ───────────────────────────────────────────────────────────────────────── */

const FIGURES = [
  {
    label: "Dogfooded end to end",
    value: "1",
    caption:
      "A full-length novel drafted, reviewed and assembled through the same pipeline the editor exposes.",
    emphasis: true,
  },
  {
    label: "The pass that runs as you type",
    value: "44 ms",
    caption:
      "Average cost per chapter for the fast pass. The deep pass follows 1.6 s after you stop and replaces it.",
  },
  {
    label: "Subsystems, one state root",
    value: "8",
    caption: "Editor · Analysis · World Data · Story Graph · Adaptive · Renderer · Glass · Shell.",
  },
  {
    label: "Dialogue it will not claim",
    value: "53%",
    /* Deliberately NOT "over half of all dialogue is something it will not
       claim to have placed" — that is IntelligenceBand's line, a few sections
       up, almost word for word. Same number, different sentence: this one says
       what the reader gets from it rather than restating the finding. */
    caption:
      "Marked unsure rather than asserted, so a guess never wears the same authority as a certainty. Across ten chapters.",
  },
];

export function EvidenceBand() {
  const { ref, shown } = useReveal();

  return (
    <section id="evidence" className="band" ref={ref} data-shown={shown}>
      <div className="wrap">
        <div className="reveal" data-shown={shown} style={{ maxWidth: "34ch" }}>
          <Text role="heading" as="h2" style={{ marginTop: "var(--space-3)" }}>
            A working pipeline, not a demo.
          </Text>
        </div>
        <p
          className="lede reveal"
          data-shown={shown}
          style={{ ...stagger(1), marginTop: "var(--space-5)" }}
        >
          The Renderer framework inside Latent Write is the same one used to draft,
          review and assemble a full-length novel from start to finish. The editor
          inherits its conventions, its slash commands and its measured response
          times.
        </p>

        <div className="grid grid--4" style={{ marginTop: "clamp(2.5rem, 5vw, 4rem)" }}>
          {FIGURES.map((f, i) => (
            <StatCard
              key={f.label}
              label={f.label}
              value={f.value}
              caption={f.caption}
              variant={f.emphasis ? "emphasis" : "default"}
              className="reveal"
              data-shown={shown}
              style={stagger(i + 2, 80)}
            />
          ))}
        </div>

        <Text
          role="caption"
          tone="faint"
          as="p"
          className="reveal"
          data-shown={shown}
          style={{
            ...stagger(6),
            marginTop: "var(--space-8)",
            fontFamily: "var(--font-prose)",
            fontStyle: "italic",
            maxWidth: "52ch",
          }}
        >
          Another manuscript is in progress on the same workspace, using the same
          commands, the same files.
        </Text>
      </div>
    </section>
  );
}

/* ═════════════════════════════════════════════════════════════════════════
   Free and Pro.
   ═════════════════════════════════════════════════════════════════════════ */

/* ★ Neither list mentions intelligence MODES any more, and that is the point:
   the app dropped the picker. There is no low/default/high to choose on either
   tier — it runs fast while the keys are moving and converges to full depth
   when they stop. A pricing table is the last place a removed feature should
   survive, because it is the one place a reader treats as a contract. */
const FREE = [
  "Full offline editor & live highlights",
  "Fast while you type, full depth when you pause",
  "World data & story graph",
  "Adaptive annotation learning",
  "Use imported community tools",
  "PDF & text export",
];

const PRO = [
  "Deeper analysis with semantic story-graph NLP",
  "Claude renderer & agentic pipeline",
  "Create, share & import custom tools",
  "Priority analysis on idle pre-scan",
];

const TENETS = [
  { icon: WifiOff, label: "Works offline", note: "No network required, ever" },
  { icon: HardDrive, label: "Local-first", note: "Your manuscript never leaves the machine" },
  { icon: KeyRound, label: "One-time code", note: "No account, no subscription" },
];

export function PricingBand() {
  const { ref, shown } = useReveal();

  return (
    <section id="pricing" className="band band--soft" ref={ref} data-shown={shown}>
      <div className="wrap">
        <div className="reveal" data-shown={shown} style={{ maxWidth: "34ch" }}>
          <Text role="heading" as="h2" style={{ marginTop: "var(--space-3)" }}>
            Free to write. Pro to automate.
          </Text>
        </div>
        <p
          className="lede reveal"
          data-shown={shown}
          style={{ ...stagger(1), marginTop: "var(--space-5)" }}
        >
          The whole writing experience is free and fully offline. A one-time
          purchase code unlocks Pro on your machine, with no account, no subscription
          and nothing in the cloud.
        </p>

        <div className="tenets" style={{ marginTop: "clamp(2rem, 4vw, 3rem)" }}>
          {TENETS.map((t, i) => (
            <div key={t.label} className="reveal tenet" data-shown={shown} style={stagger(i + 2, 70)}>
              <t.icon size={15} style={{ color: "var(--accent)", flexShrink: 0 }} />
              <Text role="caption" as="span" style={{ fontWeight: 500 }}>
                {t.label}
              </Text>
              <Text role="caption" tone="faint" as="span">
                {t.note}
              </Text>
            </div>
          ))}
        </div>

        <div className="grid grid--2" style={{ marginTop: "clamp(2rem, 4vw, 3rem)", alignItems: "stretch" }}>
          <Surface
            material="none"
            border
            radius="lg"
            padding={8}
            className="reveal"
            data-shown={shown}
            style={stagger(5, 80)}
          >
            <Text role="label" tone="muted" as="h3">
              Free
            </Text>
            <Text role="title" as="div" style={{ marginTop: "var(--space-2)" }}>
              $0
            </Text>
            <Text role="caption" tone="faint" as="p">
              The complete writing system
            </Text>
            <Divider style={{ margin: "var(--space-6) 0" }} />
            <ul className="plan">
              {FREE.map((f) => (
                <li key={f}>
                  <Check size={15} style={{ color: "var(--accent)", flexShrink: 0, marginTop: "0.2em" }} />
                  <Text role="caption" tone="muted" as="span" style={{ fontFamily: "var(--font-prose)", lineHeight: 1.55 }}>
                    {f}
                  </Text>
                </li>
              ))}
            </ul>
          </Surface>

          <Surface
            material="none"
            border
            radius="lg"
            padding={8}
            className="reveal plan--pro"
            data-shown={shown}
            style={stagger(6, 80)}
          >
            {/* The badge said "one-time unlock" directly beside a title
                reading "Buy once" and a subtitle reading "keep it forever".
                Three statements of the same fact in four lines is not
                reinforcement, and the badge was the weakest of the three. */}
            <Text role="label" tone="accent" as="h3">
              Pro
            </Text>
            <Text role="title" as="div" style={{ marginTop: "var(--space-2)" }}>
              Buy once
            </Text>
            <Text role="caption" tone="faint" as="p">
              Unlocks on this machine, keep it forever
            </Text>
            <Divider style={{ margin: "var(--space-6) 0" }} />
            <ul className="plan">
              {PRO.map((f) => (
                <li key={f}>
                  {/* Ink, not purple. --ios-purple is already spoken for on
                      this page: Architecture uses it as the JSON "bool" type
                      colour and for the tools/ branch. Locked is a STATUS, not
                      a claim, and a status wearing a hue that means something
                      else three sections up is a collision landing at the exact
                      moment a reader is comparing plans. */}
                  <Lock size={13} style={{ color: "var(--faint)", flexShrink: 0, marginTop: "0.28em" }} />
                  <Text role="caption" tone="muted" as="span" style={{ fontFamily: "var(--font-prose)", lineHeight: 1.55 }}>
                    {f}
                  </Text>
                </li>
              ))}
            </ul>
            <Text role="caption" tone="faint" as="p" style={{ marginTop: "var(--space-6)", fontFamily: "var(--font-prose)" }}>
              Pro features stay visible in the app, gently locked, so you always
              see what is there without it interrupting the writing.
            </Text>
          </Surface>
        </div>
      </div>

      <style>{`
        .tenets { display: flex; flex-wrap: wrap; gap: var(--space-3); }
        .tenet {
          display: inline-flex;
          align-items: center;
          gap: var(--space-2);
          padding: var(--space-2) var(--space-4);
          border: 1px solid var(--border);
          border-radius: var(--radius-pill);
        }
        .plan { list-style: none; display: flex; flex-direction: column; gap: var(--space-3); }
        .plan li { display: flex; gap: var(--space-3); align-items: flex-start; }
        /* The Pro card is marked by a hairline in the accent, not by a fill.
           A colour flood here would outrank the one emphasis card above it. */
        .plan--pro { border-color: color-mix(in srgb, var(--accent) 35%, var(--border)); }
      `}</style>
    </section>
  );
}

/* ═════════════════════════════════════════════════════════════════════════
   Built with — the quiet credit.
   ═════════════════════════════════════════════════════════════════════════ */

const TECH = [
  ["React 19", "UI framework"],
  ["TypeScript", "Type-safe codebase"],
  ["Vite", "Build tooling"],
  ["Electron", "Desktop runtime"],
  ["Web Workers", "Off-thread analysis"],
  ["WebGL", "The intelligence orb"],
  ["Canvas 2D", "Story graph rendering"],
  ["Claude CLI", "AI integration"],
];

export function TechStrip() {
  const { ref, shown } = useReveal(0.2);
  return (
    <section className="band" ref={ref} data-shown={shown} style={{ paddingBlock: "clamp(3rem, 6vw, 4.5rem)" }}>
      <div className="wrap">
        <Text role="label" tone="muted" as="h2" className="reveal" data-shown={shown}>
          Built with
        </Text>
        <ul className="tech reveal" data-shown={shown} style={{ ...stagger(1), marginTop: "var(--space-5)" }}>
          {TECH.map(([name, detail]) => (
            <li key={name}>
              <Text role="caption" as="span" style={{ fontWeight: 500 }}>
                {name}
              </Text>
              <Text role="caption" tone="faint" as="span">
                {detail}
              </Text>
            </li>
          ))}
        </ul>
      </div>
      <style>{`
        .tech {
          list-style: none;
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
          gap: var(--space-3) var(--space-6);
        }
        .tech li {
          display: flex;
          justify-content: space-between;
          gap: var(--space-3);
          padding-block: var(--space-2);
          border-top: 1px solid var(--border);
        }
      `}</style>
    </section>
  );
}
