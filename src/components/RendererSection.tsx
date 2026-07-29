import { useEffect, useRef, useState } from "react";
import { BookOpen, FileText, MessageSquare, Zap } from "lucide-react";
import { fbm } from "../perlin";
import { ProBadge } from "./ProBadge";

const RENDERER_AMBER = "#ff9c00";

const GREY_BASE: [number, number, number] = [150, 150, 150];
const ACCENT_LIGHT: [number, number, number] = [237, 186, 109];
const ACCENT: [number, number, number] = [255, 156, 0];
const ACCENT_SAT: [number, number, number] = [255, 113, 0];

const GREY_THRESHOLD = 0.18;
const COLOR_LIGHT_END = 0.35;
const COLOR_MID_END = 0.52;
const BASE_ALPHA = 0.28;
const COLOR_ALPHA_MIN = 0.45;
const COLOR_ALPHA_GAIN = 0.55;
const EDGE_FADE_RADIUS = 0.50;
const ANIMATION_SPEED = 0.004;
const NOISE_SCALE_X = 0.25;
const NOISE_SCALE_Y = 0.25;
const QUANTIZE_STEPS = 4;

type C3 = readonly [number, number, number];
function mix(a: C3, b: C3, t: number): [number, number, number] {
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
}

const TEXT_WALL_WORDS = `She woke on a floor she didn't know. The ceiling was old plaster, water-stained in the shape of a coastline. The room smelled of damp stone and something mineral and sweet that she had no category for. Light through the high window was grey and morning. She had been lying on her side with her arm under her head, and when she lifted it her arm was numb. She stood. The numbness resolved. She walked to the door. The spare room had been empty since the spring. Ifian asked to use the table in the third week of autumn. Not to sleep in, he had the room above the flour-shed, the corner room where you could hear the wood settling through the floor in cold nights. What he wanted was a place to write that could be left between sessions without needing to be cleared. Her hand was warm. The wall remembered. Nothing else did. She hated this. She was magnificent at it. Filed under unknown, kept. He did not ask the next question. Her hands moved before the calculation finished. Asking. Two women separated by centuries touch the same buried thing. Neither knows what the other is. The connection between them will not be named.`.split(/\s+/);

function getLines(): string[] {
  const lines: string[] = [];
  const perLine = 12;
  for (let i = 0; i < TEXT_WALL_WORDS.length; i += perLine)
    lines.push(TEXT_WALL_WORDS.slice(i, i + perLine).join(" "));
  while (lines.length < 20) lines.push(...lines.slice(0, 20 - lines.length));
  return lines;
}

function TextWallCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef(0);
  const tRef = useRef(0);
  const linesRef = useRef(getLines());

  useEffect(() => {
    const canvas = canvasRef.current!;
    const container = containerRef.current!;
    const ctx = canvas.getContext("2d")!;
    let running = true;

    function frame() {
      if (!running) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (w === 0 || h === 0) { rafRef.current = requestAnimationFrame(frame); return; }

      const cw = Math.round(w * dpr);
      const ch = Math.round(h * dpr);
      if (canvas.width !== cw || canvas.height !== ch) {
        canvas.width = cw;
        canvas.height = ch;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      const time = tRef.current;
      const lines = linesRef.current;
      const fontSize = Math.max(10, Math.min(14, w * 0.011));
      const lineH = fontSize * 2.2;
      ctx.font = `700 ${fontSize}px Georgia, "Times New Roman", serif`;
      ctx.textBaseline = "top";

      const totalH = lines.length * lineH;
      const y0 = (h - totalH) / 2;
      const centerX = w / 2;
      const centerY = h / 2;
      const maxR = Math.max(w, h) * EDGE_FADE_RADIUS;

      for (let i = 0; i < lines.length; i++) {
        const y = y0 + i * lineH;
        const line = lines[i];
        const lineW = ctx.measureText(line).width;
        const copies = Math.ceil(w / (lineW + 60)) + 1;

        for (let copy = 0; copy < copies; copy++) {
          const baseX = copy * (lineW + 60) - 30;
          const words = line.split(" ");
          let x = baseX;
          const spW = ctx.measureText(" ").width;

          for (let j = 0; j < words.length; j++) {
            const word = words[j];
            const ww = ctx.measureText(word).width;
            const mx = x + ww / 2;
            const my = y + fontSize / 2;

            const nRaw = (fbm(mx / (w * NOISE_SCALE_X) + time * 0.18, my / (h * NOISE_SCALE_Y) + time * 0.09, 4, 2.2, 0.5) + 1) * 0.5;
            const n = Math.floor(nRaw * QUANTIZE_STEPS) / QUANTIZE_STEPS;

            let c: [number, number, number];
            if (n < GREY_THRESHOLD) c = [...GREY_BASE];
            else if (n < COLOR_LIGHT_END) c = mix(GREY_BASE, ACCENT_LIGHT, (n - GREY_THRESHOLD) / (COLOR_LIGHT_END - GREY_THRESHOLD));
            else if (n < COLOR_MID_END) c = mix(ACCENT_LIGHT, ACCENT, (n - COLOR_LIGHT_END) / (COLOR_MID_END - COLOR_LIGHT_END));
            else c = mix(ACCENT, ACCENT_SAT, Math.min(1, (n - COLOR_MID_END) / (1 - COLOR_MID_END)));

            const dx = mx - centerX;
            const dy = my - centerY;
            const dist = Math.sqrt(dx * dx + dy * dy);
            const edgeFade = Math.max(0, 1 - (dist / maxR) * (dist / maxR));

            const colorStrength = n > GREY_THRESHOLD
              ? COLOR_ALPHA_MIN + (n - GREY_THRESHOLD) * COLOR_ALPHA_GAIN
              : BASE_ALPHA;
            const a = Math.max(0, Math.min(1, edgeFade * colorStrength));

            ctx.fillStyle = `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a.toFixed(3)})`;
            ctx.fillText(word, x, y);
            x += ww + spW;
          }
        }
      }

      tRef.current += ANIMATION_SPEED;
      rafRef.current = requestAnimationFrame(frame);
    }

    rafRef.current = requestAnimationFrame(frame);
    return () => { running = false; cancelAnimationFrame(rafRef.current); };
  }, []);

  return (
    <div ref={containerRef} style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
      <canvas
        ref={canvasRef}
        style={{ position: "absolute", top: 0, left: 0, width: "100%", height: "100%", pointerEvents: "none" }}
      />
    </div>
  );
}

