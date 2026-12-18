import { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Globe } from "lucide-react";
import ContactForm from "@/components/forms/ContactForm";
import PageHeader from "@/components/shared/PageHeader";
import { CONTACT_CONTENT } from "@/constants/site-content";
import { ContactInfoCards } from "@/components/marketing/contact-info-cards";

export const metadata: Metadata = {
  title: "Contact Us | INSIGHTMATRIX — InsightMatrix Research Private Limited",
  description:
    "Have a question about our market research services, data collection, or an upcoming project? Contact InsightMatrix at sales@insightmatrix.online or info@insightmatrix.online.",
  alternates: { canonical: "https://insightmatrix.online/contact" },
  openGraph: {
    title: "Contact Us | INSIGHTMATRIX",
    description:
      "Get in touch with InsightMatrix Research Private Limited for project enquiries, feasibility, and general support.",
    url: "https://insightmatrix.online/contact",
  },
};

export default function ContactPage() {
  return (
    <div className="bg-white min-h-screen">
      <PageHeader
        badge={CONTACT_CONTENT.header.badge}
        title={CONTACT_CONTENT.header.title}
        description={CONTACT_CONTENT.header.description}
        visual={
          <div className="rounded-3xl bg-white/95 border border-slate-200/80 p-6 shadow-xl space-y-3 max-w-xs">
            <div className="inline-flex items-center gap-2 text-xs font-black uppercase tracking-wider text-brand-primary">
              <Globe className="w-4 h-4" />
              <span>Project Desk</span>
            </div>
            <p className="text-sm font-bold text-gray-900">
              Need feasibility, sample availability, or methodology guidance?
            </p>
            <Link
              href="/request-feasibility"
              className="inline-flex items-center gap-1.5 text-xs font-black text-brand-primary hover:underline"
            >
              <span>Request Project Feasibility</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        }
      />

      <div className="max-w-7xl mx-auto px-6 lg:px-8 pb-32">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
          {/* Contact Information & Direct Feasibility Card */}
          <ContactInfoCards />

          {/* Short General Contact Form Side */}
          <div className="bg-white rounded-[2.5rem] p-8 lg:p-12 border border-gray-100 flex flex-col gap-6 shadow-2xl shadow-gray-200/50">
            <div>
              <h2 className="text-3xl font-black text-gray-900 tracking-tight mb-3">
                Send a General Enquiry
              </h2>
              <p className="text-gray-500 font-medium text-sm">
                For project-specific feasibility (sample size, target markets, LOI/IR, or brief
                uploads), use our{" "}
                <Link
                  href="/request-feasibility"
                  className="text-brand-primary font-bold hover:underline"
                >
                  Request Project Feasibility
                </Link>{" "}
                form.
              </p>
            </div>
            <ContactForm />
          </div>
        </div>
      </div>
    </div>
  );
}
