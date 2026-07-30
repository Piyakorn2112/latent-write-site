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

   ── outlined, deliberately ─────────────────────────────────────────────
   Stroked, not filled. Six filled sheets at this scale are a lot of colour to
   put behind a page, and the fix is not to fade them until they are gone: an
   outline states the same shapes with a fraction of the ink, so it can stay
   crisp and present instead of becoming a wash. No blur and no gradient FILL
   either — the only gradient is the mask, which decides how much of each
   outline shows rather than what colour it is.
   ───────────────────────────────────────────────────────────────────────── */

/** The orb's fixed palette, in the orb's order — logo colours, not tokens. */
const PETAL_HEXES = ["#1071D8", "#DC7B19", "#009ABC", "#D6363B", "#4F45D8", "#2EA84A"];

/* Outlines need far more samples than fills did. At 72 the polygon edges are
   about 17px long once the artwork is 2000px wide, which a filled shape hides
   completely and a 2.5px stroke traces exactly. This runs once at module load. */
const SAMPLES = 200;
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
          <path
            key={i}
            d={d}
            fill="none"
            stroke={PETAL_HEXES[i]}
            strokeWidth={3}
            strokeLinejoin="round"
            /* Without this the stroke would be scaled by the same factor as the
               artwork — the viewBox spans 2.48 units across roughly 2000px, so a
               width set in user units would land near 2000px wide. non-scaling-
               stroke keeps it an honest 2.5 CSS px at any size. */
            vectorEffect="non-scaling-stroke"
          />
        ))}
      </svg>

      <style>{`
        .hero-bg {
          position: absolute;
          inset: 0;
          z-index: 0;
          pointer-events: none;
          /* Horizontally centred explicitly. justify-items does the centring on
             its own; the row is stretched so the vertical position is entirely
             the transform's business rather than being split between two
             mechanisms that then have to agree. */
          display: grid;
          justify-items: center;
          align-items: start;
          overflow: hidden;
          /* Near full strength, and that is not a contradiction with wanting
             this quiet: a 3px outline covers a tiny fraction of the pixels a
             filled shape does, so the same opacity that made fills a loud wash
             makes strokes almost invisible. 0.62 was measurably present and
             visually absent. The MASK is what keeps it out of the way now, not
             the opacity. */
          opacity: 0.9;

          /* ── FAINT under the text, FULL at the edges ──
             A radial mask centred on the copy column. It never reaches zero:
             the centre holds ~0.42, so the text keeps a real but quiet line
             behind it rather than sitting in a hole punched out of it, while the
             rim runs at full strength where there is nothing to read.

             The floor is high BECAUSE these are outlines. A 3px stroke covers a
             tiny fraction of the pixels a filled shape does, so a floor tuned
             for fills (0.16, then 0.2) suppressed most of the ring and left two
             stray arcs on screen — measured across four width/drop combinations
             before raising it. What is quiet here is the stroke itself, not the
             mask hiding it.

             The ellipse is centred at 34% of the hero's height, which is where
             the headline, lede and buttons actually sit, and is fully open by
             92% so the screenshot is framed by the strongest part of it. */
          -webkit-mask-image: radial-gradient(
            110% 88% at 50% 34%,
            rgba(0, 0, 0, 0.42) 0%,
            rgba(0, 0, 0, 0.5) 34%,
            rgba(0, 0, 0, 0.78) 66%,
            #000 88%
          );
          mask-image: radial-gradient(
            110% 88% at 50% 34%,
            rgba(0, 0, 0, 0.42) 0%,
            rgba(0, 0, 0, 0.5) 34%,
            rgba(0, 0, 0, 0.78) 66%,
            #000 88%
          );
        }

        .hero-bg svg {
          width: min(180vh, 130vw);
          height: auto;
          /* One slow turn. Long enough that it is never the thing you notice,
             short enough that the page is not quite still. Composited: no
             repaint, no layout, no path rebuilding. */
          animation: hero-bg-turn 180s linear infinite;
          transform-origin: 50% 50%;
          will-change: transform;
        }

        /* ── the drop is INSIDE the keyframes, and has to be ──
           CENTRE-RIGHT. The ring is pushed off to the right and left roughly
           on the vertical centre, so its mass sits beside the copy column rather
           than under it and the left third of the hero stays open. Two vertical
           extremes were tried and rejected: 26% dropped the ring past the fold
           and left the top of the hero bare, and a pure centre put it squarely
           behind the headline.

           The MASK is not moved with it. That ellipse is centred on the copy,
           which is centred in the page, so leaving it at 50% is what makes the
           right-hand shift land in high-alpha territory while the text keeps its
           quiet floor. Moving both together would have cancelled the effect. With align-items:start on
           the wrapper this translate is the only thing setting the vertical
           position, so the number reads directly instead of being an adjustment
           on top of a centring nobody can see. That offset cannot live in its own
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
          from { transform: translate(17%, 2%) rotate(0deg); }
          to { transform: translate(17%, 2%) rotate(360deg); }
        }
        @media (prefers-reduced-motion: reduce) {
          /* Stopping the animation also drops the transform it was carrying, so
             the offset is restated here or the art would jump back to centre
             for exactly the people who asked for less movement. */
          .hero-bg svg {
            animation: none;
            transform: translate(17%, 2%);
          }
        }

        @media (prefers-color-scheme: dark) {
          /* Saturated hues gain contrast fast on near-black, so this is a real
             lift rather than a matched value: the same alpha that reads as a
             confident sheet on white barely registers on the dark ground. */
          .hero-bg { opacity: 0.95; }
        }

        /* On a phone the copy column is nearly the full width, so the shapes
           sit under most of the text rather than around it. The ink comes down to
           match, and the ring widens so its flanks stay on screen. */
        @media (max-width: 720px) {
          .hero-bg { opacity: 0.75; }
          .hero-bg svg { width: 235vw; }
        }
        @media (prefers-color-scheme: dark) and (max-width: 720px) {
          .hero-bg { opacity: 0.8; }
        }
      `}</style>
    </div>
  );
}
