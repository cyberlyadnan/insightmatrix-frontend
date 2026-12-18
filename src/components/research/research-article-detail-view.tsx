import Link from "next/link";
import { ArrowLeft, ArrowRight, BookOpen, CheckCircle2, Clock } from "lucide-react";
import type { ResearchArticle } from "@/constants/research-articles";
import { RESEARCH_ARTICLES } from "@/constants/research-articles";

export function ResearchArticleDetailView({ article }: { article: ResearchArticle }) {
  const otherArticles = RESEARCH_ARTICLES.filter((a) => a.slug !== article.slug).slice(0, 3);

  return (
    <div className="bg-white min-h-screen">
      <section className="relative pt-36 pb-20 lg:pt-44 lg:pb-24 bg-gradient-to-br from-brand-deep via-brand-dark to-brand-accent1 text-white overflow-hidden">
        <div className="absolute top-0 right-1/4 w-[500px] h-[500px] rounded-full bg-brand-primary/20 blur-[150px] pointer-events-none" />
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <Link
            href="/research"
            className="inline-flex items-center gap-2 text-xs font-black uppercase tracking-widest text-brand-light hover:text-white mb-6"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Research Knowledge &amp; Insights</span>
          </Link>

          <div className="flex flex-wrap items-center gap-3 mb-5">
            <span className="px-3 py-1 rounded-full bg-white/10 border border-white/20 text-[11px] font-black uppercase tracking-widest text-brand-light">
              {article.category}
            </span>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-300">
              <Clock className="w-3.5 h-3.5" />
              {article.readTime}
            </span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight leading-tight mb-5">
            {article.title}
          </h1>
          <p className="text-base sm:text-lg text-slate-300 font-medium leading-relaxed">
            {article.excerpt}
          </p>
        </div>
      </section>

      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-12">
        {article.sections.map((section) => (
          <div key={section.heading} className="space-y-4">
            <h2 className="text-2xl font-black text-gray-900 tracking-tight">{section.heading}</h2>
            <div className="space-y-4 text-slate-700 text-base leading-relaxed font-medium">
              {section.paragraphs.map((p, idx) => (
                <p key={idx}>{p}</p>
              ))}
            </div>
            {section.bullets && section.bullets.length > 0 && (
              <div className="mt-4 rounded-2xl bg-[#f8faff] border border-blue-100/70 p-6 space-y-2.5">
                {section.bullets.map((bullet) => (
                  <div
                    key={bullet}
                    className="flex items-start gap-2.5 text-sm font-bold text-gray-800"
                  >
                    <CheckCircle2 className="w-4 h-4 text-brand-primary shrink-0 mt-0.5" />
                    <span>{bullet}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}

        {/* Related Services + Project Enquiry CTA */}
        <div className="rounded-[2rem] bg-gradient-to-br from-brand-dark to-brand-accent1 text-white p-8 sm:p-10 space-y-6 shadow-xl">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2 max-w-xl">
              <div className="text-xs font-black uppercase tracking-widest text-brand-light">
                Apply This to Your Project
              </div>
              <h3 className="text-2xl font-black">Have a Research Requirement?</h3>
              <p className="text-sm text-slate-300 font-medium">
                Share your audience specifications, target markets, and timelines for a structured
                feasibility assessment.
              </p>
            </div>
            <Link
              href="/request-feasibility"
              className="shrink-0 inline-flex items-center gap-2 px-7 py-4 rounded-full bg-white text-brand-deep font-black text-sm hover:bg-slate-100 shadow-lg transition-all"
            >
              <span>Request Project Feasibility</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {article.relatedServices.length > 0 && (
            <div className="pt-5 border-t border-white/15 flex flex-wrap items-center gap-3">
              <span className="text-xs font-bold text-slate-300">Related Services:</span>
              {article.relatedServices.map((svc) => (
                <Link
                  key={svc.label}
                  href={svc.href}
                  className="px-4 py-1.5 rounded-full bg-white/10 hover:bg-white/20 text-xs font-bold text-white border border-white/20 transition-colors"
                >
                  {svc.label} →
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* More Articles */}
        <div className="pt-8 border-t border-slate-100">
          <h3 className="text-xl font-black text-gray-900 mb-6">More Research Guides</h3>
          <div className="grid sm:grid-cols-3 gap-5">
            {otherArticles.map((other) => (
              <Link
                key={other.slug}
                href={`/research/${other.slug}`}
                className="group p-5 rounded-2xl border border-slate-100 bg-white hover:border-brand-primary/30 hover:shadow-lg transition-all flex flex-col justify-between"
              >
                <div>
                  <span className="text-[10px] font-black uppercase tracking-widest text-brand-primary">
                    {other.category}
                  </span>
                  <h4 className="text-sm font-black text-gray-900 group-hover:text-brand-primary mt-1.5 leading-snug">
                    {other.title}
                  </h4>
                </div>
                <div className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-brand-primary">
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>Read</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
