import { useEffect, useRef, useState } from "react";

/**
 * Faithful recreation of the editor's live highlight layer — the core of the
 * product. Uses the app's actual iOS-system palette: narrative grey, speaker-
 * coloured dialogue, warm action spans, entity tags, and floating scene labels.
 */

// app palette (src/lib/palette.ts)
const C = {
  narrative: "var(--text-body)",
  kinoko: "#1071D8", // blue
  riven:  "#A828B8", // purple
  kel:    "#4F45D8", // indigo
  place:  "#00A1AB", // teal
  action: "#DC7B19", // orange
  calm:   "#4F45D8", // scene: calm → indigo
  rising: "#DC7B19", // scene: rising → orange
};

function Entity({ children, color }: { children: React.ReactNode; color: string }) {
  return (
    <span style={{
      color, fontWeight: 500,
      background: `color-mix(in srgb, ${color} 12%, transparent)`,
      borderRadius: 5, padding: "0.04em 0.28em", margin: "0 -0.04em",
      boxDecorationBreak: "clone", WebkitBoxDecorationBreak: "clone",
    }}>{children}</span>
  );
}
function Speech({ children, color = C.action }: { children: React.ReactNode; color?: string }) {
  return <span style={{ color, fontWeight: 500 }}>{children}</span>;
}
function Action({ children }: { children: React.ReactNode }) {
  return (
    <span style={{
      background: "color-mix(in srgb, #B68B00 14%, transparent)",
      borderBottom: "1.5px solid color-mix(in srgb, #B68B00 45%, transparent)",
      borderRadius: 3, padding: "0.02em 0.1em",
      boxDecorationBreak: "clone", WebkitBoxDecorationBreak: "clone",
    }}>{children}</span>
  );
}
function SceneLabel({ children, color }: { children: React.ReactNode; color: string }) {
  return (
    <span style={{
      display: "block", fontSize: "9px", fontWeight: 700, letterSpacing: "0.1em",
      textTransform: "uppercase", color, opacity: 0.9,
      fontFamily: "var(--font-ui)", marginBottom: "0.5rem", marginTop: "1.4rem",
    }}>{children}</span>
  );
}

const LEGEND = [
  { color: C.kinoko, label: "Characters & places", note: "entity recognition + alias resolution" },
  { color: C.action, label: "Dialogue", note: "speaker attribution per line" },
  { color: "#B68B00", label: "Action beats", note: "who-did-what detection" },
  { color: C.rising, label: "Scene tension", note: "calm · rising · high, per scene" },
];

