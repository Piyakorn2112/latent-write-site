import type { ReactNode } from "react";

/* ─────────────────────────────────────────────────────────────────────────
   Marks — the editor's highlight layer, as page primitives.

   This is the product's core idea rendered on the site's own prose: the
   editor marks what it has understood, AT THE STRENGTH IT ACTUALLY BELIEVES
   IT. Reading a marked paragraph here is the same act as reading one in the
   app, which is why the page needs no video and no screenshot to explain the
   feature.

   The confidence taxonomy is the app's, unchanged — thresholds live in
   src/lib/confidence-bands.ts and the CSS for each band lives in index.css:

     certain  ≥ 0.85 · speaker-coloured text — a full assertion
     likely   ≥ 0.58 · ink text, speaker-hued underline — a hedged claim
     unsure   below  · ink text, neutral dotted underline — an open question

   `entity` is deliberately NOT on that scale. A tinted wash says "known
   thing, and it is clickable" — never "and I am sure about it".
   ───────────────────────────────────────────────────────────────────────── */

/** The ten iOS speaker hues, as the CSS custom properties index.css defines. */
export type Hue =
  | "red"
  | "orange"
  | "yellow"
  | "green"
  | "mint"
  | "teal"
  | "cyan"
  | "blue"
  | "indigo"
  | "purple";

/** Set the local `--mk` every mark class reads, so one class serves ten hues. */
const hue = (h?: Hue) =>
  h ? ({ "--mk": `var(--ios-${h})` } as React.CSSProperties) : undefined;

interface MarkProps {
  children: ReactNode;
  /** which speaker/entity hue to wear (default: the page accent) */
  h?: Hue;
  /** what the mark is claiming, for anyone not reading in colour */
  title?: string;
}

/**
 * A recognised character, place or faction. The wash, not a confidence band.
 * Rendered as a <button> in the app because it opens the entity; here it is
 * inert text, so it stays a <span> rather than faking an affordance.
 */
export function E({ children, h, title }: MarkProps) {
  return (
    <span className="mk-entity" style={hue(h)} title={title}>
      {children}
    </span>
  );
}

/** Dialogue the engine is certain about (≥ 0.85, or a writer's own override). */
export function Certain({ children, h, title }: MarkProps) {
  return (
    <span className="mk-certain" style={hue(h)} title={title}>
      {children}
    </span>
  );
}

/** Dialogue it thinks it has placed (≥ 0.58). Ink text, hued rule. */
export function Likely({ children, h, title }: MarkProps) {
  return (
    <span className="mk-likely" style={hue(h)} title={title}>
      {children}
    </span>
  );
}

/**
 * Dialogue it could not place. Neutral by construction — a hue here would be
 * a confident-looking answer to a question the engine has not answered.
 */
export function Unsure({ children, title }: MarkProps) {
  return (
    <span className="mk-unsure" title={title}>
      {children}
    </span>
  );
}

/** An action beat — who did what, in the span where they did it. */
export function Beat({ children, title }: MarkProps) {
  return (
    <span className="mk-action" title={title}>
      {children}
    </span>
  );
}

/** The floating scene label the editor drops above a scene. */
export function Scene({ children, h }: MarkProps) {
  return (
    <span className="mk-scene" style={hue(h)}>
      {children}
    </span>
  );
}

/* ── The legend ──────────────────────────────────────────────────────────
   A page that marks its own prose has to say what the marks mean, and the
   honest way to do that is to show each mark DOING ITS JOB rather than to
   put a coloured square beside a caption. Every row below is a live sample. */
export const MARK_LEGEND: { sample: ReactNode; name: string; note: string }[] = [
  {
    sample: <Certain h="blue">“I asked her,”</Certain>,
    name: "Certain",
    note: "Confidence ≥ 0.85 — painted in the speaker's own colour.",
  },
  {
    sample: <Likely h="purple">“She's staying?”</Likely>,
    name: "Likely",
    note: "≥ 0.58 — ink text, the guess carried in the underline.",
  },
  {
    sample: <Unsure>“All right,”</Unsure>,
    name: "Unsure",
    note: "Below that, or nobody to attribute it to. Neutral on purpose.",
  },
  {
    sample: <E h="cyan">the Middle Ring</E>,
    name: "Entity",
    note: "A known character, place or faction. Not a confidence claim.",
  },
];
