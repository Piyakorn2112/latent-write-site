import { useEffect, useRef, useState } from "react";

const TECH = [
  { name: "React 19", detail: "UI framework" },
  { name: "TypeScript", detail: "Type-safe codebase" },
  { name: "Vite", detail: "Build tooling" },
  { name: "Electron", detail: "Desktop runtime" },
  { name: "Web Workers", detail: "Off-thread analysis" },
  { name: "SVG Filters", detail: "Liquid glass" },
  { name: "Canvas 2D", detail: "Timeline rendering" },
  { name: "Claude CLI", detail: "AI integration" },
];

export function TechSection() {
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
        maxWidth: 800, margin: "0 auto",
        padding: "4rem clamp(1.25rem, 4vw, 3rem)",
        opacity: visible ? 1 : 0,
        transform: visible ? "translateY(0)" : "translateY(16px)",
        transition: "opacity 0.6s cubic-bezier(0.23, 1, 0.32, 1), transform 0.6s cubic-bezier(0.23, 1, 0.32, 1)",
      }}
    >
      <div style={{ textAlign: "center", marginBottom: "2rem" }}>
        <span style={{ fontSize: "10px", fontWeight: 500, letterSpacing: "0.3em", textTransform: "uppercase", color: "var(--accent)" }}>Built with</span>
      </div>
      <div style={{
        display: "flex", flexWrap: "wrap", justifyContent: "center",
        gap: "clamp(0.5rem, 1vw, 0.75rem)",
      }}>
        {TECH.map((t, i) => (
          <div
            key={t.name}
            className="glass-pill"
            style={{
              display: "flex", alignItems: "center", gap: 8,
              padding: "8px 16px",
              opacity: visible ? 1 : 0,
              transform: visible ? "translateY(0)" : "translateY(8px)",
              transition: `opacity 0.5s cubic-bezier(0.23, 1, 0.32, 1) ${0.05 * i}s, transform 0.5s cubic-bezier(0.23, 1, 0.32, 1) ${0.05 * i}s`,
            }}
          >
            <span style={{ fontSize: "0.82rem", fontWeight: 500, color: "var(--text)" }}>{t.name}</span>
            <span style={{ fontSize: "0.72rem", color: "var(--text-tertiary)" }}>{t.detail}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
