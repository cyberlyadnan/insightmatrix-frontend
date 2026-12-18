"use client";

import Link from "next/link";
import { motion, useScroll, useSpring } from "framer-motion";
import type { LucideIcon } from "lucide-react";
import {
  ArrowRight,
  BarChart3,
  Building2,
  CheckCircle2,
  ChevronRight,
  Clock,
  Globe,
  LineChart,
  PieChart,
  ShieldCheck,
  Target,
  TrendingUp,
  Zap,
} from "lucide-react";
import { caseStudies, type CaseStudy } from "@/lib/data-research";

const iconMap: Record<string, LucideIcon> = {
  TrendingUp,
  Target,
  Zap,
  PieChart,
  LineChart,
  BarChart3,
  ShieldCheck,
  Globe,
};

export default function CaseStudyDetailClient({ study }: { study: CaseStudy }) {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001,
  });

  const recommended = caseStudies.filter((s) => s.slug !== study.slug).slice(0, 3);

  return (
    <div className="bg-white min-h-screen w-full">
      <motion.div
        className="fixed top-0 left-0 right-0 h-1.5 bg-brand-primary z-[60] origin-left"
        style={{ scaleX }}
      />

      {/* Hero Header */}
      <section className="relative pt-36 pb-20 lg:pt-44 lg:pb-24 overflow-hidden bg-gradient-to-br from-brand-deep via-brand-dark to-brand-accent1 text-white w-full">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-24 -right-24 w-96 h-96 bg-brand-primary/20 rounded-full blur-[120px]" />
          <div className="absolute top-1/2 -left-24 w-72 h-72 bg-brand-accent2/15 rounded-full blur-[100px]" />
        </div>

        <div className="max-w-7xl mx-auto px-6 lg:px-8 relative z-10 w-full">
          <div className="grid lg:grid-cols-2 gap-14 items-center">
            <div>
              <nav className="flex flex-wrap items-center gap-y-2 gap-x-3 mb-8">
                <Link
                  href="/"
                  className="text-white/50 hover:text-white transition-colors text-[10px] font-black uppercase tracking-widest"
                >
                  Home
                </Link>
                <ChevronRight size={10} className="text-white/30" />
                <Link
                  href="/research"
                  className="text-white/50 hover:text-white transition-colors text-[10px] font-black uppercase tracking-widest"
                >
                  Research Insights
                </Link>
                <ChevronRight size={10} className="text-white/30" />
                <span className="text-brand-light text-[10px] font-black uppercase tracking-widest">
                  {study.category}
                </span>
              </nav>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-white leading-[1.1] mb-6 tracking-tight">
                {study.title}
              </h1>

              <p className="text-slate-300 text-lg font-medium leading-relaxed max-w-xl mb-10">
                {study.excerpt}
              </p>

              <div className="flex flex-wrap items-center gap-8 text-white/70">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-white/10 border border-white/15 flex items-center justify-center">
                    <Building2 className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-[10px] font-black uppercase tracking-widest text-white/50">
                      Practice
                    </div>
                    <div className="text-sm font-bold text-white">{study.client}</div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-white/10 border border-white/15 flex items-center justify-center">
                    <Clock className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-[10px] font-black uppercase tracking-widest text-white/50">
                      Execution Mode
                    </div>
                    <div className="text-sm font-bold text-white">{study.duration}</div>
                  </div>
                </div>
              </div>
            </div>

            <div className="hidden lg:grid grid-cols-2 gap-4">
              {study.results.map((result, i) => {
                const Icon = iconMap[result.iconName] || Zap;
                return (
                  <div
                    key={result.label}
                    className={`p-7 rounded-[2rem] ${
                      i === 2 ? "col-span-2" : ""
                    } bg-white/10 border border-white/15 backdrop-blur-xl`}
                  >
                    <div className="w-11 h-11 rounded-2xl bg-brand-primary/25 flex items-center justify-center text-brand-light mb-4">
                      <Icon size={22} />
                    </div>
                    <div className="text-2xl font-black text-white mb-1">{result.value}</div>
                    <div className="text-[10px] font-black uppercase tracking-widest text-white/60">
                      {result.label}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24">
        <div className="grid lg:grid-cols-12 gap-12">
          <div className="lg:col-span-8 space-y-12">
            <div>
              <h2 className="text-2xl font-black text-gray-900 mb-4">
                01. Research Objective &amp; Scope
              </h2>
              <p className="text-gray-600 text-lg font-medium leading-relaxed">{study.challenge}</p>
            </div>

            <div className="bg-gray-50 rounded-[2rem] p-8 border border-gray-100 space-y-4">
              <h2 className="text-2xl font-black text-gray-900">02. Execution Approach</h2>
              <p className="text-gray-700 font-medium leading-relaxed">{study.solution}</p>
              <p className="text-gray-600 text-sm leading-relaxed whitespace-pre-line">
                {study.fullStory}
              </p>
            </div>

            {study.capabilities && study.capabilities.length > 0 && (
              <div>
                <h2 className="text-2xl font-black text-gray-900 mb-5">03. Key Capabilities</h2>
                <div className="grid sm:grid-cols-2 gap-3.5">
                  {study.capabilities.slice(0, 8).map((cap) => (
                    <div
                      key={cap}
                      className="flex items-start gap-2.5 p-4 rounded-2xl bg-[#f8faff] border border-blue-100/70"
                    >
                      <CheckCircle2 className="w-4 h-4 text-brand-primary shrink-0 mt-0.5" />
                      <span className="text-sm font-bold text-gray-800">{cap}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {study.faqs && study.faqs.length > 0 && (
              <div className="space-y-4 pt-4 border-t border-gray-100">
                <h2 className="text-2xl font-black text-gray-900">Frequently Asked Questions</h2>
                <div className="space-y-3">
                  {study.faqs.slice(0, 5).map((faq) => (
                    <div
                      key={faq.question}
                      className="p-5 rounded-2xl border border-gray-100 bg-white shadow-xs"
                    >
                      <h3 className="text-sm font-black text-gray-900 mb-1.5">{faq.question}</h3>
                      <p className="text-sm text-gray-600 font-medium leading-relaxed">
                        {faq.answer}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <aside className="lg:col-span-4 space-y-6">
            <div className="bg-white rounded-[2rem] border border-gray-100 shadow-xl p-8 space-y-6 sticky top-28">
              <div className="text-xs font-black uppercase tracking-widest text-brand-primary">
                Study Brief
              </div>
              <h3 className="text-xl font-black text-gray-900">Planning a similar project?</h3>
              <p className="text-sm text-gray-600 font-medium leading-relaxed">
                Share your target audience, sample requirements, and country scope with our team for
                feasibility review.
              </p>
              <Link
                href="/request-feasibility"
                className="w-full py-4 bg-brand-primary hover:bg-brand-hover text-white font-black rounded-full transition-all shadow-lg shadow-brand-primary/25 flex items-center justify-center gap-2 text-sm"
              >
                <span>Request Project Feasibility</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/services"
                className="block text-center text-xs font-black text-gray-600 hover:text-brand-primary"
              >
                Explore All Research Services →
              </Link>
            </div>
          </aside>
        </div>
      </section>

      {/* Recommended */}
      <section className="bg-gray-50 py-20 border-t border-gray-100">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="flex items-center justify-between mb-10">
            <h2 className="text-3xl font-black text-gray-900">More Research Overviews</h2>
            <Link
              href="/research"
              className="text-xs font-black text-brand-primary hover:underline uppercase tracking-widest"
            >
              All Insights →
            </Link>
          </div>
          <div className="grid md:grid-cols-3 gap-7">
            {recommended.map((s) => (
              <Link
                key={s.slug}
                href={`/research/${s.slug}`}
                className="group bg-white rounded-3xl p-6 border border-gray-100 hover:shadow-xl transition-all"
              >
                <div className="aspect-video rounded-2xl overflow-hidden mb-5">
                  <img
                    src={s.image}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                    alt={s.title}
                  />
                </div>
                <div className="text-[10px] font-black text-brand-primary uppercase tracking-widest mb-2">
                  {s.category}
                </div>
                <h4 className="text-base font-black text-gray-900 leading-tight group-hover:text-brand-primary transition-colors">
                  {s.title}
                </h4>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
