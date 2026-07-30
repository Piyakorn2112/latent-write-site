import { Surface, Text, Badge, Divider } from "@stephantechlab/ui";
import {
  Folder,
  FileText,
  FileCode,
  FileJson,
  Braces,
  Terminal,
  MessageSquare,
  LayoutGrid,
  PanelRight,
  Layers,
  Highlighter,
  Cpu,
  ShieldCheck,
  FolderTree,
} from "lucide-react";
import { useReveal, stagger } from "../lib/useReveal";

/* ─────────────────────────────────────────────────────────────────────────
   Architecture — a novel is a folder, and the editor works inside it.

   The claim here is verifiable by the reader, which is rare on a product page:
   there is no project format to trust, so the tree below is the whole story.
   The tools/ branch is the only tinted row, because it is the one thing on the
   page a reader can add themselves.
   ───────────────────────────────────────────────────────────────────────── */

interface Row {
  depth: number;
  name: string;
  kind: "root" | "dir" | "file";
  note?: string;
  /** part of the tools/ branch — the section's subject */
  tool?: boolean;
}

const TREE: Row[] = [
  { depth: 0, name: "my-novel/", kind: "root", note: "Claude’s working directory" },
  { depth: 1, name: "NOVEL_CONFIGURATION.md", kind: "file" },
  { depth: 1, name: "STORY_PRIMARY.txt", kind: "file" },
  { depth: 1, name: "NAMING_REFERENCE.md", kind: "file" },
  { depth: 1, name: "drafts/", kind: "dir" },
  { depth: 1, name: "canon/", kind: "dir" },
  { depth: 1, name: "anchors/", kind: "dir" },
  { depth: 1, name: "scene-bank/", kind: "dir" },
  { depth: 1, name: "novel-writing-system/", kind: "dir", note: "the Renderer protocol" },
  { depth: 1, name: "tools/", kind: "dir", note: "your custom tools", tool: true },
  { depth: 2, name: "pacing-meter/", kind: "dir", tool: true },
  { depth: 3, name: "tool.json", kind: "file", tool: true },
  { depth: 3, name: "prompt.md", kind: "file", tool: true },
  { depth: 3, name: "logic.ts", kind: "file", tool: true },
  { depth: 3, name: "widget.tsx", kind: "file", tool: true },
  { depth: 1, name: ".renderer/", kind: "dir", note: "editor state" },
];

function iconFor(row: Row) {
  if (row.kind !== "file") return Folder;
  if (row.name.endsWith(".json")) return FileJson;
  if (row.name.endsWith(".ts") || row.name.endsWith(".tsx")) return FileCode;
  return FileText;
}

const PRINCIPLES = [
  {
    icon: FileText,
    title: "Just files",
    body: "Drafts, canon, anchors, configuration. Everything is plain text and markdown you can read, diff and version-control yourself.",
  },
  {
    icon: Terminal,
    title: "Claude runs in the folder",
    body: "Slash commands launch a Claude session with the project as its working directory. /draft, /review and /assemble operate on the real files, in place.",
  },
  {
    icon: ShieldCheck,
    title: "Sandboxed to the directory",
    body: "File reads, writes and shell redirections are checked against the project root. Nothing the assistant does escapes the folder.",
  },
];

const SURFACES = [
  { icon: MessageSquare, label: "Chat command", detail: "a /slash command in the renderer chat" },
  { icon: LayoutGrid, label: "Widget", detail: "a live card in the analysis panel" },
  { icon: PanelRight, label: "Sidebar", detail: "a dedicated sidebar panel" },
  { icon: Layers, label: "Overlay", detail: "a fullscreen overlay view" },
  { icon: Highlighter, label: "Highlight", detail: "inline marks in the editor" },
];

/** The manifest, tokenised so it can wear the page's own palette rather than
 *  a syntax theme borrowed from somewhere else. */
