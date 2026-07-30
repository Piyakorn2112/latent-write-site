import { useEffect, useRef } from "react";
import { OrbWorld, PETAL_COUNT } from "../lib/orbPhysics";
import { LENS, bendAt, screenRadiusFor } from "../lib/orbLens";

/* ─────────────────────────────────────────────────────────────────────────
   Orb — the app's intelligence mark, running the app's own physics AND its
   own lens.

   Both engines are copied from glass-editor unmodified:

     orbPhysics.ts  where the six shapes are and how far the rubber has drawn
                    out. A pure engine — no DOM, no canvas, no React — which
                    is exactly why it ports.
     orbLens.ts     the invisible refraction. The app's shader reads the shapes
                    at `p − dir·bend(|p|)`, so a shape near the rim appears
                    pushed outward and visibly bowed.

   ── how the refraction is done, and why it works in Safari ──────────────
   The app applies the lens PER PIXEL in a fragment shader. There is no
   fragment shader here, and the browser-side equivalents are all traps: an
   SVG feDisplacementMap needs a generated map image and Safari has a long
   history of caching and stretching those, and `backdrop-filter` would be
   liquid glass, which this site does not use.

   So the bend is applied to the GEOMETRY instead. Each shape is sampled as an
   outline and every sample point is pushed through the lens's inverse
   (`screenRadiusFor`, the same function the app's SVG exporter uses), then
   emitted as a `<path>`. The result is a shape that is genuinely refracted —
   pushed out and bowed, more strongly the closer it sits to the rim — drawn
   with nothing but path fills. Chrome, Safari and Firefox all just draw it,
   because there is no filter in the pipeline to disagree about.

   A bonus of doing it this way: the outline is refracted exactly, not sampled
   at pixel resolution, so it stays sharp at any size.

   ── what it costs ───────────────────────────────────────────────────────
   `screenRadiusFor` bisects 40 times per call, which is too much to run for
   every sample point of every shape every frame. It only depends on the
   radius and the energy though, so each frame builds one small radial lookup
   table and all 6 × SAMPLES points interpolate from it.

   Off-screen the loop stops entirely (IntersectionObserver), and
   reduced-motion gets one settled pose and no loop at all.
   ───────────────────────────────────────────────────────────────────────── */

/* ── The six colours, permanently assigned ──────────────────────────────
   Literal hexes, NOT the theme-aware `--ios-*` tokens, and that is the whole
   point: this is a LOGO. It is the same mark in the app and on the web, in
   light and in dark, so it must resolve to the same six values everywhere. A
   mark that shifts hue with the colour scheme is two marks.

   The values are the app's own `IOS_COLORS[…].text`, in the app's order — the
   arrangement alternates cool and warm so none of the three blues ever sit
   adjacent, including across the wrap from shape 5 back to shape 0.

   (The prose marks elsewhere on the page DO use the theme-aware tokens, and
   should: those are text and have to clear AA on both grounds. Ink adapts, a
   logo doesn't.) */
const PETAL_HEXES = [
  "#1071D8", // blue
  "#DC7B19", // orange
  "#009ABC", // cyan
  "#D6363B", // red
  "#4F45D8", // indigo
  "#2EA84A", // green
];

/* ── Occasional activity ────────────────────────────────────────────────
   For a mark sitting in page furniture (the footer): resting nearly all the
   time, rising to full effort now and then. Jittered so the rhythm never
   becomes a metronome, and driven off the world's OWN clock — which only
   advances while the orb is actually on screen — so a footer nobody has
   scrolled to has not silently burned through its schedule. */
const IDLE_GAP_MIN = 7;
const IDLE_GAP_JIT = 9;
const ACTIVE_HOLD_MIN = 1.5;
const ACTIVE_HOLD_JIT = 1.4;

/** Override for the occasional schedule, in seconds. The default cadence is
 *  tuned for a mark sitting in page furniture; a readout that is DEMONSTRATING
 *  a timing wants its own, faster rhythm. */
export interface Cadence {
  restMin: number;
  restJit: number;
  holdMin: number;
  holdJit: number;
}

/** Outline samples per shape. 56 is smooth past 200px; the cost is the path
 *  string length, not the lens, which is table-driven. */
const SAMPLES = 56;

/** The engine works in the shader's p-space, where the orb's slot is |p| ≤ 0.926.
 *  The lens pushes shapes OUTWARD, so the viewBox needs headroom past that or
 *  the refraction would be clipped by the very frame that should reveal it. */
const VIEW = 1.32;

