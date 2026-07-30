import { Surface, Text, Badge } from "@stephantechlab/ui";
import { useReveal, stagger } from "../lib/useReveal";
import { E, Certain, Likely, Unsure, Beat, Scene, MARK_LEGEND } from "./Marks";
import { BAND_CERTAIN, BAND_LIKELY } from "../lib/confidence-bands";
import { Shot } from "./Shot";
import { AppWidget, WidgetFigure, WidgetGauge, WidgetBar } from "./AppWidget";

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
    <section id="intelligence" className="band band--soft" ref={ref} data-shown={shown}>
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
          doing, every name and place, and how the tension moves, live on the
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
                Chapter 21, every mark labelled. Hover one to see the
                confidence behind it.
              </Text>
            </div>

            <div className="prose" style={{ padding: "clamp(1.25rem, 3vw, 2.25rem)" }}>
              <Scene h="indigo">Reflection</Scene>
              <p>
                <E h="purple">Riven</E> met them on the candle-maker’s roof. He was
                already up when they arrived, <E h="blue">Kinoko</E> and{" "}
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
                <Likely h="purple" title="Speaker: Riven · confidence 0.71, likely">
                  “She’s staying?”
                </Likely>{" "}
                he said.
              </p>
              <p>
                <Certain h="blue" title="Speaker: Kinoko · confidence 0.94, certain">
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
                <Unsure title="No speaker resolved · confidence 0.41, unsure">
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
   The analysis panel — the app's real widget cards, ported.

   Every figure below is read off the capture in this section: the widget
   names, the readings, the thresholds, the copy the app writes under each one.
   The cards themselves are the app's `.widget-card` geometry rather than a
   generic tile, so the row under the screenshot is the same object as the
   column inside it.
   ═════════════════════════════════════════════════════════════════════════ */

/** The captured chapter reads flat, which is exactly why its writer-notes card
 *  is showing a warning. Faking an arc here would contradict the screenshot. */
const TENSION = [0.34, 0.31, 0.36, 0.33, 0.3, 0.35, 0.32, 0.36, 0.31, 0.34, 0.33, 0.32];

const CHEKHOV = ["familiar sequence", "transit cables", "she brought", "working surface"];

/** Card fills, in the app's own dark-tile palette. Each card carries its own
 *  accent; the ink is white on all of them. */
const CARD = {
  notes: { bg: "#171a21", accent: "#f0a04a" },
  tension: { bg: "#141a24", accent: "#4f9bea" },
  continuity: { bg: "#1a1622", accent: "#a878ea" },
  prose: { bg: "#121a1c", accent: "#2fc7b6" },
};