export function IntelligenceShowcase() {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) setVisible(true); }, { threshold: 0.15 });
    obs.observe(el); return () => obs.disconnect();
  }, []);

  return (
    <section
      className="section-tone-soft section-edge-fade"
      style={{ position: "relative", padding: "7rem clamp(1.25rem, 4vw, 3rem)" }}
    >
      <div ref={ref} style={{ position: "relative", zIndex: 1, maxWidth: 1080, margin: "0 auto" }}>
        <div style={{ textAlign: "center", marginBottom: "3.5rem", maxWidth: 680, marginInline: "auto" }}>
          <span style={{ fontSize: "10px", fontWeight: 600, letterSpacing: "0.3em", textTransform: "uppercase", color: "var(--accent)" }}>
            Story intelligence — not chat
          </span>
          <h2 style={{
            fontFamily: "var(--font-ui)", fontSize: "clamp(1.85rem, 4vw, 2.9rem)",
            fontWeight: 200, color: "var(--text)", marginTop: "0.75rem",
            letterSpacing: "-0.03em", lineHeight: 1.12,
          }}>
            It reads your prose the way an editor would.
          </h2>
          <p style={{
            fontFamily: "var(--font-body)", fontSize: "clamp(0.9rem, 1.5vw, 1.02rem)",
            color: "var(--text-secondary)", margin: "1.1rem auto 0", lineHeight: 1.7,
          }}>
            As you write, a local NLP layer marks who's speaking, what they're
            doing, every name and place, and how the tension moves — live, on the
            page, with no prompts and nothing sent to a server.
          </p>
        </div>

        {/* Editor-frame recreation */}
        <div
          className="glass-card"
          style={{
            maxWidth: 760, margin: "0 auto", overflow: "hidden",
            opacity: visible ? 1 : 0,
            transform: visible ? "translateY(0)" : "translateY(20px)",
            transition: "opacity 0.7s cubic-bezier(0.23,1,0.32,1), transform 0.7s cubic-bezier(0.23,1,0.32,1)",
          }}
        >
          {/* chapter chrome */}
          <div style={{
            display: "flex", alignItems: "center", gap: 8,
            padding: "0.85rem 1.5rem", borderBottom: "1px solid var(--border)",
          }}>
            <span style={{ width: 9, height: 9, borderRadius: "50%", background: "color-mix(in srgb, var(--accent) 70%, transparent)" }} />
            <span style={{ fontSize: "0.72rem", fontWeight: 500, color: "var(--text-tertiary)", letterSpacing: "0.04em" }}>
              Chapter 21 · A Lesson About Surveillance
            </span>
          </div>

          <div style={{
            padding: "clamp(1.5rem, 3vw, 2.5rem)",
            fontFamily: "var(--font-body)",
            fontSize: "clamp(0.95rem, 1.6vw, 1.08rem)",
            lineHeight: 1.95, color: C.narrative,
          }}>
            <SceneLabel color={C.calm}>Reflection</SceneLabel>
            <p style={{ margin: 0 }}>
              <Entity color={C.riven}>Riven</Entity> met them on the candle-maker's roof. He
              was already up when they arrived — <Entity color={C.kinoko}>Kinoko</Entity> and{" "}
              <Entity color={C.kel}>Kel</Entity> climbing the building's back stair in the last
              light of the afternoon. <Action>Riven was standing at the rooftop's edge with his
              coat collar turned up</Action>, looking east toward{" "}
              <Entity color={C.place}>the Middle Ring</Entity> and the transit cables.
            </p>
            <p style={{ margin: "1.4rem 0 0" }}>
              <Speech>"She's staying?"</Speech> he said.
            </p>
            <p style={{ margin: "0.8rem 0 0" }}>
              <Speech color={C.kinoko}>"I asked her,"</Speech>{" "}
              <Entity color={C.kinoko}>Kinoko</Entity> said.
            </p>
            <SceneLabel color={C.rising}>Moment marked</SceneLabel>
            <p style={{ margin: 0 }}>
              <Action>He looked at <Entity color={C.kel}>Kel</Entity> for another moment.</Action>{" "}
              She looked back at him with the focused attention she brought to anything she had
              decided deserved it. <Speech>"All right,"</Speech> he said.
            </p>
          </div>
        </div>

        {/* Legend */}
        <div style={{
          display: "flex", flexWrap: "wrap", justifyContent: "center",
          gap: "0.75rem", marginTop: "2.5rem",
        }}>
          {LEGEND.map((l, i) => (
            <div
              key={l.label}
              className="glass-card"
              style={{
                display: "flex", alignItems: "center", gap: "0.7rem",
                padding: "0.6rem 1rem",
                opacity: visible ? 1 : 0,
                transform: visible ? "translateY(0)" : "translateY(12px)",
                transition: `opacity 0.5s ease ${0.2 + i * 0.08}s, transform 0.5s ease ${0.2 + i * 0.08}s`,
              }}
            >
              <span style={{ width: 10, height: 10, borderRadius: 3, background: l.color, flexShrink: 0 }} />
              <div>
                <div style={{ fontFamily: "var(--font-ui)", fontSize: "0.82rem", fontWeight: 500, color: "var(--text)" }}>{l.label}</div>
                <div style={{ fontFamily: "var(--font-body)", fontSize: "0.72rem", color: "var(--text-tertiary)" }}>{l.note}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
