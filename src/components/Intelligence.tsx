import { Surface, Text, Badge } from "@stephantechlab/ui";
import { useReveal, stagger } from "../lib/useReveal";
import { E, Certain, Likely, Unsure, Beat, Scene, MARK_LEGEND } from "./Marks";
import { BAND_CERTAIN, BAND_LIKELY } from "../lib/confidence-bands";
import { Shot } from "./Shot";

/* ─────────────────────────────────────────────────────────────────────────
   Story intelligence — the product's core, shown by doing it.

   The excerpt below is marked the way the editor marks it, including the part
   most products would hide: the engine's own uncertainty. One line is
   attributed with confidence, one is a hedge, one it cannot place at all. The
   real distribution across ten chapters is 18 / 29 / 53, and printing that
   number is the point — a layer that renders a 0.35 guess with the same
   authority as a 0.95 certainty is a layer writers learn to distrust.

   This block is an ANNOTATED DIAGRAM, not a picture of the app: it carries
   hover titles naming the confidence behind each mark, which the real UI shows
   on selection. The screenshots elsewhere on the page are the app itself.
   ───────────────────────────────────────────────────────────────────────── */

/** Measured over ten chapters of the dogfooded manuscript. */
const BAND_MIX = [
  { band: "Certain", pct: 18, note: `≥ ${BAND_CERTAIN}`, cls: "mix--certain" },
  { band: "Likely", pct: 29, note: `≥ ${BAND_LIKELY}`, cls: "mix--likely" },
  { band: "Unsure", pct: 53, note: "below, or no speaker", cls: "mix--unsure" },
];