type Tok = [string, "key" | "str" | "bool" | "punc"];
const MANIFEST: Tok[][] = [
  [["{", "punc"]],
  [['  "name"', "key"], [": ", "punc"], ['"pacing-meter"', "str"], [",", "punc"]],
  [['  "command"', "key"], [": ", "punc"], ['"/pacing"', "str"], [",", "punc"]],
  [['  "surfaces"', "key"], [": ", "punc"], ['["widget", "chat"]', "str"], [",", "punc"]],
  [
    ['  "inputs"', "key"],
    [": ", "punc"],
    ['{ "chapter": ', "punc"],
    ['"current"', "str"],
    [', "analysis": ', "punc"],
    ["true", "bool"],
    [" },", "punc"],
  ],
  [
    ['  "outputs"', "key"],
    [": ", "punc"],
    ['{ "widget": ', "punc"],
    ["true", "bool"],
    [', "highlights": ', "punc"],
    ["true", "bool"],
    [" },", "punc"],
  ],
  [['  "requiresClaude"', "key"], [": ", "punc"], ["false", "bool"]],
  [["}", "punc"]],
];

const TOK_COLOR: Record<Tok[1], string> = {
  key: "var(--ios-blue)",
  str: "var(--ios-green)",
  bool: "var(--ios-purple)",
  punc: "var(--label)",
};

const MODES = [
  {
    icon: FileText,
    tag: "prompt.md",
    title: "Prompt template",
    body: (
      <>
        Write a markdown prompt with placeholders like <Mono>{"{{chapter_content}}"}</Mono>,{" "}
        <Mono>{"{{story_primary}}"}</Mono> or <Mono>{"{{file:canon/world.md}}"}</Mono>. Latent
        Write resolves them against your project and runs the prompt in a Claude session inside
        the folder.
      </>
    ),
  },
  {
    icon: Cpu,
    tag: "logic.ts",
    title: "Local logic",
    body: (
      <>
        Ship a TypeScript module that is compiled and run in-app over the chapter text, live
        analysis, world data and project files. It returns a summary, widget data or editor
        highlights, and can chain into Claude when it needs more.
      </>
    ),
  },
];

function Mono({ children }: { children: React.ReactNode }) {
  return <code className="mono-chip">{children}</code>;
}

