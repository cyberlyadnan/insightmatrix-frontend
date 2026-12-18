"use client";

import Link from "next/link";
import { ArrowRight, BookOpen, Clock, Building2, Tag } from "lucide-react";
import { motion } from "framer-motion";
import { CaseStudy } from "@/lib/data-research";

export function ResearchHeader() {
  return (
    <div className="relative pt-32 pb-20 lg:pt-44 lg:pb-28 overflow-hidden bg-gradient-to-br from-brand-deep via-brand-dark to-brand-accent1">
      <div className="absolute inset-0 z-0 pointer-events-none">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-brand-primary/20 rounded-full blur-[120px]" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-brand-accent2/20 rounded-full blur-[120px]" />
      </div>

      <div className="max-w-7xl mx-auto px-6 lg:px-8 relative z-10 text-center lg:text-left">
        <div className="flex flex-col lg:flex-row items-center gap-12">
          <div className="flex-1">
            <span className="inline-block px-4 py-1.5 rounded-full bg-white/10 border border-white/20 text-brand-light text-xs font-black uppercase tracking-widest mb-6">
              Research Resources
            </span>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-black text-white leading-tight mb-6">
              Research Knowledge &amp; Insights.
            </h1>
            <p className="text-slate-300 text-lg md:text-xl font-medium max-w-2xl leading-relaxed mb-9">
              Practical articles covering global data collection, B2B and B2C sampling, incidence
              rate, LOI, qualitative research, healthcare fieldwork, and structured case studies.
            </p>
            <div className="flex flex-wrap justify-center lg:justify-start gap-4">
              <Link
                href="/request-feasibility"
                className="px-8 py-4 bg-brand-primary hover:bg-brand-hover text-white font-black rounded-full transition-all shadow-xl shadow-brand-primary/25 inline-flex items-center gap-2"
              >
                <span>Request Project Feasibility</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <a
                href="#knowledge-articles"
                className="px-8 py-4 bg-white/10 border border-white/20 hover:bg-white/20 text-white font-black rounded-full transition-all backdrop-blur-md"
              >
                Browse Guides &amp; Insights
              </a>
            </div>
          </div>

          <div className="flex-1 hidden lg:block max-w-md">
            <div className="p-7 rounded-[2rem] bg-white/10 border border-white/15 backdrop-blur-xl text-white space-y-4 shadow-2xl">
              <div className="flex items-center gap-2 text-xs font-black uppercase tracking-widest text-brand-light">
                <BookOpen className="w-4 h-4" />
                <span>Featured Topics</span>
              </div>
              <ul className="space-y-2.5 text-sm font-semibold text-slate-200">
                <li>• Choosing a Reliable Global Data Collection Partner</li>
                <li>• Understanding Incidence Rate (IR) &amp; Survey LOI</li>
                <li>• B2B Decision-Maker &amp; Healthcare Recruitment</li>
                <li>• Sample Quality Validation &amp; Qualitative Methods</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function CaseStudyCard({ study, index }: { study: CaseStudy; index: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.4, delay: Math.min(index, 6) * 0.05 }}
    >
      <Link
        href={`/research/${study.slug}`}
        className="group relative block bg-white rounded-3xl overflow-hidden border border-gray-100 hover:border-brand-primary/30 transition-all duration-300 shadow-sm hover:shadow-2xl hover:shadow-brand-primary/10 h-full"
      >
        <div className="relative h-56 overflow-hidden">
          <img
            src={study.image}
            alt={study.title}
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-gray-900/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />

          <div className="absolute top-4 left-4">
            <span className="px-3 py-1 rounded-full bg-white/95 backdrop-blur-sm shadow-sm text-[10px] font-black uppercase tracking-widest text-brand-primary">
              {study.category}
            </span>
          </div>
        </div>

        <div className="p-7 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-4 text-[10px] font-black uppercase tracking-widest text-gray-400 mb-3">
              <span className="flex items-center gap-1">
                <Building2 size={12} /> {study.client}
              </span>
              <span className="flex items-center gap-1">
                <Clock size={12} /> {study.duration}
              </span>
            </div>

            <h3 className="text-xl font-black text-gray-900 group-hover:text-brand-primary transition-colors leading-tight mb-3 line-clamp-2">
              {study.title}
            </h3>

            <p className="text-gray-500 text-sm font-medium line-clamp-3 leading-relaxed mb-5">
              {study.excerpt}
            </p>
          </div>

          <div className="pt-4 border-t border-gray-100 flex items-center justify-between text-xs font-black text-gray-900">
            <span className="flex items-center gap-1.5 text-brand-primary">
              <Tag size={12} /> View Research Overview
            </span>
            <ArrowRight
              size={15}
              className="text-brand-primary group-hover:translate-x-1 transition-transform"
            />
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
