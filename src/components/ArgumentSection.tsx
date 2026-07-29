import { useEffect, useRef, useState } from "react";
import { PenLine, Brain, Workflow } from "lucide-react";

interface ArgumentBlockProps {
  icon: React.ReactNode;
  label: string;
  title: string;
  body: string;
  delay: number;
}

function ArgumentBlock({ icon, label, title, body, delay }: ArgumentBlockProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) setVisible(true); }, { threshold: 0.2 });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className="glass-card"
      style={{
        padding: "clamp(1.5rem, 3vw, 2rem)", flex: "1 1 300px",
        opacity: visible ? 1 : 0,
        transform: visible ? "translateY(0) scale(1)" : "translateY(24px) scale(0.96)",
        transition: `opacity 0.65s cubic-bezier(0.23, 1, 0.32, 1) ${delay}s, transform 0.65s cubic-bezier(0.23, 1, 0.32, 1) ${delay}s`,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "1rem" }}>
        <div style={{ width: 32, height: 32, borderRadius: "var(--btn-radius)", background: "rgba(10,132,255,0.08)", display: "flex", alignItems: "center", justifyContent: "center", color: "var(--accent)" }}>
          {icon}
        </div>
        <span style={{ fontSize: "10px", fontWeight: 500, letterSpacing: "0.3em", textTransform: "uppercase", color: "var(--text-tertiary)" }}>{label}</span>
      </div>
      <h3 style={{ fontFamily: "var(--font-ui)", fontSize: "clamp(1rem, 2vw, 1.15rem)", fontWeight: 500, color: "var(--text)", marginBottom: "0.75rem", lineHeight: 1.3, letterSpacing: "-0.01em" }}>{title}</h3>
      <p style={{ fontFamily: "var(--font-body)", fontSize: "clamp(0.875rem, 1.5vw, 0.95rem)", lineHeight: 1.75, color: "var(--text-secondary)" }}>{body}</p>
    </div>
  );
}

export function ArgumentSection() {
  return (
    <section style={{ maxWidth: 1100, margin: "0 auto", padding: "6rem clamp(1.25rem, 4vw, 3rem)" }}>
      <div style={{ textAlign: "center", marginBottom: "3.5rem" }}>
        <span style={{ fontSize: "10px", fontWeight: 500, letterSpacing: "0.3em", textTransform: "uppercase", color: "var(--accent)" }}>The shape of the tool</span>
        <h2 style={{ fontFamily: "var(--font-ui)", fontSize: "clamp(1.75rem, 4vw, 2.75rem)", fontWeight: 200, color: "var(--text)", marginTop: "0.75rem", letterSpacing: "-0.025em", lineHeight: 1.15 }}>
          A writing surface, an analyst, and a production pipeline.
          <span style={{ display: "block", color: "var(--text-tertiary)", fontWeight: 200 }}>One window.</span>
        </h2>
      </div>
      <div style={{ display: "flex", gap: "clamp(1rem, 2vw, 1.5rem)", flexWrap: "wrap" }}>
        <ArgumentBlock
          icon={<PenLine size={16} />}
          label="The surface"
          title="A page that quietly watches itself."
          body="Type. The text stays clean. In the background, eight subsystems are reading along — naming characters, tracking who spoke, watching for scenes that drift. The highlight layer paints the active paragraph live; everything else settles in 44–58 ms."
          delay={0.1}
        />
        <ArgumentBlock
          icon={<Brain size={16} />}
          label="The memory"
          title="Your novel, remembered."
          body="World-data extraction finds every character, place, and faction. The story graph maps how chapters connect. Adaptive annotation learns from a single correction. The editor's understanding of your novel deepens with each chapter you write."
          delay={0.25}
        />
        <ArgumentBlock
          icon={<Workflow size={16} />}
          label="The pipeline"
          title="Renderer, sitting next to the page."
          body="The full Renderer framework lives inside the workspace. Claude sessions, slash commands, the project file tree. Draft, review, assemble — without leaving the editor or losing context."
          delay={0.4}
        />
      </div>
    </section>
  );
}
