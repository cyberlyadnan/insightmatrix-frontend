"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Globe, Search } from "lucide-react";
import { GLOBAL_COVERAGE_PAGE_DATA } from "@/constants/site-content";

export default function GlobalCoverageClientView() {
  const [selectedRegion, setSelectedRegion] = useState<string>("all");
  const [search, setSearch] = useState("");

  const filteredRegions = useMemo(() => {
    const q = search.trim().toLowerCase();
    return GLOBAL_COVERAGE_PAGE_DATA.regions
      .filter((r) => selectedRegion === "all" || r.id === selectedRegion)
      .map((r) => {
        if (!q) return r;
        const matchedCountries = r.countries.filter((c) => c.toLowerCase().includes(q));
        const regionMatch =
          r.name.toLowerCase().includes(q) ||
          r.description.toLowerCase().includes(q) ||
          r.audiences.some((a) => a.toLowerCase().includes(q));
        if (regionMatch) return r;
        if (matchedCountries.length > 0) {
          return { ...r, countries: matchedCountries };
        }
        return null;
      })
      .filter(Boolean) as typeof GLOBAL_COVERAGE_PAGE_DATA.regions;
  }, [selectedRegion, search]);

  return (
    <div className="bg-white min-h-screen">
      <section className="relative pt-36 pb-20 lg:pt-44 lg:pb-24 bg-gradient-to-br from-brand-deep via-brand-dark to-brand-accent1 text-white overflow-hidden">
        <div className="absolute top-0 right-1/4 w-[500px] h-[500px] rounded-full bg-brand-primary/20 blur-[160px] pointer-events-none" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center lg:text-left">
          <div className="max-w-3xl">
            <span className="inline-block px-4 py-1.5 rounded-full bg-white/10 border border-white/20 text-xs font-black uppercase tracking-widest text-brand-light mb-5">
              Global Research Coverage
            </span>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-white tracking-tight leading-tight mb-5">
              {GLOBAL_COVERAGE_PAGE_DATA.heading}
            </h1>
            <p className="text-base sm:text-xl text-slate-300 leading-relaxed font-medium mb-9">
              {GLOBAL_COVERAGE_PAGE_DATA.subtitle}
            </p>
            <div className="flex flex-wrap gap-4 justify-center lg:justify-start">
              <Link
                href="/request-feasibility"
                className="px-8 py-4 bg-brand-primary hover:bg-brand-hover text-white font-black rounded-full shadow-xl transition-all inline-flex items-center gap-2"
              >
                <span>Request Market Feasibility</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/services"
                className="px-8 py-4 bg-white/10 border border-white/25 text-white font-black rounded-full hover:bg-white/20 backdrop-blur-md transition-all"
              >
                Explore Services
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Search & Region Filter Bar */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-8 relative z-20">
        <div className="bg-white rounded-[2rem] p-4 lg:p-6 shadow-xl border border-slate-100 flex flex-col md:flex-row gap-4 items-center justify-between">
          <div className="relative flex-1 w-full">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search country, region, or audience (e.g. India, USA, UK, Healthcare)..."
              className="w-full pl-11 pr-4 py-3.5 bg-[#f8faff] border border-blue-100/60 rounded-2xl text-sm font-semibold text-gray-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-primary/25"
            />
          </div>

          <div className="flex flex-wrap gap-2 w-full md:w-auto">
            <button
              type="button"
              onClick={() => setSelectedRegion("all")}
              className={`px-3.5 py-2.5 rounded-xl text-xs font-black transition-all ${
                selectedRegion === "all"
                  ? "bg-brand-primary text-white shadow-sm"
                  : "bg-[#f8faff] text-slate-600 hover:bg-slate-100 border border-slate-100"
              }`}
            >
              All Regions
            </button>
            {GLOBAL_COVERAGE_PAGE_DATA.regions.map((reg) => (
              <button
                key={reg.id}
                type="button"
                onClick={() => setSelectedRegion(reg.id)}
                className={`px-3.5 py-2.5 rounded-xl text-xs font-black transition-all ${
                  selectedRegion === reg.id
                    ? "bg-brand-primary text-white shadow-sm"
                    : "bg-[#f8faff] text-slate-600 hover:bg-slate-100 border border-slate-100"
                }`}
              >
                {reg.name}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Regional Cards & Directory */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 space-y-8">
        {filteredRegions.length === 0 ? (
          <div className="rounded-[2rem] border border-dashed border-slate-200 bg-slate-50 px-8 py-14 text-center">
            <p className="text-base font-black text-gray-900">
              No matching markets shown in the directory overview
            </p>
            <p className="text-sm text-slate-600 mt-1 mb-5">
              Need fieldwork in another specific country or niche cohort? Submit your brief and our
              team will check feasibility.
            </p>
            <Link
              href="/request-feasibility"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-brand-primary text-white text-xs font-black"
            >
              <span>Request Market Feasibility</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        ) : (
          filteredRegions.map((region) => (
            <div
              key={region.id}
              className="rounded-[2rem] border border-slate-100 bg-white p-7 sm:p-9 shadow-sm hover:shadow-xl hover:border-brand-primary/30 transition-all"
            >
              <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
                <div className="max-w-2xl">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-11 h-11 rounded-2xl bg-brand-subtle text-brand-primary flex items-center justify-center shrink-0">
                      <Globe className="w-5 h-5" />
                    </div>
                    <h2 className="text-2xl font-black text-gray-900">{region.name}</h2>
                  </div>
                  <p className="text-sm text-slate-600 font-medium leading-relaxed mb-5">
                    {region.description}
                  </p>

                  <div className="text-[11px] font-black uppercase tracking-widest text-slate-400 mb-2">
                    Key Markets Covered
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {region.countries.map((countryName) => (
                      <span
                        key={countryName}
                        className="px-3 py-1.5 rounded-xl bg-[#f8faff] border border-blue-100/70 text-xs font-bold text-gray-800"
                      >
                        {countryName}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="lg:w-80 shrink-0 rounded-2xl bg-[#f8faff] border border-blue-100/70 p-6 space-y-3">
                  <div className="text-[11px] font-black uppercase tracking-widest text-brand-primary">
                    Audience Capabilities
                  </div>
                  <div className="space-y-2">
                    {region.audiences.map((aud) => (
                      <div
                        key={aud}
                        className="flex items-center gap-2 text-xs font-bold text-slate-700"
                      >
                        <CheckCircle2 className="w-4 h-4 text-brand-primary shrink-0" />
                        <span>{aud}</span>
                      </div>
                    ))}
                  </div>
                  <div className="pt-2">
                    <Link
                      href="/request-feasibility"
                      className="inline-flex items-center gap-1.5 text-xs font-black text-brand-primary hover:underline"
                    >
                      <span>Check {region.name} Feasibility</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </section>
    </div>
  );
}
