import { Button, Text } from "@stephantechlab/ui";
import { Download, BookOpen } from "lucide-react";
import { GITHUB } from "./Chrome";
import { Shot } from "./Shot";
import { HeroBackdrop } from "./HeroBackdrop";
import { StmCredit } from "./StmCredit";

/* ─────────────────────────────────────────────────────────────────────────
   Hero — centred, two lines, and the app cut off by the fold.

   The composition is deliberate on three counts:

   · THE HOOK IS TWO LINES. It was five, wearing entity marks, set in the prose
     register. That version demonstrated the product inside the headline, which
     is a clever thing to do and the wrong thing to open with — a reader
     arriving cold needs the claim before the evidence. The marks now live
     where they belong: in the screenshot, which is the real thing anyway.

   · THE APP IS HALF VISIBLE. The capture sits centred and runs off the bottom
     of the first screen. A product shot that fits entirely above the fold has
     told you it is a picture; one the fold cuts reads as a window into
     something that continues, and that is the strongest possible reason to
     scroll — which is why the scroll indicator is gone. A cue pointing down at
     content that is already visibly continuing is noise.

   · THE BACKDROP IS THE LOGO. Six soft lights at the exact positions the orb's
     own shapes settle into, in its own colours. See HeroBackdrop.
   ───────────────────────────────────────────────────────────────────────── */

/* ── "Latent", one letter per shape ─────────────────────────────────────
   The word has exactly six letters and the orb has exactly six shapes, so each
   letter takes the colour of the shape at its own index, in the orb's own
   order. That coincidence is the whole reason this works: it is not a rainbow
   applied to a word, it is the mark spelled out.

   Everything else in the headline stays ink. One coloured word in an otherwise
   black hook is a single point of colour that the eye lands on; two would be a
   pattern and neither would be the accent.

   Literal hexes, not the theme tokens — same rule as the orb itself. The logo
   resolves to the same six values in both schemes. */
const LATENT_HEXES = ["#1071D8", "#DC7B19", "#009ABC", "#D6363B", "#4F45D8", "#2EA84A"];

function LatentWordmark() {
  return (
    // The whole word is announced once; the per-letter spans are decorative
    // slicing and would otherwise be read out one character at a time.
    <span aria-label="Latent" role="text" className="hero-latent">
      {"Latent".split("").map((ch, i) => (
        <span key={i} aria-hidden style={{ color: LATENT_HEXES[i] }}>
          {ch}
        </span>
      ))}
    </span>
  );
}