export function ArchitectureBand() {
  const { ref, shown } = useReveal(0.1);

  return (
    <section id="architecture" className="band" ref={ref} data-shown={shown}>
      <div className="wrap">
        <div className="reveal" data-shown={shown} style={{ maxWidth: "36ch" }}>
          <Text role="heading" as="h2" style={{ marginTop: "var(--space-3)" }}>
            Your novel is a folder.{" "}
            <span style={{ color: "var(--muted)" }}>The editor works inside it.</span>
          </Text>
        </div>
        <p
          className="lede reveal"
          data-shown={shown}
          style={{ ...stagger(1), marginTop: "var(--space-5)" }}
        >
          No database, no opaque project format. A Latent Write project is a plain
          directory on disk, holding drafts, canon, configuration, the Renderer protocol
          and your own tools, all as files. Claude runs <em>in that directory</em>,
          so the assistant edits the same files you do.
        </p>

        {/* ── the tree, beside the three principles ── */}
        <div className="arch" style={{ marginTop: "clamp(2.5rem, 5vw, 4rem)" }}>
          <Surface
            material="none"
            border
            radius="lg"
            padding={5}
            className="reveal"
            data-shown={shown}
            style={{ ...stagger(2), minWidth: 0 }}
          >
            <div className="arch__head">
              <FolderTree size={15} style={{ color: "var(--accent)" }} />
              <Text role="label" tone="muted" as="h3">
                Project directory
              </Text>
            </div>
            <Divider style={{ margin: "var(--space-3) 0 var(--space-2)" }} />
            <div className="tree">
              {TREE.map((row) => {
                const Icon = iconFor(row);
                return (
                  <div
                    key={row.name}
                    className={`tree__row${row.tool ? " tree__row--tool" : ""}`}
                    style={{ marginLeft: `${row.depth * 1.05}rem` }}
                  >
                    <Icon
                      size={13}
                      style={{
                        flexShrink: 0,
                        color:
                          row.kind === "file"
                            ? "var(--faint)"
                            : row.tool
                              ? "var(--ios-purple)"
                              : "var(--accent)",
                      }}
                    />
                    <span
                      style={{
                        color: row.kind === "root" || row.tool ? "var(--fg)" : "var(--muted)",
                        fontWeight: row.kind === "root" ? 600 : 400,
                      }}
                    >
                      {row.name}
                    </span>
                    {row.note && <span className="tree__note">{row.note}</span>}
                  </div>
                );
              })}
            </div>
          </Surface>

          <div className="arch__principles">
            {PRINCIPLES.map((p, i) => (
              <div
                key={p.title}
                className="reveal principle"
                data-shown={shown}
                style={stagger(i + 3, 90)}
              >
                <p.icon size={17} className="principle__icon" />
                <div>
                  <Text role="subheading" as="h3" style={{ marginBottom: "var(--space-2)" }}>
                    {p.title}
                  </Text>
                  <p className="body-prose">{p.body}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ── custom tools ── */}
        <div
          className="reveal"
          data-shown={shown}
          style={{ ...stagger(6), marginTop: "clamp(4rem, 8vw, 6rem)", maxWidth: "52ch" }}
        >
          <Badge tone="accent">Pro</Badge>
          <Text role="subheading" as="h3" style={{ marginTop: "var(--space-4)" }}>
            Drop a folder in <Mono>tools/</Mono> and it becomes part of the app.
          </Text>
          <p className="body-prose" style={{ marginTop: "var(--space-4)" }}>
            One manifest declares what a tool does and where it appears. On
            project open, the editor discovers it, validates it, and wires it into
            the surfaces you asked for.
          </p>
        </div>

        <div className="arch" style={{ marginTop: "clamp(2rem, 4vw, 3rem)" }}>
          <Surface
            material="none"
            border
            radius="lg"
            padding={5}
            className="reveal"
            data-shown={shown}
            style={{ ...stagger(7), minWidth: 0 }}
          >
            <div className="arch__head">
              <Braces size={15} style={{ color: "var(--ios-purple)" }} />
              <Text role="mono" tone="muted" as="span" style={{ fontSize: "var(--text-2xs)" }}>
                tools/pacing-meter/tool.json
              </Text>
            </div>
            <Divider style={{ margin: "var(--space-3) 0 var(--space-4)" }} />
            <pre className="manifest">
              {MANIFEST.map((line, li) => (
                <div key={li}>
                  {line.map(([txt, kind], ti) => (
                    <span key={ti} style={{ color: TOK_COLOR[kind] }}>
                      {txt}
                    </span>
                  ))}
                </div>
              ))}
            </pre>
          </Surface>

          <div className="arch__surfaces">
            <Text role="caption" tone="faint" as="p">
              The same tool can surface anywhere:
            </Text>
            {/* Five bordered rows, each with its own icon chip, for what is a
                list of five words. Flat pills say the same thing in one line and
                stop the surfaces competing with the tree for the section. */}
            <div className="surfaces reveal" data-shown={shown} style={stagger(8, 60)}>
              {SURFACES.map((s) => (
                <span key={s.label} className="surfaces__pill" title={s.detail}>
                  {s.label}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* ── the two execution modes ── */}
        <div className="grid grid--2" style={{ marginTop: "clamp(2rem, 4vw, 3rem)" }}>
          {MODES.map((m, i) => (
            <Surface
              key={m.title}
              material="none"
              border
              radius="lg"
              padding={6}
              className="reveal"
              data-shown={shown}
              style={stagger(i + 13, 90)}
            >
              <div style={{ display: "flex", alignItems: "center", gap: "var(--space-3)", marginBottom: "var(--space-4)" }}>
                <m.icon size={16} className="principle__icon principle__icon--tool" />
                <div>
                  <Text role="mono" tone="faint" as="div" style={{ fontSize: "var(--text-2xs)" }}>
                    {m.tag}
                  </Text>
                  <Text role="subheading" as="h4">
                    {m.title}
                  </Text>
                </div>
              </div>
              <p className="body-prose">{m.body}</p>
            </Surface>
          ))}
        </div>
      </div>

      <style>{`
        .arch {
          display: grid;
          grid-template-columns: minmax(0, 1.05fr) minmax(280px, 0.95fr);
          gap: clamp(1.5rem, 4vw, 3rem);
          align-items: start;
        }
        @media (max-width: 880px) {
          .arch { grid-template-columns: 1fr; }
        }
        .arch__head { display: flex; align-items: center; gap: var(--space-2); }

        .tree { font-family: var(--font-mono); font-size: var(--text-xs); }
        .tree__row {
          display: flex;
          align-items: center;
          gap: var(--space-2);
          padding: 5px var(--space-2);
          border-radius: var(--radius-sm);
          min-width: 0;
        }
        /* ★ The tools/ branch is marked with the page's OWN entity wash, not a
           bespoke tint. .mk-entity is already defined in index.css, already
           carries the meaning "a known thing you can act on", and is already
           what the prose earlier on the page uses. This rule had hand-rolled a
           colour-mix that was functionally identical to it, which is one more
           invented mechanic to keep in sync for no gain. Same value, one owner.

           Inset from the card's padding so the highlight reads as a marked
           BRANCH rather than a stripe welded to the card edge; the negative
           margin and matching padding keep the text on the same optical line as
           the untinted rows above. */
        .tree__row--tool {
          --mk: var(--ios-purple);
          background: color-mix(in srgb, var(--mk) var(--mark-wash), transparent);
          margin-right: var(--space-2);
          padding-inline: var(--space-2);
        }
        .tree__row--tool + .tree__row--tool { margin-top: 1px; }
        .tree__note {
          margin-left: auto;
          padding-left: var(--space-3);
          font-family: var(--font-prose);
          font-style: italic;
          font-size: var(--text-2xs);
          color: var(--label);
          white-space: nowrap;
        }

        .arch__principles {
          display: flex;
          flex-direction: column;
          justify-content: center;
          gap: clamp(1.5rem, 3vw, 2rem);
        }
        .principle { display: flex; gap: var(--space-4); align-items: flex-start; }
/* ★ BARE icons, no tinted square behind them.
           This section used to put every icon in a 38px or 28px rounded square
           with a colour-mix fill, ten of them across three different row types.
           It was the only place on the page doing it: Shape, Capabilities,
           Renderer, Pricing and the kit's own StatCard all render a small lucide
           glyph inline with no container. So the chips were not a style choice,
           they were a local regression against the page's own grammar, and they
           are the exact icon-in-a-tinted-square shape the house taste rejects on
           sight. */
        .principle__icon {
          flex-shrink: 0;
          margin-top: 3px;
          color: var(--accent);
        }
        /* Anything on the tools/ branch is purple. With the container gone this
           is now just the glyph colour, which is all it ever needed to be. */
        .principle__icon--tool { color: var(--ios-purple); }

        .body-prose {
          font-family: var(--font-prose);
          font-size: var(--text-sm);
          line-height: var(--leading-relaxed);
          color: var(--muted);
        }

        .mono-chip {
          font-family: var(--font-mono);
          font-size: 0.86em;
          color: var(--ios-purple);
          background: color-mix(in srgb, var(--ios-purple) 10%, transparent);
          padding: 0.1em 0.38em;
          border-radius: var(--radius-sm);
        }

        .manifest {
          margin: 0;
          font-family: var(--font-mono);
          font-size: var(--text-xs);
          line-height: 1.85;
          overflow-x: auto;
        }

        .arch__surfaces { display: flex; flex-direction: column; gap: var(--space-4); }
        .surfaces { display: flex; flex-wrap: wrap; gap: var(--space-2); }
        .surfaces__pill {
          font-family: var(--font-mono);
          font-size: var(--text-2xs);
          padding: 4px 10px;
          border-radius: var(--radius-pill);
          color: var(--muted);
          border: 1px solid var(--border);
        }
      `}</style>
    </section>
  );
}
