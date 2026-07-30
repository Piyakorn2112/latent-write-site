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
          /* ── placed behind the SCREENSHOT, not behind the type ──
             The art used to be scaled up until its empty centre could hold the
             whole copy column, which meant running it near 2900px and cropping
             everything but four abstract corners. Sitting behind the capture
             instead, it does not have to clear anything: the window is opaque
             and covers the middle by itself. So the mark can come back down to
             a size where it still reads AS the mark, fanning out around and
             above the window like light coming off it.

             The offset puts the ring's centre on the window rather than on the
             headline; the shapes then break the frame at its top corners,
             which is what ties the two together instead of leaving a graphic
             floating behind a rectangle. */
          /* Sized against the WINDOW, not the viewport. The capture is 1120px
             wide; the ring's radius is about 33% of this element's width
             (RING_R 0.556 + MAJOR 0.255, over a 2.48-unit viewBox), so the art
             has to run past ~1700px before any shape clears the window's edge
             at all. At 118vw it did not, and the whole thing disappeared behind
             the frame with one green sliver showing.

             At this width the ring's flanks sit outside the window on both
             sides and its upper arc breaks just above the title bar, which is
             what makes the mark and the product read as one object instead of a
             graphic parked behind a rectangle. */
          width: min(230vh, 172vw);
          height: auto;
          transform: translateY(22%);
          opacity: 0.1;
        }
        @media (prefers-color-scheme: dark) {
          /* Only a touch above the light value, NOT the usual big lift. A
             saturated hue on near-black gains contrast fast, and at this size
             the sheets are most of the screen — at 0.15 they stopped reading as
             the mark and started reading as coloured blobs behind the type. */
          .hero-bg svg { opacity: 0.16; }
        }
        /* On a phone the ring cannot be both outside the text and on screen —
           the column is nearly the full width. Push it further out and drop it
           back so it reads as a corner detail instead of a halo behind type. */
        /* On a phone the window is nearly the full width, so the art sits
           mostly behind it. Widen and drop it so the parts that DO show are the
           shapes breaking past the frame rather than a band above it. */
        @media (max-width: 720px) {
          .hero-bg svg {
            width: 260vw;
            transform: translateY(26%);
          }
        }
      `}</style>
    </div>
  );
}