/* ── the radial lookup ──────────────────────────────────────────────────
   `q → r` where r − bend(r) = q, straight from the app's own `screenRadiusFor`
   — the SAME function the app's SVG exporter uses. No web-side gain: the mark
   has to be the same object here as it is in the product, and amplifying the
   refraction to make it read better at logo size was tried and rejected for
   exactly that reason. If the effect is subtle at 84px it is subtle in the app
   at 84px too, and that is the correct answer.

   Sampled once per frame and interpolated, because `screenRadiusFor` bisects
   40 times per call and there are 6 × SAMPLES points to place. */
const LUT_N = 96;
const LUT_MAX = 1.2;

function buildLut(energy: number, out: Float64Array) {
  for (let i = 0; i <= LUT_N; i++) {
    out[i] = screenRadiusFor((i / LUT_N) * LUT_MAX, energy);
  }
}

/** Map a shape-space point to where the lens shows it, via the table. */
function refract(x: number, y: number, lut: Float64Array): [number, number] {
  const q = Math.hypot(x, y);
  if (q < 1e-6) return [x, y];
  const t = (q / LUT_MAX) * LUT_N;
  if (t >= LUT_N) {
    // Past the table the taper has already returned the bend to zero, so the
    // map is the identity — extrapolating here would invent displacement.
    return [x, y];
  }
  const i = t | 0;
  const f = t - i;
  const r = lut[i] + (lut[i + 1] - lut[i]) * f;
  const s = r / q;
  return [x * s, y * s];
}

export interface OrbProps {
  /** 0 = dormant, 0.55 = intelligence simply on, 1 = working hard.
   *  Springs, never jumps — the transition IS this value easing. */
  energy?: number;
  /** rise to full effort while hovered, for an orb that is also a control */
  liveOnHover?: boolean;
  /** rest at the resting energy, rising to full effort every so often. For a
   *  mark in page furniture that should look alive without performing
   *  continuously. */
  occasional?: boolean;
  /** override the occasional rhythm (seconds). Only read when occasional. */
  cadence?: Cadence;
  /** The orb's rendered size — a number (px) or any CSS length, INCLUDING a
   *  clamp(). This is the only sizing channel: it lands as an inline style, so
   *  a width set on a className would silently lose to it. Size the orb here,
   *  never in CSS. */
  size?: number | string;
  className?: string;
  /** decorative by default — pass a label if the orb is carrying meaning */
  label?: string;
}

