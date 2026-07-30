import { Button, HeroScrollIndicator, Text } from "@stephantechlab/ui";
import { Download, BookOpen } from "lucide-react";
import { Orb } from "./Orb";
import { GITHUB } from "./Chrome";
import { Shot } from "./Shot";
import { E } from "./Marks";

/* ─────────────────────────────────────────────────────────────────────────
   Hero.

   The first screen is a manuscript open in Latent Write, and the manuscript's
   opening lines are the pitch — wearing the editor's own marks. No screenshot,
   no video, no "watch it work": the visitor is already looking at it working,
   and the entity washes on "two hundred characters" and "chapter eighty-nine"
   are the feature, live, in the sentence that claims it.

   The orb is the page's graphic and is sized like one. It carries the whole
   engine — the travelling pulse, the rubber under centrifugal load, and the
   lens — so it only pays off above roughly 100px; below that the refraction
   and the size disagreement between the six shapes are both invisible and it
   reads as a coloured dot.

   The headline is set in the PROSE register (Georgia) rather than the chrome
   one, because it is manuscript text. That is what makes the type read as a
   page being written rather than as a marketing headline placed on top of a
   product shot.
   ───────────────────────────────────────────────────────────────────────── */

export function Hero() {
  return (
    <header className="hero">
      <div className="wrap hero-grid" style={{ width: "100%" }}>
        <div className="hero-copy">
          <div className="hero-mark">
            {/* Sized through `size`, not a class: the component sets width
                inline, so a CSS rule on a className would lose to it. */}
            <Orb
              energy={0.62}
              liveOnHover
              label="Story intelligence, running"
              size="clamp(56px, 5.2vw, 76px)"
            />
          </div>

          <h1 className="hero-title">
            Most editors hold the paragraph you’re in.
            <span className="hero-title__rest">
              {" "}
              Latent Write holds the rest of the novel — the{" "}
              <E h="blue" title="Character · 214 found">two hundred characters</E>, the{" "}
              <E h="cyan" title="Timeline · spans 6 months">
                timeline that bends across six months
              </E>
              , the image you planted in{" "}
              <E h="indigo" title="Chapter 12 · anchor">chapter twelve</E> that finally pays
              off in <E h="orange" title="Chapter 89 · payoff">chapter eighty-nine</E>.
            </span>
          </h1>

          {/* The proof, not a restatement of the headline. Everything here is
              a measured number or a shipped fact — see #evidence. */}
          <Text role="callout" tone="muted" className="hero-proof">
            One full-length novel drafted, reviewed and assembled through this
            pipeline. Eight subsystems reading along as you type. Nothing sent
            to a server, ever.
          </Text>

          <div className="hero-cta">
            <Button asChild icon={<Download size={16} />}>
              <a href={GITHUB} target="_blank" rel="noopener noreferrer">
                Download for macOS
              </a>
            </Button>
            <Button asChild variant="secondary" icon={<BookOpen size={16} />}>
              <a href="#intelligence">See it read a chapter</a>
            </Button>
          </div>

          <Text role="caption" tone="faint" className="hero-fine">
            Free · Local-first · macOS
          </Text>
        </div>

        {/* The real thing, under the app's own menu bar. `priority` because
            this is the page's LCP image — lazy-loading it would be loading the
            one image the reader is guaranteed to look at, last. */}
        <Shot
          src="app-screenshot-1"
          alt="Chapter 21 open in Latent Write, with the live highlight layer marking dialogue, action beats, entities and scene labels"
          chrome
          priority
          className="hero-shot"
        />
      </div>

      <HeroScrollIndicator label="Scroll" />

      <style>{`
        .hero {
          position: relative;
          min-height: 100dvh;
          display: flex;
          flex-direction: column;
          justify-content: center;
          overflow: hidden;
          padding-block: clamp(6rem, 12vh, 9rem) clamp(5rem, 10vh, 7rem);
        }

        .hero-copy { max-width: 40rem; }

        /* The mark sits WITH the headline rather than above it as a poster.
           The size itself is on the component, because Orb sets width inline. */
        .hero-mark { margin-bottom: clamp(var(--space-4), 2vw, var(--space-6)); }

        .hero-shot {
          margin-top: clamp(var(--space-8), 5vw, var(--space-16));
          /* The one place a shadow is allowed: this window is the page's
             floating object, which is exactly the case the kit reserves
             elevation for. Every other surface on the site stays flat. */
          box-shadow: var(--shadow-pop);
        }
        /* A menu bar is a pointer-and-keyboard pattern. Below this width the
           kit's Nav is the navigation, so the bar would only be decoration —
           the traffic lights alone still read as a window. */
        @media (max-width: 860px) {
          .hero-shot .stmkit-menubar { display: none; }
        }

        /* ── Wide: the app BLEEDS off the right edge ──────────────────────
           Stacked, the capture lands below the fold and the first screen is
           all type — a product page whose first screen contains no product.
           Side by side it would have to shrink to about 45% width, at which
           point the editor's own type is illegible and the shot proves
           nothing. Bleeding it off the edge keeps the app at a size where the
           prose and the marks are readable, and the crop reads as a window
           continuing past the frame rather than a shrunken thumbnail.

           This is why the captures must carry no baked border or rounded
           corner: a cropped edge has to be a cut, not a severed outline. */
        @media (min-width: 1080px) {
          .hero-grid {
            display: grid;
            grid-template-columns: minmax(0, 0.92fr) minmax(0, 1.08fr);
            gap: clamp(2rem, 4vw, 3.5rem);
            align-items: center;
          }
          .hero-shot {
            margin-top: 0;
            /* Out to the viewport edge, then past it. The hero clips. */
            margin-right: calc(50% - 50vw);
            /* Held above the column width so the capture keeps its real scale
               instead of being squeezed by the grid track. */
            min-width: 62vw;
            border-radius: var(--radius-lg) 0 0 var(--radius-lg);
          }
        }

        /* Manuscript register, at display size. Georgia rather than Inter
           because this IS the novel's first line, not a headline about it. */
        .hero-title {
          font-family: var(--font-prose);
          font-weight: 400;
          /* Sized so the whole copy column — mark, headline, proof, buttons —
             clears a 900px viewport with the capture beside it. It was 2.6rem,
             which ran the last line off the bottom of the fold on a laptop. */
          font-size: clamp(1.2rem, 2.3vw, 1.85rem);
          line-height: 1.45;
          letter-spacing: -0.015em;
          color: var(--fg);
          max-width: 32ch;
          text-wrap: pretty;
        }
        .hero-title__rest { color: var(--muted); }

        .hero-proof {
          margin-top: clamp(var(--space-5), 3vw, var(--space-8));
          max-width: 54ch;
          font-family: var(--font-prose);
          line-height: var(--leading-relaxed);
        }

        .hero-cta {
          display: flex;
          flex-wrap: wrap;
          gap: var(--space-3);
          margin-top: clamp(var(--space-6), 3vw, var(--space-8));
        }
        .hero-fine {
          display: block;
          margin-top: var(--space-4);
          font-family: var(--font-mono);
          letter-spacing: 0.04em;
        }
      `}</style>
    </header>
  );
}