export function IntelligenceBand() {
  const { ref, shown } = useReveal();

  return (
    <section id="intelligence" className="band band--soft" ref={ref}>
      <div className="wrap">
        <div className="reveal" data-shown={shown} style={{ maxWidth: "40ch" }}>
          <Text role="heading" as="h2">
            It reads your prose the way an editor would.
          </Text>
        </div>
        <p
          className="lede reveal"
          data-shown={shown}
          style={{ ...stagger(1), marginTop: "var(--space-5)" }}
        >
          As you write, a local NLP layer marks who is speaking, what they are
          doing, every name and place, and how the tension moves — live, on the
          page, with no prompts and nothing sent to a server.
        </p>

        <div className="intel-grid">
          {/* ── the marked excerpt, annotated ── */}
          <Surface
            material="none"
            border
            radius="lg"
            padding={0}
            className="reveal"
            data-shown={shown}
            style={{ ...stagger(2), minWidth: 0, overflow: "hidden" }}
          >
            <div className="intel-cap">
              <Text role="caption" tone="faint" as="span">
                Chapter 21 — every mark labelled. Hover one to see the
                confidence behind it.
              </Text>
            </div>

            <div className="prose" style={{ padding: "clamp(1.25rem, 3vw, 2.25rem)" }}>
              <Scene h="indigo">Reflection</Scene>
              <p>
                <E h="purple">Riven</E> met them on the candle-maker’s roof. He was
                already up when they arrived — <E h="blue">Kinoko</E> and{" "}
                <E h="indigo">Kel</E> climbing the building’s back stair in the last
                light of the afternoon.{" "}
                <Beat title="Action beat · who-did-what">
                  Riven was standing at the rooftop’s edge with his coat collar
                  turned up
                </Beat>
                , looking east toward <E h="cyan">the Middle Ring</E> and the transit
                cables.
              </p>
              <p>
                <Likely h="purple" title="Speaker: Riven · confidence 0.71 — likely">
                  “She’s staying?”
                </Likely>{" "}
                he said.
              </p>
              <p>
                <Certain h="blue" title="Speaker: Kinoko · confidence 0.94 — certain">
                  “I asked her,”
                </Certain>{" "}
                <E h="blue">Kinoko</E> said.
              </p>
              <Scene h="orange">Weighted silence</Scene>
              <p>
                <Beat title="Action beat · who-did-what">
                  He looked at <E h="indigo">Kel</E> for another moment.
                </Beat>{" "}
                She looked back at him with the focused attention she brought to
                anything she had decided deserved it.{" "}
                <Unsure title="No speaker resolved · confidence 0.41 — unsure">
                  “All right,”
                </Unsure>{" "}
                he said.
              </p>
            </div>
          </Surface>

          {/* ── what the marks mean, and how often each fires ── */}
          <div className="intel-side">
            <Surface
              material="none"
              border
              radius="lg"
              padding={6}
              className="reveal"
              data-shown={shown}
              style={stagger(3)}
            >
              <Text role="label" tone="muted" as="h3" style={{ marginBottom: "var(--space-5)" }}>
                What the marks mean
              </Text>
              <dl className="legend">
                {MARK_LEGEND.map((l) => (
                  <div key={l.name} className="legend__row">
                    <dt className="prose legend__sample">{l.sample}</dt>
                    <dd>
                      <Text role="caption" as="span" style={{ fontWeight: 500 }}>
                        {l.name}
                      </Text>
                      <Text role="caption" tone="faint" as="p">
                        {l.note}
                      </Text>
                    </dd>
                  </div>
                ))}
              </dl>
            </Surface>

            <Surface
              material="none"
              border
              radius="lg"
              padding={6}
              className="reveal"
              data-shown={shown}
              style={stagger(4)}
            >
              <div className="intel-side__head">
                <Text role="label" tone="muted" as="h3">
                  How sure it actually is
                </Text>
                <Badge tone="neutral">10 chapters</Badge>
              </div>

              {/* A stacked bar, 2px surface gaps between segments so adjacent
                  fills read as separate quantities rather than one smear. */}
              <div className="mix" role="img" aria-label="18% certain, 29% likely, 53% unsure">
                {BAND_MIX.map((b) => (
                  <span key={b.band} className={`mix__seg ${b.cls}`} style={{ flex: b.pct }} />
                ))}
              </div>

              <dl className="mix__key">
                {BAND_MIX.map((b) => (
                  <div key={b.band}>
                    <dt>
                      <span className={`mix__dot ${b.cls}`} aria-hidden />
                      <Text role="caption" as="span">
                        {b.band}
                      </Text>
                    </dt>
                    <dd>
                      <Text role="caption" as="span" style={{ fontFamily: "var(--font-mono)" }}>
                        {b.pct}%
                      </Text>
                      <Text role="caption" tone="faint" as="span">
                        {b.note}
                      </Text>
                    </dd>
                  </div>
                ))}
              </dl>

              <Text role="caption" tone="faint" as="p" style={{ marginTop: "var(--space-5)" }}>
                Over half of all dialogue is something it will not claim to have
                placed. Showing that is the feature.
              </Text>
            </Surface>
          </div>
        </div>
      </div>

      <style>{`
        .intel-grid {
          display: grid;
          grid-template-columns: minmax(0, 1.35fr) minmax(280px, 0.85fr);
          gap: clamp(1.25rem, 2.5vw, 2rem);
          align-items: start;
          margin-top: clamp(2.5rem, 5vw, 4rem);
        }
        @media (max-width: 900px) {
          .intel-grid { grid-template-columns: 1fr; }
        }
        .intel-side {
          display: flex;
          flex-direction: column;
          gap: clamp(1.25rem, 2.5vw, 2rem);
        }
        .intel-side__head {
          display: flex;
          align-items: baseline;
          justify-content: space-between;
          gap: var(--space-3);
          margin-bottom: var(--space-4);
        }
        .intel-cap {
          padding: var(--space-3) clamp(1.25rem, 3vw, 2.25rem);
          border-bottom: 1px solid var(--border);
        }

        .legend { display: flex; flex-direction: column; gap: var(--space-5); }
        .legend__row {
          display: grid;
          grid-template-columns: minmax(0, auto) 1fr;
          gap: var(--space-4);
          align-items: baseline;
        }
        .legend__sample { font-size: var(--text-sm); line-height: 1.6; }

        .mix { display: flex; gap: 2px; height: 10px; }
        .mix__seg { border-radius: 3px; min-width: 3px; }
        .mix--certain { background: var(--ios-blue); }
        .mix--likely  { background: color-mix(in srgb, var(--ios-blue) 45%, transparent); }
        .mix--unsure  { background: var(--border-strong); }

        .mix__key {
          display: flex;
          flex-direction: column;
          gap: var(--space-2);
          margin-top: var(--space-4);
        }
        .mix__key > div {
          display: flex;
          align-items: baseline;
          justify-content: space-between;
          gap: var(--space-3);
        }
        .mix__key dt { display: inline-flex; align-items: center; gap: var(--space-2); }
        .mix__key dd { display: inline-flex; align-items: baseline; gap: var(--space-3); }
        .mix__dot { width: 8px; height: 8px; border-radius: 2px; flex-shrink: 0; }
      `}</style>
    </section>
  );
}

