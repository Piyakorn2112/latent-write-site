import { useEffect, useRef, useState } from "react";
import {
  Eye, Gauge, Users, Clock, Wand2, FileOutput,
} from "lucide-react";
import { ProBadge } from "./ProBadge";

interface FeatureRowDef {
  icon: React.ElementType;
  label: string;
  title: string;
  body: string;
  metric: { value: string; unit: string; detail: string };
  align: "left" | "right";
  pro?: boolean;
}

const FEATURES: FeatureRowDef[] = [
  {
    icon: Eye,
    label: "Highlight layer",
    title: "Two rendering paths, sharing one page.",
    body: "The paragraph under your caret runs a live resolver — entity names update as you type. Everything else uses the settled analysis snapshot. The page never blinks, the highlight never lags.",
    metric: { value: "Live + snapshot", unit: "dual path", detail: "Active paragraph live · settled chapters cached" },
    align: "left",
  },
  {
    icon: Gauge,
    label: "Three intelligence modes",
    title: "Choose how hard the editor is thinking.",
    body: "Low mode keeps every keystroke under fifty milliseconds for distraction-free flow. Default adds moderate inference. High runs full-depth detection with adjacent-chapter pre-analysis on idle. (Auto picks for you on the free tier; manual selection is a Pro option.)",
    metric: { value: "44 / 58 / 215", unit: "ms · low / default / high", detail: "Measured across sampled chapters" },
    align: "right",
    pro: true,
  },
  {
    icon: Users,
    label: "World data",
    title: "Every name, place, and faction — surfaced.",
    body: "A full-manuscript scan extracts every title-case entity, scores context, resolves aliases, and buckets them into characters, places, factions, and other. Manual edits feed the highlighter and timeline directly.",
    metric: { value: "Whole novel", unit: "scan", detail: "Heuristic + optional semantic assist in Electron" },
    align: "left",
  },
  {
    icon: Clock,
    label: "Story timeline",
    title: "A fullscreen map of who appears, when.",
    body: "Character tracks across every chapter. Collision-safe event boxes. A static base layer plus a dynamic detail layer cached by visible chapter window — built to stay smooth at full-length-novel scale.",
    metric: { value: "Full-novel", unit: "scale", detail: "Static + dynamic layers, viewport-cached" },
    align: "right",
  },
  {
    icon: Wand2,
    label: "Adaptive annotation",
    title: "Correct it once. It remembers next time.",
    body: "When you fix a speaker attribution, the system logs the prediction trace, builds a bias model, and feeds it back into future inference. Your feedback becomes training data for your specific manuscript.",
    metric: { value: "1 correction", unit: "→ persistent bias", detail: "Per-novel adaptive context" },
    align: "left",
  },
  {
    icon: FileOutput,
    label: "Export & review",
    title: "Print-ready PDF. Remote prose review.",
    body: "Export chapters or the full novel with print-tuned typography. Legacy Renderer review runs against a remote evaluation model and surfaces flags directly in the analysis panel.",
    metric: { value: "PDF + review", unit: "out of the box", detail: "Electron save dialog or browser print" },
    align: "right",
  },
];

function FeatureRow({ row, index }: { row: FeatureRowDef; index: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const Icon = row.icon;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) setVisible(true); }, { threshold: 0.2 });
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  const isLeft = row.align === "left";

  return (
    <div
      ref={ref}
      style={{
        display: "flex",
        flexDirection: isLeft ? "row" : "row-reverse",
        gap: "clamp(1.5rem, 3vw, 3rem)",
        alignItems: "center",
        marginBottom: index === FEATURES.length - 1 ? 0 : "clamp(3rem, 6vw, 5rem)",
        opacity: visible ? 1 : 0,
        transform: visible ? "translateY(0)" : "translateY(24px)",
        transition: "opacity 0.7s cubic-bezier(0.23, 1, 0.32, 1), transform 0.7s cubic-bezier(0.23, 1, 0.32, 1)",
        flexWrap: "wrap",
      }}
    >
      {/* Copy */}
      <div style={{ flex: "1 1 320px", maxWidth: 480 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: "1rem" }}>
          <div style={{
            width: 28, height: 28, borderRadius: "50%",
            background: "rgba(10,132,255,0.08)",
            display: "flex", alignItems: "center", justifyContent: "center",
          }}>
            <Icon size={14} style={{ color: "var(--accent)" }} />
          </div>
          <span style={{
            fontSize: "10px", fontWeight: 500, letterSpacing: "0.3em",
            textTransform: "uppercase", color: "var(--text-tertiary)",
          }}>{row.label}</span>
          {row.pro && <ProBadge style={{ marginLeft: 2 }} />}
        </div>
        <h3 style={{
          fontFamily: "var(--font-ui)",
          fontSize: "clamp(1.15rem, 2.2vw, 1.5rem)",
          fontWeight: 300, color: "var(--text)",
          letterSpacing: "-0.02em", lineHeight: 1.25,
          marginBottom: "1rem",
        }}>{row.title}</h3>
        <p style={{
          fontFamily: "var(--font-body)",
          fontSize: "clamp(0.92rem, 1.4vw, 1rem)",
          lineHeight: 1.75, color: "var(--text-secondary)",
        }}>{row.body}</p>
      </div>

      {/* Metric card */}
      <div
        className="glass-card"
        style={{
          flex: "1 1 280px",
          maxWidth: 380,
          padding: "clamp(1.5rem, 2.5vw, 2rem)",
          display: "flex",
          flexDirection: "column",
          gap: "0.75rem",
        }}
      >
        <div style={{
          fontFamily: "var(--font-ui)",
          fontSize: "clamp(1.75rem, 3.5vw, 2.25rem)",
          fontWeight: 200, color: "var(--text)",
          letterSpacing: "-0.03em", lineHeight: 1,
        }}>{row.metric.value}</div>
        <div style={{
          fontSize: "0.75rem", fontWeight: 500,
          letterSpacing: "0.05em", textTransform: "uppercase",
          color: "var(--accent)",
        }}>{row.metric.unit}</div>
        <div style={{
          fontSize: "0.82rem", lineHeight: 1.6,
          color: "var(--text-tertiary)", fontFamily: "var(--font-body)",
          paddingTop: "0.75rem", borderTop: "1px solid var(--border)",
          marginTop: "0.5rem",
        }}>{row.metric.detail}</div>
      </div>
    </div>
  );
}

export function FeaturesSection() {
  return (
    <section style={{ maxWidth: 1100, margin: "0 auto", padding: "7rem clamp(1.25rem, 4vw, 3rem)" }}>
      <div style={{ textAlign: "center", marginBottom: "5rem" }}>
        <span style={{ fontSize: "10px", fontWeight: 500, letterSpacing: "0.3em", textTransform: "uppercase", color: "var(--accent)" }}>Capabilities</span>
        <h2 style={{ fontFamily: "var(--font-ui)", fontSize: "clamp(1.75rem, 4vw, 2.75rem)", fontWeight: 200, color: "var(--text)", marginTop: "0.75rem", letterSpacing: "-0.025em", lineHeight: 1.15 }}>
          Six things the editor does
          <span style={{ display: "block", color: "var(--text-tertiary)", fontWeight: 200 }}>while you keep writing.</span>
        </h2>
      </div>
      {FEATURES.map((row, i) => (
        <FeatureRow key={row.label} row={row} index={i} />
      ))}
    </section>
  );
}
