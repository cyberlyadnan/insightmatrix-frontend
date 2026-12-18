import Link from "next/link";
import { ArrowRight, Globe, Layers, Target, Users, FileCheck2 } from "lucide-react";
import { HOME_PAGE_DATA } from "@/constants/site-content";

export default function TrustedBy() {
  const { credibilitySection } = HOME_PAGE_DATA;

  return (
    <section className="py-24 bg-[#fafafa] border-t border-slate-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="inline-block px-4 py-1.5 rounded-full bg-brand-primary/10 border border-brand-primary/20 text-brand-primary text-xs font-black uppercase tracking-widest mb-4">
            Trust &amp; Credibility
          </span>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-gray-900 tracking-tight mb-5">
            {credibilitySection.heading}
          </h2>
          <p className="text-base sm:text-lg text-slate-600 leading-relaxed font-medium">
            {credibilitySection.sub}
          </p>
        </div>

        {/* Structured Case Study Showcase (No fake logos/testimonials) */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-7">
          {credibilitySection.caseStudies.map((cs, idx) => (
            <div
              key={idx}
              className="group rounded-[2rem] bg-white p-7 sm:p-8 border border-slate-100 shadow-sm hover:shadow-2xl hover:shadow-brand-primary/10 hover:border-brand-primary/30 transition-all duration-300 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-5">
                  <span className="text-[11px] font-black uppercase tracking-widest text-brand-primary bg-brand-subtle px-3 py-1 rounded-full">
                    {cs.industry}
                  </span>
                  <span className="text-xs font-bold text-slate-400">Case Brief 0{idx + 1}</span>
                </div>

                <div className="space-y-4 text-sm">
                  <div>
                    <div className="flex items-center gap-1.5 text-[11px] font-black uppercase tracking-wider text-slate-400 mb-1">
                      <Target className="w-3.5 h-3.5 text-brand-primary" />
                      <span>Research Objective</span>
                    </div>
                    <p className="font-bold text-gray-900 leading-snug">{cs.researchObjective}</p>
                  </div>

                  <div>
                    <div className="flex items-center gap-1.5 text-[11px] font-black uppercase tracking-wider text-slate-400 mb-1">
                      <Users className="w-3.5 h-3.5 text-brand-primary" />
                      <span>Target Audience</span>
                    </div>
                    <p className="text-xs font-semibold text-slate-600">{cs.targetAudience}</p>
                  </div>

                  <div>
                    <div className="flex items-center gap-1.5 text-[11px] font-black uppercase tracking-wider text-slate-400 mb-1">
                      <Globe className="w-3.5 h-3.5 text-brand-primary" />
                      <span>Markets Covered</span>
                    </div>
                    <p className="text-xs font-semibold text-slate-600">{cs.marketsCovered}</p>
                  </div>

                  <div>
                    <div className="flex items-center gap-1.5 text-[11px] font-black uppercase tracking-wider text-slate-400 mb-1">
                      <Layers className="w-3.5 h-3.5 text-brand-primary" />
                      <span>Execution Approach</span>
                    </div>
                    <p className="text-xs font-medium text-slate-600 leading-relaxed">
                      {cs.executionApproach}
                    </p>
                  </div>

                  <div className="p-3.5 rounded-2xl bg-[#f8faff] border border-blue-100/60">
                    <div className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-wider text-brand-primary mb-1">
                      <FileCheck2 className="w-3.5 h-3.5" />
                      <span>Project Deliverable</span>
                    </div>
                    <p className="text-xs font-bold text-gray-800">{cs.outcomeDeliverable}</p>
                  </div>
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between">
                <Link
                  href={`/services/${cs.slug}`}
                  className="inline-flex items-center gap-1.5 text-xs font-black text-brand-primary hover:gap-2.5 transition-all"
                >
                  <span>Related Service Capabilities</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-12 text-center">
          <Link
            href="/research"
            className="inline-flex items-center gap-2 text-sm font-black text-brand-primary hover:text-brand-hover transition-colors"
          >
            <span>Explore Research Knowledge &amp; Insights</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
