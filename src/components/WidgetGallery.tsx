import { useEffect, useRef, useState } from "react";

/**
 * Recreations of the live analysis widgets that sit in the editor's side panel:
 * tension arc, prose profile, continuity flags, and cast presence. Styled to
 * read as the app's widget cards while adapting to the site's light/dark theme.
 */

function useReveal(threshold = 0.15) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) setVisible(true); }, { threshold });
    obs.observe(el); return () => obs.disconnect();
  }, [threshold]);
  return { ref, visible };
}

const EASE = "cubic-bezier(0.23, 1, 0.32, 1)";

function WidgetCard({
  title, hint, children, delay, visible,
}: { title: string; hint?: string; children: React.ReactNode; delay: number; visible: boolean }) {
  return (
    <div
      className="glass-card"
      style={{
        padding: "1.1rem 1.25rem 1.3rem",
        display: "flex", flexDirection: "column",
        opacity: visible ? 1 : 0,
        transform: visible ? "translateY(0)" : "translateY(18px)",
        transition: `opacity 0.6s ${EASE} ${delay}s, transform 0.6s ${EASE} ${delay}s`,
      }}
    >
      <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", marginBottom: "1rem" }}>
        <span style={{ fontSize: "0.66rem", fontWeight: 600, letterSpacing: "0.14em", textTransform: "uppercase", color: "var(--text-secondary)" }}>{title}</span>
        {hint && <span style={{ fontSize: "0.66rem", color: "var(--text-tertiary)", fontFamily: "var(--font-body)" }}>{hint}</span>}
      </div>
      {children}
    </div>
  );
}

// ── Tension arc — sparkline of per-scene tension ────────────────────
function TensionArc() {
  const pts = [0.25, 0.32, 0.28, 0.45, 0.4, 0.6, 0.55, 0.78, 0.7, 0.92, 0.66, 0.84];
  const W = 240, H = 70, pad = 4;
  const path = pts.map((v, i) => {
    const x = pad + (i / (pts.length - 1)) * (W - pad * 2);
    const y = H - pad - v * (H - pad * 2);
    return `${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`;
  }).join(" ");
  const peak = pts.indexOf(Math.max(...pts));
  const px = pad + (peak / (pts.length - 1)) * (W - pad * 2);
  const py = H - pad - pts[peak] * (H - pad * 2);
  return (
    <>
      <svg viewBox={`0 0 ${W} ${H}`} style={{ width: "100%", height: "auto", display: "block" }}>
        <defs>
          <linearGradient id="tArc" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="var(--accent)" />
            <stop offset="65%" stopColor="var(--accent-violet)" />
            <stop offset="100%" stopColor="#DC7B19" />
          </linearGradient>
        </defs>
        <path d={`${path} L${W - pad},${H - pad} L${pad},${H - pad} Z`} fill="url(#tArc)" opacity="0.1" />
        <path d={path} fill="none" stroke="url(#tArc)" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
        <circle cx={px} cy={py} r="3.2" fill="#DC7B19" />
      </svg>
      <div style={{ display: "flex", justifyContent: "space-between", marginTop: "0.6rem", fontSize: "0.68rem", color: "var(--text-tertiary)", fontFamily: "var(--font-body)" }}>
        <span>Opening</span><span style={{ color: "#DC7B19" }}>Climax · sc.10</span><span>Close</span>
      </div>
    </>
  );
}

// ── Prose profile — mini ring gauges ────────────────────────────────
function Ring({ value, label, sub, color }: { value: number; label: string; sub: string; color: string }) {
  const r = 20, c = 2 * Math.PI * r;
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "0.4rem" }}>
      <svg viewBox="0 0 52 52" style={{ width: 52, height: 52 }}>
        <circle cx="26" cy="26" r={r} fill="none" stroke="var(--border)" strokeWidth="4" />
        <circle cx="26" cy="26" r={r} fill="none" stroke={color} strokeWidth="4" strokeLinecap="round"
          strokeDasharray={c} strokeDashoffset={c * (1 - value)} transform="rotate(-90 26 26)" />
        <text x="26" y="30" textAnchor="middle" fontSize="13" fontWeight="600" fill="var(--text)" fontFamily="var(--font-ui)">{Math.round(value * 100)}</text>
      </svg>
      <div style={{ textAlign: "center" }}>
        <div style={{ fontSize: "0.72rem", fontWeight: 500, color: "var(--text)" }}>{label}</div>
        <div style={{ fontSize: "0.64rem", color: "var(--text-tertiary)", fontFamily: "var(--font-body)" }}>{sub}</div>
      </div>
    </div>
  );
}

