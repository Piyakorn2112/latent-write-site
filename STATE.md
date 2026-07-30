# State of this repo

Written 2026-07-30. A snapshot of where the site is, how it deploys, what is
still outstanding, and the traps that cost real time so they do not cost it
twice. Not a spec: for *why* a given design decision was made, read the header
comment of the component in question, or `git log` — the commit messages carry
the reasoning.

---

## What this is

The marketing site for **Latent Write**, a macOS desktop app for writing
novel-length fiction (source at `../glass-editor`). Vite + React 19 +
TypeScript, compiled to static files. No server, no API, no data fetching.

Chrome and controls come from **`@stephantechlab/ui`** (the STM brand kit,
private on GitHub Packages). What this repo adds on top is the *product's* own
design language.

### The concept, in one line

The page is set in the app's own two registers and wears the app's own marks, so
reading the page is the same act as reading a chapter in the editor.

Load-bearing consequences:

- **Two type registers.** Georgia for prose *and* for every section heading;
  Inter for chrome; JetBrains Mono for data and readouts. The heading being a
  serif is deliberate: the loudest type on the page should not be the one thing
  not speaking the product's language.
- **The mark system is real CSS**, not illustration. `.mk-certain` /
  `.mk-likely` / `.mk-unsure` / `.mk-entity` in `src/index.css` mirror the app's
  confidence taxonomy exactly, thresholds included (`src/lib/confidence-bands.ts`
  is copied from the app).
- **NO liquid glass.** No `backdrop-filter` panels, no specular `::before` ring,
  no glass pills. Depth is a hairline plus a faint tint. The one exception is the
  kit's own `Nav`, which is an iOS material bar by design.
- **Flat surfaces.** A shadow is reserved for something genuinely floating (the
  hero capture) or tactile.
- **No em dashes or en dashes in shipped copy.** House rule, and it was broken
  ~30 times before a review pass caught it. Verify against the BUILT BUNDLE, not
  the source: that is the only place the shipped/comment distinction resolves.

---

## Layout of the code

```
src/
  lib/
    orbPhysics.ts        copied UNMODIFIED from glass-editor. Pure engine.
    orbLens.ts           copied UNMODIFIED. The refraction, as numbers.
    palette.ts           the app's iOS speaker palette
    confidence-bands.ts  the app's certain/likely/unsure thresholds
    useReveal.ts         one IntersectionObserver, reveal-once
  components/
    Chrome.tsx           kit Nav + kit Footer + the app's Menubar
    Hero.tsx             two-line hook, capture cut by the fold
    HeroBackdrop.tsx     the orb at architectural scale, outlined, rotating
    Orb.tsx              the live mark: physics + lens, drawn as SVG paths
    Marks.tsx            the highlight-layer primitives
    Shot.tsx             a real screenshot in a window frame
    AppWidget.tsx        the app's REAL widget card, ported
    StmCredit.tsx        "A product of Srang Tech Mai"
    Narrative / Intelligence / Architecture / Capabilities / Evidence / Close
                         the sections, in that rough order
```

The four files copied from `glass-editor` are copied **on purpose and
unmodified**. If the app retunes its orb or moves a confidence threshold, copy
them again rather than editing here; the point is that the mark and the marks on
this page are provably the same objects the product uses.

---

## Deployment

Live target: **`latentwrite.srangtechmai.tech`**, served from the same
homeserver and the same Cloudflare Tunnel as `srangtechmai.tech`.

```
push main
   │
   ▼
.github/workflows/publish.yml   (GITHUB-hosted runner)
   builds Dockerfile -> static nginx image
   pushes ghcr.io/piyakorn2112/latent-write-site:latest  (+ :<sha>)
   │
   ▼
push the stm-page `deploy` branch
   homeserver self-hosted runner:
     docker login ghcr.io  ->  compose pull/up  ->  restart cloudflared
     container stm_latentwrite on stm-net
   │
   ▼
Cloudflare edge  ->  latentwrite.srangtechmai.tech
```

### Why the build is not on the homeserver

The self-hosted runner (`homeserver-stm`) is registered to the **stm-page repo
only**, and the GitHub account is a *User*, so there are no org-level runners
this repo could borrow. Building in GitHub-hosted CI and shipping an image means
the homeserver only has to pull. That split is forced, not chosen.

### The other repo's half

Lives in `stm-page` (branch `deploy`), because the tunnel and its `cloudflared`
container live there:

- `deploy/docker-compose.yml` — the `latentwrite` service, `pull_policy: always`
- `deploy/cloudflared-config.yml` — the ingress rule
- `.github/workflows/deploy.yml` — GHCR login, cloudflared restart, healthcheck
- `.github/workflows/tunnel-route.yml` — writes the DNS record via the CF API

---

## Outstanding

**One thing, and the site is live.** Everything on the server is deployed and
its healthcheck passes; the container is serving. Only the DNS record is
missing.

```bash
# a Cloudflare API token in the srangtechmai.tech account, Zone / DNS / Edit
gh secret set CF_API_TOKEN -R Piyakorn2112/stm-page

gh workflow run tunnel-route.yml -R Piyakorn2112/stm-page --ref deploy \
  -f hostname=latentwrite.srangtechmai.tech
```

