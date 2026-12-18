"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import Link from "next/link";
import { useMutation } from "@tanstack/react-query";
import { ArrowRight, Check, CheckCircle2, FileText, Loader2, Trash2, Upload } from "lucide-react";
import { toast } from "sonner";

import { CustomDropdown } from "@/components/ui/custom-dropdown";
import { COUNTRIES } from "@/constants/countries-data";
import { FEASIBILITY_PAGE_DATA, INDUSTRIES_PAGE_DATA } from "@/constants/site-content";
import { parseApiError } from "@/services/api/errors";
import { submitFeasibilityRequest } from "@/services/contact-query";

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
  }
}

export default function FeasibilityForm() {
  const [submitted, setSubmitted] = useState(false);

  // Contact Details
  const [fullName, setFullName] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [country, setCountry] = useState("");
  const [role, setRole] = useState("");

  // Services
  const [servicesRequired, setServicesRequired] = useState<string[]>([]);

  // Project Requirements
  const [projectTitle, setProjectTitle] = useState("");
  const [targetCountries, setTargetCountries] = useState("");
  const [targetAudience, setTargetAudience] = useState("");
  const [industry, setIndustry] = useState("");
  const [sampleSize, setSampleSize] = useState("");
  const [loi, setLoi] = useState("");
  const [incidenceRate, setIncidenceRate] = useState("");
  const [expectedStartDate, setExpectedStartDate] = useState("");
  const [expectedCompletionDate, setExpectedCompletionDate] = useState("");
  const [additionalDetails, setAdditionalDetails] = useState("");

  // Uploads & Anti-spam honeypot
  const [files, setFiles] = useState<File[]>([]);
  const [websiteUrl, setWebsiteUrl] = useState("");
  const [formStarted, setFormStarted] = useState(false);

  const trackStartOnce = () => {
    if (formStarted) return;
    setFormStarted(true);
    if (typeof window !== "undefined" && typeof window.gtag === "function") {
      window.gtag("event", "feasibility_form_start", {
        event_category: "lead_generation",
      });
    }
  };

  const toggleService = (serviceLabel: string) => {
    trackStartOnce();
    setServicesRequired((prev) =>
      prev.includes(serviceLabel)
        ? prev.filter((item) => item !== serviceLabel)
        : [...prev, serviceLabel]
    );
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    trackStartOnce();
    const chosen = Array.from(e.target.files ?? []);
    if (chosen.length === 0) return;
    setFiles((prev) => {
      const merged = [...prev, ...chosen].slice(0, 5);
      if (prev.length + chosen.length > 5) {
        toast.warning("Maximum 5 files can be attached per submission.");
      }
      return merged;
    });
    e.target.value = "";
  };

  const removeFile = (idx: number) => {
    setFiles((prev) => prev.filter((_, i) => i !== idx));
  };

  const mutation = useMutation({
    mutationFn: (formData: FormData) => submitFeasibilityRequest(formData),
    onSuccess: () => {
      if (typeof window !== "undefined" && typeof window.gtag === "function") {
        window.gtag("event", "feasibility_form_submit", {
          event_category: "lead_generation",
          services_count: servicesRequired.length,
        });
      }
      toast.success("Project requirement submitted successfully.");
      setSubmitted(true);
      setFullName("");
      setCompanyName("");
      setEmail("");
      setPhone("");
      setCountry("");
      setRole("");
      setServicesRequired([]);
      setProjectTitle("");
      setTargetCountries("");
      setTargetAudience("");
      setIndustry("");
      setSampleSize("");
      setLoi("");
      setIncidenceRate("");
      setExpectedStartDate("");
      setExpectedCompletionDate("");
      setAdditionalDetails("");
      setFiles([]);
    },
    onError: (err) => {
      toast.error(parseApiError(err, "Could not submit your project requirement."));
    },
  });

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (mutation.isPending) return;

    if (!country.trim()) {
      toast.error("Please select your country.");
      return;
    }

    const fd = new FormData();
    fd.append("fullName", fullName.trim());
    fd.append("companyName", companyName.trim());
    fd.append("email", email.trim());
    fd.append("phone", phone.trim());
    fd.append("country", country.trim());
    fd.append("role", role.trim());
    fd.append("servicesRequired", JSON.stringify(servicesRequired));
    fd.append("projectTitle", projectTitle.trim());
    fd.append("targetCountries", targetCountries.trim());
    fd.append("targetAudience", targetAudience.trim());
    fd.append("industry", industry.trim());
    fd.append("sampleSize", sampleSize.trim());
    fd.append("loi", loi.trim());
    fd.append("incidenceRate", incidenceRate.trim());
    fd.append("expectedStartDate", expectedStartDate.trim());
    fd.append("expectedCompletionDate", expectedCompletionDate.trim());
    fd.append("additionalDetails", additionalDetails.trim());
    fd.append("websiteUrl", websiteUrl);

    for (const file of files.slice(0, 5)) {
      fd.append("documents", file);
    }

    mutation.mutate(fd);
  };

  if (submitted) {
    return (
      <div className="bg-emerald-50/80 border border-emerald-200 rounded-[2rem] p-8 sm:p-12 text-center space-y-5">
        <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
          <CheckCircle2 className="w-9 h-9" />
        </div>
        <h2 className="text-2xl sm:text-3xl font-black text-gray-900">
          {FEASIBILITY_PAGE_DATA.successTitle}
        </h2>
        <div className="space-y-1.5 text-sm sm:text-base font-medium text-slate-700 max-w-xl mx-auto">
          {FEASIBILITY_PAGE_DATA.successLines.map((line) => (
            <p key={line}>{line}</p>
          ))}
        </div>
        <div className="pt-4 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() => setSubmitted(false)}
            className="px-6 py-3 rounded-full bg-white border border-gray-200 text-sm font-bold text-gray-800 hover:bg-gray-50 transition-colors shadow-xs"
          >
            Submit Another Requirement
          </button>
          <Link
            href="/services"
            className="px-6 py-3 rounded-full bg-brand-primary text-white text-sm font-bold hover:bg-brand-hover transition-colors shadow-md"
          >
            Explore Services
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} onFocus={trackStartOnce} className="space-y-10">
      {/* Honeypot anti-spam field */}
      <div className="sr-only" aria-hidden="true">
        <label htmlFor="websiteUrl">Leave this field empty</label>
        <input
          id="websiteUrl"
          name="websiteUrl"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={websiteUrl}
          onChange={(e) => setWebsiteUrl(e.target.value)}
        />
      </div>

      {/* SECTION 1 — CONTACT DETAILS */}
      <div className="space-y-5">
        <div className="border-b border-gray-100 pb-3">
          <span className="text-[11px] font-black uppercase tracking-widest text-brand-primary">
            Section 01
          </span>
          <h3 className="text-xl font-black text-gray-900 mt-0.5">Contact Details</h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-gray-700">
              Full Name <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              minLength={2}
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Your full name"
              className="w-full h-11 px-4 rounded-xl border border-gray-200 bg-gray-50/70 focus:bg-white text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-brand-primary/25 focus:border-brand-primary transition-all"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-gray-700">
              Company / Organization Name <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              minLength={2}
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              placeholder="Company or agency name"
              className="w-full h-11 px-4 rounded-xl border border-gray-200 bg-gray-50/70 focus:bg-white text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-brand-primary/25 focus:border-brand-primary transition-all"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-gray-700">
              Business Email Address <span className="text-rose-500">*</span>
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@company.com"
              className="w-full h-11 px-4 rounded-xl border border-gray-200 bg-gray-50/70 focus:bg-white text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-brand-primary/25 focus:border-brand-primary transition-all"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-gray-700">
              Contact Number <span className="text-gray-400 font-normal">(Optional)</span>
            </label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+91 or international number"
              className="w-full h-11 px-4 rounded-xl border border-gray-200 bg-gray-50/70 focus:bg-white text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-brand-primary/25 focus:border-brand-primary transition-all"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-gray-700">
              Country <span className="text-rose-500">*</span>
            </label>
            <CustomDropdown
              value={country}
              onValueChange={setCountry}
              placeholder="Select your country"
              className="w-full h-11 rounded-xl border-gray-200 bg-gray-50/70 text-sm"
            >
              <option value="">Select country</option>
              {COUNTRIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </CustomDropdown>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-gray-700">
              Your Role / Designation <span className="text-gray-400 font-normal">(Optional)</span>
            </label>
            <input
              type="text"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              placeholder="e.g. Research Director, Project Manager"
              className="w-full h-11 px-4 rounded-xl border border-gray-200 bg-gray-50/70 focus:bg-white text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-brand-primary/25 focus:border-brand-primary transition-all"
            />
          </div>
        </div>
      </div>

      {/* SECTION 2 — RESEARCH SERVICES REQUIRED */}
      <div className="space-y-4">
        <div className="border-b border-gray-100 pb-3">
          <span className="text-[11px] font-black uppercase tracking-widest text-brand-primary">
            Section 02
          </span>
          <h3 className="text-xl font-black text-gray-900 mt-0.5">
            What type of research support are you looking for?
          </h3>
          <p className="text-xs font-medium text-gray-500 mt-1">
            Select all services applicable to your project.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {FEASIBILITY_PAGE_DATA.serviceOptions.map((option) => {
            const checked = servicesRequired.includes(option);
            return (
              <button
                key={option}
                type="button"
                onClick={() => toggleService(option)}
                className={`flex items-center gap-2.5 px-3.5 py-3 rounded-xl border text-left text-xs font-bold transition-all ${
                  checked
                    ? "bg-brand-subtle border-brand-primary text-brand-primary shadow-2xs"
                    : "bg-gray-50/70 border-gray-200 text-gray-700 hover:bg-gray-100/70"
                }`}
              >
                <span
                  className={`w-4 h-4 rounded flex items-center justify-center shrink-0 border ${
                    checked
                      ? "bg-brand-primary border-brand-primary text-white"
                      : "bg-white border-gray-300"
                  }`}
                >
                  {checked && <Check className="w-3 h-3 stroke-[3]" />}
                </span>
                <span className="leading-snug">{option}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* SECTION 3 — PROJECT REQUIREMENTS */}
      <div className="space-y-5">
        <div className="border-b border-gray-100 pb-3">
          <span className="text-[11px] font-black uppercase tracking-widest text-brand-primary">
            Section 03
          </span>
          <h3 className="text-xl font-black text-gray-900 mt-0.5">Project Requirements</h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div className="space-y-1.5 sm:col-span-2">
            <label className="block text-xs font-bold text-gray-700">
              Project Title / Study Name{" "}
              <span className="text-gray-400 font-normal">(Optional)</span>
            </label>
            <input
              type="text"
              value={projectTitle}
              onChange={(e) => setProjectTitle(e.target.value)}
              placeholder="e.g. India & US Enterprise SaaS Buyer Study"
              className="w-full h-11 px-4 rounded-xl border border-gray-200 bg-gray-50/70 focus:bg-white text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-brand-primary/25 focus:border-brand-primary transition-all"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-gray-700">
              Target Country / Countries <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              minLength={2}
              value={targetCountries}
              onChange={(e) => setTargetCountries(e.target.value)}
              placeholder="e.g. India, United States, UK, Germany"
              className="w-full h-11 px-4 rounded-xl border border-gray-200 bg-gray-50/70 focus:bg-white text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-brand-primary/25 focus:border-brand-primary transition-all"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-gray-700">
              Industry <span className="text-gray-400 font-normal">(Optional)</span>
            </label>
            <CustomDropdown
              value={industry}
              onValueChange={setIndustry}
              placeholder="Select industry"
              className="w-full h-11 rounded-xl border-gray-200 bg-gray-50/70 text-sm"
            >
              <option value="">Select industry (optional)</option>
              {INDUSTRIES_PAGE_DATA.industries.map((ind) => (
                <option key={ind.id} value={ind.name}>
                  {ind.name}
                </option>
              ))}
              <option value="Other">Other</option>
            </CustomDropdown>
          </div>

          <div className="space-y-1.5 sm:col-span-2">
            <label className="block text-xs font-bold text-gray-700">
              Target Audience <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              minLength={2}
              value={targetAudience}
              onChange={(e) => setTargetAudience(e.target.value)}
              placeholder="e.g. IT Directors in companies with 250+ employees, or Primary Grocery Shoppers"
              className="w-full h-11 px-4 rounded-xl border border-gray-200 bg-gray-50/70 focus:bg-white text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-brand-primary/25 focus:border-brand-primary transition-all"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:col-span-2">
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-gray-700">
                Estimated Sample Size (N)
              </label>
              <input
                type="text"
                value={sampleSize}
                onChange={(e) => setSampleSize(e.target.value)}
                placeholder="e.g. N=500 per market"
                className="w-full h-11 px-4 rounded-xl border border-gray-200 bg-gray-50/70 focus:bg-white text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-brand-primary/25 focus:border-brand-primary transition-all"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-gray-700">
                Interview Length (LOI)
              </label>
              <input
                type="text"
                value={loi}
                onChange={(e) => setLoi(e.target.value)}
                placeholder="e.g. 12 minutes"
                className="w-full h-11 px-4 rounded-xl border border-gray-200 bg-gray-50/70 focus:bg-white text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-brand-primary/25 focus:border-brand-primary transition-all"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-gray-700">Incidence Rate (IR)</label>
              <input
                type="text"
                value={incidenceRate}
                onChange={(e) => setIncidenceRate(e.target.value)}
                placeholder="e.g. 25% or Unknown"
                className="w-full h-11 px-4 rounded-xl border border-gray-200 bg-gray-50/70 focus:bg-white text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-brand-primary/25 focus:border-brand-primary transition-all"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-gray-700">
              Expected Project Start Date
            </label>
            <input
              type="date"
              value={expectedStartDate}
              onChange={(e) => setExpectedStartDate(e.target.value)}
              className="w-full h-11 px-4 rounded-xl border border-gray-200 bg-gray-50/70 focus:bg-white text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-brand-primary/25 focus:border-brand-primary transition-all"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-gray-700">
              Expected Completion Date
            </label>
            <input
              type="date"
              value={expectedCompletionDate}
              onChange={(e) => setExpectedCompletionDate(e.target.value)}
              className="w-full h-11 px-4 rounded-xl border border-gray-200 bg-gray-50/70 focus:bg-white text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-brand-primary/25 focus:border-brand-primary transition-all"
            />
          </div>

          <div className="space-y-1.5 sm:col-span-2">
            <label className="block text-xs font-bold text-gray-700">
              Additional Project Details <span className="text-rose-500">*</span>
            </label>
            <textarea
              required
              minLength={5}
              rows={5}
              value={additionalDetails}
              onChange={(e) => setAdditionalDetails(e.target.value)}
              placeholder="Share quotas, screening requirements, methodology preferences, languages, deliverables, or key timelines..."
              className="w-full p-4 rounded-xl border border-gray-200 bg-gray-50/70 focus:bg-white text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-brand-primary/25 focus:border-brand-primary transition-all resize-y"
            />
          </div>
        </div>
      </div>

      {/* SECTION 4 — DOCUMENT UPLOAD */}
      <div className="space-y-4">
        <div className="border-b border-gray-100 pb-3">
          <span className="text-[11px] font-black uppercase tracking-widest text-brand-primary">
            Section 04
          </span>
          <h3 className="text-xl font-black text-gray-900 mt-0.5">
            Supporting Documents{" "}
            <span className="text-xs font-medium text-gray-400">(Optional)</span>
          </h3>
          <p className="text-xs font-medium text-gray-500 mt-1">
            Optionally upload a Research Brief, Questionnaire, Sample Specifications, or Project
            Scope (up to 5 files, 10 MB each — PDF, DOC, DOCX, XLS, XLSX, CSV, TXT, images).
          </p>
        </div>

        <label className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-gray-200 bg-gray-50/60 hover:bg-brand-subtle/40 hover:border-brand-primary/40 px-6 py-7 cursor-pointer transition-all">
          <Upload className="w-6 h-6 text-brand-primary mb-2" />
          <span className="text-xs font-bold text-gray-800">Click to select documents</span>
          <span className="text-[11px] text-gray-500 mt-0.5">
            Research Brief, Questionnaire, Sample Specifications, Project Scope
          </span>
          <input
            type="file"
            multiple
            accept=".pdf,.doc,.docx,.xls,.xlsx,.csv,.txt,.png,.jpg,.jpeg,.webp"
            onChange={handleFileChange}
            className="hidden"
          />
        </label>

        {files.length > 0 && (
          <div className="space-y-2">
            {files.map((file, idx) => (
              <div
                key={`${file.name}-${idx}`}
                className="flex items-center justify-between gap-3 px-4 py-2.5 rounded-xl bg-brand-subtle/60 border border-brand-light/40 text-xs"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <FileText className="w-4 h-4 text-brand-primary shrink-0" />
                  <span className="font-bold text-gray-900 truncate">{file.name}</span>
                  <span className="text-gray-500 shrink-0">
                    ({Math.max(1, Math.round(file.size / 1024))} KB)
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => removeFile(idx)}
                  aria-label={`Remove ${file.name}`}
                  className="text-rose-600 hover:text-rose-700 p-1"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Submit + Privacy Note */}
      <div className="pt-2 space-y-4">
        <button
          type="submit"
          disabled={mutation.isPending}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-9 py-4 rounded-full bg-brand-primary hover:bg-brand-hover text-white font-black text-sm shadow-xl shadow-brand-primary/25 transition-all hover:scale-[1.01] active:scale-95 disabled:opacity-50"
        >
          {mutation.isPending ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Submitting Project Requirement…</span>
            </>
          ) : (
            <>
              <span>Submit Project Requirement</span>
              <ArrowRight className="w-4 h-4" />
            </>
          )}
        </button>

        <p className="text-xs text-gray-500 leading-relaxed">
          {FEASIBILITY_PAGE_DATA.privacyNotice}{" "}
          <Link href="/privacy" className="text-brand-primary font-semibold hover:underline">
            Privacy Policy
          </Link>
        </p>
      </div>
    </form>
  );
}
