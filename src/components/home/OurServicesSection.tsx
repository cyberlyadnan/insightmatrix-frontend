"use client";

import Link from "next/link";
import {
  Database,
  BarChart3,
  MessageSquareQuote,
  Code2,
  ArrowRight,
  Sparkles,
  CheckCircle2,
} from "lucide-react";
import { HOME_PAGE_DATA } from "@/constants/site-content";

const CATEGORY_ICONS = [Database, BarChart3, MessageSquareQuote, Code2];

export default function OurServicesSection() {
  const { services } = HOME_PAGE_DATA;

  return (
    <section className="py-24 bg-white relative overflow-hidden border-t border-slate-100">
      <div className="absolute top-1/3 right-0 w-[500px] h-[500px] bg-brand-primary/5 rounded-full blur-[140px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="max-w-3xl mx-auto text-center mb-16">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-brand-primary/10 border border-brand-primary/20 text-brand-primary text-xs font-black uppercase tracking-widest mb-5">
            <Sparkles className="w-3.5 h-3.5 text-brand-primary" />
            <span>Our Services</span>
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-gray-900 tracking-tight mb-6 leading-tight">
            {services.heading}
          </h2>
          <p className="text-base sm:text-lg text-slate-600 leading-relaxed font-medium">
            {services.sub}
          </p>
        </div>

        {/* 4 Service Category Pillars */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {services.categories.map((cat, idx) => {
            const Icon = CATEGORY_ICONS[idx % CATEGORY_ICONS.length];
            return (
              <div
                key={cat.id}
                id={cat.id}
                className="group bg-white border border-slate-100 rounded-[2rem] p-8 sm:p-9 shadow-sm hover:shadow-2xl hover:shadow-brand-primary/10 hover:border-brand-primary/30 transition-all duration-300 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-4 mb-5">
                    <div className="w-14 h-14 rounded-2xl bg-brand-subtle text-brand-primary flex items-center justify-center shrink-0 group-hover:bg-brand-primary group-hover:text-white transition-all duration-300 shadow-sm border border-brand-light/30">
                      <Icon className="w-7 h-7" />
                    </div>
                    <Link
                      href={cat.primaryHref}
                      className="text-xs font-black text-brand-primary hover:underline inline-flex items-center gap-1 pt-1"
                    >
                      <span>View Solutions</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>

                  <h3 className="text-2xl font-black text-gray-900 mb-2.5 tracking-tight group-hover:text-brand-primary transition-colors">
                    {cat.title}
                  </h3>
                  <p className="text-sm text-slate-600 font-medium leading-relaxed mb-6">
                    {cat.description}
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-5 border-t border-slate-100">
                    {cat.items.map((item) => (
                      <Link
                        key={item.label}
                        href={item.href}
                        className="flex items-center gap-2 text-xs font-bold text-slate-700 hover:text-brand-primary py-1.5 px-2.5 rounded-xl hover:bg-brand-subtle/60 transition-colors"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5 text-brand-primary shrink-0" />
                        <span>{item.label}</span>
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-14 text-center">
          <Link
            href="/services"
            className="inline-flex items-center gap-2 px-9 py-4 rounded-full bg-gray-900 hover:bg-black text-white font-black text-sm shadow-xl transition-all hover:-translate-y-0.5 active:scale-95"
          >
            <span>Explore All Services</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
