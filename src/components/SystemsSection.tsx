import { useEffect, useRef, useState } from "react";
import {
  Folder, FileText, FileCode, FileJson, Braces, Terminal,
  MessageSquare, LayoutGrid, PanelRight, Layers, Highlighter,
  Cpu, ShieldCheck, CornerDownRight, FolderTree,
} from "lucide-react";
import { ProBadge } from "./ProBadge";

// ── Working-directory tree ──────────────────────────────────────────
interface TreeRow {
  depth: number;
  name: string;
  kind: "dir" | "file" | "root";
  note?: string;
  star?: boolean;     // highlight (the tools branch)
}

const TREE: TreeRow[] = [
  { depth: 0, name: "my-novel/", kind: "root", note: "Claude's working directory" },
  { depth: 1, name: "NOVEL_CONFIGURATION.md", kind: "file" },
  { depth: 1, name: "STORY_PRIMARY.txt",      kind: "file" },
  { depth: 1, name: "NAMING_REFERENCE.md",    kind: "file" },
  { depth: 1, name: "drafts/",       kind: "dir" },
  { depth: 1, name: "canon/",        kind: "dir" },
  { depth: 1, name: "anchors/",      kind: "dir" },
  { depth: 1, name: "scene-bank/",   kind: "dir" },
  { depth: 1, name: "novel-writing-system/", kind: "dir", note: "the Renderer protocol" },
  { depth: 1, name: "tools/",        kind: "dir", note: "your custom tools", star: true },
  { depth: 2, name: "pacing-meter/", kind: "dir", star: true },
  { depth: 3, name: "tool.json",     kind: "file", star: true },
  { depth: 3, name: "prompt.md",     kind: "file", star: true },
  { depth: 3, name: "logic.ts",      kind: "file", star: true },
  { depth: 3, name: "widget.tsx",    kind: "file", star: true },
  { depth: 1, name: ".renderer/",    kind: "dir", note: "editor state" },
];

function fileIcon(name: string, kind: TreeRow["kind"]) {
  if (kind === "dir" || kind === "root") return Folder;
  if (name.endsWith(".json")) return FileJson;
  if (name.endsWith(".ts") || name.endsWith(".tsx")) return FileCode;
  return FileText;
}

// ── Surfaces a tool can mount to ────────────────────────────────────
const SURFACES = [
  { icon: MessageSquare, label: "Chat command", detail: "a /slash command in the renderer chat" },
  { icon: LayoutGrid,    label: "Widget",       detail: "a live card in the analysis panel" },
  { icon: PanelRight,    label: "Sidebar",      detail: "a dedicated sidebar panel" },
  { icon: Layers,        label: "Overlay",      detail: "a fullscreen overlay view" },
  { icon: Highlighter,   label: "Highlight",    detail: "inline marks in the editor" },
];

// ── Manifest (rendered as faux-syntax-highlighted JSON) ─────────────
type Tok = [string, "key" | "str" | "num" | "bool" | "punc"];
const MANIFEST: Tok[][] = [
  [["{", "punc"]],
  [["  \"name\"", "key"], [": ", "punc"], ["\"pacing-meter\"", "str"], [",", "punc"]],
  [["  \"command\"", "key"], [": ", "punc"], ["\"/pacing\"", "str"], [",", "punc"]],
  [["  \"surfaces\"", "key"], [": ", "punc"], ["[\"widget\", \"chat\"]", "str"], [",", "punc"]],
  [["  \"inputs\"", "key"], [": ", "punc"], ["{ \"chapter\": ", "punc"], ["\"current\"", "str"], [", \"analysis\": ", "punc"], ["true", "bool"], [" },", "punc"]],
  [["  \"outputs\"", "key"], [": ", "punc"], ["{ \"widget\": ", "punc"], ["true", "bool"], [", \"highlights\": ", "punc"], ["true", "bool"], [" },", "punc"]],
  [["  \"requiresClaude\"", "key"], [": ", "punc"], ["false", "bool"]],
  [["}", "punc"]],
];
const TOK_COLOR: Record<Tok[1], string> = {
  key:  "var(--accent-light)",
  str:  "var(--c-pink)",
  num:  "var(--c-ice)",
  bool: "var(--accent-violet)",
  punc: "var(--text-tertiary)",
};