// ── Continuity flags ────────────────────────────────────────────────
const FLAGS = [
  { sev: "#D6363B", text: "“Kel” introduced before her name is given (ch.19)" },
  { sev: "#DC7B19", text: "Eye colour differs from ch.6 description" },
  { sev: "#2EA84A", text: "Timeline consistent across 3 chapters" },
];

// ── Cast presence ───────────────────────────────────────────────────
const CAST = [
  { name: "Kinoko", color: "#1071D8", w: 0.95 },
  { name: "Riven",  color: "#A828B8", w: 0.62 },
  { name: "Kel",    color: "#4F45D8", w: 0.48 },
  { name: "Vey",    color: "#00A1AB", w: 0.2 },
];

export function WidgetGallery() {
  const { ref, visible } = useReveal();
  return (
    <section style={{ maxWidth: 1100, margin: "0 auto", padding: "7rem clamp(1.25rem, 4vw, 3rem)" }}>
      <div style={{ textAlign: "center", marginBottom: "3.5rem", maxWidth: 680, marginInline: "auto" }}>
        <span style={{ fontSize: "10px", fontWeight: 600, letterSpacing: "0.3em", textTransform: "uppercase", color: "var(--accent)" }}>
          The analysis panel
        </span>
        <h2 style={{
          fontFamily: "var(--font-ui)", fontSize: "clamp(1.85rem, 4vw, 2.9rem)",
          fontWeight: 200, color: "var(--text)", marginTop: "0.75rem", letterSpacing: "-0.03em", lineHeight: 1.12,
        }}>
          Structure, pacing, and continuity — at a glance.
        </h2>
        <p style={{
          fontFamily: "var(--font-body)", fontSize: "clamp(0.9rem, 1.5vw, 1.02rem)",
          color: "var(--text-secondary)", margin: "1.1rem auto 0", lineHeight: 1.7,
        }}>
          Live widgets compute from the same local analysis driving the
          highlights — recomputed as you type, never leaving your machine.
        </p>
      </div>

      <div ref={ref} style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: "clamp(1rem, 2vw, 1.5rem)" }}>
        <WidgetCard title="Tension arc" hint="12 scenes" delay={0.05} visible={visible}>
          <TensionArc />
        </WidgetCard>

        <WidgetCard title="Prose profile" hint="this chapter" delay={0.13} visible={visible}>
          <div style={{ display: "flex", justifyContent: "space-around", paddingTop: "0.25rem" }}>
            <Ring value={0.98} label="POV" sub="3rd · close" color="var(--accent)" />
            <Ring value={0.41} label="Dialogue" sub="of words" color="#DC7B19" />
            <Ring value={0.86} label="Past tense" sub="consistent" color="var(--accent-violet)" />
          </div>
        </WidgetCard>

        <WidgetCard title="Continuity" hint="hand-off" delay={0.21} visible={visible}>
          <div style={{ display: "flex", flexDirection: "column", gap: "0.7rem" }}>
            {FLAGS.map((f) => (
              <div key={f.text} style={{ display: "flex", alignItems: "flex-start", gap: "0.6rem" }}>
                <span style={{ width: 7, height: 7, borderRadius: "50%", background: f.sev, marginTop: "0.4em", flexShrink: 0 }} />
                <span style={{ fontFamily: "var(--font-body)", fontSize: "0.8rem", lineHeight: 1.5, color: "var(--text-secondary)" }}>{f.text}</span>
              </div>
            ))}
          </div>
        </WidgetCard>

        <WidgetCard title="Cast presence" hint="by line count" delay={0.29} visible={visible}>
          <div style={{ display: "flex", flexDirection: "column", gap: "0.65rem" }}>
            {CAST.map((c) => (
              <div key={c.name} style={{ display: "flex", alignItems: "center", gap: "0.65rem" }}>
                <span style={{ width: 8, height: 8, borderRadius: "50%", background: c.color, flexShrink: 0 }} />
                <span style={{ fontFamily: "var(--font-ui)", fontSize: "0.78rem", color: "var(--text)", width: 52, flexShrink: 0 }}>{c.name}</span>
                <span style={{ flex: 1, height: 5, borderRadius: 3, background: "var(--border)", overflow: "hidden" }}>
                  <span style={{
                    display: "block", height: "100%", borderRadius: 3, background: c.color,
                    width: visible ? `${c.w * 100}%` : "0%", transition: `width 0.9s ${EASE} 0.4s`,
                  }} />
                </span>
              </div>
            ))}
          </div>
        </WidgetCard>
      </div>
    </section>
  );
}