export function Hero() {
  return (
    <header className="hero">
      <HeroBackdrop />

      <div className="wrap hero-inner">
        <h1 className="hero-hook">
          Most editors hold the paragraph.
          <span className="hero-hook__line2">
            <LatentWordmark /> Write holds the novel.
          </span>
        </h1>

        {/* One line, and every part of it is a shipped fact. The numbers are at
            #evidence; a hero that carries the detail stops being a hero. */}
        <Text role="callout" tone="muted" as="p" className="hero-proof">
          A full-length novel was drafted, reviewed and assembled through it.
          Local-first, on your machine, with nothing sent to a server.
        </Text>

        <div className="hero-cta">
          <Button asChild size="lg" icon={<Download size={17} />}>
            <a href={GITHUB} target="_blank" rel="noopener noreferrer">
              Download for macOS
            </a>
          </Button>
          <Button asChild size="lg" variant="secondary" icon={<BookOpen size={17} />}>
            <a href="#intelligence">See it read a chapter</a>
          </Button>
        </div>

        <Text role="caption" tone="faint" as="p" className="hero-fine">
          Free · macOS · No account
        </Text>

        {/* The maker's mark, small and in the fine print. A reader deciding
            whether to trust a desktop app wants to know who made it; a second
            full logo lockup on the first screen would be competing with the
            product's own. */}
        <StmCredit className="hero-stm" />

        {/* `priority` because this is the page's LCP image — lazy-loading it
            would be loading the one image the reader is guaranteed to see,
            last. */}
        <Shot
          src="app-screenshot-1"
          alt="Chapter 21 open in Latent Write, with the live highlight layer marking dialogue, action beats, entities and scene labels"
          chrome
          priority
          className="hero-shot"
        />
      </div>

      <style>{`
        .hero {
          position: relative;
          min-height: 100dvh;
          /* The clip that cuts the capture in half. */
          overflow: hidden;
          display: flex;
          flex-direction: column;
          justify-content: flex-start;
          padding-top: clamp(6.5rem, 14vh, 10rem);
          isolation: isolate;
        }

        .hero-inner {
          position: relative;
          z-index: 1;
          width: 100%;
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
        }

        /* The manuscript register, at weight. Georgia is the voice the whole
           page is written in and the voice the editor sets prose in, so the
           hook stays in it — bold rather than swapped for a sans, which would
           make the loudest line on the page the one thing not speaking the
           product's language. Georgia's bold is genuinely heavy, so the
           tracking comes in a little to stop it setting loose at display size. */
        .hero-hook {
          font-family: var(--font-prose);
          font-weight: 700;
          font-size: clamp(1.9rem, 5vw, 3.6rem);
          line-height: 1.1;
          letter-spacing: -0.022em;
          color: var(--fg);
          text-wrap: balance;
          max-width: 19ch;
        }
        /* Line two is the turn, so it gets its own line. It used to take the
           accent colour wholesale; the colour now lives in the six letters of
           'Latent' instead, which is a sharper place to spend it. */
        .hero-hook__line2 { display: block; }
        /* The per-letter spans inherit the bold weight; nothing else needed. */
        .hero-latent { white-space: nowrap; }

        .hero-proof {
          margin-top: clamp(var(--space-4), 2vw, var(--space-5));
          max-width: 52ch;
          font-family: var(--font-prose);
          line-height: var(--leading-relaxed);
        }

        .hero-cta {
          display: flex;
          flex-wrap: wrap;
          gap: var(--space-3);
          justify-content: center;
          margin-top: clamp(var(--space-5), 2.5vw, var(--space-7, 1.75rem));
        }

        .hero-stm { margin-top: var(--space-5); }

        .hero-fine {
          margin-top: var(--space-3);
          font-family: var(--font-mono);
          letter-spacing: 0.04em;
        }

        /* Centred, wide, and deliberately taller than the room left below it.
           The width is what guarantees the cut: at this size the 2880x1800
           capture is ~700px tall against roughly 350px of remaining viewport,
           so the fold lands near its middle at a normal laptop height. */
        .hero-shot {
          margin-top: clamp(var(--space-6), 4vw, var(--space-10));
          width: min(1120px, 100%);
          align-self: center;
          /* Lighter and much wider than --shadow-pop. That token is tuned for a
             small floating control; on a 1120px window the same alpha and
             offset read as a hard dark band under the frame. Large surfaces
             want a long, low-alpha throw — and per the banding rule, alpha x
             backdrop-luma must stay under the blur radius or an 8-bit gradient
             contours. */
          box-shadow:
            0 1px 2px rgba(10, 10, 15, 0.04),
            0 18px 50px -24px rgba(10, 10, 15, 0.16);
          /* Only the top corners are ever seen; rounding the bottom pair would
             round a corner that is not on screen. */
          border-radius: var(--radius-lg) var(--radius-lg) 0 0;
          border-bottom: 0;
          /* An EXPLICIT hairline, not the kit's --border token.
             The token is scheme-relative: rgba(10,10,15,0.06) on light and
             rgba(255,255,255,0.06) on dark, so one rule produces a dark line
             around a pale screenshot in one scheme and a bright lift in the
             other. Removing it entirely left the shot's edge undefined against
             the page. So the value is stated here instead, slightly darker than
             the token and matched in weight across both schemes, which is what
             gives the window a definite edge without outlining it. */
          border-color: rgba(10, 15, 25, 0.12);
        }
        @media (prefers-color-scheme: dark) {
          /* Same apparent weight on the dark ground. A dark line would vanish
             into the page and a bright one would read as a glow, so this is a
             light hairline held to a similar contrast step. */
          .hero-shot { border-color: rgba(255, 255, 255, 0.1); }
        }

        /* A menu bar is a pointer-and-keyboard pattern; below this width the
           kit's Nav is the navigation and the bar would be pure decoration. */
        @media (max-width: 860px) {
          .hero-shot .stmkit-menubar { display: none; }
        }
      `}</style>
    </header>
  );
}
