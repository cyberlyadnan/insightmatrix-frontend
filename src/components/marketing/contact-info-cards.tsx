"use client";

import React from "react";
import Link from "next/link";
import { Mail, Phone, MapPin, Building2, ArrowRight, ClipboardList } from "lucide-react";
import { useSiteSettings } from "@/hooks/use-site-settings";

export function ContactInfoCards() {
  const { settings } = useSiteSettings();
  const address = settings.address;
  const phones = settings.phones?.length ? settings.phones : ["+91 8707017533", "+91 8299357161"];
  const hasCustomAddress =
    address?.street &&
    !address.street.includes("123 Data Point") &&
    !address.city?.includes("San Francisco");

  return (
    <div className="flex flex-col gap-6">
      <h2 className="text-3xl font-black text-gray-900 tracking-tight mb-2">Direct Enquiries</h2>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <a
          href={`mailto:${settings.salesEmail || "sales@insightmatrix.online"}`}
          className="bg-white p-7 rounded-[2rem] border border-gray-100 shadow-sm hover:shadow-xl hover:border-brand-primary/30 transition-all group"
        >
          <div className="w-13 h-13 rounded-2xl bg-brand-subtle text-brand-primary flex items-center justify-center mb-5 group-hover:bg-brand-primary group-hover:text-white transition-colors">
            <Mail className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-extrabold text-gray-900 mb-1.5">Project Enquiries</h3>
          <p className="text-brand-primary font-bold text-sm">
            {settings.salesEmail || "sales@insightmatrix.online"}
          </p>
          <p className="text-gray-500 text-xs mt-1">Feasibility, sample quotes &amp; proposals</p>
        </a>

        <a
          href={`mailto:${settings.email || "info@insightmatrix.online"}`}
          className="bg-white p-7 rounded-[2rem] border border-gray-100 shadow-sm hover:shadow-xl hover:border-brand-primary/30 transition-all group"
        >
          <div className="w-13 h-13 rounded-2xl bg-violet-50 text-violet-600 flex items-center justify-center mb-5 group-hover:bg-violet-600 group-hover:text-white transition-colors">
            <Mail className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-extrabold text-gray-900 mb-1.5">General Enquiries</h3>
          <p className="text-gray-900 font-bold text-sm">
            {settings.email || "info@insightmatrix.online"}
          </p>
          <p className="text-gray-500 text-xs mt-1">Partnerships &amp; general information</p>
        </a>
      </div>

      <div className="bg-white p-7 rounded-[2rem] border border-gray-100 shadow-sm grid grid-cols-1 sm:grid-cols-2 gap-6">
        <div>
          <div className="flex items-center gap-2.5 mb-2">
            <Phone className="w-4 h-4 text-brand-primary" />
            <h3 className="text-sm font-black text-gray-900 uppercase tracking-wider">
              Phone Support
            </h3>
          </div>
          <div className="space-y-1 text-sm font-bold text-gray-700">
            {phones.map((ph) => (
              <a
                key={ph}
                href={`tel:${ph.replace(/\s+/g, "")}`}
                className="block hover:text-brand-primary transition-colors"
              >
                {ph}
              </a>
            ))}
          </div>
        </div>

        <div>
          <div className="flex items-center gap-2.5 mb-2">
            <MapPin className="w-4 h-4 text-brand-primary" />
            <h3 className="text-sm font-black text-gray-900 uppercase tracking-wider">
              Operations &amp; Hours
            </h3>
          </div>
          <p className="text-xs font-semibold text-gray-600 leading-relaxed">
            {hasCustomAddress
              ? `${address.street}, ${address.city}, ${address.state} ${address.postalCode}, ${address.country}`
              : "InsightMatrix Research Private Limited — Supporting India & International Clients"}
          </p>
          <p className="text-xs text-gray-500 font-medium mt-1.5">
            {settings.businessHours || "Monday – Saturday, 9:00 AM – 7:00 PM IST"}
          </p>
        </div>
      </div>

      {/* Request Feasibility Banner Card */}
      <div className="bg-gradient-to-br from-brand-dark via-brand-accent1 to-brand-primary rounded-[2.5rem] p-8 sm:p-10 text-white shadow-2xl shadow-brand-primary/25 relative overflow-hidden">
        <Building2 className="absolute -bottom-8 -right-8 w-40 h-40 opacity-10" />
        <div className="relative z-10 space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 border border-white/20 text-[11px] font-black uppercase tracking-widest text-brand-light">
            <ClipboardList className="w-3.5 h-3.5" />
            <span>Have a Project Brief?</span>
          </div>
          <h3 className="text-2xl font-black">Request Project Feasibility</h3>
          <p className="text-white/85 text-sm font-medium leading-relaxed">
            Share target countries, audience criteria, estimated sample size (N), LOI, IR, or upload
            your questionnaire for feasibility review by our team.
          </p>
          <Link
            href="/request-feasibility"
            className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-white text-brand-deep font-black text-sm hover:bg-slate-100 shadow-lg transition-all"
          >
            <span>Request Project Feasibility</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
