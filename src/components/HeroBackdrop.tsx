import { OrbWorld, PETAL_COUNT } from "../lib/orbPhysics";
import { screenRadiusFor } from "../lib/orbLens";

/* ─────────────────────────────────────────────────────────────────────────
   HeroBackdrop — the logo at architectural scale, turning.

   Not a wash and not a gradient: these are the ORB'S OWN SIX SHAPES, drawn
   flat, blown up past the viewport, and cropped by the hero. Same engine, same
   resting pose, same six fixed colours, same lens. The mark is the art.

   ── static geometry, one composited rotation ────────────────────────────
   The shapes are computed ONCE at module load from the real physics and never
   recomputed. The only motion is a slow CSS rotation of the whole group.

   That combination is the cheap one, and the difference is not small. Running
   the live engine here meant rebuilding six path strings and re-rasterising a
   viewport-sized SVG on every drawn frame; a `transform: rotate` on a static
   group is handled by the compositor with no repaint at all. At this size that
   is the whole cost of the section. The turn is also the right MOTION for a
   backdrop: the physics wobble is a foreground gesture, and behind a headline
   it reads as fidgeting.

   Reduced motion stops the rotation and leaves the pose.

   ── flat, deliberately ─────────────────────────────────────────────────
   No blur, no gradient and no mask. The app's language for this object is
   sharp overlapping sheets, so the sheets stay sharp and flat, and the only
   thing deciding how present they are is one opacity.
   ───────────────────────────────────────────────────────────────────────── */

/** The orb's fixed palette, in the orb's order — logo colours, not tokens. */
const PETAL_HEXES = ["#1071D8", "#DC7B19", "#009ABC", "#D6363B", "#4F45D8", "#2EA84A"];

const SAMPLES = 72;
const VIEW = 1.24;

/** One settled pose, refracted through the app's own lens, as path data. */
function buildPaths(): string[] {
  const world = new OrbWorld();
  // The energy the nav's mark idles at, so the backdrop is the same pose the
  // reader can see running in the corner of the screen.
  world.settleAt(0.62);
  world.warm();

  // The lens only depends on radius and energy, so one table serves every point.
  const LUT_N = 96;
  const LUT_MAX = 1.2;
  const lut = new Float64Array(LUT_N + 1);
  for (let i = 0; i <= LUT_N; i++) {
    lut[i] = screenRadiusFor((i / LUT_N) * LUT_MAX, world.energy);
  }
  const refract = (x: number, y: number): [number, number] => {
    const q = Math.hypot(x, y);
    if (q < 1e-6) return [x, y];
    const t = (q / LUT_MAX) * LUT_N;
    if (t >= LUT_N) return [x, y];
    const i = t | 0;
    const r = lut[i] + (lut[i + 1] - lut[i]) * (t - i);
    const s = r / q;
    return [x * s, y * s];
  };

  return Array.from({ length: PETAL_COUNT }, (_, i) => {
    const p = world.petals[i];
    const cos = Math.cos(p.rot);
    const sin = Math.sin(p.rot);
    let d = "";
    for (let s = 0; s < SAMPLES; s++) {
      const th = (s / SAMPLES) * Math.PI * 2;
      const ex = Math.cos(th) * p.a;
      const ey = Math.sin(th) * p.b;
      const [rx, ry] = refract(p.x + ex * cos - ey * sin, p.y + ex * sin + ey * cos);
      d += `${s === 0 ? "M" : "L"}${rx.toFixed(4)},${ry.toFixed(4)}`;
    }
    return `${d}Z`;
  });
}

const PATHS = buildPaths();

export function HeroBackdrop() {
  return (
    <div className="hero-bg" aria-hidden>
      <svg
        viewBox={`${-VIEW} ${-VIEW} ${VIEW * 2} ${VIEW * 2}`}
        preserveAspectRatio="xMidYMid meet"
      >
        {PATHS.map((d, i) => (
          <path key={i} d={d} fill={PETAL_HEXES[i]} />
        ))}
      </svg>

      <style>{`
        .hero-bg {
          position: absolute;
          inset: 0;
          z-index: 0;
          pointer-events: none;
          display: grid;
          place-items: center;
          overflow: hidden;
          opacity: 0.3;

          /* No mask. The centre used to be cleared out to 34% so nothing sat
             under the copy, and the result was a backdrop you had to go looking
             for — a graphic hedged until it stopped being one. The shapes are
             allowed to run under the text now.

             That is safe here for a measurable reason rather than a hopeful one:
             at 0.3 of a saturated hue on a near-white page the ground shifts by a
             few percent of luminance, and near-black text on that still clears AA
             many times over. What the overlap costs is the illusion that the page
             is flat, which was never worth protecting. */
        }

        .hero-bg svg {
          width: min(210vh, 160vw);
          height: auto;
          /* One slow turn. Long enough that it is never the thing you notice,
             short enough that the page is not quite still. Composited: no
             repaint, no layout, no path rebuilding. */
          animation: hero-bg-turn 180s linear infinite;
          transform-origin: 50% 50%;
          will-change: transform;
        }

        /* ── the drop is INSIDE the keyframes, and has to be ──
           The art sits low so its weight gathers around the screenshot rather
           than around the headline. That offset cannot live in its own
           transform declaration: the animation also writes transform, and the
           animated value wins outright, so a separate rule would be silently
           dropped the moment the turn started. Both keyframes carry it, which
           keeps it constant while the rotation runs.

           (No backticks in this block. It is a template literal, and one stray
           backtick closes it and turns the file into a parse error.)

           The literal is repeated rather than held in a custom property on
           purpose. Custom properties inside keyframes have a patchy history in
           Safari, and this is not a value worth debugging later. */
        @keyframes hero-bg-turn {
          from { transform: translateY(8%) rotate(0deg); }
          to { transform: translateY(8%) rotate(360deg); }
        }
        @media (prefers-reduced-motion: reduce) {
          /* Stopping the animation also drops the transform it was carrying, so
             the offset is restated here or the art would jump back to centre
             for exactly the people who asked for less movement. */
          .hero-bg svg {
            animation: none;
            transform: translateY(8%);
          }
        }

        @media (prefers-color-scheme: dark) {
          /* Saturated hues gain contrast fast on near-black, so this is a real
             lift rather than a matched value: the same alpha that reads as a
             confident sheet on white barely registers on the dark ground. */
          .hero-bg { opacity: 0.4; }
        }

        /* On a phone the copy column is nearly the full width, so the shapes
           sit under most of the text rather than around it. The ink comes down to
           match, and the ring widens so its flanks stay on screen. */
        @media (max-width: 720px) {
          .hero-bg { opacity: 0.22; }
          .hero-bg svg { width: 235vw; }
        }
        @media (prefers-color-scheme: dark) and (max-width: 720px) {
          .hero-bg { opacity: 0.34; }
        }
      `}</style>
    </div>
  );
}
