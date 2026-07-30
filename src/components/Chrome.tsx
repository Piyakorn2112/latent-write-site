import {
  Nav,
  Footer,
  Menubar,
  MenubarMenu,
  MenubarTrigger,
  MenubarContent,
  MenubarItem,
  MenubarSeparator,
  MenubarShortcut,
} from "@stephantechlab/ui";
import { Orb } from "./Orb";
import { StmCredit } from "./StmCredit";

/* ─────────────────────────────────────────────────────────────────────────
   Chrome — the site's navigation, and the concept the rebuild turns on.

   Latent Write is a desktop app, so its navigation is a MENU BAR. Rather than
   translate that into a marketing nav and lose it, the hero screenshot sits
   under a real one: the kit's `Menubar`, carrying the app's actual menus, whose
   items are the page's sections. The visitor navigates the site through the
   product's own chrome.

   The kit's `Nav` then takes the sticky role once the hero is gone. It is the
   right component for that job — scroll-reveal, hover-peek, a mobile drawer
   and a scrim, none of which the old hand-rolled navbar had — and it is also
   the answer on a phone, where a menu bar is not a usable pattern.
   ───────────────────────────────────────────────────────────────────────── */

export const GITHUB = "https://github.com/Piyakorn2112/latent-write";
const RENDERER_MANUAL = "https://rendererframework.com";

/** The wordmark, as both chromes' brand slot.
 *
 *  `occasional` makes the mark rest most of the time and come to life now and
 *  then, which is what a logo in page furniture should do — an orb thinking
 *  hard, permanently, in the footer of a static page is animation for its own
 *  sake, and it also competes with whatever the reader came to read. */
function Wordmark({ occasional = false }: { occasional?: boolean }) {
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 9 }}>
      {/* The mark leads and the wordmark supports it. They were near enough the
          same visual weight, which reads as two logos rather than one lockup —
          and the mark is the thing that is actually alive. */}
      <Orb size={34} energy={0.42} occasional={occasional} />
      <img className="wordmark" src="/assets/latent-write-textlogo.svg" alt="Latent Write" />
    </span>
  );
}

/* ── The sticky bar ───────────────────────────────────────────────────── */

export function SiteNav() {
  return (
    <Nav
      brand={<Wordmark />}
      links={[
        { label: "Intelligence", href: "#intelligence" },
        { label: "Architecture", href: "#architecture" },
        { label: "Renderer", href: "#renderer" },
        { label: "Pricing", href: "#pricing" },
      ]}
      cta={{ label: "Download", href: GITHUB, external: true }}
      /* Always visible — `hideOverHero` is deliberately NOT set. The kit still
         gives the two looks we want from that one decision: over the hero the
         bar is the translucent material with no bottom edge (the same treatment
         its hover-peek used to reveal), and once the reader is past 50vh the
         kit adds `is-past`, which brings in the hairline that separates the bar
         from the content scrolling under it. Visible from the first frame, but
         still quieter over the hero than over the page. */
      ariaLabel="Latent Write"
    />
  );
}

/* ── The app's menu bar ───────────────────────────────────────────────── */

/** One menu's worth of the app's real menu structure, pointing at the page. */
const MENUS: {
  label: string;
  items: ({ label: string; href?: string; shortcut?: string } | "sep")[];
}[] = [
  {
    label: "Latent Write",
    items: [
      { label: "What it holds for you", href: "#thesis" },
      { label: "What it doesn’t do", href: "#edges" },
      "sep",
      { label: "Download for macOS", href: GITHUB, shortcut: "⌘D" },
    ],
  },
  {
    label: "Chapter",
    items: [
      { label: "Live highlight layer", href: "#intelligence", shortcut: "⌘⇧H" },
      { label: "Analysis panel", href: "#panel", shortcut: "⌘⌥A" },
      { label: "Story graph", href: "#story-graph", shortcut: "⌘⇧G" },
    ],
  },
  {
    label: "Intelligence",
    items: [
      // No tier list here any more — the app dropped the picker. Fast while the
      // keys are moving, full depth once they stop, and the writer never
      // chooses. See CapabilitiesBand.
      { label: "How it converges", href: "#capabilities" },
      { label: "World data & story graph", href: "#capabilities" },
      { label: "Adaptive annotation", href: "#capabilities" },
    ],
  },
  {
    label: "Renderer",
    items: [
      { label: "Workspace", href: "#renderer", shortcut: "⌘R" },
      { label: "Slash commands", href: "#renderer" },
      "sep",
      { label: "Read the manual", href: RENDERER_MANUAL },
    ],
  },
  {
    label: "Tools",
    items: [
      { label: "Your novel is a folder", href: "#architecture" },
      { label: "Custom tools", href: "#architecture" },
      "sep",
      { label: "Free and Pro", href: "#pricing" },
    ],
  },
];

/**
 * The app's menu bar. Sits in the hero's window frame, so the site's first
 * screen is the product rather than a picture of it.
 *
 * Hidden below 860px: a menu bar is a pointer-and-keyboard pattern, and the
 * kit's `Nav` (which is `alwaysShown` at that width) is the phone answer.
 */
export function AppMenubar() {
  return (
    <Menubar
      style={{
        border: "none",
        background: "transparent",
        boxShadow: "none",
        padding: 0,
        gap: 2,
      }}
    >
      {MENUS.map((menu) => (
        <MenubarMenu key={menu.label}>
          <MenubarTrigger
            style={{
              fontSize: "var(--text-xs)",
              fontWeight: menu.label === "Latent Write" ? 600 : 400,
              padding: "3px 9px",
            }}
          >
            {menu.label}
          </MenubarTrigger>
          <MenubarContent>
            {menu.items.map((item, i) =>
              item === "sep" ? (
                <MenubarSeparator key={`sep-${i}`} />
              ) : (
                <MenubarItem key={item.label} asChild>
                  <a
                    href={item.href}
                    {...(item.href?.startsWith("http")
                      ? { target: "_blank", rel: "noopener noreferrer" }
                      : {})}
                  >
                    {item.label}
                    {item.shortcut && <MenubarShortcut>{item.shortcut}</MenubarShortcut>}
                  </a>
                </MenubarItem>
              ),
            )}
          </MenubarContent>
        </MenubarMenu>
      ))}
    </Menubar>
  );
}

/* ── The footer ───────────────────────────────────────────────────────── */

export function SiteFooter() {
  return (
    <Footer
      brand={<Wordmark occasional />}
      tagline="A desktop workspace for novel-length fiction. Your manuscript stays on your machine."
      columns={[
        {
          head: "The editor",
          links: [
            { label: "Story intelligence", href: "#intelligence" },
            { label: "Analysis panel", href: "#panel" },
            { label: "Story graph", href: "#story-graph" },
            { label: "Capabilities", href: "#capabilities" },
          ],
        },
        {
          head: "Under it",
          links: [
            { label: "Architecture", href: "#architecture" },
            { label: "Custom tools", href: "#architecture" },
            { label: "Renderer workspace", href: "#renderer" },
            { label: "What it doesn’t do", href: "#edges" },
          ],
        },
        {
          head: "Get it",
          links: [
            { label: "Download for macOS", href: GITHUB, external: true },
            { label: "Renderer manual", href: RENDERER_MANUAL, external: true },
            { label: "Free and Pro", href: "#pricing" },
          ],
        },
      ]}
      bottom={
        <span className="footer-bottom">
          <span>Built by K. Pie · Free forever, on your machine</span>
          <StmCredit />
        </span>
      }
    />
  );
}
