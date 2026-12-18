import { Metadata } from "next";
import Link from "next/link";
import React from "react";
import {
  ArrowRight,
  Building2,
  Car,
  CheckCircle2,
  Cpu,
  Factory,
  GraduationCap,
  Landmark,
  Plane,
  Shield,
  ShoppingBag,
  ShoppingCart,
  Stethoscope,
  Utensils,
} from "lucide-react";
import { INDUSTRIES_PAGE_DATA } from "@/constants/site-content";

export const metadata: Metadata = {
  title: INDUSTRIES_PAGE_DATA.seo.title,
  description: INDUSTRIES_PAGE_DATA.seo.metaDescription,
  alternates: { canonical: "https://insightmatrix.online/industries" },
};

const ICON_BY_ID: Record<string, React.ComponentType<{ className?: string }>> = {
  "healthcare-pharmaceuticals": Stethoscope,
  "technology-it": Cpu,
  "financial-services-banking": Landmark,
  "consumer-goods-fmcg": ShoppingBag,
  "retail-ecommerce": ShoppingCart,
  "automotive-mobility": Car,
  "travel-hospitality": Plane,
  "manufacturing-industrial": Factory,
  education: GraduationCap,
  "government-public-sector": Shield,
  "food-beverage": Utensils,
  "professional-services": Building2,
};

export default function IndustriesPage() {
  return (
    <div className="bg-white min-h-screen">
      {/* Header Banner */}
      <section className="relative pt-36 pb-20 lg:pt-44 lg:pb-24 bg-gradient-to-r from-brand-accent1 via-brand-primary to-brand-accent2 text-white overflow-hidden">
        <div className="absolute inset-0 z-0 pointer-events-none">
          <div className="absolute top-[-10%] left-[-10%] w-[45%] h-[45%] rounded-full bg-white/10 blur-3xl mix-blend-overlay" />
          <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-brand-accent1/20 blur-3xl mix-blend-overlay" />
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center lg:text-left">
          <div className="max-w-3xl">
            <span className="inline-block px-4 py-1.5 rounded-full bg-white/10 border border-white/20 text-xs font-black uppercase tracking-widest text-white mb-5">
              Industries We Support
            </span>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-white tracking-tight leading-tight mb-5">
              {INDUSTRIES_PAGE_DATA.heading}
            </h1>
            <p className="text-lg sm:text-xl text-white/90 leading-relaxed font-medium mb-9">
              {INDUSTRIES_PAGE_DATA.subtitle}
            </p>
            <div className="flex flex-wrap gap-4 justify-center lg:justify-start">
              <Link
                href="/request-feasibility"
                className="px-8 py-4 bg-white text-brand-primary font-black rounded-full hover:bg-gray-50 shadow-xl transition-all hover:scale-[1.02] active:scale-95 inline-flex items-center gap-2"
              >
                <span>Request Project Feasibility</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/services"
                className="px-8 py-4 bg-white/10 border border-white/30 text-white font-black rounded-full hover:bg-white/20 backdrop-blur-md transition-all"
              >
                Explore All Services
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 12 Industries Detailed Cards */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
          {INDUSTRIES_PAGE_DATA.industries.map((ind) => {
            const Icon = ICON_BY_ID[ind.id] || Building2;
            return (
              <div
                key={ind.id}
                id={ind.id}
                className="group bg-white border border-slate-100 rounded-[2rem] p-7 sm:p-8 shadow-sm hover:shadow-2xl hover:shadow-brand-primary/10 hover:border-brand-primary/30 transition-all duration-300 flex flex-col justify-between"
              >
                <div>
                  <div className="w-13 h-13 rounded-2xl bg-brand-subtle text-brand-primary flex items-center justify-center mb-5 group-hover:bg-brand-primary group-hover:text-white transition-all shadow-sm border border-brand-light/30">
                    <Icon className="w-6 h-6" />
                  </div>

                  <h2 className="text-xl font-black text-gray-900 mb-2.5 tracking-tight group-hover:text-brand-primary transition-colors">
                    {ind.name}
                  </h2>
                  <p className="text-sm text-slate-600 leading-relaxed font-medium mb-5">
                    {ind.overview}
                  </p>

                  <div className="space-y-4 pt-4 border-t border-slate-100">
                    <div>
                      <div className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2">
                        Common Research Requirements
                      </div>
                      <div className="space-y-1.5">
                        {ind.requirements.map((req) => (
                          <div
                            key={req}
                            className="flex items-center gap-2 text-xs font-semibold text-slate-700"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5 text-brand-primary shrink-0" />
                            <span>{req}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div>
                      <div className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2">
                        Target Audiences
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {ind.audiences.map((aud) => (
                          <span
                            key={aud}
                            className="px-2.5 py-1 rounded-full bg-slate-50 border border-slate-200/70 text-[11px] font-bold text-slate-600"
                          >
                            {aud}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap gap-2">
                    {ind.serviceLinks.map((svc) => (
                      <Link
                        key={svc.label}
                        href={svc.href}
                        className="text-xs font-black text-brand-primary hover:underline inline-flex items-center gap-1"
                      >
                        <span>{svc.label}</span>
                        <ArrowRight className="w-3 h-3" />
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Bottom CTA Banner */}
        <div className="mt-20 rounded-[2.5rem] bg-gradient-to-r from-brand-dark via-brand-accent1 to-brand-dark p-8 sm:p-12 text-white flex flex-col lg:flex-row items-center justify-between gap-6 shadow-2xl">
          <div className="max-w-2xl text-center lg:text-left">
            <h2 className="text-2xl sm:text-3xl font-black mb-2">
              Need Industry-Specific Audience Feasibility?
            </h2>
            <p className="text-sm sm:text-base text-slate-300 font-medium">
              Share your target criteria, markets, and sample needs with our team for practical
              execution recommendations.
            </p>
          </div>
          <Link
            href="/request-feasibility"
            className="shrink-0 inline-flex items-center gap-2 px-8 py-4 rounded-full bg-white text-brand-deep font-black text-sm hover:bg-slate-100 shadow-xl transition-all"
          >
            <span>Request Project Feasibility</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}