function useReveal() {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) setVisible(true); }, { threshold: 0.12 });
    obs.observe(el);
    return () => obs.disconnect();
  }, []);
  return { ref, visible };
}

const EASE = "cubic-bezier(0.23, 1, 0.32, 1)";

export function SystemsSection() {
  const { ref, visible } = useReveal();

  return (
    <section
      className="section-edge-fade"
      style={{ position: "relative", maxWidth: 1140, margin: "0 auto", padding: "6.5rem clamp(1.25rem, 4vw, 3rem)" }}
    >
      {/* Header */}
      <div style={{ textAlign: "center", marginBottom: "3.5rem", maxWidth: 720, marginInline: "auto" }}>
        <span style={{ fontSize: "10px", fontWeight: 600, letterSpacing: "0.3em", textTransform: "uppercase", color: "var(--accent)" }}>
          Architecture
        </span>
        <h2 style={{
          fontFamily: "var(--font-ui)", fontSize: "clamp(1.85rem, 4vw, 2.9rem)",
          fontWeight: 200, color: "var(--text)", marginTop: "0.75rem",
          letterSpacing: "-0.03em", lineHeight: 1.12,
        }}>
          Your novel is a folder.
          <span style={{ display: "block", color: "var(--text-tertiary)", fontWeight: 300 }}>
            The editor works inside it.
          </span>
        </h2>
        <p style={{
          fontFamily: "var(--font-body)", fontSize: "clamp(0.9rem, 1.5vw, 1.02rem)",
          color: "var(--text-secondary)", margin: "1.1rem auto 0", lineHeight: 1.7,
        }}>
          No database, no opaque project format. A Latent Write project is a plain
          directory on disk — drafts, canon, configuration, the Renderer protocol,
          and your own tools, all as files. Claude runs <em>in that directory</em>,
          so the assistant edits the same files you do.
        </p>
      </div>

      <div ref={ref}>
        {/* ── Working directory: tree + principles ──────────────── */}
        <div className="arch-grid">
          {/* File tree */}
          <div
            className="glass-card arch-tree"
            style={{
              padding: "1.1rem 1.25rem 1.25rem",
              opacity: visible ? 1 : 0,
              transform: visible ? "translateY(0)" : "translateY(18px)",
              transition: `opacity 0.7s ${EASE}, transform 0.7s ${EASE}`,
            }}
          >
            <div style={{
              display: "flex", alignItems: "center", gap: "0.5rem",
              paddingBottom: "0.85rem", marginBottom: "0.6rem",
              borderBottom: "1px solid var(--border)",
            }}>
              <FolderTree size={15} style={{ color: "var(--accent)" }} />
              <span style={{ fontSize: "0.72rem", fontWeight: 600, letterSpacing: "0.04em", color: "var(--text-secondary)", textTransform: "uppercase" }}>
                Project directory
              </span>
            </div>

            <div style={{ fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace", fontSize: "0.78rem", lineHeight: 1.05 }}>
              {TREE.map((row, i) => {
                const Icon = fileIcon(row.name, row.kind);
                const isRoot = row.kind === "root";
                return (
                  <div
                    key={row.name}
                    style={{
                      display: "flex", alignItems: "center", gap: "0.5rem",
                      padding: "0.32rem 0.5rem",
                      marginLeft: `${row.depth * 1.05}rem`,
                      borderRadius: 8,
                      background: row.star ? "rgba(140,100,240,0.08)" : "transparent",
                      opacity: visible ? 1 : 0,
                      transform: visible ? "translateX(0)" : "translateX(-8px)",
                      transition: `opacity 0.5s ${EASE} ${0.15 + i * 0.03}s, transform 0.5s ${EASE} ${0.15 + i * 0.03}s`,
                    }}
                  >
                    <Icon
                      size={14}
                      style={{
                        flexShrink: 0,
                        color: row.kind === "dir" || isRoot
                          ? (row.star ? "var(--accent-violet)" : "var(--accent)")
                          : "var(--text-tertiary)",
                      }}
                    />
                    <span style={{
                      color: isRoot ? "var(--text)" : row.star ? "var(--text)" : "var(--text-secondary)",
                      fontWeight: isRoot ? 600 : 400,
                    }}>{row.name}</span>
                    {row.note && (
                      <span style={{
                        marginLeft: "auto", paddingLeft: "0.75rem",
                        fontSize: "0.66rem", fontStyle: "italic",
                        color: isRoot ? "var(--accent)" : "var(--text-tertiary)",
                        whiteSpace: "nowrap", fontFamily: "var(--font-body)",
                      }}>{row.note}</span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Principles */}
          <div className="arch-principles">
            {[
              {
                icon: FileText, title: "Just files",
                body: "Drafts, canon, anchors, configuration — everything is plain text and markdown you can read, diff, and version-control yourself.",
              },
              {
                icon: Terminal, title: "Claude runs in the folder",
                body: "Slash commands launch a Claude session with the project as its cwd. /draft, /review, /assemble operate on the real files, in place.",
              },
              {
                icon: ShieldCheck, title: "Sandboxed to the directory",
                body: "File reads, writes, and shell redirections are checked against the project root. Nothing the assistant does escapes the folder.",
              },
            ].map((p, i) => (
              <div
                key={p.title}
                style={{
                  display: "flex", gap: "0.9rem", alignItems: "flex-start",
                  padding: "0.25rem 0",
                  opacity: visible ? 1 : 0,
                  transform: visible ? "translateY(0)" : "translateY(14px)",
                  transition: `opacity 0.6s ${EASE} ${0.25 + i * 0.1}s, transform 0.6s ${EASE} ${0.25 + i * 0.1}s`,
                }}
              >
                <div style={{
                  flexShrink: 0, width: 38, height: 38, borderRadius: 11,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  background: "rgba(94,127,255,0.1)",
                  border: "1px solid var(--border)",
                }}>
                  <p.icon size={17} style={{ color: "var(--accent)" }} />
                </div>
                <div>
                  <h3 style={{ fontFamily: "var(--font-ui)", fontSize: "1rem", fontWeight: 500, color: "var(--text)", margin: "0.25rem 0 0.35rem" }}>{p.title}</h3>
                  <p style={{ fontFamily: "var(--font-body)", fontSize: "0.88rem", lineHeight: 1.65, color: "var(--text-secondary)", margin: 0 }}>{p.body}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ── Divider ──────────────────────────────────────────── */}
        <div style={{ display: "flex", alignItems: "center", gap: "1rem", margin: "4.5rem auto 2.5rem", maxWidth: 560 }}>
          <span style={{ flex: 1, height: 1, background: "linear-gradient(90deg, transparent, var(--border))" }} />
          <span style={{ fontSize: "0.7rem", fontWeight: 600, letterSpacing: "0.22em", textTransform: "uppercase", color: "var(--text-tertiary)", whiteSpace: "nowrap" }}>
            Custom tools
          </span>
          <span style={{ flex: 1, height: 1, background: "linear-gradient(90deg, var(--border), transparent)" }} />
        </div>

        <div style={{ textAlign: "center", maxWidth: 640, margin: "0 auto 2.5rem" }}>
          <div style={{ marginBottom: "0.6rem" }}><ProBadge /></div>
          <h3 style={{ fontFamily: "var(--font-ui)", fontSize: "clamp(1.4rem, 3vw, 2rem)", fontWeight: 200, color: "var(--text)", letterSpacing: "-0.025em", lineHeight: 1.2 }}>
            Drop a folder in <code style={{ fontFamily: "ui-monospace, monospace", fontSize: "0.85em", color: "var(--accent-violet)", background: "rgba(140,100,240,0.1)", padding: "0.1em 0.4em", borderRadius: 6 }}>tools/</code> — it becomes part of the app.
          </h3>
          <p style={{ fontFamily: "var(--font-body)", fontSize: "clamp(0.88rem, 1.4vw, 0.98rem)", color: "var(--text-secondary)", margin: "1rem auto 0", lineHeight: 1.7 }}>
            One manifest declares what a tool does and where it appears. On project
            open, the editor discovers it, validates it, and wires it into the
            surfaces you asked for.
          </p>
        </div>

        {/* ── Manifest + surfaces ──────────────────────────────── */}
        <div className="arch-grid arch-grid--tools">
          {/* Manifest code card */}
          <div
            className="glass-card"
            style={{
              padding: "1.1rem 1.25rem 1.3rem",
              opacity: visible ? 1 : 0,
              transform: visible ? "translateY(0)" : "translateY(18px)",
              transition: `opacity 0.7s ${EASE} 0.1s, transform 0.7s ${EASE} 0.1s`,
            }}
          >
            <div style={{
              display: "flex", alignItems: "center", gap: "0.5rem",
              paddingBottom: "0.85rem", marginBottom: "0.85rem",
              borderBottom: "1px solid var(--border)",
            }}>
              <Braces size={15} style={{ color: "var(--accent-violet)" }} />
              <span style={{ fontFamily: "ui-monospace, monospace", fontSize: "0.74rem", fontWeight: 500, color: "var(--text-secondary)" }}>
                tools/pacing-meter/tool.json
              </span>
            </div>
            <pre style={{ margin: 0, fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace", fontSize: "0.78rem", lineHeight: 1.7, overflowX: "auto" }}>
              {MANIFEST.map((line, li) => (
                <div key={li}>
                  {line.length === 0 ? " " : line.map(([txt, kind], ti) => (
                    <span key={ti} style={{ color: TOK_COLOR[kind] }}>{txt}</span>
                  ))}
                </div>
              ))}
            </pre>
          </div>

          {/* Surfaces */}
          <div style={{ display: "flex", flexDirection: "column", gap: "0.6rem" }}>
            <p style={{ fontFamily: "var(--font-body)", fontSize: "0.82rem", color: "var(--text-tertiary)", margin: "0 0 0.2rem", lineHeight: 1.5 }}>
              The same tool can surface anywhere:
            </p>
            {SURFACES.map((s, i) => (
              <div
                key={s.label}
                className="glass-card arch-surface"
                style={{
                  display: "flex", alignItems: "center", gap: "0.8rem",
                  padding: "0.7rem 0.95rem",
                  opacity: visible ? 1 : 0,
                  transform: visible ? "translateX(0)" : "translateX(12px)",
                  transition: `opacity 0.5s ${EASE} ${0.25 + i * 0.07}s, transform 0.5s ${EASE} ${0.25 + i * 0.07}s`,
                }}
              >
                <div style={{
                  flexShrink: 0, width: 30, height: 30, borderRadius: 9,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  background: "rgba(94,127,255,0.12)",
                }}>
                  <s.icon size={15} style={{ color: "var(--accent)" }} />
                </div>
                <span style={{ fontFamily: "var(--font-ui)", fontSize: "0.85rem", fontWeight: 500, color: "var(--text)", flexShrink: 0 }}>{s.label}</span>
                <span style={{ fontFamily: "var(--font-body)", fontSize: "0.78rem", color: "var(--text-tertiary)", marginLeft: "auto", textAlign: "right", lineHeight: 1.3 }}>{s.detail}</span>
              </div>
            ))}
          </div>
        </div>

        {/* ── Two execution modes ──────────────────────────────── */}
        <div className="arch-modes">
          {[
            {
              icon: FileText, tag: "prompt.md", title: "Prompt template",
              body: <>Write a markdown prompt with placeholders like <Mono>{"{{chapter_content}}"}</Mono>, <Mono>{"{{story_primary}}"}</Mono>, or <Mono>{"{{file:canon/world.md}}"}</Mono>. Latent Write resolves them against your project and runs the prompt in a Claude session inside the folder.</>,
            },
            {
              icon: Cpu, tag: "logic.ts", title: "Local logic",
              body: <>Ship a TypeScript module that's compiled and run in-app over the chapter text, live analysis, world data, and project files. It returns a summary, widget data, or editor highlights — and can <CornerDownRight size={12} style={{ display: "inline", verticalAlign: "middle", color: "var(--accent-violet)" }} /> chain into Claude when it needs more.</>,
            },
          ].map((m, i) => (
            <div
              key={m.title}
              className="glass-card"
              style={{
                padding: "1.5rem 1.6rem",
                opacity: visible ? 1 : 0,
                transform: visible ? "translateY(0)" : "translateY(16px)",
                transition: `opacity 0.6s ${EASE} ${0.3 + i * 0.12}s, transform 0.6s ${EASE} ${0.3 + i * 0.12}s`,
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: "0.7rem", marginBottom: "0.8rem" }}>
                <div style={{
                  width: 36, height: 36, borderRadius: 10,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  background: "rgba(140,100,240,0.1)",
                  border: "1px solid var(--border)",
                }}>
                  <m.icon size={16} style={{ color: "var(--accent-violet)" }} />
                </div>
                <div>
                  <code style={{ fontFamily: "ui-monospace, monospace", fontSize: "0.72rem", color: "var(--accent-light)" }}>{m.tag}</code>
                  <h4 style={{ fontFamily: "var(--font-ui)", fontSize: "1.02rem", fontWeight: 500, color: "var(--text)", margin: "0.1rem 0 0" }}>{m.title}</h4>
                </div>
              </div>
              <p style={{ fontFamily: "var(--font-body)", fontSize: "0.88rem", lineHeight: 1.7, color: "var(--text-secondary)", margin: 0 }}>{m.body}</p>
            </div>
          ))}
        </div>

        {/* Closing note on subsystems */}
        <p style={{
          fontFamily: "var(--font-body)", fontSize: "0.85rem", fontStyle: "italic",
          color: "var(--text-tertiary)", textAlign: "center",
          maxWidth: 660, margin: "3rem auto 0", lineHeight: 1.7,
          opacity: visible ? 1 : 0, transition: `opacity 0.8s ${EASE} 0.6s`,
        }}>
          Underneath, eight subsystems share one state root — editor, analysis,
          world data, story graph, adaptive learning, Renderer, and Glass — but
          everything they read and write is just files in your directory.
        </p>
      </div>

      <style>{`
        .arch-grid {
          display: grid;
          grid-template-columns: 1.05fr 0.95fr;
          gap: clamp(1.5rem, 4vw, 3rem);
          align-items: start;
        }
        .arch-grid--tools { align-items: stretch; }
        .arch-principles {
          display: flex;
          flex-direction: column;
          justify-content: center;
          gap: 1.5rem;
        }
        .arch-modes {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: clamp(1rem, 2.5vw, 1.5rem);
          margin-top: clamp(1rem, 2.5vw, 1.5rem);
        }
        .arch-surface { transition: box-shadow 0.2s ease, transform 0.5s ${EASE}, opacity 0.5s ${EASE}; }
        @media (max-width: 820px) {
          .arch-grid, .arch-modes { grid-template-columns: 1fr; }
          .arch-tree { order: -1; }
        }
      `}</style>
    </section>
  );
}

function Mono({ children }: { children: React.ReactNode }) {
  return (
    <code style={{
      fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
      fontSize: "0.82em", color: "var(--accent-light)",
      background: "rgba(94,127,255,0.1)", padding: "0.08em 0.35em", borderRadius: 5,
    }}>{children}</code>
  );
}
