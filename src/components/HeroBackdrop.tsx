import { OrbWorld, PETAL_COUNT } from "../lib/orbPhysics";
import { screenRadiusFor } from "../lib/orbLens";

/* ─────────────────────────────────────────────────────────────────────────
   HeroBackdrop — the logo at architectural scale.

   Not a wash and not a gradient: these are the ORB'S OWN SIX SHAPES, drawn
   flat, blown up until they are bigger than the viewport, and cropped by the
   hero. Same engine, same resting pose, same six fixed colours, same lens.
   The mark is the art.

   ── the composition ────────────────────────────────────────────────────
   The orb is a ring with an EMPTY CENTRE — that is the shape of the object,
   and it is why this works as a backdrop at all. Scaled up so the ring sits
   outside the text column, the hole lands exactly where the headline and the
   buttons go. The type is not sitting on top of the artwork fighting it for
   contrast; it is sitting in the hole the artwork has always had.

   ── flat, deliberately ─────────────────────────────────────────────────
   No blur, no gradient, no mask. The app's own language for this object is
   sharp overlapping sheets, so the backdrop is sharp overlapping sheets. It
   also means the whole thing is six filled paths that paint once and cost
   nothing on scroll, rather than a full-viewport raster the compositor has to
   re-blur — which is the thing WebKit charges for every frame.

   Positions come from running the real physics once at module load, so the
   backdrop stays derived. Hand-copied coordinates would drift the first time
   the orb is retuned.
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
        }
        .hero-bg svg {
          /* ── the scale is DERIVED, not picked ──
             The orb's empty centre has a radius of about 0.30 in p-space
             (RING_R 0.556 minus MAJOR 0.255) against a 2.48-unit viewBox, so
             the hole is roughly 24% of whatever width this element takes. The
             copy column it has to clear is about 700px at desktop, so the art
             has to run near 2900px — far wider than the window, which is the
             point: the ring crops off both edges and only the flat sheets and
             the opening they leave are on screen.

             At the earlier 155vw the hole came out around 400px and the
             headline sat ON the shapes rather than inside the gap. */
          width: min(300vh, 215vw);
          height: auto;
          /* Pulled up so the opening lands on the headline and buttons rather
             than on the screenshot, which brings its own surface. */
          transform: translateY(-11%);
          /* Lower than before because the shapes now cover far more area, and
             a wash reads by total ink, not by alpha. */
          opacity: 0.085;
        }
        @media (prefers-color-scheme: dark) {
          /* Only a touch above the light value, NOT the usual big lift. A
             saturated hue on near-black gains contrast fast, and at this size
             the sheets are most of the screen — at 0.15 they stopped reading as
             the mark and started reading as coloured blobs behind the type. */
          .hero-bg svg { opacity: 0.105; }
        }
        /* On a phone the ring cannot be both outside the text and on screen —
           the column is nearly the full width. Push it further out and drop it
           back so it reads as a corner detail instead of a halo behind type. */
        @media (max-width: 720px) {
          .hero-bg svg {
            width: 230vw;
            transform: translateY(-22%);
            opacity: 0.07;
          }
        }
        @media (prefers-color-scheme: dark) and (max-width: 720px) {
          .hero-bg svg { opacity: 0.13; }
        }
      `}</style>
    </div>
  );
}
