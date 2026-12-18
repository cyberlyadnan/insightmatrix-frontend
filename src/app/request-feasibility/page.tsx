import { Metadata } from "next";
import Link from "next/link";
import { CheckCircle2, Mail, ShieldCheck, ClipboardList } from "lucide-react";
import FeasibilityForm from "@/components/forms/FeasibilityForm";
import { FEASIBILITY_PAGE_DATA } from "@/constants/site-content";

export const metadata: Metadata = {
  title: FEASIBILITY_PAGE_DATA.seo.title,
  description: FEASIBILITY_PAGE_DATA.seo.metaDescription,
  alternates: { canonical: "https://insightmatrix.online/request-feasibility" },
};

const REVIEW_STEPS = [
  "Your brief and specifications are stored securely and shared with our feasibility team.",
  "We evaluate market availability, target audience profile, N, IR, LOI, methodology, and timelines.",
  "Our team follows up with feasibility feedback, clarification questions, commercial proposal, or alternative execution options.",
];

export default function RequestFeasibilityPage() {
  return (
    <div className="bg-white min-h-screen">
      {/* Header Banner */}
      <section className="relative pt-36 pb-20 lg:pt-44 lg:pb-24 bg-gradient-to-r from-brand-deep via-brand-dark to-brand-accent1 text-white overflow-hidden">
        <div className="absolute top-0 right-1/4 w-[500px] h-[500px] rounded-full bg-brand-primary/20 blur-[150px] pointer-events-none" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="max-w-3xl">
            <span className="inline-block px-4 py-1.5 rounded-full bg-white/10 border border-white/20 text-xs font-black uppercase tracking-widest text-brand-light mb-5">
              Request Project Feasibility
            </span>
            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black text-white tracking-tight leading-tight mb-5">
              {FEASIBILITY_PAGE_DATA.heading}
            </h1>
            <p className="text-base sm:text-lg text-slate-300 leading-relaxed font-medium">
              {FEASIBILITY_PAGE_DATA.description}
            </p>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Form Card */}
          <div className="lg:col-span-8 bg-white rounded-[2rem] border border-gray-100 shadow-2xl shadow-gray-200/50 p-6 sm:p-10">
            <FeasibilityForm />
          </div>

          {/* Review Process Sidebar */}
          <aside className="lg:col-span-4 space-y-6 lg:sticky lg:top-28">
            <div className="rounded-[2rem] border border-slate-100 bg-[#f8faff] p-7 space-y-5">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-2xl bg-brand-subtle text-brand-primary flex items-center justify-center">
                  <ClipboardList className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-base font-black text-gray-900">How Review Works</h2>
                  <p className="text-xs font-medium text-gray-500">Consultative assessment</p>
                </div>
              </div>

              <div className="space-y-3.5">
                {REVIEW_STEPS.map((step, i) => (
                  <div key={i} className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-brand-primary shrink-0 mt-0.5" />
                    <p className="text-xs font-medium text-slate-700 leading-relaxed">{step}</p>
                  </div>
                ))}
              </div>

              <div className="p-4 rounded-2xl bg-white border border-blue-100/80 text-xs text-slate-600 leading-relaxed">
                <div className="flex items-center gap-1.5 font-bold text-gray-900 mb-1">
                  <ShieldCheck className="w-4 h-4 text-brand-primary" />
                  <span>Realistic Feasibility First</span>
                </div>
                All project enquiries undergo human feasibility and incidence evaluation before
                confirming final schedule and pricing.
              </div>
            </div>

            <div className="rounded-[2rem] bg-gradient-to-br from-brand-dark to-brand-accent1 text-white p-7 space-y-4 shadow-xl">
              <div className="flex items-center gap-2 text-xs font-black uppercase tracking-widest text-brand-light">
                <Mail className="w-4 h-4" />
                <span>Direct Project Desk</span>
              </div>
              <p className="text-sm text-slate-200 leading-relaxed font-medium">
                Prefer to send your brief or questionnaire directly over email?
              </p>
              <a
                href="mailto:sales@insightmatrix.online"
                className="block text-base font-black text-white hover:text-brand-light transition-colors"
              >
                sales@insightmatrix.online
              </a>
              <Link
                href="/contact"
                className="inline-block text-xs font-bold text-brand-light hover:underline"
              >
                View all contact options →
              </Link>
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
}
