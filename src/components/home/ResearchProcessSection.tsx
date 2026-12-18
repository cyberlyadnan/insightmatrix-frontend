"use client";

import { MessageSquare, FileSearch, PlayCircle, CheckCircle2 } from "lucide-react";
import { HOME_PAGE_DATA } from "@/constants/site-content";

const stepIcons = [MessageSquare, FileSearch, PlayCircle, CheckCircle2];

export default function ResearchProcessSection() {
  const { researchProcess } = HOME_PAGE_DATA;

  return (
    <section className="py-24 bg-[#0B0F19] text-white relative overflow-hidden">
      <div className="absolute -top-32 -left-32 w-96 h-96 bg-brand-primary/20 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute -bottom-32 -right-32 w-96 h-96 bg-brand-accent2/20 rounded-full blur-[140px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="max-w-3xl mx-auto text-center mb-16">
          <span className="inline-block px-4 py-1.5 rounded-full bg-brand-primary/20 border border-brand-primary/30 text-brand-light text-xs font-black uppercase tracking-widest mb-4">
            How We Work
          </span>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white tracking-tight mb-5">
            {researchProcess.heading}
          </h2>
          <p className="text-base sm:text-lg text-gray-400 leading-relaxed font-medium">
            A practical, transparent four-step workflow from your initial study brief to clean
            project delivery.
          </p>
        </div>

        {/* 4 Process Steps */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {researchProcess.steps.map((s, idx) => {
            const Icon = stepIcons[idx % stepIcons.length];
            return (
              <div
                key={s.step}
                className="relative bg-white/5 border border-white/10 rounded-3xl p-7 hover:bg-white/10 hover:border-brand-primary/40 transition-all duration-300 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-6">
                    <span className="text-xs font-black uppercase tracking-widest text-brand-light bg-brand-primary/15 px-3 py-1 rounded-full">
                      Step {s.step}
                    </span>
                    <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center text-white">
                      <Icon className="w-5 h-5 text-brand-light" />
                    </div>
                  </div>

                  <h3 className="text-lg font-black text-white mb-3 tracking-tight">{s.title}</h3>
                  <p className="text-gray-300 text-sm leading-relaxed font-medium">
                    {s.description}
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-white/10 flex items-center gap-1.5 text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                  <span className="w-1.5 h-1.5 rounded-full bg-brand-light" /> Stage {idx + 1} of 4
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
