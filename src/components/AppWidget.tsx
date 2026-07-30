import type { ReactNode, CSSProperties } from "react";

/* ─────────────────────────────────────────────────────────────────────────
   AppWidget — the analysis panel's card, ported from the app rather than
   approximated.

   The previous version of this section was a recreation: the kit's Surface
   with a label and some rows. It was the wrong OBJECT. The app's widget card
   is a solid-filled tile with a 32px radius, a masked hairline ring, corner
   labels in the chrome register, and a centred hero area carrying one big
   figure over a blurred radial glow — and it is that shape at a minimum
   height, not a box that shrink-wraps whatever is inside it. Rebuilt at
   "roughly card-like" proportions it read as a generic dashboard tile sitting
   under a screenshot of something else.

   Geometry and type are taken from glass-editor's styles.css (.widget-card and
   friends): radius 32, padding 20, min-height 150, corner labels 10px/600 at
   0.12em, hero number 3rem/800 at -0.04em.

   ── why the cards are dark in both schemes ──────────────────────────────
   Because they are in the app. The panel fills each card with its own
   `--card-bg` and writes white ink on it, so a widget looks the same whether
   the editor is light or dark. Re-theming them for the website would make the
   page disagree with the screenshot directly above it.
   ───────────────────────────────────────────────────────────────────────── */

export interface AppWidgetProps {
  /** upper-left: what the widget is */
  label: string;
  /** upper-right: the current reading, in one word */
  reading?: string;
  /** lower-left / lower-right: the dim caption row */
  footL?: string;
  footR?: string;
  /** the card's solid fill and its accent ink */
  bg: string;
  accent: string;
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
}

export function AppWidget({
  label,
  reading,
  footL,
  footR,
  bg,
  accent,
  children,
  className,
  style,
  ...rest
}: AppWidgetProps & React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={className ? `wcard ${className}` : "wcard"}
      style={{ ...style, "--card-bg": bg, "--card-accent": accent } as CSSProperties}
      {...rest}
    >
      <div className="wcard__bg" />

      <div className="wcard__corners">
        <span className="wcard__label">{label}</span>
        {reading && <span className="wcard__label wcard__label--right">{reading}</span>}
      </div>

      <div className="wcard__hero">{children}</div>

      {(footL || footR) && (
        <div className="wcard__corners wcard__corners--foot">
          <span className="wcard__label wcard__label--dim">{footL}</span>
          <span className="wcard__label wcard__label--dim wcard__label--right">{footR}</span>
        </div>
      )}
    </div>
  );
}

/** The big figure the hero area is built around. */
export function WidgetFigure({ value, unit }: { value: string; unit?: string }) {
  return (
    <span className="wcard__figure">
      {/* The glow sits BEHIND the number and is blurred, exactly as the app
          draws it — it is what stops a solid card reading as flat card stock. */}
      <span className="wcard__glow" aria-hidden />
      <span className="wcard__num">{value}</span>
      {unit && <span className="wcard__unit">{unit}</span>}
    </span>
  );
}

/** A word rather than a number — the app's `.widget-hero-label`, which glows. */
export function WidgetWord({ children }: { children: ReactNode }) {
  return (
    <span className="wcard__figure">
      <span className="wcard__glow" aria-hidden />
      <span className="wcard__word">{children}</span>
    </span>
  );
}

/** The app's small ring gauge, used three-up inside the prose profile. */
export function WidgetGauge({
  value,
  max = 100,
  display,
  label,
  sub,
}: {
  /** drives the ARC — always on the 0..max scale */
  value: number;
  max?: number;
  /** what to PRINT, when the printed figure is not the arc's own number.
   *  Reading grade is the case: the arc wants 6.2 expressed against 10, the
   *  ring should read "6.2". Without this the ring printed "62". */
  display?: string;
  label: string;
  sub: string;
}) {
  const r = 19;
  const c = 2 * Math.PI * r;
  const frac = Math.max(0, Math.min(1, value / max));
  return (
    <span className="wgauge">
      <svg viewBox="0 0 48 48" aria-hidden>
        <circle cx="24" cy="24" r={r} fill="none" stroke="rgba(255,255,255,0.14)" strokeWidth="3" />
        <circle
          cx="24"
          cy="24"
          r={r}
          fill="none"
          stroke="var(--card-accent)"
          strokeWidth="3"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - frac)}
          transform="rotate(-90 24 24)"
        />
        <text
          x="24"
          y="28"
          textAnchor="middle"
          fill="#fff"
          fontSize="13"
          fontWeight="700"
          fontFamily="var(--font-sans)"
        >
          {display ?? value}
        </text>
      </svg>
      <span className="wgauge__label">{label}</span>
      <span className="wgauge__sub">{sub}</span>
    </span>
  );
}

/** A row of the app's labelled bars (third person / past tense). */
export function WidgetBar({ label, sub, pct }: { label: string; sub: string; pct: number }) {
  return (
    <span className="wbar">
      <span className="wbar__head">
        <span className="wbar__label">{label}</span>
        <span className="wbar__pct">{pct}%</span>
      </span>
      <span className="wbar__sub">{sub}</span>
      <span className="wbar__track">
        <span className="wbar__fill" style={{ width: `${pct}%` }} />
      </span>
    </span>
  );
}
