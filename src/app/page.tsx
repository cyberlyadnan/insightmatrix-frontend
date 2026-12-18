import { Metadata } from "next";
import Hero from "@/components/hero/Hero";
import WhyInsightMatrix from "@/components/home/WhyInsightMatrix";
import OurServicesSection from "@/components/home/OurServicesSection";
import TrustSection from "@/components/home/TrustSection";
import GlobalCoverageSection from "@/components/home/GlobalCoverageSection";
import ResearchProcessSection from "@/components/home/ResearchProcessSection";
import TrustedBy from "@/components/home/TrustedBy";
import QualitySection from "@/components/home/QualitySection";
import CtaSection from "@/components/home/CtaSection";
import { HOME_PAGE_DATA } from "@/constants/site-content";

export const metadata: Metadata = {
  title: HOME_PAGE_DATA.seo.title,
  description: HOME_PAGE_DATA.seo.metaDescription,
  alternates: { canonical: "https://insightmatrix.online/" },
};

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen bg-white">
      {/* 1. HERO + SCROLL-ZOOM VIDEO + SERVICE PATHWAYS */}
      <Hero />

      {/* 2. WHY INSIGHTMATRIX */}
      <WhyInsightMatrix />

      {/* 3. OUR SERVICES (4 CATEGORIES) */}
      <OurServicesSection />

      {/* 4. WHO WE WORK WITH (6 SEGMENTS) */}
      <TrustSection />

      {/* 5. GLOBAL RESEARCH CAPABILITIES (6 REGIONS) */}
      <GlobalCoverageSection />

      {/* 6. HOW WE WORK (4 STEPS) */}
      <ResearchProcessSection />

      {/* 7. TRUST, CASE STUDIES & QUALITY PROCEDURES */}
      <TrustedBy />
      <QualitySection />

      {/* 8. FINAL CALL TO ACTION */}
      <CtaSection />
    </div>
  );
}