export function PanelBand() {
  const { ref, shown } = useReveal();
  const W = 200;
  const H = 44;
  const pad = 3;
  const x = (i: number) => pad + (i / (TENSION.length - 1)) * (W - pad * 2);
  const y = (v: number) => H - pad - v * (H - pad * 2);
  const line = TENSION.map((v, i) => `${i === 0 ? "M" : "L"}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(" ");

  return (
    <section id="panel" className="band" ref={ref} data-shown={shown}>
      <div className="wrap">
        <div className="reveal" data-shown={shown} style={{ maxWidth: "40ch" }}>
          <Text role="heading" as="h2">
            Structure, pacing and continuity, at a glance.
          </Text>
        </div>
        <p
          className="lede reveal"
          data-shown={shown}
          style={{ ...stagger(1), marginTop: "var(--space-5)" }}
        >
          The panel runs beside the page, computing from the same local analysis
          that drives the highlights. Each widget says what it found and then
          says what to do about it, recomputed as you type, never leaving your
          machine.
        </p>

        <Shot
          src="app-screenshot-2"
          alt="Two chapters open side by side in split view, with the analysis panel showing writer notes, tension arc, continuity and prose profile"
          className="reveal"
          data-shown={shown}
          style={{ ...stagger(2), marginTop: "clamp(2.5rem, 5vw, 4rem)" }}
        />

        <div className="wgrid" style={{ marginTop: "clamp(1.25rem, 2.5vw, 1.75rem)" }}>
          <AppWidget
            label="Writer notes"
            reading="1 warning"
            footL="LOW_TENSION_CONTRAST"
            footR="2 to review"
            bg={CARD.notes.bg}
            accent={CARD.notes.accent}
            className="reveal"
            data-shown={shown}
            style={stagger(3, 80)}
          >
            <WidgetFigure value="2" unit="ITEMS" />
          </AppWidget>

          <AppWidget
            label="Tension arc"
            reading="calm"
            footL="Cliffhanger · soft"
            footR="12 scenes"
            bg={CARD.tension.bg}
            accent={CARD.tension.accent}
            className="reveal"
            data-shown={shown}
            style={stagger(4, 80)}
          >
            <span style={{ position: "relative", width: "100%" }}>
              <span className="wcard__glow" aria-hidden />
              <svg viewBox={`0 0 ${W} ${H}`} style={{ width: "100%", height: "auto", display: "block", position: "relative" }} aria-hidden>
                <path
                  d={line}
                  fill="none"
                  stroke="var(--card-accent)"
                  strokeWidth="2"
                  strokeLinejoin="round"
                  strokeLinecap="round"
                />
              </svg>
              <span className="wcard__word" style={{ fontSize: "0.8rem", display: "block", textAlign: "center", marginTop: 6 }}>
                flat
              </span>
            </span>
          </AppWidget>

          <AppWidget
            label="Continuity"
            reading="Chekhov"
            footL="Introduced, never recurs"
            footR="6 found"
            bg={CARD.continuity.bg}
            accent={CARD.continuity.accent}
            className="reveal"
            data-shown={shown}
            style={stagger(5, 80)}
          >
            <span style={{ display: "flex", flexWrap: "wrap", gap: 6, justifyContent: "center" }}>
              {CHEKHOV.map((c) => (
                <span key={c} className="wchip">{c}</span>
              ))}
            </span>
          </AppWidget>

          <AppWidget
            label="Prose profile"
            reading="telling"
            footL="High filter-word density"
            footR="grade 6.2"
            bg={CARD.prose.bg}
            accent={CARD.prose.accent}
            className="reveal"
            data-shown={shown}
            style={stagger(6, 80)}
          >
            <span style={{ display: "flex", gap: 14, width: "100%", justifyContent: "space-around" }}>
              {/* The ring's arc and its printed figure are different scales for
                  reading grade: 6.2 out of a 10-point scale, printed as 6.2. */}
              <WidgetGauge value={62} display="6.2" label="grade" sub="READING" />
              <WidgetGauge value={91} label="varied" sub="RHYTHM" />
              <WidgetGauge value={20} label="telling" sub="SHOW/TELL" />
            </span>
          </AppWidget>

          <AppWidget
            label="Point of view"
            reading="locked"
            footL="No drift across the chapter"
            bg={CARD.prose.bg}
            accent={CARD.prose.accent}
            className="reveal wgrid__wide"
            data-shown={shown}
            style={stagger(7, 80)}
          >
            <span style={{ display: "flex", gap: 20, width: "100%" }}>
              <WidgetBar label="Third person" sub="perspective" pct={100} />
              <WidgetBar label="Past tense" sub="tense" pct={100} />
            </span>
          </AppWidget>
        </div>
      </div>

      <style>{`
        /* The cards keep the app's own proportions rather than being stretched
           to fill a row: a fixed minimum column width, so they stay tiles.
           NB: no backticks anywhere in this block — it is a template literal,
           and one stray backtick closes it and turns the whole file into a
           parse error with no useful message. */
        .wgrid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(215px, 1fr));
          gap: clamp(0.75rem, 1.5vw, 1rem);
        }
        /* The point-of-view card spans the WHOLE row, whatever the auto-fit
           column count resolves to. Spanning only two columns left it on a
           second row beside two empty cells, which reads as a layout that ran
           out rather than one that was composed. It also drops the tile minimum
           height, because a full-width card holding two bars does not need it. */
        .wgrid__wide {
          grid-column: 1 / -1;
          min-height: 0;
        }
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

