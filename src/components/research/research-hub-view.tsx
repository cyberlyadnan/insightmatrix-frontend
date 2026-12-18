"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, BookOpen, Clock, Search } from "lucide-react";
import { CaseStudyCard, ResearchHeader } from "@/components/research/ResearchComponents";
import { RESEARCH_ARTICLES } from "@/constants/research-articles";
import { caseStudies } from "@/lib/data-research";

export default function ResearchHubClientView() {
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");

  const categories = useMemo(
    () => ["All", ...Array.from(new Set(RESEARCH_ARTICLES.map((a) => a.category)))],
    []
  );

  const filteredArticles = useMemo(() => {
    const q = search.trim().toLowerCase();
    return RESEARCH_ARTICLES.filter((a) => {
      if (categoryFilter !== "All" && a.category !== categoryFilter) return false;
      if (!q) return true;
      return (
        a.title.toLowerCase().includes(q) ||
        a.excerpt.toLowerCase().includes(q) ||
        a.category.toLowerCase().includes(q)
      );
    });
  }, [search, categoryFilter]);

  const filteredStudies = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return caseStudies.slice(0, 9);
    return caseStudies
      .filter(
        (cs) =>
          cs.title.toLowerCase().includes(q) ||
          cs.excerpt.toLowerCase().includes(q) ||
          cs.category.toLowerCase().includes(q)
      )
      .slice(0, 9);
  }, [search]);

  return (
    <div className="bg-white min-h-screen">
      <ResearchHeader />

      <section className="max-w-7xl mx-auto px-6 lg:px-8 -mt-10 relative z-20">
        {/* Search & Filter Bar */}
        <div className="bg-white rounded-3xl p-4 lg:p-6 shadow-2xl shadow-gray-200/50 border border-gray-100 mb-14 flex flex-col md:flex-row gap-4 items-center">
          <div className="relative flex-1 w-full">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search research guides, topics, B2B, healthcare, IR, LOI..."
              className="w-full pl-12 pr-6 py-3.5 bg-gray-50 border border-gray-200/60 rounded-2xl text-sm font-bold text-gray-900 placeholder:text-gray-500 focus:ring-2 focus:ring-brand-primary/20 outline-none transition-all"
            />
          </div>
          <div className="flex flex-wrap gap-2 w-full md:w-auto">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={`px-3.5 py-2.5 rounded-xl text-xs font-black transition-all ${
                  categoryFilter === cat
                    ? "bg-brand-primary text-white shadow-sm"
                    : "bg-gray-50 text-gray-600 hover:bg-gray-100 border border-gray-100"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* 10 Research Knowledge & Insights Articles */}
        <div id="knowledge-articles" className="mb-20">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <span className="text-[11px] font-black uppercase tracking-widest text-brand-primary">
                Knowledge Base
              </span>
              <h2 className="text-3xl font-black text-gray-900 tracking-tight mt-1">
                Research Knowledge &amp; Insights ({filteredArticles.length})
              </h2>
              <p className="text-gray-500 font-medium mt-1 text-sm">
                Practical guides answering key questions on sample feasibility, methodologies, and
                fieldwork quality.
              </p>
            </div>
            <Link
              href="/request-feasibility"
              className="inline-flex items-center gap-2 text-xs font-black text-brand-primary hover:underline"
            >
              <span>Discuss Your Study</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {filteredArticles.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-gray-200 bg-gray-50 py-12 text-center">
              <p className="text-sm font-bold text-gray-700">No matching articles found.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {filteredArticles.map((article) => (
                <Link
                  key={article.slug}
                  href={`/research/${article.slug}`}
                  className="group rounded-[2rem] bg-white border border-slate-100 p-7 sm:p-8 shadow-sm hover:shadow-2xl hover:shadow-brand-primary/10 hover:border-brand-primary/30 transition-all flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between gap-3 mb-4">
                      <span className="px-3 py-1 rounded-full bg-brand-subtle text-brand-primary text-[10px] font-black uppercase tracking-widest">
                        {article.category}
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-gray-400">
                        <Clock className="w-3.5 h-3.5" />
                        {article.readTime}
                      </span>
                    </div>

                    <h3 className="text-xl font-black text-gray-900 group-hover:text-brand-primary transition-colors mb-2.5 leading-snug">
                      {article.title}
                    </h3>
                    <p className="text-sm text-gray-600 font-medium leading-relaxed">
                      {article.excerpt}
                    </p>
                  </div>

                  <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between text-xs font-black text-brand-primary">
                    <span className="inline-flex items-center gap-1.5">
                      <BookOpen className="w-3.5 h-3.5" /> Read Full Article
                    </span>
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Research Vertical & Execution Overviews */}
        <div className="pb-24">
          <div className="flex items-center justify-between mb-10">
            <div>
              <span className="text-[11px] font-black uppercase tracking-widest text-brand-primary">
                Sector &amp; Methodology Overviews
              </span>
              <h2 className="text-3xl font-black text-gray-900 tracking-tight mt-1">
                Research Execution Capabilities
              </h2>
              <p className="text-gray-500 font-medium mt-1 text-sm">
                Detailed methodology and target-audience frameworks across research domains.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {filteredStudies.map((study, idx) => (
              <CaseStudyCard key={study.id} study={study} index={idx} />
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
