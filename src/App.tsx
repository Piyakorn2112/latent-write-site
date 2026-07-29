import { HeroSection } from "./components/HeroSection";
import { ProblemSection } from "./components/ProblemSection";
import { ArgumentSection } from "./components/ArgumentSection";
import { VisionSection } from "./components/VisionSection";
import { IntelligenceShowcase } from "./components/IntelligenceShowcase";
import { WidgetGallery } from "./components/WidgetGallery";
import { TimelineShowcase } from "./components/TimelineShowcase";
import { SystemsSection } from "./components/SystemsSection";
import { FeaturesSection } from "./components/FeaturesSection";
import { RendererSection } from "./components/RendererSection";
import { ProofSection } from "./components/ProofSection";
import { PricingSection } from "./components/PricingSection";
import { TechSection } from "./components/TechSection";
import { CTASection } from "./components/CTASection";
import { Disclaimer } from "./components/Disclaimer";
import { Navbar } from "./components/Navbar";
import { Footer } from "./components/Footer";

function App() {
  return (
    <>
      <Navbar />
      <main>
        <HeroSection />

        {/* Tension: the problem long-form fiction has */}
        <ProblemSection />

        {/* Approach: how the editor is shaped */}
        <ArgumentSection />

        {/* The thesis statement */}
        <VisionSection />

        {/* Show the product working — the core "story intelligence" */}
        <div id="intelligence">
          <IntelligenceShowcase />
          <WidgetGallery />
          <TimelineShowcase />
        </div>

        {/* How it's built */}
        <div id="architecture">
          <SystemsSection />
        </div>

        {/* What it does, in depth */}
        <div id="features">
          <FeaturesSection />
        </div>

        {/* The pipeline inside the workspace */}
        <div id="renderer">
          <RendererSection />
        </div>

        {/* Evidence: a working pipeline */}
        <div id="proof">
          <ProofSection />
        </div>

        {/* Free vs Pro — local-first licensing */}
        <div id="pricing">
          <PricingSection />
        </div>

        {/* Quiet credit */}
        <TechSection />

        {/* The close */}
        <CTASection />

        {/* Honest about what it isn't */}
        <Disclaimer />
      </main>
      <Footer />
    </>
  );
}

export default App;