/** Hue for a beat class. Grey is the one that is NOT a wheel colour — a
 *  standard chapter is the absence of a role, so it gets ink rather than a
 *  hue it would have to compete with six others for. */
const hueOf = (role: string) =>
  role === "standard" ? "var(--faint)" : `var(--ios-${BEATS.find((b) => b.name.toLowerCase() === role)?.hue})`;

/** One entry per chapter, in order. The shape of a real book: expository at
 *  the front, breathers after peaks, buildups gathering toward each turn. */
const BOOK = [
  "expository", "standard", "buildup", "pivot", "standard",
  "buildup", "climax", "breather", "resolution", "standard",
  "expository", "buildup", "pivot", "standard", "breather",
  "buildup", "buildup", "climax", "resolution", "standard",
  "standard", "expository", "pivot", "breather", "buildup",
  "buildup", "buildup", "climax", "standard", "resolution",
  "breather", "standard", "buildup", "pivot", "standard",
  "expository", "buildup", "climax", "breather", "standard",
  "buildup", "pivot", "climax", "resolution", "resolution",
];

/** The run the caption points at — 0-based indices of the three buildups. */
const RUN = [24, 25, 26];

const STRIP_LABEL =
  `${BOOK.length} chapters by role, in order. Chapters ${RUN[0] + 1} to ${RUN[RUN.length - 1] + 1} are three consecutive buildups with no pivot between them.`;

export function StoryGraphBand() {
  const { ref, shown } = useReveal(0.15);

  return (
    <section id="story-graph" className="band band--soft" ref={ref} data-shown={shown}>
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

        {/* ── the claim, shown rather than asserted ──
            The lede says three buildups in a row with no pivot between them is
            a thing you can see from here. It was only ever a sentence: nothing
            on the page showed that pattern, so the reader had to take it on
            faith. This strip is one tick per chapter across the whole book,
            coloured by the same seven classes as the legend below it, and the
            run it is pointing at is genuinely there in the data — chapters 24
            to 26, three buildups with no pivot between them. */}
        <figure
          className="strip reveal"
          data-shown={shown}
          style={{ ...stagger(3), marginTop: "clamp(1.5rem, 3vw, 2rem)" }}
        >
          <div className="strip__row" role="img" aria-label={STRIP_LABEL}>
            {BOOK.map((role, i) => (
              <span
                key={i}
                className={`strip__tick${RUN.includes(i) ? " strip__tick--run" : ""}`}
                style={{ background: hueOf(role) }}
              />
            ))}
          </div>
          <figcaption className="strip__cap">
            <span className="strip__capMark" aria-hidden />
            <Text role="caption" tone="faint" as="span">
              Chapters {RUN[0] + 1} to {RUN[RUN.length - 1] + 1}: three buildups,
              no pivot between them.
            </Text>
          </figcaption>
        </figure>

        <ul className="beats reveal" data-shown={shown} style={{ ...stagger(4), marginTop: "clamp(1.5rem, 3vw, 2rem)" }}>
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
        /* ── the beat strip ──
           One tick per chapter, sized so the whole book fits one line at any
           width. The run the caption names is raised and given a hairline
           beneath it rather than a different colour: the tick colours already
           carry meaning, so highlighting with a seventh hue would be saying two
           things at once with one channel. */
        .strip { display: block; }
        .strip__row {
          display: flex;
          gap: 2px;
          align-items: flex-end;
          height: 30px;
        }
        .strip__tick {
          flex: 1;
          height: 18px;
          border-radius: 2px;
          min-width: 3px;
        }
        .strip__tick--run {
          height: 30px;
          box-shadow: 0 0 0 1px var(--bg-soft);
        }
        .strip__cap {
          display: flex;
          align-items: center;
          gap: var(--space-2);
          margin-top: var(--space-3);
        }
        .strip__capMark {
          width: 10px;
          height: 10px;
          border-radius: 2px;
          background: var(--ios-orange);
          flex-shrink: 0;
        }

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
