import { useEffect, useRef, useState } from "react";

/**
 * Recreation of the fullscreen story timeline: character tracks running across
 * the whole novel, lit where each character is present, with a few key event
 * markers. Mirrors the app's static-base + dynamic-detail layered timeline.
 */

const CHAPTERS = 16;

interface Track { name: string; color: string; present: number[]; events?: { at: number; label: string }[]; }
const TRACKS: Track[] = [
  { name: "Kinoko", color: "#1071D8", present: [0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15], events: [{ at: 0, label: "Arrives" }, { at: 11, label: "Turn" }] },
  { name: "Riven",  color: "#A828B8", present: [2,3,7,8,9,10,11,12,13,15], events: [{ at: 7, label: "Recruits" }] },
  { name: "Kel",    color: "#4F45D8", present: [5,6,9,10,11,12,13,14,15] },
  { name: "Vey",    color: "#00A1AB", present: [0,1,2,3,4,8,9], events: [{ at: 8, label: "Betrayal" }] },
  { name: "Anwen",  color: "#2EA84A", present: [4,5,6,12,13,14] },
];

export function TimelineShowcase() {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) setVisible(true); }, { threshold: 0.2 });
    obs.observe(el); return () => obs.disconnect();
  }, []);

  return (
    <section style={{ maxWidth: 1100, margin: "0 auto", padding: "7rem clamp(1.25rem, 4vw, 3rem)" }}>
      <div style={{ textAlign: "center", marginBottom: "3.5rem", maxWidth: 680, marginInline: "auto" }}>
        <span style={{ fontSize: "10px", fontWeight: 600, letterSpacing: "0.3em", textTransform: "uppercase", color: "var(--accent)" }}>
          Story timeline
        </span>
        <h2 style={{
          fontFamily: "var(--font-ui)", fontSize: "clamp(1.85rem, 4vw, 2.9rem)",
          fontWeight: 200, color: "var(--text)", marginTop: "0.75rem", letterSpacing: "-0.03em", lineHeight: 1.12,
        }}>
          See who appears, when — across the whole novel.
        </h2>
        <p style={{
          fontFamily: "var(--font-body)", fontSize: "clamp(0.9rem, 1.5vw, 1.02rem)",
          color: "var(--text-secondary)", margin: "1.1rem auto 0", lineHeight: 1.7,
        }}>
          A fullscreen map built from the story graph: character presence,
          collision-safe event markers, and a layered render that stays smooth
          at full-length-novel scale.
        </p>
      </div>

      <div
        ref={ref}
        className="glass-card"
        style={{ padding: "clamp(1.25rem, 3vw, 2rem)", overflowX: "auto" }}
      >
        <div style={{ minWidth: 520 }}>
          {/* chapter axis */}
          <div style={{ display: "flex", marginLeft: 72, marginBottom: "0.6rem" }}>
            {Array.from({ length: CHAPTERS }).map((_, i) => (
              <div key={i} style={{ flex: 1, textAlign: "center", fontSize: "0.6rem", color: "var(--text-tertiary)", fontVariantNumeric: "tabular-nums" }}>
                {i % 2 === 0 ? i + 1 : ""}
              </div>
            ))}
          </div>

          {TRACKS.map((t, ti) => (
            <div key={t.name} style={{ display: "flex", alignItems: "center", height: 34 }}>
              <div style={{ width: 72, flexShrink: 0, display: "flex", alignItems: "center", gap: "0.5rem" }}>
                <span style={{ width: 8, height: 8, borderRadius: "50%", background: t.color, flexShrink: 0 }} />
                <span style={{ fontFamily: "var(--font-ui)", fontSize: "0.76rem", color: "var(--text)" }}>{t.name}</span>
              </div>
              <div style={{ position: "relative", flex: 1, height: "100%" }}>
                {/* base lane */}
                <div style={{ position: "absolute", top: "50%", left: 0, right: 0, height: 2, background: "var(--border)", transform: "translateY(-50%)" }} />
                {/* present segment line */}
                <div style={{
                  position: "absolute", top: "50%", transform: "translateY(-50%)",
                  left: `${(Math.min(...t.present) / (CHAPTERS - 1)) * 100}%`,
                  right: `${(1 - Math.max(...t.present) / (CHAPTERS - 1)) * 100}%`,
                  height: 2, background: `color-mix(in srgb, ${t.color} 45%, transparent)`,
                  opacity: visible ? 1 : 0, transition: `opacity 0.6s ease ${0.1 + ti * 0.08}s`,
                }} />
                {/* presence dots */}
                {t.present.map((ch) => (
                  <span key={ch} style={{
                    position: "absolute", top: "50%",
                    left: `${(ch / (CHAPTERS - 1)) * 100}%`,
                    width: 7, height: 7, borderRadius: "50%", background: t.color,
                    transform: "translate(-50%, -50%)",
                    opacity: visible ? 1 : 0,
                    transition: `opacity 0.4s ease ${0.15 + ti * 0.06 + ch * 0.015}s`,
                  }} />
                ))}
                {/* event markers */}
                {t.events?.map((ev) => (
                  <span key={ev.label} style={{
                    position: "absolute", top: "50%",
                    left: `${(ev.at / (CHAPTERS - 1)) * 100}%`,
                    transform: "translate(-50%, -50%)",
                    opacity: visible ? 1 : 0, transition: `opacity 0.5s ease ${0.4 + ti * 0.05}s`,
                  }}>
                    <span style={{ display: "block", width: 12, height: 12, borderRadius: "50%", background: t.color, boxShadow: `0 0 0 3px color-mix(in srgb, ${t.color} 22%, transparent)` }} />
                    <span style={{
                      position: "absolute", top: -18, left: "50%", transform: "translateX(-50%)",
                      whiteSpace: "nowrap", fontSize: "0.6rem", fontWeight: 600, color: t.color,
                      fontFamily: "var(--font-ui)", letterSpacing: "0.02em",
                    }}>{ev.label}</span>
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