/* ═════════════════════════════════════════════════════════════════════════
   The analysis panel — the real widgets, with the app's real readouts.

   Every figure below is read off the shipping build (see the capture in this
   section): the widget names, the badge wording, the thresholds, the copy the
   app writes under each reading. Nothing here is a plausible-looking number
   invented to fill a card, which is what this section used to be.
   ═════════════════════════════════════════════════════════════════════════ */

/** The captured chapter reads CALM and flat — which is the reading the app
 *  gives it, and the reason its writer-notes card is showing a warning. Faking a
 *  dramatic arc here would contradict the screenshot directly above it. */
const TENSION = [0.34, 0.31, 0.36, 0.33, 0.3, 0.35, 0.32, 0.36, 0.31, 0.34, 0.33, 0.32];

const CHEKHOV = ["familiar sequence", "transit cables", "she brought", "someone taking", "with anything", "working surface"];

export function PanelBand() {
  const { ref, shown } = useReveal();
  const W = 240;
  const H = 56;
  const pad = 4;
  const x = (i: number) => pad + (i / (TENSION.length - 1)) * (W - pad * 2);
  const y = (v: number) => H - pad - v * (H - pad * 2);
  const line = TENSION.map((v, i) => `${i === 0 ? "M" : "L"}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(" ");

  return (
    <section id="panel" className="band" ref={ref}>
      <div className="wrap">
        <div className="reveal" data-shown={shown} style={{ maxWidth: "40ch" }}>
          <Text role="heading" as="h2">
            Structure, pacing and continuity — at a glance.
          </Text>
        </div>
        <p
          className="lede reveal"
          data-shown={shown}
          style={{ ...stagger(1), marginTop: "var(--space-5)" }}
        >
          The panel runs beside the page, computing from the same local analysis
          that drives the highlights. Each widget says what it found and then
          says what to do about it — recomputed as you type, never leaving your
          machine.
        </p>

        <Shot
          src="app-screenshot-2"
          alt="Two chapters open side by side in split view, with the analysis panel showing writer notes, tension arc, continuity and prose profile"
          className="reveal"
          data-shown={shown}
          style={{ ...stagger(2), marginTop: "clamp(2.5rem, 5vw, 4rem)" }}
        />

        <div className="grid grid--4" style={{ marginTop: "clamp(1.5rem, 3vw, 2rem)" }}>
          {/* ── Writer notes ── */}
          <Surface material="none" border radius="lg" padding={5} className="reveal" data-shown={shown} style={stagger(3, 80)}>
            <div className="widget__head">
              <Text role="label" tone="muted" as="h3">Writer notes</Text>
              <Text role="caption" tone="faint" as="span">1 warning · 1 note</Text>
            </div>
            <div className="note note--warn">
              <Text role="caption" tone="muted" as="p">
                Tension stays flat throughout (range: 0%). Consider adding a
                sharper peak or a moment of release to create contrast.
              </Text>
              <Text role="mono" tone="faint" as="div" style={{ fontSize: "var(--text-2xs)", marginTop: "var(--space-2)" }}>
                LOW_TENSION_CONTRAST
              </Text>
            </div>
            <div className="note" style={{ marginTop: "var(--space-3)" }}>
              <Text role="caption" tone="muted" as="p">
                No clear tension peak detected. If this is meant to be a
                significant chapter, consider adding a moment where the prose or
                dialogue breaks from its established pattern.
              </Text>
              <Text role="mono" tone="faint" as="div" style={{ fontSize: "var(--text-2xs)", marginTop: "var(--space-2)" }}>
                NO_CLEAR_CLIMAX
              </Text>
            </div>
          </Surface>

          {/* ── Tension arc ── */}
          <Surface material="none" border radius="lg" padding={5} className="reveal" data-shown={shown} style={stagger(4, 80)}>
            <div className="widget__head">
              <Text role="label" tone="muted" as="h3">Tension arc</Text>
              <Text role="caption" tone="faint" as="span">calm</Text>
            </div>
            <svg viewBox={`0 0 ${W} ${H}`} style={{ width: "100%", height: "auto", display: "block" }} aria-hidden>
              <path d={line} fill="none" stroke="var(--fg)" strokeWidth="1.5" strokeLinejoin="round" strokeLinecap="round" opacity="0.75" />
            </svg>
            <div className="widget__row" style={{ marginTop: "var(--space-4)" }}>
              <Badge tone="neutral">flat</Badge>
              <Text role="caption" tone="faint" as="span">Cliffhanger · soft</Text>
            </div>
            <Text role="caption" tone="faint" as="p" style={{ marginTop: "var(--space-3)" }}>
              Calm landing — fine for a denouement chapter, lukewarm for mid-arc.
            </Text>
          </Surface>

          {/* ── Continuity ── */}
          <Surface material="none" border radius="lg" padding={5} className="reveal" data-shown={shown} style={stagger(5, 80)}>
            <div className="widget__head">
              <Text role="label" tone="muted" as="h3">Continuity</Text>
              <Text role="caption" tone="faint" as="span">6 Chekhov</Text>
            </div>
            <div className="handoff">
              <span className="handoff__side">
                <Text role="caption" tone="faint" as="div">Prev ends</Text>
                <Text role="caption" as="div">morning</Text>
              </span>
              <span className="handoff__arrow" aria-hidden>→</span>
              <span className="handoff__side handoff__side--to">
                <Text role="caption" tone="faint" as="div">Opens</Text>
                <Text role="caption" as="div">afternoon</Text>
              </span>
            </div>
            <Text role="caption" tone="faint" as="p" style={{ marginTop: "var(--space-3)" }}>
              Time of day changes from the previous chapter — anchor the reader.
            </Text>
            <Text role="caption" tone="faint" as="div" style={{ marginTop: "var(--space-4)", marginBottom: "var(--space-2)" }}>
              Introduced, never recurs
            </Text>
            <div className="chips">
              {CHEKHOV.map((c) => (
                <span key={c} className="chip">{c}</span>
              ))}
            </div>
          </Surface>

          {/* ── Prose profile ── */}
          <Surface material="none" border radius="lg" padding={5} className="reveal" data-shown={shown} style={stagger(6, 80)}>
            <div className="widget__head">
              <Text role="label" tone="muted" as="h3">Prose profile</Text>
              <Text role="caption" tone="faint" as="span">profile</Text>
            </div>
            <dl className="readouts">
              {[
                ["Third person", "100%"],
                ["Past tense", "100%"],
                ["Reading grade", "6.2 easy"],
                ["Rhythm", "91 varied"],
                ["Show / tell", "20 telling"],
              ].map(([k, v]) => (
                <div key={k}>
                  <dt><Text role="caption" tone="muted" as="span">{k}</Text></dt>
                  <dd><Text role="caption" as="span" style={{ fontFamily: "var(--font-mono)" }}>{v}</Text></dd>
                </div>
              ))}
            </dl>
            <Text role="caption" tone="faint" as="p" style={{ marginTop: "var(--space-4)" }}>
              High filter-word density — consider rendering moments through
              senses instead.
            </Text>
          </Surface>
        </div>
      </div>

      <style>{`
        .widget__head {
          display: flex;
          align-items: baseline;
          justify-content: space-between;
          gap: var(--space-3);
          margin-bottom: var(--space-4);
        }
        .widget__row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: var(--space-3);
        }
        .note {
          border-left: 2px solid var(--accent);
          padding-left: var(--space-3);
        }
        /* A warning is a different KIND of note, not a louder one — it gets the
           warning hue on its rule and nothing else changes. */
        .note--warn { border-left-color: var(--warning); }

        .handoff {
          display: flex;
          align-items: center;
          gap: var(--space-2);
        }
        .handoff__side {
          flex: 1;
          min-width: 0;
          border: 1px solid var(--border);
          border-radius: var(--radius-sm);
          padding: var(--space-2) var(--space-3);
        }
        .handoff__side--to {
          border-color: color-mix(in srgb, var(--ios-orange) 45%, transparent);
        }
        .handoff__arrow { color: var(--faint); flex-shrink: 0; }

        .chips { display: flex; flex-wrap: wrap; gap: var(--space-2); }
        .chip {
          font-size: var(--text-2xs);
          font-style: italic;
          padding: 2px 8px;
          border-radius: var(--radius-pill);
          color: var(--ios-purple);
          background: color-mix(in srgb, var(--ios-purple) 10%, transparent);
        }

        .readouts { display: flex; flex-direction: column; gap: var(--space-2); }
        .readouts > div {
          display: flex;
          align-items: baseline;
          justify-content: space-between;
          gap: var(--space-3);
          padding-bottom: var(--space-2);
          border-bottom: 1px solid var(--border);
        }
        .readouts > div:last-child { border-bottom: 0; padding-bottom: 0; }
      `}</style>
    </section>
  );
}

/* ═════════════════════════════════════════════════════════════════════════
   The story graph.

   The overlay does two things at once, and the capture shows both: every
   chapter placed on the book's tension curve and CLASSIFIED by the job it does,
   with each chapter's extracted beats floating above it — and beneath that, a
   presence track per character across the whole book. The seven classes below
   are the app's own legend, in the app's own order.
   ═════════════════════════════════════════════════════════════════════════ */

const BEATS = [
  { name: "Climax", hue: "red", note: "the chapter the arc was built toward" },
  { name: "Pivot", hue: "purple", note: "the story changes direction here" },
  { name: "Buildup", hue: "orange", note: "pressure rising toward something" },
  { name: "Resolution", hue: "green", note: "a thread pays off and closes" },
  { name: "Expository", hue: "blue", note: "the reader is being told what they need" },
  { name: "Breather", hue: "mint", note: "deliberate slack after a peak" },
  { name: "Standard", hue: "gray", note: "carrying the story forward, quietly" },
];

export function StoryGraphBand() {
  const { ref, shown } = useReveal(0.15);

  return (
    <section id="story-graph" className="band band--soft" ref={ref}>
      <div className="wrap">
        <div className="reveal" data-shown={shown} style={{ maxWidth: "40ch" }}>
          <Text role="heading" as="h2">
            The whole book, on one curve.
          </Text>
        </div>
        <p
          className="lede reveal"
          data-shown={shown}
          style={{ ...stagger(1), marginTop: "var(--space-5)" }}
        >
Every chapter sits on the book’s tension line, labelled with the job it is
          doing, its extracted beats floating above it, and a presence track for
          each character running underneath. Three buildups in a row with no
          pivot between them is a thing you can see from here and cannot see from
          inside chapter thirty.
        </p>

        <Shot
          src="app-screenshot-3"
          alt="The fullscreen story graph: 45 chapters placed on a tension curve, each classified as climax, pivot, buildup, resolution, expository, breather or standard"
          className="reveal"
          data-shown={shown}
          style={{ ...stagger(2), marginTop: "clamp(2.5rem, 5vw, 4rem)" }}
        />

        <ul className="beats reveal" data-shown={shown} style={{ ...stagger(3), marginTop: "clamp(1.5rem, 3vw, 2rem)" }}>
          {BEATS.map((b) => (
            <li key={b.name}>
              <span
                className="beats__dot"
                style={{ background: b.hue === "gray" ? "var(--faint)" : `var(--ios-${b.hue})` }}
                aria-hidden
              />
              <Text role="caption" as="span" style={{ fontWeight: 500 }}>{b.name}</Text>
              <Text role="caption" tone="faint" as="span">{b.note}</Text>
            </li>
          ))}
        </ul>
      </div>

      <style>{`
        .beats {
          list-style: none;
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
          gap: var(--space-2) var(--space-6);
        }
        .beats li {
          display: flex;
          align-items: baseline;
          gap: var(--space-2);
          padding-block: var(--space-2);
          border-top: 1px solid var(--border);
        }
        .beats__dot {
          width: 8px; height: 8px; border-radius: 999px;
          flex-shrink: 0;
          transform: translateY(1px);
        }
        .beats li > span:last-child { margin-left: auto; text-align: right; }
      `}</style>
    </section>
  );
}