export function RendererSection() {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) setVisible(true); }, { threshold: 0.1 });
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  return (
    <section style={{
      position: "relative",
      maxWidth: 1100, margin: "0 auto",
      padding: "6rem clamp(1.25rem, 4vw, 3rem)",
      overflow: "hidden",
    }}>
      <div style={{ position: "absolute", inset: 0, top: "-4rem", overflow: "hidden", filter: "blur(1.2px)", pointerEvents: "none" }}>
        <TextWallCanvas />
      </div>

      {/* Vignette over text wall */}
      <div style={{
        position: "absolute", inset: 0,
        background: "radial-gradient(ellipse at center, transparent 15%, var(--bg) 70%)",
        pointerEvents: "none",
      }} />

      <div style={{ position: "relative", zIndex: 1 }}>
        <div style={{ textAlign: "center", marginBottom: "3rem" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "0.75rem", marginBottom: "0.75rem" }}>
            <img
              src="/renderer-logo.svg"
              alt="Renderer"
              style={{
                height: 22, width: "auto",
                filter: "var(--renderer-logo-filter, none)",
              }}
            />
          </div>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
            <span style={{
              fontSize: "10px", fontWeight: 500, letterSpacing: "0.3em",
              textTransform: "uppercase", color: RENDERER_AMBER,
            }}>Integration</span>
            <ProBadge />
          </div>
          <h2 style={{
            fontFamily: "var(--font-ui)",
            fontSize: "clamp(1.5rem, 3.5vw, 2.25rem)",
            fontWeight: 200, color: "var(--text)",
            marginTop: "0.5rem", letterSpacing: "-0.02em", lineHeight: 1.2,
          }}>
            Renderer lives inside the editor.
          </h2>
          <p style={{
            fontFamily: "var(--font-body)",
            fontSize: "clamp(0.8rem, 1.3vw, 0.9rem)",
            color: "var(--text-tertiary)",
            marginTop: "0.75rem", maxWidth: 560, margin: "0.75rem auto 0",
          }}>
            The same long-form drafting pipeline — integrated as a first-class
            workspace inside Latent Write.
          </p>
        </div>

        <div
          ref={ref}
          style={{
            display: "flex",
            gap: "clamp(1rem, 2vw, 1.5rem)",
            flexWrap: "wrap",
            opacity: visible ? 1 : 0,
            transform: visible ? "translateY(0)" : "translateY(24px)",
            transition: "opacity 0.65s cubic-bezier(0.23, 1, 0.32, 1), transform 0.65s cubic-bezier(0.23, 1, 0.32, 1)",
          }}
        >
          {/* Workspace preview mock */}
          <div
            className="glass-card"
            style={{
              flex: "1 1 380px",
              padding: "clamp(1.25rem, 2vw, 1.75rem)",
              minHeight: 320,
              display: "flex", flexDirection: "column",
            }}
          >
            <div style={{
              display: "flex", alignItems: "center", gap: 8,
              marginBottom: "1rem", paddingBottom: "0.75rem",
              borderBottom: "1px solid var(--border)",
            }}>
              <img
                src="/renderer-logo.svg"
                alt=""
                style={{ height: 12, width: "auto", filter: "var(--renderer-logo-filter, none)", opacity: 0.6 }}
              />
              <div style={{
                fontSize: "0.7rem", fontWeight: 600, letterSpacing: "0.06em",
                textTransform: "uppercase", color: RENDERER_AMBER,
              }}>Workspace</div>
              <div style={{ flex: 1 }} />
              <span style={{
                fontSize: "0.65rem", padding: "2px 8px",
                borderRadius: 9999, background: `${RENDERER_AMBER}18`,
                color: RENDERER_AMBER, fontWeight: 500,
              }}>opus-4</span>
              <div style={{ width: 6, height: 6, borderRadius: "50%", background: "#10b981" }} />
            </div>

            <div style={{ display: "flex", gap: "1rem", flex: 1, minHeight: 0 }}>
              <div style={{ width: 140, flexShrink: 0 }}>
                {["NOVEL_CONFIG.md", "NAMING_REF.md", "STORY_PRIMARY.txt", "anchors/", "drafts/", "scene-bank/"].map((f, i) => (
                  <div key={f} style={{
                    fontSize: "0.7rem", padding: "4px 8px", borderRadius: 6,
                    color: i === 4 ? "var(--text)" : "var(--text-tertiary)",
                    background: i === 4 ? `${RENDERER_AMBER}10` : "transparent",
                    marginBottom: 2, fontFamily: "var(--font-ui)",
                    whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis",
                  }}>{f}</div>
                ))}
              </div>
              <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: "0.75rem" }}>
                <div style={{
                  fontSize: "0.68rem", color: "var(--text-tertiary)",
                  fontFamily: "var(--font-ui)", letterSpacing: "0.02em",
                }}>drafts/ch030_v2.txt</div>
                <div style={{
                  flex: 1, borderRadius: 9, background: "rgba(128,128,128,0.04)",
                  padding: "0.75rem",
                  fontFamily: "var(--font-body)", fontSize: "0.75rem",
                  lineHeight: 1.7, color: "var(--text-secondary)", overflow: "hidden",
                }}>
                  The spare room had been empty since the spring. Ifian asked to
                  use the table in the third week of autumn. Not to sleep in — he
                  had the room above the flour-shed — but a place to write that
                  could be left between sessions without needing to be cleared...
                </div>
                <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                  {["/draft", "/review", "/assemble", "/scan"].map(cmd => (
                    <span key={cmd} style={{
                      fontSize: "0.65rem", padding: "3px 8px",
                      borderRadius: 9999, border: `1px solid ${RENDERER_AMBER}30`,
                      color: RENDERER_AMBER, fontFamily: "var(--font-ui)",
                    }}>{cmd}</span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Feature list */}
          <div style={{ flex: "1 1 280px", display: "flex", flexDirection: "column", gap: "clamp(0.75rem, 1.5vw, 1rem)" }}>
            {[
              { icon: MessageSquare, title: "Claude Sessions", body: "Project-backed persistent sessions with streaming responses. Thinking, tool use, and file-change lanes rendered in real time." },
              { icon: FileText, title: "File Tree & Preview", body: "Browse and preview every project file — drafts, anchors, context packets, scan reports — without leaving the editor." },
              { icon: BookOpen, title: "Slash Commands", body: "/draft, /review, /assemble, /scan, and more. The full Renderer pipeline exposed as conversational commands." },
              { icon: Zap, title: "File Change Events", body: "When Claude writes or modifies a file, the workspace refreshes automatically. File-tree updates are narrow and project-scoped." },
            ].map((item, i) => {
              const ItemIcon = item.icon;
              return (
                <div key={item.title} className="glass-card" style={{
                  padding: "clamp(1rem, 1.5vw, 1.25rem)",
                  opacity: visible ? 1 : 0,
                  transform: visible ? "translateY(0)" : "translateY(12px)",
                  transition: `opacity 0.5s cubic-bezier(0.23, 1, 0.32, 1) ${0.15 + i * 0.1}s, transform 0.5s cubic-bezier(0.23, 1, 0.32, 1) ${0.15 + i * 0.1}s`,
                }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: "0.4rem" }}>
                    <ItemIcon size={14} style={{ color: RENDERER_AMBER }} />
                    <h4 style={{ fontFamily: "var(--font-ui)", fontSize: "0.88rem", fontWeight: 500, color: "var(--text)", margin: 0 }}>{item.title}</h4>
                  </div>
                  <p style={{ fontFamily: "var(--font-body)", fontSize: "0.82rem", lineHeight: 1.65, color: "var(--text-secondary)", margin: 0 }}>{item.body}</p>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <style>{`
        @media (prefers-color-scheme: dark) {
          :root { --renderer-logo-filter: invert(1); }
        }
      `}</style>
    </section>
  );
}
