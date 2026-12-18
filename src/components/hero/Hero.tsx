"use client";

import Link from "next/link";
import { ArrowRight, CheckCircle2, ShieldCheck, Sparkles, Compass } from "lucide-react";
import { HOME_PAGE_DATA } from "@/constants/site-content";

export default function Hero() {
  const { hero } = HOME_PAGE_DATA;

  return (
    <section className="relative bg-gradient-to-br from-brand-deep via-brand-dark to-brand-accent1 overflow-hidden text-white pt-28 pb-20 md:pt-36 md:pb-24 lg:pt-40 lg:pb-28 border-b border-white/10">
      {/* Background Radiance & Lighting Orbs */}
      <div className="absolute top-0 left-1/4 w-[600px] h-[600px] rounded-full bg-brand-primary/20 blur-[160px] pointer-events-none" />
      <div className="absolute bottom-0 right-1/4 w-[600px] h-[600px] rounded-full bg-brand-accent2/20 blur-[160px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="flex flex-col lg:flex-row items-center gap-12 lg:gap-14">
          {/* Left Hero Content */}
          <div className="flex-1 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs sm:text-sm font-bold bg-white/10 backdrop-blur-md border border-white/20 text-brand-light mb-6 shadow-md">
              <Sparkles className="w-4 h-4 text-brand-light" />
              <span>{hero.badge}</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-white tracking-tight leading-[1.08] mb-6 drop-shadow">
              {hero.h1}
            </h1>

            <p className="text-base sm:text-lg lg:text-xl text-slate-300 mb-9 max-w-2xl mx-auto lg:mx-0 leading-relaxed font-medium">
              {hero.subHeading}
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 mb-9">
              <Link
                href={hero.primaryCta.href}
                className="w-full sm:w-auto inline-flex items-center justify-center px-8 py-4 text-base font-black rounded-full text-white bg-brand-primary hover:bg-brand-hover shadow-xl shadow-brand-primary/30 transition-all hover:scale-[1.02] active:scale-95"
              >
                <span>{hero.primaryCta.label}</span>
                <ArrowRight className="ml-2 w-5 h-5" />
              </Link>
              <Link
                href={hero.secondaryCta.href}
                className="w-full sm:w-auto inline-flex items-center justify-center px-8 py-4 text-base font-black rounded-full text-white bg-white/10 border border-white/25 hover:bg-white/20 backdrop-blur-md transition-all active:scale-95"
              >
                <span>{hero.secondaryCta.label}</span>
              </Link>
            </div>

            <div className="inline-flex flex-wrap items-center justify-center lg:justify-start gap-x-4 gap-y-2 py-2.5 px-4 rounded-xl bg-white/5 backdrop-blur-md border border-white/10 text-slate-300 text-xs font-semibold">
              <span className="inline-flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-brand-light shrink-0" />
                <span>Indian &amp; International Markets</span>
              </span>
              <span className="hidden sm:inline text-white/20">•</span>
              <span>B2B, B2C &amp; Healthcare</span>
              <span className="hidden sm:inline text-white/20">•</span>
              <span>End-to-End Execution Support</span>
            </div>
          </div>

          {/* Right Side Showcase: 4 Service Pathways + Project Enquiry Box */}
          <div className="flex-1 relative w-full max-w-2xl lg:max-w-none">
            <div className="relative bg-gradient-to-b from-white/15 to-white/5 backdrop-blur-xl rounded-[2.25rem] border border-white/20 p-6 sm:p-7 shadow-2xl">
              <div className="flex items-center justify-between pb-4 border-b border-white/15 mb-5">
                <div className="flex items-center gap-2">
                  <Compass className="w-4 h-4 text-brand-light" />
                  <span className="text-xs font-black uppercase tracking-widest text-white/90">
                    Service Pathways
                  </span>
                </div>
                <span className="text-[11px] font-bold text-brand-light bg-brand-primary/20 border border-brand-primary/30 px-3 py-1 rounded-full">
                  4 Ways We Help
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 mb-5">
                {hero.pathways.map((pathway) => (
                  <Link
                    key={pathway.number}
                    href={pathway.href}
                    className="group p-4 rounded-2xl bg-white/10 border border-white/15 hover:bg-white/15 hover:border-brand-light/40 transition-all flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-[11px] font-black tracking-widest text-brand-light">
                          {pathway.number}.
                        </span>
                        <ArrowRight className="w-3.5 h-3.5 text-white/60 group-hover:text-white group-hover:translate-x-0.5 transition-all" />
                      </div>
                      <h2 className="text-sm sm:text-base font-black text-white mb-1.5">
                        {pathway.title}
                      </h2>
                      <p className="text-xs text-slate-300 leading-relaxed font-medium">
                        {pathway.description}
                      </p>
                    </div>
                    <div className="mt-3 pt-2.5 border-t border-white/10 text-[11px] font-bold text-brand-light group-hover:text-white inline-flex items-center gap-1">
                      <span>{pathway.ctaLabel}</span>
                      <span>→</span>
                    </div>
                  </Link>
                ))}
              </div>

              {/* Project Enquiry Callout inside Glass Card */}
              <div className="p-4 sm:p-5 rounded-2xl bg-black/30 border border-white/15 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-brand-light mb-1">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>{hero.projectEnquiry.heading}</span>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed max-w-md">
                    {hero.projectEnquiry.text}
                  </p>
                </div>
                <Link
                  href={hero.projectEnquiry.href}
                  className="shrink-0 inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-full bg-white text-brand-deep hover:bg-slate-100 text-xs font-black shadow-lg transition-all whitespace-nowrap"
                >
                  <span>{hero.projectEnquiry.ctaLabel}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
