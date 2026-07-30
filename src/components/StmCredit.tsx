/* ─────────────────────────────────────────────────────────────────────────
   StmCredit — the maker's mark.

   Latent Write is a Srang Tech Mai product, and a product page should say so
   somewhere without it becoming a second brand competing with the first. So it
   is small, it sits in the fine print, and it appears exactly twice: once at
   the bottom of the hero where a reader is deciding whether to trust the thing,
   and once in the footer where credits belong.

   The wordmark ships as black paths, so it inverts on the dark ground — the
   mirror of the Latent Write wordmark, which ships white and inverts on light.
   Neither is theme-aware artwork; both are one-colour marks with an inversion.
   ───────────────────────────────────────────────────────────────────────── */

export function StmCredit({ className }: { className?: string }) {
  return (
    <span className={className ? `stm-credit ${className}` : "stm-credit"}>
      <span className="stm-credit__by">A product of</span>
      <img
        className="stm-credit__mark"
        src="/assets/stm-logo-long.svg"
        alt="Srang Tech Mai"
        loading="lazy"
        decoding="async"
      />
    </span>
  );
}
