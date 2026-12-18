"use client";

import Link from "next/link";
import { HOME_PAGE_DATA } from "@/constants/site-content";
import {
  Building2,
  Briefcase,
  Stethoscope,
  Landmark,
  Rocket,
  GraduationCap,
  ArrowRight,
  Sparkles,
} from "lucide-react";

const segmentIcons = [Building2, Briefcase, Stethoscope, Landmark, Rocket, GraduationCap];

export default function TrustSection() {
  const { trustSection } = HOME_PAGE_DATA;

  return (
    <section className="py-24 bg-[#f8faff] border-y border-slate-100 relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="max-w-3xl mx-auto text-center mb-16">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-brand-primary/10 border border-brand-primary/20 text-brand-primary text-xs font-black uppercase tracking-widest mb-4">
            <Sparkles className="w-3.5 h-3.5 text-brand-primary" />
            <span>Who We Work With</span>
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-gray-900 tracking-tight leading-tight mb-5">
            {trustSection.heading}
          </h2>
          <p className="text-base sm:text-lg text-slate-600 leading-relaxed font-medium">
            {trustSection.text}
          </p>
        </div>

        {/* 6 Client Types Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {trustSection.segments.map((seg, idx) => {
            const Icon = segmentIcons[idx % segmentIcons.length];
            return (
              <Link
                key={seg.title}
                href={seg.href}
                className="p-7 rounded-[2rem] bg-white border border-slate-100 hover:border-brand-primary/30 transition-all duration-300 hover:shadow-xl hover:shadow-brand-primary/10 group hover:-translate-y-1 flex flex-col justify-between"
              >
                <div>
                  <div className="w-13 h-13 rounded-2xl bg-brand-subtle shadow-sm flex items-center justify-center mb-5 text-brand-primary group-hover:bg-brand-primary group-hover:text-white transition-all duration-300">
                    <Icon className="w-6 h-6" />
                  </div>
                  <h3 className="text-lg font-black text-gray-900 mb-2 group-hover:text-brand-primary transition-colors">
                    {seg.title}
                  </h3>
                  <p className="text-sm font-medium text-slate-600 leading-relaxed">
                    {seg.description}
                  </p>
                </div>
                <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-brand-primary">
                  <span>Explore Relevant Solutions</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </div>
              </Link>
            );
          })}
        </div>

        <div className="mt-14 text-center">
          <Link
            href={trustSection.ctaHref}
            className="inline-flex items-center gap-2 px-9 py-4 rounded-full bg-brand-primary hover:bg-brand-hover text-white font-black text-sm shadow-xl shadow-brand-primary/25 transition-all hover:-translate-y-0.5 active:scale-95"
          >
            <span>{trustSection.ctaLabel}</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
