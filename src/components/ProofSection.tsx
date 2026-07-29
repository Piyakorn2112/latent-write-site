import { useEffect, useRef, useState } from "react";

interface MetricDef {
  value: string;
  unit: string;
  label: string;
  detail: string;
}

const METRICS: MetricDef[] = [
  {
    value: "1",
    unit: "full manuscript",
    label: "Dogfooded end-to-end",
    detail: "Used to draft, review, and assemble a full-length novel through the same pipeline the editor exposes.",
  },
  {
    value: "44",
    unit: "ms",
    label: "Low-mode keystroke",
    detail: "Average analysis cost per chapter in distraction-free mode. Default mode runs at 58 ms.",
  },
  {
    value: "8",
    unit: "subsystems",
    label: "Sharing one state root",
    detail: "Editor · Analysis · World Data · Story Graph · Adaptive · Renderer · Glass · Shell.",
  },
  {
    value: "0",
    unit: "context switches",
    label: "Renderer in-workspace",
    detail: "Claude sessions, slash commands, file tree — without leaving the editor or losing flow.",
  },
];

export function ProofSection() {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) setVisible(true); }, { threshold: 0.15 });
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  return (
    <section
      ref={ref}
      className="section-tone-soft section-edge-fade"
      style={{
        position: "relative",
        padding: "7rem clamp(1.25rem, 4vw, 3rem)",
      }}
    >
      <div style={{ position: "relative", zIndex: 1, maxWidth: 1100, margin: "0 auto" }}>
      <div style={{
        textAlign: "center", marginBottom: "4rem",
        opacity: visible ? 1 : 0,
        transform: visible ? "translateY(0)" : "translateY(20px)",
        transition: "opacity 0.7s cubic-bezier(0.23, 1, 0.32, 1), transform 0.7s cubic-bezier(0.23, 1, 0.32, 1)",
      }}>
        <span style={{
          fontSize: "10px", fontWeight: 500, letterSpacing: "0.3em",
          textTransform: "uppercase", color: "var(--accent)",
        }}>Built in earnest</span>
        <h2 style={{
          fontFamily: "var(--font-ui)",
          fontSize: "clamp(1.75rem, 4vw, 2.75rem)",
          fontWeight: 200, color: "var(--text)",
          marginTop: "0.75rem", letterSpacing: "-0.025em", lineHeight: 1.15,
        }}>
          A working pipeline, not a demo.
        </h2>
        <p style={{
          fontFamily: "var(--font-body)",
          fontSize: "clamp(0.92rem, 1.4vw, 1rem)",
          color: "var(--text-secondary)",
          maxWidth: 600, margin: "1.25rem auto 0", lineHeight: 1.7,
        }}>
          The Renderer framework inside Latent Write is the same one used to
          draft, review, and assemble a full-length novel from start to finish.
          The editor inherits its conventions, its slash commands, and its
          measured response times.
        </p>
      </div>

      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
        gap: "clamp(1rem, 2vw, 1.5rem)",
      }}>
        {METRICS.map((m, i) => (
          <div
            key={m.label}
            className="glass-card"
            style={{
              padding: "clamp(1.5rem, 2.5vw, 2rem)",
              display: "flex",
              flexDirection: "column",
              gap: "0.5rem",
              opacity: visible ? 1 : 0,
              transform: visible ? "translateY(0) scale(1)" : "translateY(20px) scale(0.97)",
              transition: `opacity 0.7s cubic-bezier(0.23, 1, 0.32, 1) ${0.15 + i * 0.08}s, transform 0.7s cubic-bezier(0.23, 1, 0.32, 1) ${0.15 + i * 0.08}s`,
            }}
          >
            <div style={{ display: "flex", alignItems: "baseline", gap: "0.4rem" }}>
              <span style={{
                fontFamily: "var(--font-ui)",
                fontSize: "clamp(2.5rem, 5vw, 3.5rem)",
                fontWeight: 200, color: "var(--text)",
                letterSpacing: "-0.04em", lineHeight: 1,
              }}>{m.value}</span>
              <span style={{
                fontFamily: "var(--font-ui)",
                fontSize: "0.85rem", fontWeight: 500,
                color: "var(--text-tertiary)",
                letterSpacing: "-0.005em",
              }}>{m.unit}</span>
            </div>
            <div style={{
              fontSize: "0.78rem", fontWeight: 500,
              letterSpacing: "0.05em", textTransform: "uppercase",
              color: "var(--accent)",
              marginTop: "0.5rem",
            }}>{m.label}</div>
            <p style={{
              fontFamily: "var(--font-body)",
              fontSize: "0.85rem", lineHeight: 1.65,
              color: "var(--text-secondary)",
              margin: "0.5rem 0 0",
              paddingTop: "0.75rem",
              borderTop: "1px solid var(--border)",
            }}>{m.detail}</p>
          </div>
        ))}
      </div>

      <div style={{
        marginTop: "3rem",
        textAlign: "center",
        opacity: visible ? 1 : 0,
        transition: "opacity 0.8s cubic-bezier(0.23, 1, 0.32, 1) 0.6s",
      }}>
        <p style={{
          fontFamily: "var(--font-body)",
          fontSize: "0.85rem",
          color: "var(--text-tertiary)",
          fontStyle: "italic",
          maxWidth: 520, margin: "0 auto",
          lineHeight: 1.7,
        }}>
          Another manuscript is in progress on the same workspace — the same
          commands, the same files.
        </p>
      </div>
      </div>
    </section>
  );
}