Equivalent by hand: a **proxied** CNAME, `latentwrite` →
`adc21b2b-31dc-45b2-b23a-b568c67df3bc.cfargotunnel.com`.

### Known open design questions

- **Most sections share one shape.** Measured: 10 of 12 are left-aligned
  `h2` → lede → one grid. The per-section hooks are all *inside* a container
  shape that never varies, so the page still reads samey. Fixing it is
  page-level composition (lead with the artifact instead of the heading; put a
  heading beside its content; break the 1120px container; drop some ledes), not
  another per-section pass.
- **Intelligence should arguably be the page's biggest moment** and break the
  shared container width as the one licensed disruption. Proposed, not built.
- `public/orb.svg` is pre-existing, unreferenced, and different artwork from
  `orb-icon.svg`. Left untouched deliberately.

---

## Traps that already cost time

Each of these produced a wrong result with **no error message**.

### 1. A component that eats `data-shown` hides a whole section

`.reveal` starts at `opacity: 0` and needs `data-shown="true"`. React silently
drops props a component does not declare, so any kit component with narrow prop
types ate the attribute and left its subtree permanently invisible — correct
DOM, no warning, content simply not on the page. It happened to `Shot` (both
in-page screenshots) and then to `StatCard` (all four evidence figures, invisible
across several passes).

Fixed at the mechanism: the rule now also matches **descendants** of a marked
container and every section root carries the flag, so prop forwarding is no
longer load-bearing. Keep the probe that asserts no `.reveal` sits under 0.9
opacity after a full scroll — this failure is invisible to a screenshot.

### 2. A backtick inside a `<style>{\`…\`}` block breaks the build

It closes the template literal and yields a pile of unrelated TS parse errors.
Cost four separate build breaks. The blocks that keep attracting it now carry an
inline warning. Never write a backtick in CSS comments in this codebase.

### 3. Dark mode silently rendered the light ground

`src/index.css` `:root` is parsed *after* the kit's `tokens.css`, and a media
query adds no specificity — so a plain light `--bg` beat the kit's
`@media (prefers-color-scheme: dark)` value. Any page token overridden in the
light block **needs its dark partner restated**. Caught by reading the computed
background, not by looking.

### 4. `npm ci` cannot work in this image

Rolldown (Vite 8's bundler) ships per-platform native bindings as optional deps.
macOS resolves the darwin binding; linux takes the wasm32-wasi path and pulls
`@napi-rs/wasm-runtime` plus its own `@emnapi/*`. A lockfile generated on a Mac
genuinely does not describe the linux tree, and `npm ci` refuses it.
`--package-lock-only --os=linux --cpu=x64` was tried and changed nothing. The
Dockerfile uses `npm install`. If `ci` is ever wanted back, generate the lockfile
on linux; do not fight the resolver in the Dockerfile.

### 5. GHCR rejects the repository name as-is

`github.repository` is `Piyakorn2112/…` and registry names must be lowercase.
The workflow lowercases it in a step; there is no built-in lowercased context.

### 6. cloudflared does not reload its own config

Its config is a bind mount, so editing it changes nothing about the service
definition and `compose up -d` leaves the tunnel on the ingress it loaded at
start. The deploy restarts it explicitly. Without that, a new hostname resolves
at the edge and then 404s from the tunnel — which looks exactly like a DNS
problem and is not one.

### 7. The tunnel's origin cert cannot write this zone's DNS

`cloudflared tunnel route dns` fails with `1002 Tunnel not found`. The tunnel was
created in the **srangtechmai.tech** Cloudflare account via the API, while the
`cert.pem` on the homeserver belongs to a *different* account. The credential
that authorises the tunnel to run is not the one that can edit the zone. DNS goes
through the Cloudflare API with a scoped token. `stm-page/deploy/README.md`
documented this before it was rediscovered the hard way.

### 8. `scroll-behavior: smooth` breaks screenshot probes

It also governs programmatic `scrollTo`, so a jump back to the top is still
animating when the shutter fires. This produced a screenshot that looked like a
collapsed layout; measuring the container widths showed everything correct. Any
probe that jumps must inject `html{scroll-behavior:auto}` first. **The instrument
was broken, not the page** — check the instrument before reporting a defect.

---

## Working on it

```bash
NPM=/Users/piyakorn/.nvm/versions/node/v24.11.1/bin/npm   # nvm shim is broken
                                                          # in non-interactive shells
$NPM run dev
./node_modules/.bin/tsc --noEmit -p tsconfig.app.json
./node_modules/.bin/vite build
```

The brand kit is private; auth comes from the `//npm.pkg.github.com/:_authToken`
line in `~/.npmrc`. `.npmrc` in this repo only points the scope at the registry
and holds no secret.

Visual changes should be verified headlessly in **both schemes** rather than
eyeballed. Playwright is not a dependency here; the harnesses used so far import
it from `../../Srang Tech Mai/stm-page/node_modules/playwright`.