export function Orb({
  energy = 0.55,
  liveOnHover = false,
  occasional = false,
  cadence,
  size = "100%",
  className,
  label,
}: OrbProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const shapes = useRef<(SVGPathElement | null)[]>([]);
  /* The target lives in a ref, not state: hover must retarget the spring
     without re-rendering, and the loop reads it every frame anyway. */
  const target = useRef(energy);

  useEffect(() => {
    target.current = energy;
  }, [energy]);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;

    const world = new OrbWorld();
    // Settle into a composed pose BEFORE the first paint. Starting from the
    // constructor's cold state shows a ring of six identical circles snapping
    // apart, which is a worse first frame than any transition can repair.
    world.settleAt(energy);
    world.warm();

    const lut = new Float64Array(LUT_N + 1);
    let lutEnergy = Number.NaN;

    // Sample points are reused every frame; the outline is a closed polygon so
    // the buffer only ever holds one shape at a time.
    const draw = () => {
      // The lens gets slightly stronger with energy (BEND_ENERGY), so the
      // table is rebuilt when energy has actually moved. A 0.004 gate is well
      // below the smallest visible change and skips most frames while resting.
      const e = world.energy;
      if (!(Math.abs(e - lutEnergy) < 0.004)) {
        buildLut(e, lut);
        lutEnergy = e;
      }

      for (let i = 0; i < PETAL_COUNT; i++) {
        const el = shapes.current[i];
        if (!el) continue;
        const p = world.petals[i];
        const cos = Math.cos(p.rot);
        const sin = Math.sin(p.rot);

        let d = "";
        for (let s = 0; s < SAMPLES; s++) {
          const th = (s / SAMPLES) * Math.PI * 2;
          // the ellipse, in its own frame, then rotated into the orb's
          const ex = Math.cos(th) * p.a;
          const ey = Math.sin(th) * p.b;
          const wx = p.x + ex * cos - ey * sin;
          const wy = p.y + ex * sin + ey * cos;
          // …then through the lens. This is what bows the outline: the far
          // edge of a shape sits at a larger radius than the near edge, so the
          // two are displaced by different amounts and the shape deforms
          // rather than merely translating.
          const [rx, ry] = refract(wx, wy, lut);
          d += `${s === 0 ? "M" : "L"}${rx.toFixed(4)},${ry.toFixed(4)}`;
        }
        el.setAttribute("d", `${d}Z`);
      }
    };

    draw();

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      // One pose, no loop. The mark still reads; it just holds still.
      return;
    }

    let raf = 0;
    let last = 0;
    let running = false;

    /* The occasional schedule. `rnd` is deliberately Math.random rather than the
       world's seeded generator: two orbs on one page (the nav's and the
       footer's) sharing a seed would fire together, which reads as a
       synchronised animation rather than two independent objects. */
    const restMin = cadence?.restMin ?? IDLE_GAP_MIN;
    const restJit = cadence?.restJit ?? IDLE_GAP_JIT;
    const holdMin = cadence?.holdMin ?? ACTIVE_HOLD_MIN;
    const holdJit = cadence?.holdJit ?? ACTIVE_HOLD_JIT;

    let phase: "rest" | "active" = "rest";
    let switchAt = restMin * 0.35 + Math.random() * restJit;

    const frame = (now: number) => {
      // The first frame after a resume has no previous timestamp to difference
      // against — seed it rather than stepping the world by `now`, which would
      // fast-forward the animation by however long it was paused.
      const dt = last ? (now - last) / 1000 : 1 / 60;
      last = now;

      if (occasional && world.time >= switchAt) {
        if (phase === "rest") {
          phase = "active";
          switchAt = world.time + holdMin + Math.random() * holdJit;
        } else {
          phase = "rest";
          switchAt = world.time + restMin + Math.random() * restJit;
        }
      }

      // The spring owns the transition either way, so switching `target` here
      // is a retarget mid-flight, not a cut.
      world.target = occasional ? (phase === "active" ? 1 : energy) : target.current;
      world.step(dt);
      draw();
      raf = requestAnimationFrame(frame);
    };

    const start = () => {
      if (running) return;
      running = true;
      last = 0;
      raf = requestAnimationFrame(frame);
    };
    const stop = () => {
      if (!running) return;
      running = false;
      cancelAnimationFrame(raf);
    };

    /* Whether the orb is in view, tracked separately from whether the loop is
       running. Two independent things can pause it — scrolling away and
       backgrounding the tab — and resuming needs to know that BOTH have
       cleared. Collapsing them into the one `running` flag is what broke this:
       the visibility handler used to stop the loop when the tab was hidden and
       then, on return, only reset the frame clock without ever restarting it.
       The orb froze for good, and only for people who switched tabs — which is
       exactly the "sometimes it just pauses and never comes back" report. */
    let inView = false;

    const io = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting;
        if (inView && !document.hidden) start();
        else stop();
      },
      // A hair of margin so the orb is already moving by the time it is
      // actually visible, instead of visibly booting at the viewport edge.
      { rootMargin: "80px" },
    );
    io.observe(svg);

    // A backgrounded tab stops firing rAF anyway; making the pause explicit
    // means `last` is reseeded on return rather than differencing against a
    // timestamp from minutes ago, which would fast-forward the world.
    const onVisibility = () => {
      if (document.hidden) stop();
      else if (inView) start();
    };
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      stop();
    };
    // Mounted once on purpose. `energy` is read here for the warm-up pose and
    // as the occasional schedule's resting level; live changes arrive through
    // the ref instead, because re-running this effect would rebuild the world
    // and throw away the pose it had settled into. `occasional` is a fixed
    // property of a given orb on this page, never toggled.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const hoverProps = liveOnHover
    ? {
        onPointerEnter: () => (target.current = 1),
        onPointerLeave: () => (target.current = energy),
      }
    : {};

  return (
    <svg
      ref={svgRef}
      className={className ? `orb ${className}` : "orb"}
      viewBox={`${-VIEW} ${-VIEW} ${VIEW * 2} ${VIEW * 2}`}
      style={{ width: size, height: size, aspectRatio: "1" }}
      role={label ? "img" : undefined}
      aria-label={label || undefined}
      aria-hidden={label ? undefined : true}
      {...hoverProps}
    >
      {PETAL_HEXES.map((fill, i) => (
        <path
          key={i}
          ref={(el) => {
            shapes.current[i] = el;
          }}
          fill={fill}
          d=""
        />
      ))}
    </svg>
  );
}

/** The lens's own numbers, re-exported so a caller can reason about the
 *  headroom the refraction needs rather than guessing at a viewBox. */
export const ORB_LENS = { ...LENS, bendAt };
