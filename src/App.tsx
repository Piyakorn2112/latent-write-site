import { TooltipProvider } from "@stephantechlab/ui";
import { SiteNav, SiteFooter } from "./components/Chrome";
import { Hero } from "./components/Hero";
import { ProblemBand, ShapeBand } from "./components/Narrative";
import { IntelligenceBand, PanelBand, StoryGraphBand } from "./components/Intelligence";
import { ArchitectureBand } from "./components/Architecture";
import { CapabilitiesBand, RendererBand } from "./components/Capabilities";
import { EvidenceBand, PricingBand } from "./components/Evidence";
import { CloseBand, EdgesBand } from "./components/Close";

/* ─────────────────────────────────────────────────────────────────────────
   The page, in the order it argues.

     Hero          the product, working, with the pitch as its manuscript
     Problem       four unmarked scenarios — the only bare prose on the page
     Shape         surface · memory · pipeline
     Intelligence  the marks, including the uncertainty
     Panel         the live widgets
     Story graph   the whole novel on one tension curve
     Architecture  a novel is a folder, and you can add tools to it
     Capabilities  six things it does, each with its readout
     Renderer      the pipeline that lives inside
     Evidence      the figures
     Pricing       free, and Pro
     Edges         what it doesn't do
     Close         the real app icon, and the download

   The bands alternate ground (`band--soft`) rather than sitting on one flat
   field, which is what gives a long single-page site a pulse.
   ───────────────────────────────────────────────────────────────────────── */

export default function App() {
  return (
    // The kit's Tooltip and Menubar contents are portalled; the provider has to
    // sit above everything that renders them.
    <TooltipProvider>
      <SiteNav />
      <main>
        <Hero />
        <ProblemBand />
        <ShapeBand />
        <IntelligenceBand />
        <PanelBand />
        <StoryGraphBand />
        <ArchitectureBand />
        <CapabilitiesBand />
        <RendererBand />
        <EvidenceBand />
        <PricingBand />
        {/* Edges BEFORE Close. The page used to end on seven caveats after
            the download button, so its last full-weight beat was small print
            rather than the release the CTA is for. Air the limits, then let the
            reader act. */}
        <EdgesBand />
        <CloseBand />
      </main>
      <SiteFooter />
    </TooltipProvider>
  );
}
