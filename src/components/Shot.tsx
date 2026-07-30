import { AppMenubar } from "./Chrome";

/* ─────────────────────────────────────────────────────────────────────────
   Shot — a real screenshot of the app, in a window frame.

   These are captures of the shipping build, not recreations. That matters
   enough to be worth the page weight: a hand-rebuilt "editor" in HTML is a
   drawing of a promise, and it drifts from the product the moment either one
   changes. The marks elsewhere on this page are a deliberate stylistic echo;
   this is the evidence.

   Each shot ships light and dark. They are separate captures of the app in
   each scheme — NOT one image filtered — because the app's own analysis
   colours are re-derived per scheme and inverting a screenshot would show
   hues the product never renders.
   ───────────────────────────────────────────────────────────────────────── */

export interface ShotProps {
  /** basename in /public: `${src}.png` and `${src}-dark.png` must both exist */
  src: string;
  alt: string;
  /** show the macOS-style bar with the app's menus above the capture */
  chrome?: boolean;
  /** window title shown in the bar */
  title?: string;
  /** the first shot on the page is the LCP image and must not be lazy */
  priority?: boolean;
  className?: string;
  style?: React.CSSProperties;
}

/* ★ The rest props are forwarded, and that is load-bearing rather than tidy.
   Callers pass `data-shown` alongside `className="reveal"` to drive the
   scroll-reveal, and an earlier version of this component accepted only
   `className` and `style`. React silently drops unknown props, so `data-shown`
   never reached the DOM, `.reveal` never flipped, and both in-page screenshots
   sat at opacity 0 — present in the markup, correct in every automated check,
   and invisible on the page. Nothing errors when a component quietly eats an
   attribute; keep the spread. */
export function Shot({
  src,
  alt,
  chrome = false,
  title,
  priority = false,
  className,
  style,
  ...rest
}: ShotProps & React.HTMLAttributes<HTMLElement>) {
  return (
    <figure className={className ? `shot ${className}` : "shot"} style={style} {...rest}>
      {chrome && (
        <div className="win__bar">
          <div className="win__lights" aria-hidden>
            <span />
            <span />
            <span />
          </div>
          {title ? <span className="win__title">{title}</span> : <AppMenubar />}
        </div>
      )}

      {/* <picture> with a media query is what lets the browser pick the scheme
          BEFORE it fetches, so only one of the two is ever downloaded. Doing
          this with CSS `content` or two <img>s would pull both. */}
      <picture>
        <source srcSet={`/${src}-dark.png`} media="(prefers-color-scheme: dark)" />
        <img
          src={`/${src}.png`}
          alt={alt}
          loading={priority ? "eager" : "lazy"}
          decoding={priority ? "sync" : "async"}
          // The captures are 2880×1800. Declaring it reserves the right box on
          // first layout, so the page does not jump when the image lands.
          width={2880}
          height={1800}
        />
      </picture>
    </figure>
  );
}
