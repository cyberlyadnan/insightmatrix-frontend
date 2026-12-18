"use client";

import Link from "next/link";
import { Globe, CheckCircle2, ArrowRight, Sparkles } from "lucide-react";
import { HOME_PAGE_DATA } from "@/constants/site-content";

export default function GlobalCoverageSection() {
  const { globalCoverage } = HOME_PAGE_DATA;

  return (
    <section className="py-24 bg-white relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-12 gap-12 items-center">
          {/* Left Copy */}
          <div className="lg:col-span-5 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-brand-primary/10 border border-brand-primary/20 text-brand-primary text-xs font-black uppercase tracking-widest mb-5">
              <Sparkles className="w-3.5 h-3.5 text-brand-primary" />
              <span>Global Research Capabilities</span>
            </div>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-gray-900 tracking-tight mb-6 leading-tight">
              {globalCoverage.heading}
            </h2>
            <p className="text-base sm:text-lg text-slate-600 leading-relaxed font-medium mb-8">
              {globalCoverage.text}
            </p>

            <div className="p-6 sm:p-7 rounded-[2rem] bg-[#f7faff] border border-blue-100/60 mb-8 space-y-3.5 shadow-sm text-left">
              <div className="flex items-center gap-3">
                <CheckCircle2 className="w-5 h-5 text-brand-primary shrink-0" />
                <span className="text-sm font-bold text-gray-800">
                  Dedicated India fieldwork plus international market reach
                </span>
              </div>
              <div className="flex items-center gap-3">
                <CheckCircle2 className="w-5 h-5 text-brand-primary shrink-0" />
                <span className="text-sm font-bold text-gray-800">
                  Native language translation, localization &amp; cultural adaptation
                </span>
              </div>
              <div className="flex items-center gap-3">
                <CheckCircle2 className="w-5 h-5 text-brand-primary shrink-0" />
                <span className="text-sm font-bold text-gray-800">
                  Single-point coordination across multi-country timelines
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-4">
              <Link
                href="/request-feasibility"
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-brand-primary hover:bg-brand-hover text-white text-sm font-black shadow-lg shadow-brand-primary/25 transition-all"
              >
                <span>Check Market Feasibility</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/global-coverage"
                className="inline-flex items-center gap-2 text-sm font-black text-brand-primary hover:text-brand-hover hover:gap-3 transition-all"
              >
                <span>View Coverage Directory</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          {/* Right 6 Regions Visual Cards */}
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-5">
            {globalCoverage.regions.map((region) => (
              <Link
                key={region.name}
                href="/global-coverage"
                className="group p-6 rounded-[2rem] bg-white border border-slate-100 hover:border-brand-primary/40 hover:shadow-xl hover:shadow-brand-primary/10 transition-all duration-300"
              >
                <div className="flex items-center justify-between mb-4">
                  <div className="w-11 h-11 rounded-2xl bg-brand-subtle text-brand-primary flex items-center justify-center group-hover:bg-brand-primary group-hover:text-white transition-all shadow-sm">
                    <Globe className="w-5 h-5" />
                  </div>
                  <span className="text-[10px] font-black uppercase tracking-wider text-brand-primary bg-brand-subtle border border-brand-light/30 px-2.5 py-1 rounded-full">
                    Regional Support
                  </span>
                </div>
                <h3 className="text-lg font-black text-gray-900 mb-1.5 group-hover:text-brand-primary transition-colors">
                  {region.name}
                </h3>
                <p className="text-xs font-bold text-slate-700 mb-1">{region.markets}</p>
                <p className="text-xs font-medium text-slate-500">{region.focus}</p>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
