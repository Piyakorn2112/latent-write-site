import { useEffect, useRef, useState } from "react";
import { Download, ArrowRight, BookOpen } from "lucide-react";

export function CTASection() {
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
        maxWidth: 1100, margin: "0 auto",
        padding: "6rem clamp(1.25rem, 4vw, 3rem)",
        textAlign: "center",
        opacity: visible ? 1 : 0,
        transform: visible ? "translateY(0)" : "translateY(24px)",
        transition: "opacity 0.6s cubic-bezier(0.23, 1, 0.32, 1), transform 0.6s cubic-bezier(0.23, 1, 0.32, 1)",
      }}
    >
      <span style={{
        fontSize: "10px", fontWeight: 500, letterSpacing: "0.3em",
        textTransform: "uppercase", color: "var(--accent)",
      }}>The editor for the rest of the novel</span>
      <h2 style={{
        fontFamily: "var(--font-ui)",
        fontSize: "clamp(2rem, 4.5vw, 3rem)",
        fontWeight: 200, color: "var(--text)",
        letterSpacing: "-0.03em", lineHeight: 1.1,
        marginTop: "0.75rem", marginBottom: "1.25rem",
      }}>
        Open it. Start chapter one.
        <span style={{ display: "block", color: "var(--text-tertiary)", fontWeight: 200 }}>
          The rest is held for you.
        </span>
      </h2>
      <p style={{
        fontFamily: "var(--font-body)",
        fontSize: "clamp(0.95rem, 1.5vw, 1.05rem)",
        color: "var(--text-secondary)",
        maxWidth: 540, margin: "0 auto 2.75rem", lineHeight: 1.7,
      }}>
        Free. Local-first. macOS desktop. Bring your own Claude CLI for the
        Renderer workspace. Everything else runs on your machine.
      </p>

      <div style={{ display: "flex", gap: "0.75rem", justifyContent: "center", flexWrap: "wrap", marginBottom: "2rem" }}>
        <a
          href="https://github.com/Piyakorn2112/latent-write"
          target="_blank" rel="noopener noreferrer"
          className="glass-pill"
          style={{
            display: "inline-flex", alignItems: "center", gap: "0.5rem",
            padding: "0.85rem 1.85rem", fontSize: "0.95rem", fontWeight: 500,
            background: "var(--accent)", color: "#fff",
            textDecoration: "none",
            transition: "transform 0.15s ease, box-shadow 0.2s ease",
          }}
          onMouseDown={e => (e.currentTarget.style.transform = "scale(0.96)")}
          onMouseUp={e => (e.currentTarget.style.transform = "scale(1)")}
          onMouseLeave={e => (e.currentTarget.style.transform = "scale(1)")}
        >
          <Download size={16} />
          Download for macOS
          <ArrowRight size={14} />
        </a>

        <a
          href="https://rendererframework.com"
          target="_blank" rel="noopener noreferrer"
          className="glass-pill"
          style={{
            display: "inline-flex", alignItems: "center", gap: "0.5rem",
            padding: "0.85rem 1.85rem", fontSize: "0.95rem", fontWeight: 500,
            textDecoration: "none", color: "var(--text)",
            transition: "transform 0.15s ease, box-shadow 0.2s ease",
          }}
          onMouseDown={e => (e.currentTarget.style.transform = "scale(0.96)")}
          onMouseUp={e => (e.currentTarget.style.transform = "scale(1)")}
          onMouseLeave={e => (e.currentTarget.style.transform = "scale(1)")}
        >
          <BookOpen size={16} />
          Read the Renderer manual
          <ArrowRight size={14} />
        </a>
      </div>

      <div style={{
        display: "flex", justifyContent: "center", gap: "2rem", flexWrap: "wrap",
        fontSize: "0.78rem", color: "var(--text-tertiary)",
        fontFamily: "var(--font-ui)", letterSpacing: "0.02em",
      }}>
        <span>· Open source</span>
        <span>· No telemetry</span>
        <span>· Files stay on your disk</span>
      </div>
    </section>
  );
}
