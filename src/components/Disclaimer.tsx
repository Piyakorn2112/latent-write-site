import { useEffect, useRef, useState } from "react";

const ITEMS = [
  "Local-first by design — no account, no subscription, no telemetry. Your manuscript and its analysis stay on your machine and the editor never phones home.",
  "The core is story analysis, not an AI chat assistant. The optional Claude renderer is a separate, Pro-gated workflow you opt into.",
  "macOS only for now. Windows and Linux are on the list, but not built.",
  "Analysis is heuristic — fast and useful, not authoritative. Treat speech attribution and entity classification as a first pass, not a final answer.",
  "The Renderer workspace needs Claude CLI installed locally and an API key you supply. The editor itself runs without it.",
  "World-data extraction gets better as your manuscript grows. Early chapters give it less to work with.",
  "Glass surfaces use backdrop-filter. Beautiful on M-series Macs, heavier on older Intel hardware — toggleable in preferences.",
];

export function Disclaimer() {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) setVisible(true); }, { threshold: 0.2 });
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  return (
    <section
      ref={ref}
      style={{
        maxWidth: 720, margin: "0 auto",
        padding: "3rem clamp(1.25rem, 4vw, 3rem)",
        opacity: visible ? 1 : 0,
        transition: "opacity 0.6s cubic-bezier(0.23, 1, 0.32, 1)",
      }}
    >
      <div style={{
        width: "3rem", height: 1,
        background: "linear-gradient(90deg, transparent, var(--border), transparent)",
        margin: "0 auto 2rem",
      }} />

      <div style={{ textAlign: "center", marginBottom: "1.75rem" }}>
        <span style={{ fontSize: "9px", fontWeight: 500, letterSpacing: "0.3em", textTransform: "uppercase", color: "var(--text-tertiary)" }}>
          Honest about the edges
        </span>
        <p style={{
          fontFamily: "var(--font-body)",
          fontSize: "0.85rem",
          color: "var(--text-secondary)",
          marginTop: "0.75rem", fontStyle: "italic",
        }}>
          Things the editor doesn't do — and is open about not doing.
        </p>
      </div>

      <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
        {ITEMS.map(item => (
          <li
            key={item}
            style={{
              fontFamily: "var(--font-body)", fontSize: "0.8rem",
              lineHeight: 1.75, color: "var(--text-tertiary)",
              paddingLeft: "1rem", position: "relative", marginBottom: "0.5rem",
            }}
          >
            <span style={{ position: "absolute", left: 0, color: "var(--border)" }}>—</span>
            {item}
          </li>
        ))}
      </ul>
    </section>
  );
}
