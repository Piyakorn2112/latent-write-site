import { useEffect, useRef, useState } from "react";
import { Check, Lock, WifiOff, KeyRound, HardDrive } from "lucide-react";

/**
 * Free vs Pro. The model is deliberately local-first: a one-time purchase code
 * unlocks Pro on the machine — no account, no subscription, no backend. Pro
 * features stay visible but subtly locked.
 */

const FREE = [
  "Full offline editor & live highlights",
  "Auto intelligence mode",
  "World data, story graph & timeline",
  "Adaptive annotation learning",
  "Use imported community tools",
  "PDF & text export",
];

const PRO = [
  "Manual intelligence modes (Fast / Balanced / High)",
  "Deeper, full-depth chapter analysis",
  "Claude renderer & agentic pipeline",
  "Create, share & import custom tools",
  "Priority analysis on idle pre-scan",
];

const TENETS = [
  { icon: WifiOff,   label: "Works offline", note: "No network required, ever" },
  { icon: HardDrive, label: "Local-first",   note: "Your manuscript never leaves the machine" },
  { icon: KeyRound,  label: "One-time code", note: "No account, no subscription" },
];

export function PricingSection() {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) setVisible(true); }, { threshold: 0.15 });
    obs.observe(el); return () => obs.disconnect();
  }, []);

  const EASE = "cubic-bezier(0.23, 1, 0.32, 1)";

  return (
    <section
      className="section-tone-soft section-edge-fade"
      style={{ position: "relative", padding: "7rem clamp(1.25rem, 4vw, 3rem)" }}
    >
      <div ref={ref} style={{ position: "relative", zIndex: 1, maxWidth: 980, margin: "0 auto" }}>
        <div style={{ textAlign: "center", marginBottom: "3rem", maxWidth: 660, marginInline: "auto" }}>
          <span style={{ fontSize: "10px", fontWeight: 600, letterSpacing: "0.3em", textTransform: "uppercase", color: "var(--accent)" }}>
            Yours to keep
          </span>
          <h2 style={{
            fontFamily: "var(--font-ui)", fontSize: "clamp(1.85rem, 4vw, 2.9rem)",
            fontWeight: 200, color: "var(--text)", marginTop: "0.75rem", letterSpacing: "-0.03em", lineHeight: 1.12,
          }}>
            Free to write. Pro to automate.
          </h2>
          <p style={{
            fontFamily: "var(--font-body)", fontSize: "clamp(0.9rem, 1.5vw, 1.02rem)",
            color: "var(--text-secondary)", margin: "1.1rem auto 0", lineHeight: 1.7,
          }}>
            The whole writing experience is free and fully offline. A one-time
            purchase code unlocks Pro on your machine — no account, no
            subscription, nothing in the cloud.
          </p>
        </div>

        {/* tenets strip */}
        <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "0.75rem", marginBottom: "2.75rem" }}>
          {TENETS.map((t, i) => (
            <div key={t.label} className="glass-pill" style={{
              display: "flex", alignItems: "center", gap: "0.6rem", padding: "0.55rem 1.1rem",
              opacity: visible ? 1 : 0, transform: visible ? "translateY(0)" : "translateY(10px)",
              transition: `opacity 0.5s ${EASE} ${0.1 + i * 0.08}s, transform 0.5s ${EASE} ${0.1 + i * 0.08}s`,
            }}>
              <t.icon size={15} style={{ color: "var(--accent)" }} />
              <span style={{ fontFamily: "var(--font-ui)", fontSize: "0.8rem", fontWeight: 500, color: "var(--text)" }}>{t.label}</span>
              <span style={{ fontFamily: "var(--font-body)", fontSize: "0.74rem", color: "var(--text-tertiary)" }}>· {t.note}</span>
            </div>
          ))}
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: "clamp(1rem, 2.5vw, 1.5rem)", alignItems: "stretch" }}>
          {/* Free */}
          <div className="glass-card" style={{
            padding: "clamp(1.5rem, 3vw, 2rem)", display: "flex", flexDirection: "column",
            opacity: visible ? 1 : 0, transform: visible ? "translateY(0)" : "translateY(18px)",
            transition: `opacity 0.6s ${EASE} 0.15s, transform 0.6s ${EASE} 0.15s`,
          }}>
            <div style={{ fontFamily: "var(--font-ui)", fontSize: "0.85rem", fontWeight: 600, letterSpacing: "0.06em", textTransform: "uppercase", color: "var(--text-secondary)" }}>Free</div>
            <div style={{ fontFamily: "var(--font-ui)", fontSize: "2.4rem", fontWeight: 200, color: "var(--text)", letterSpacing: "-0.03em", marginTop: "0.4rem" }}>$0</div>
            <div style={{ fontFamily: "var(--font-body)", fontSize: "0.82rem", color: "var(--text-tertiary)", marginBottom: "1.5rem" }}>The complete writing system</div>
            <ul style={{ listStyle: "none", display: "flex", flexDirection: "column", gap: "0.7rem", margin: 0, padding: 0 }}>
              {FREE.map((f) => (
                <li key={f} style={{ display: "flex", gap: "0.6rem", alignItems: "flex-start" }}>
                  <Check size={16} style={{ color: "var(--accent)", flexShrink: 0, marginTop: "0.15em" }} />
                  <span style={{ fontFamily: "var(--font-body)", fontSize: "0.88rem", lineHeight: 1.5, color: "var(--text-secondary)" }}>{f}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Pro */}
          <div className="glass-card" style={{
            padding: "clamp(1.5rem, 3vw, 2rem)", display: "flex", flexDirection: "column",
            position: "relative", overflow: "hidden",
            boxShadow: "var(--shadow-glass), var(--glow-inner)",
            opacity: visible ? 1 : 0, transform: visible ? "translateY(0)" : "translateY(18px)",
            transition: `opacity 0.6s ${EASE} 0.25s, transform 0.6s ${EASE} 0.25s`,
          }}>
            {/* subtle palette wash so Pro feels elevated, not loud */}
            <div style={{ position: "absolute", inset: 0, background: "var(--grad-primary)", opacity: 0.06, pointerEvents: "none" }} />
            <div style={{ position: "relative", display: "flex", alignItems: "center", gap: "0.6rem" }}>
              <span style={{ fontFamily: "var(--font-ui)", fontSize: "0.85rem", fontWeight: 600, letterSpacing: "0.06em", textTransform: "uppercase", color: "var(--accent)" }}>Pro</span>
              <span style={{ fontFamily: "var(--font-body)", fontSize: "0.7rem", color: "var(--text-tertiary)" }}>· one-time unlock</span>
            </div>
            <div style={{ position: "relative", fontFamily: "var(--font-ui)", fontSize: "2.4rem", fontWeight: 200, color: "var(--text)", letterSpacing: "-0.03em", marginTop: "0.4rem" }}>
              Buy once
            </div>
            <div style={{ position: "relative", fontFamily: "var(--font-body)", fontSize: "0.82rem", color: "var(--text-tertiary)", marginBottom: "1.5rem" }}>Unlocks on this machine — keep it forever</div>
            <ul style={{ position: "relative", listStyle: "none", display: "flex", flexDirection: "column", gap: "0.7rem", margin: 0, padding: 0 }}>
              {PRO.map((f) => (
                <li key={f} style={{ display: "flex", gap: "0.6rem", alignItems: "flex-start" }}>
                  <Lock size={14} style={{ color: "var(--accent-violet)", flexShrink: 0, marginTop: "0.2em", opacity: 0.8 }} />
                  <span style={{ fontFamily: "var(--font-body)", fontSize: "0.88rem", lineHeight: 1.5, color: "var(--text-secondary)" }}>{f}</span>
                </li>
              ))}
            </ul>
            <p style={{ position: "relative", fontFamily: "var(--font-body)", fontSize: "0.74rem", color: "var(--text-tertiary)", marginTop: "1.25rem", paddingTop: "1rem", borderTop: "1px solid var(--border)", lineHeight: 1.6 }}>
              Pro features stay visible in the app, gently locked — so you always
              see what's there without it interrupting the writing.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
