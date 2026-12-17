"use client";

import { useMemo, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Globe,
  Layers,
  Shield,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import type { CreateVendorAllocationPayload } from "@/services/vendor-allocation/vendor-allocation-api";
import { FormActionBar, getFormSubmitIntent } from "@/components/crm/form-action-bar";
import { ROUTES } from "@/constants/routes";
import { cn } from "@/lib/utils";
import type { PanelSurvey } from "@/services/panel-survey/panel-survey-api";
import type { Vendor } from "@/types/vendor";
import {
  isGoWebSurvey,
  isSurveySherpaSurvey,
  SurveySearchSelect,
  type SurveySourceFilter,
} from "./survey-search-select";
import { VendorSearchSelect } from "./vendor-search-select";

export type VendorAllocationFormValues = {
  panelSurveyIds: string[];
  vendorIds: string[];
  allocatedQuota: number;
  vendorCpi: number;
  clientCpi: number;
  startDate: string;
  endDate: string;
  notes: string;
};

type Props = {
  surveys: PanelSurvey[];
  vendors: Vendor[];
  initialValues?: Partial<VendorAllocationFormValues> & {
    panelSurveyId?: string;
    vendorId?: string;
  };
  surveyLocked?: boolean;
  maxQuota?: number;
  isSubmitting?: boolean;
  cancelHref?: string;
  onSubmit: (
    payloads: CreateVendorAllocationPayload[],
    options: { continueEditing: boolean }
  ) => void;
};

const defaultValues: VendorAllocationFormValues = {
  panelSurveyIds: [],
  vendorIds: [],
  allocatedQuota: 10,
  vendorCpi: 0,
  clientCpi: 0,
  startDate: "",
  endDate: "",
  notes: "",
};

function resolveSurveyFullQuota(survey: PanelSurvey | undefined): number {
  if (!survey) return 0;
  const rem = Number(survey.remainingQuota ?? 0);
  return Number.isFinite(rem) ? Math.max(0, Math.floor(rem)) : 0;
}

export function VendorAllocationForm({
  surveys,
  vendors,
  initialValues,
  surveyLocked = false,
  maxQuota,
  isSubmitting = false,
  cancelHref = ROUTES.admin.vendorAllocations,
  onSubmit,
}: Props) {
  // Support legacy panelSurveyId / vendorId if passed in initialValues
  const initialSurveyIds: string[] =
    initialValues?.panelSurveyIds && initialValues.panelSurveyIds.length > 0
      ? initialValues.panelSurveyIds
      : initialValues?.panelSurveyId
        ? [initialValues.panelSurveyId]
        : [];

  const initialVendorIds: string[] =
    initialValues?.vendorIds && initialValues.vendorIds.length > 0
      ? initialValues.vendorIds
      : initialValues?.vendorId
        ? [initialValues.vendorId]
        : [];

  const [values, setValues] = useState<VendorAllocationFormValues>({
    ...defaultValues,
    ...initialValues,
    panelSurveyIds: initialSurveyIds,
    vendorIds: initialVendorIds,
  });

  const [quotaMode, setQuotaMode] = useState<"full" | "custom">(
    initialValues?.allocatedQuota ? "custom" : "full"
  );
  const [sourceFilter, setSourceFilter] = useState<SurveySourceFilter>("all");
  const [formErrors, setFormErrors] = useState<{
    panelSurveyIds?: string;
    vendorIds?: string;
    allocatedQuota?: string;
  }>({});

  const sherpaSurveysCount = useMemo(() => surveys.filter(isSurveySherpaSurvey).length, [surveys]);
  const gowebSurveysCount = useMemo(() => surveys.filter(isGoWebSurvey).length, [surveys]);
  const otherSurveysCount = surveys.length - sherpaSurveysCount - gowebSurveysCount;

  const sourceFilteredSurveys = useMemo(() => {
    if (sourceFilter === "sherpa") return surveys.filter(isSurveySherpaSurvey);
    if (sourceFilter === "goweb") return surveys.filter(isGoWebSurvey);
    if (sourceFilter === "other") {
      return surveys.filter((s) => !isSurveySherpaSurvey(s) && !isGoWebSurvey(s));
    }
    return surveys;
  }, [surveys, sourceFilter]);

  const assignableVendors = useMemo(
    () => vendors.filter((v) => v.status !== "suspended"),
    [vendors]
  );

  const selectedSurveyIdSet = useMemo(
    () => new Set(values.panelSurveyIds),
    [values.panelSurveyIds]
  );
  const selectedSurveys = useMemo(
    () => surveys.filter((s) => selectedSurveyIdSet.has(s.id)),
    [surveys, selectedSurveyIdSet]
  );

  const selectedVendorIdSet = useMemo(() => new Set(values.vendorIds), [values.vendorIds]);
  const selectedVendors = useMemo(
    () => vendors.filter((v) => selectedVendorIdSet.has(v.id)),
    [vendors, selectedVendorIdSet]
  );

  const maxRemainingQuota = useMemo(() => {
    if (selectedSurveys.length === 0) return 999999;
    return Math.max(...selectedSurveys.map((s) => resolveSurveyFullQuota(s)));
  }, [selectedSurveys]);

  const quotaCap = maxQuota ?? maxRemainingQuota;

  const perSurveyQuotaAssignments = useMemo(
    () =>
      selectedSurveys.map((s) => {
        const fullCap = resolveSurveyFullQuota(s);
        const assignedQuota =
          quotaMode === "full"
            ? fullCap
            : Math.min(Math.max(1, Number(values.allocatedQuota) || 1), fullCap);
        return {
          survey: s,
          assignedQuota,
        };
      }),
    [selectedSurveys, quotaMode, values.allocatedQuota]
  );

  // Commercial / Margin Calculations
  const clientCpi = Number(values.clientCpi) || 0;
  const vendorCpi = Number(values.vendorCpi) || 0;
  const vendorMultiplier = Math.max(1, selectedVendors.length);
  const totalCompletesPerVendor = perSurveyQuotaAssignments.reduce(
    (sum, item) => sum + item.assignedQuota,
    0
  );
  const totalCompletesAllSurveys = totalCompletesPerVendor * vendorMultiplier;

  const marginPerComplete = clientCpi - vendorCpi;
  const marginPercent = clientCpi > 0 ? (marginPerComplete / clientCpi) * 100 : 0;
  const totalClientRevenue = totalCompletesAllSurveys * clientCpi;
  const totalVendorCost = totalCompletesAllSurveys * vendorCpi;
  const totalNetProfit = totalCompletesAllSurveys * marginPerComplete;

  const handleSurveysChange = (panelSurveyIds: string[], newlySelectedSurveys?: PanelSurvey[]) => {
    setFormErrors((prev) => ({ ...prev, panelSurveyIds: undefined }));

    // If only 1 survey selected and clientCpi is not set yet, auto-suggest from that survey
    const firstSurvey =
      newlySelectedSurveys?.[0] || surveys.find((s) => s.id === panelSurveyIds[0]);
    const suggestedClientCpi =
      firstSurvey?.revenuePerComplete || firstSurvey?.companyBillingAmount || 0;

    setValues((v) => ({
      ...v,
      panelSurveyIds,
      clientCpi: v.clientCpi === 0 && suggestedClientCpi > 0 ? suggestedClientCpi : v.clientCpi,
    }));
  };

  const handleVendorsChange = (vendorIds: string[]) => {
    setFormErrors((prev) => ({ ...prev, vendorIds: undefined }));
    setValues((v) => ({ ...v, vendorIds }));
  };

  const handleSelectAllFilteredSurveys = () => {
    if (surveyLocked) return;
    const ids = sourceFilteredSurveys.map((s) => s.id);
    handleSurveysChange(ids, sourceFilteredSurveys);
  };

  const handleSelectAllAssignableVendors = () => {
    handleVendorsChange(assignableVendors.map((v) => v.id));
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isSubmitting) return;
    const errors: typeof formErrors = {};
    if (values.panelSurveyIds.length === 0) {
      errors.panelSurveyIds = "Please select at least one survey to allocate";
    }
    if (values.vendorIds.length === 0) {
      errors.vendorIds = "Please select at least one vendor partner";
    } else if (selectedVendors.some((v) => v.status === "suspended")) {
      errors.vendorIds = "Remove suspended vendor partners before allocating";
    }
    if (
      values.panelSurveyIds.some(
        (id) => surveys.find((s) => s.id === id)?.surveyStatus !== "active"
      )
    ) {
      errors.panelSurveyIds =
        "Only active surveys can be assigned. Remove any inactive survey before continuing";
    }
    if (
      values.panelSurveyIds.some(
        (id) => resolveSurveyFullQuota(surveys.find((s) => s.id === id)) <= 0
      )
    ) {
      errors.panelSurveyIds =
        "Remove surveys with no remaining quota or unavailable survey details before allocating";
    }
    if (quotaMode === "custom" && values.allocatedQuota < 1) {
      errors.allocatedQuota = "Allocated quota must be at least 1";
    }
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }

    const continueEditing = getFormSubmitIntent(e) === "continue";

    // Prepare individual payload for every (survey, vendor) pair
    const payloads: CreateVendorAllocationPayload[] = [];
    for (const surveyId of values.panelSurveyIds) {
      const survey = surveys.find((s) => s.id === surveyId);
      const fullCap = resolveSurveyFullQuota(survey);
      const allocatedQuota =
        quotaMode === "full"
          ? fullCap
          : Math.min(Math.max(1, Number(values.allocatedQuota) || 1), fullCap);
      for (const vendorId of values.vendorIds) {
        payloads.push({
          panelSurveyId: surveyId,
          vendorId,
          allocatedQuota,
          vendorCpi: values.vendorCpi || undefined,
          clientCpi: values.clientCpi || undefined,
          startDate: values.startDate || null,
          endDate: values.endDate || null,
          notes: values.notes.trim() || undefined,
        });
      }
    }

    onSubmit(payloads, { continueEditing });
  };

  const fieldClass =
    "mt-1.5 w-full rounded-xl border border-gray-200 h-11 px-3.5 text-sm text-gray-900 bg-white placeholder:text-gray-400 focus:outline-none focus:border-brand-primary focus:ring-2 focus:ring-brand-primary/15 transition";

  const numSurveys = values.panelSurveyIds.length;
  const numVendors = values.vendorIds.length;
  const totalAllocations = numSurveys * numVendors;
  const saveLabel =
    totalAllocations > 1 ? `Create ${totalAllocations} Allocations` : "Create Allocation";
  const continueLabel =
    totalAllocations > 1
      ? `Create ${totalAllocations} Allocations & Continue`
      : "Create & View Details";

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {/* SECTION 1: Survey & Vendor Selection */}
      <div className="space-y-5">
        <div className="flex items-center gap-2 pb-2 border-b border-gray-100">
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-brand-primary text-white text-xs font-bold">
            1
          </span>
          <h2 className="text-base font-bold text-gray-900">Active Survey & Partner Selection</h2>
          <span className="text-xs text-gray-400 font-normal">
            ({surveys.length} active surveys · {vendors.length} vendors available)
          </span>
        </div>

        {/* Survey Source Filter (All / SurveySherpa Only / Other) */}
        {!surveyLocked && (
          <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-3.5 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                <Layers className="h-3.5 w-3.5 text-brand-primary" />
                Survey Source Filter
              </span>
              <span className="text-[11px] text-slate-500">
                Only active surveys are shown &amp; assignable · Filter by provider source
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setSourceFilter("all")}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition-all border",
                  sourceFilter === "all"
                    ? "bg-gray-900 text-white border-gray-900 shadow-sm"
                    : "bg-white text-slate-700 border-slate-200 hover:bg-slate-100"
                )}
              >
                <span>All Active Surveys</span>
                <span
                  className={cn(
                    "rounded-full px-1.5 py-0.5 text-[10px] font-extrabold",
                    sourceFilter === "all"
                      ? "bg-white/20 text-white"
                      : "bg-slate-100 text-slate-600"
                  )}
                >
                  {surveys.length}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setSourceFilter("sherpa")}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition-all border",
                  sourceFilter === "sherpa"
                    ? "bg-indigo-600 text-white border-indigo-600 shadow-sm"
                    : "bg-indigo-50/80 text-indigo-700 border-indigo-200 hover:bg-indigo-100"
                )}
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>SurveySherpa Only</span>
                <span
                  className={cn(
                    "rounded-full px-1.5 py-0.5 text-[10px] font-extrabold",
                    sourceFilter === "sherpa"
                      ? "bg-indigo-500 text-white"
                      : "bg-indigo-100 text-indigo-800"
                  )}
                >
                  {sherpaSurveysCount}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setSourceFilter("goweb")}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition-all border",
                  sourceFilter === "goweb"
                    ? "bg-blue-600 text-white border-blue-600 shadow-sm"
                    : "bg-blue-50/80 text-blue-700 border-blue-200 hover:bg-blue-100"
                )}
              >
                <Globe className="h-3.5 w-3.5" />
                <span>GoWebSurveys Only</span>
                <span
                  className={cn(
                    "rounded-full px-1.5 py-0.5 text-[10px] font-extrabold",
                    sourceFilter === "goweb"
                      ? "bg-blue-500 text-white"
                      : "bg-blue-100 text-blue-800"
                  )}
                >
                  {gowebSurveysCount}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setSourceFilter("other")}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition-all border",
                  sourceFilter === "other"
                    ? "bg-gray-900 text-white border-gray-900 shadow-sm"
                    : "bg-white text-slate-700 border-slate-200 hover:bg-slate-100"
                )}
              >
                <span>Direct / Other Providers</span>
                <span
                  className={cn(
                    "rounded-full px-1.5 py-0.5 text-[10px] font-extrabold",
                    sourceFilter === "other"
                      ? "bg-white/20 text-white"
                      : "bg-slate-100 text-slate-600"
                  )}
                >
                  {otherSurveysCount}
                </span>
              </button>
            </div>
          </div>
        )}

        {/* Multi-Survey Picker */}
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <label className="block text-sm font-semibold text-gray-800">
                Active Panel Surveys <span className="text-rose-500">*</span>
              </label>
              <span className="text-xs text-indigo-600 font-medium">
                {sourceFilter === "sherpa"
                  ? "Showing active SurveySherpa surveys only · Multi-selection enabled"
                  : sourceFilter === "goweb"
                    ? "Showing active GoWebSurveys surveys only · Multi-selection enabled"
                    : "Active surveys only · Multi-selection enabled (select multiple at once)"}
              </span>
            </div>
            {!surveyLocked && (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleSelectAllFilteredSurveys}
                  disabled={sourceFilteredSurveys.length === 0}
                  className="px-2.5 py-1 rounded-lg text-xs font-bold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 transition disabled:opacity-40"
                >
                  Select All Surveys ({sourceFilteredSurveys.length})
                </button>
                {numSurveys > 0 && (
                  <button
                    type="button"
                    onClick={() => handleSurveysChange([], [])}
                    className="px-2 py-1 rounded-lg text-xs font-semibold text-gray-600 hover:bg-gray-100 border border-gray-200 transition"
                  >
                    Clear
                  </button>
                )}
              </div>
            )}
          </div>
          <SurveySearchSelect
            values={values.panelSurveyIds}
            onChange={handleSurveysChange}
            surveys={surveys}
            sourceFilter={sourceFilter}
            onSourceFilterChange={setSourceFilter}
            locked={surveyLocked}
            required
            error={formErrors.panelSurveyIds}
          />
        </div>

        {/* Multi-Vendor Picker */}
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <label className="block text-sm font-semibold text-gray-800">
                Vendor Partners <span className="text-rose-500">*</span>
              </label>
              <span className="text-xs text-gray-500">
                Multi-selection enabled · Search by company name, vendor code, or email
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleSelectAllAssignableVendors}
                disabled={assignableVendors.length === 0}
                className="px-2.5 py-1 rounded-lg text-xs font-bold text-teal-800 bg-teal-50 hover:bg-teal-100 border border-teal-200 transition disabled:opacity-40"
              >
                Select All Vendors ({assignableVendors.length})
              </button>
              {numVendors > 0 && (
                <button
                  type="button"
                  onClick={() => handleVendorsChange([])}
                  className="px-2 py-1 rounded-lg text-xs font-semibold text-gray-600 hover:bg-gray-100 border border-gray-200 transition"
                >
                  Clear
                </button>
              )}
            </div>
          </div>
          <VendorSearchSelect
            values={values.vendorIds}
            onChange={handleVendorsChange}
            vendors={vendors}
            required
            error={formErrors.vendorIds}
          />
        </div>
      </div>

      {/* SECTION 2: Quota & Commercial Terms */}
      <div className="space-y-5">
        <div className="flex items-center justify-between pb-2 border-b border-gray-100 flex-wrap gap-2">
          <div className="flex items-center gap-2">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-brand-primary text-white text-xs font-bold">
              2
            </span>
            <h2 className="text-base font-bold text-gray-900">Quota & Commercial Terms</h2>
          </div>
          {totalAllocations > 1 && (
            <span className="text-xs font-semibold text-indigo-700 bg-indigo-50 px-2.5 py-1 rounded-lg border border-indigo-100">
              Creates {totalAllocations.toLocaleString()} allocations ({numSurveys}{" "}
              {numSurveys === 1 ? "survey" : "surveys"} × {numVendors}{" "}
              {numVendors === 1 ? "vendor" : "vendors"})
            </span>
          )}
        </div>

        <div className="grid gap-5 sm:grid-cols-3">
          {/* Allocated Quota per survey */}
          <div>
            <div className="flex items-center justify-between gap-2">
              <label className="block text-sm font-semibold text-gray-800">
                Quota Allocation <span className="text-rose-500">*</span>
              </label>
              <div className="inline-flex rounded-lg border border-gray-200 bg-gray-50 p-0.5 text-[11px] font-bold">
                <button
                  type="button"
                  onClick={() => setQuotaMode("full")}
                  className={cn(
                    "px-2 py-0.5 rounded-md transition",
                    quotaMode === "full"
                      ? "bg-brand-primary text-white shadow-2xs"
                      : "text-gray-600 hover:text-gray-900"
                  )}
                >
                  Full Each
                </button>
                <button
                  type="button"
                  onClick={() => setQuotaMode("custom")}
                  className={cn(
                    "px-2 py-0.5 rounded-md transition",
                    quotaMode === "custom"
                      ? "bg-gray-900 text-white shadow-2xs"
                      : "text-gray-600 hover:text-gray-900"
                  )}
                >
                  Custom
                </button>
              </div>
            </div>

            {quotaMode === "full" ? (
              <div className="mt-1.5 w-full rounded-xl border border-indigo-200 bg-indigo-50/70 min-h-[44px] px-3.5 py-2 flex items-center justify-between text-sm">
                <span className="font-bold text-indigo-900">
                  {selectedSurveys.length === 0
                    ? "Full survey quota (auto)"
                    : selectedSurveys.length === 1
                      ? `${totalCompletesPerVendor.toLocaleString()} (Full Quota)`
                      : `Full Quota of Each (${totalCompletesPerVendor.toLocaleString()} / vendor)`}
                </span>
                <span className="text-[11px] font-semibold text-indigo-600">Auto</span>
              </div>
            ) : (
              <input
                type="number"
                min={1}
                max={quotaCap}
                className={fieldClass}
                value={values.allocatedQuota}
                onChange={(e) => {
                  const n = Number(e.target.value);
                  setValues((v) => ({
                    ...v,
                    allocatedQuota: Math.min(Math.max(1, n), quotaCap),
                  }));
                }}
                required
              />
            )}

            <div className="text-xs text-gray-500 mt-1.5 space-y-0.5">
              <p>
                {quotaMode === "full"
                  ? "Assigns 100% of remaining quota for each selected survey individually"
                  : "Custom completes cap per survey (capped to each survey's remaining quota)"}
              </p>
              {numSurveys > 0 && (
                <p className="font-semibold text-indigo-600">
                  Per vendor: {totalCompletesPerVendor.toLocaleString()} across {numSurveys}{" "}
                  {numSurveys === 1 ? "survey" : "surveys"}
                  {numVendors > 1
                    ? ` · ${totalCompletesAllSurveys.toLocaleString()} combined across ${numVendors} vendors`
                    : ""}
                </p>
              )}
            </div>
            {formErrors.allocatedQuota && (
              <p className="text-xs font-medium text-rose-600 mt-1">{formErrors.allocatedQuota}</p>
            )}
          </div>

          {/* Client CPI ($) */}
          <div>
            <label className="block text-sm font-semibold text-gray-800">Client CPI ($)</label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 font-semibold text-sm">
                $
              </span>
              <input
                type="number"
                min={0}
                step="0.01"
                placeholder="0.00"
                className={cn(fieldClass, "pl-7")}
                value={values.clientCpi || ""}
                onChange={(e) =>
                  setValues((v) => ({
                    ...v,
                    clientCpi: Number(e.target.value) || 0,
                  }))
                }
              />
            </div>
            <p className="text-xs text-gray-500 mt-1.5">Price client pays us per complete</p>
          </div>

          {/* Vendor CPI ($) */}
          <div>
            <label className="block text-sm font-semibold text-gray-800">Vendor CPI ($)</label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 font-semibold text-sm">
                $
              </span>
              <input
                type="number"
                min={0}
                step="0.01"
                placeholder="0.00"
                className={cn(fieldClass, "pl-7")}
                value={values.vendorCpi || ""}
                onChange={(e) =>
                  setValues((v) => ({
                    ...v,
                    vendorCpi: Number(e.target.value) || 0,
                  }))
                }
              />
            </div>
            <p className="text-xs text-gray-500 mt-1.5">Payout due to vendor per complete</p>
          </div>
        </div>

        {perSurveyQuotaAssignments.length > 1 && (
          <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3 space-y-1.5">
            <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-slate-600">
              <span>Per-Survey Quota Assignment Breakdown</span>
              <span className="text-indigo-700">
                {totalCompletesAllSurveys.toLocaleString()} total completes
              </span>
            </div>
            <div className="flex flex-wrap gap-1.5 max-h-28 overflow-y-auto">
              {perSurveyQuotaAssignments.map(({ survey, assignedQuota }) => (
                <span
                  key={survey.id}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-white border border-slate-200 px-2 py-1 text-[11px] font-semibold text-slate-800 shadow-2xs"
                >
                  <span className="font-mono text-slate-500">{survey.surveyCode}</span>
                  <span className="font-extrabold text-indigo-700">
                    {assignedQuota.toLocaleString()}
                  </span>
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Live Commercial Profit & Margin Card */}
        {(clientCpi > 0 || vendorCpi > 0) && (
          <div
            className={cn(
              "rounded-2xl border p-4.5 transition-all",
              marginPerComplete < 0
                ? "bg-rose-50/50 border-rose-200"
                : "bg-gradient-to-br from-emerald-50/40 via-white to-slate-50/40 border-emerald-200/70"
            )}
          >
            <div className="flex items-center justify-between gap-2 mb-3">
              <div className="flex items-center gap-2">
                <TrendingUp
                  className={cn(
                    "h-4 w-4",
                    marginPerComplete < 0 ? "text-rose-600" : "text-emerald-600"
                  )}
                />
                <h4 className="text-xs font-bold uppercase tracking-wider text-gray-700">
                  Commercial Margin Overview{" "}
                  {totalAllocations > 1 ? `(${totalAllocations} Allocations Combined)` : ""}
                </h4>
              </div>

              {marginPerComplete < 0 ? (
                <span className="inline-flex items-center gap-1 text-xs font-bold text-rose-700 bg-rose-100 px-2.5 py-0.5 rounded-full">
                  <AlertTriangle className="h-3.5 w-3.5" />
                  Negative Margin Warning
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 bg-emerald-100 px-2.5 py-0.5 rounded-full">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Positive Margin: +{marginPercent.toFixed(1)}%
                </span>
              )}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div className="bg-white p-2.5 rounded-xl border border-gray-100 shadow-2xs">
                <span className="text-[10px] uppercase font-bold text-gray-400 block">
                  Margin / Complete
                </span>
                <span
                  className={cn(
                    "text-base font-extrabold mt-0.5 block",
                    marginPerComplete < 0 ? "text-rose-600" : "text-emerald-600"
                  )}
                >
                  {marginPerComplete >= 0 ? "+" : ""}${marginPerComplete.toFixed(2)}
                </span>
              </div>

              <div className="bg-white p-2.5 rounded-xl border border-gray-100 shadow-2xs">
                <span className="text-[10px] uppercase font-bold text-gray-400 block">
                  Total Projected Revenue
                </span>
                <span className="text-base font-bold text-gray-900 mt-0.5 block">
                  ${totalClientRevenue.toFixed(2)}
                </span>
              </div>

              <div className="bg-white p-2.5 rounded-xl border border-gray-100 shadow-2xs">
                <span className="text-[10px] uppercase font-bold text-gray-400 block">
                  Total Vendor Cost
                </span>
                <span className="text-base font-bold text-gray-700 mt-0.5 block">
                  ${totalVendorCost.toFixed(2)}
                </span>
              </div>

              <div className="bg-white p-2.5 rounded-xl border border-gray-100 shadow-2xs">
                <span className="text-[10px] uppercase font-bold text-gray-400 block">
                  Total Net Profit
                </span>
                <span
                  className={cn(
                    "text-base font-extrabold mt-0.5 block",
                    totalNetProfit < 0 ? "text-rose-600" : "text-emerald-600"
                  )}
                >
                  {totalNetProfit >= 0 ? "+" : ""}${totalNetProfit.toFixed(2)}
                </span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* SECTION 3: Schedule & Timeline */}
      <div className="space-y-5">
        <div className="flex items-center gap-2 pb-2 border-b border-gray-100">
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-brand-primary text-white text-xs font-bold">
            3
          </span>
          <h2 className="text-base font-bold text-gray-900">Schedule & Timeline (Optional)</h2>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label className="block text-sm font-semibold text-gray-800">Start Date</label>
            <input
              type="date"
              className={fieldClass}
              value={values.startDate}
              onChange={(e) => setValues((v) => ({ ...v, startDate: e.target.value }))}
            />
            <p className="text-xs text-gray-500 mt-1.5">When vendor traffic starts routing</p>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-800">End Date</label>
            <input
              type="date"
              className={fieldClass}
              value={values.endDate}
              onChange={(e) => setValues((v) => ({ ...v, endDate: e.target.value }))}
            />
            <p className="text-xs text-gray-500 mt-1.5">
              Allocation automatically expires after this date
            </p>
          </div>
        </div>
      </div>

      {/* SECTION 4: Internal Notes & Gateway Notice */}
      <div className="space-y-5">
        <div className="flex items-center gap-2 pb-2 border-b border-gray-100">
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-brand-primary text-white text-xs font-bold">
            4
          </span>
          <h2 className="text-base font-bold text-gray-900">Internal Notes & Security Gateway</h2>
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-800">
            Internal Allocation Notes
          </label>
          <textarea
            className="mt-1.5 w-full rounded-xl border border-gray-200 min-h-[96px] p-3.5 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-brand-primary focus:ring-2 focus:ring-brand-primary/15 transition"
            value={values.notes}
            onChange={(e) => setValues((v) => ({ ...v, notes: e.target.value }))}
            placeholder="Commercial terms, PO number, targeting constraints, or special vendor agreements…"
          />
        </div>

        {/* Security Notice */}
        <div className="rounded-2xl bg-slate-50 border border-slate-200/80 p-4 flex items-start gap-3">
          <div className="h-8 w-8 rounded-lg bg-indigo-50 border border-indigo-100 flex items-center justify-center flex-shrink-0 text-indigo-600">
            <Shield className="h-4 w-4" />
          </div>
          <div className="text-xs text-gray-600 space-y-1">
            <p className="font-semibold text-gray-900">
              Automated Gateway Security Routing (ALLOC-xxxx)
            </p>
            <p className="leading-relaxed">
              {totalAllocations > 1
                ? `A separate, isolated routing link (ALLOC-xxxx) with dedicated tracking token will be generated for each of the ${totalAllocations} survey × vendor allocations.`
                : "Upon creation, an isolated routing link will be generated with SHA-256 session token masking."}{" "}
              The vendor partner receives only the secure routing gateway links and never has
              visibility into raw supplier URLs or redirect parameters.
            </p>
          </div>
        </div>
      </div>

      {/* Actions */}
      <FormActionBar
        isSubmitting={isSubmitting}
        cancelHref={cancelHref}
        saveLabel={saveLabel}
        continueLabel={continueLabel}
        sticky={false}
      />
    </form>
  );
}
