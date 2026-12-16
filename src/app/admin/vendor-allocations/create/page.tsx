"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useMemo, useRef } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { ArrowLeft, Loader2 } from "lucide-react";
import { toast } from "sonner";

import { VendorAllocationForm } from "@/components/admin/vendor-allocations/vendor-allocation-form";
import { ROUTES } from "@/constants/routes";
import { crmToast } from "@/lib/crm-toast";
import { parseApiError } from "@/services/api/errors";
import {
  createVendorAllocationsBatch,
  type CreateVendorAllocationPayload,
} from "@/services/vendor-allocation/vendor-allocation-api";
import { listAllVendors } from "@/services/vendor/vendor-api";
import { listAllPanelSurveys } from "@/services/panel-survey/panel-survey-api";
import { queryKeys } from "@/services/queries";

export default function CreateVendorAllocationPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const preselectedSurveyId = searchParams.get("surveyId") ?? "";
  const continueRef = useRef(false);

  // Fetch ONLY active survey pages so inactive/paused/completed/draft surveys cannot be assigned
  const { data: surveysData, isLoading: surveysLoading } = useQuery({
    queryKey: [...queryKeys.panelSurveys.all, "all-active-catalog"],
    queryFn: () => listAllPanelSurveys({ surveyStatus: "active" }),
  });

  // Fetch ALL vendor pages without status filtering so every vendor partner is selectable
  const { data: vendorsData, isLoading: vendorsLoading } = useQuery({
    queryKey: [...queryKeys.vendors.all, "all-catalog"],
    queryFn: () => listAllVendors(),
  });

  const surveys = useMemo(
    () => (surveysData?.items ?? []).filter((s) => s.surveyStatus === "active"),
    [surveysData?.items]
  );

  const preselectedIsActive =
    Boolean(preselectedSurveyId) && surveys.some((s) => s.id === preselectedSurveyId);

  const createBatchMut = useMutation({
    mutationFn: (payloads: CreateVendorAllocationPayload[]) =>
      createVendorAllocationsBatch(payloads),
    onSuccess: (res) => {
      const allocations = res.created;
      const skipped = res.skipped ?? 0;
      if (skipped > 0)
        toast.info(`Skipped ${skipped} survey–vendor allocation(s) that were already assigned.`);
      if (allocations.length > 0) {
        crmToast.saved();
      }
      if (allocations.length === 1 && res.failed === 0) {
        toast.success("Successfully assigned survey to vendor partner!");
        if (continueRef.current) {
          router.push(ROUTES.admin.vendorAllocation(allocations[0].id));
        } else {
          router.push(ROUTES.admin.vendorAllocations);
        }
        return;
      }
      if (res.failed > 0) {
        toast.warning(
          `Created ${allocations.length} allocation(s), ${res.failed} failed (${res.errors[0] || "quota/validation error"})`
        );
      } else if (allocations.length > 0) {
        toast.success(`Successfully created ${allocations.length} vendor allocations in batch!`);
      }
      if (allocations.length > 0) {
        router.push(ROUTES.admin.vendorAllocations);
      }
    },
    onError: (e) => toast.error(parseApiError(e)),
  });

  const vendors = vendorsData?.items ?? [];
  const loading = surveysLoading || vendorsLoading;

  return (
    <div className="max-w-4xl mx-auto space-y-8 text-gray-900 pb-16">
      {/* Breadcrumb & Navigation */}
      <div className="flex items-center justify-between">
        <Link
          href={ROUTES.admin.vendorAllocations}
          className="inline-flex items-center gap-2 text-sm font-semibold text-gray-500 hover:text-gray-900 transition"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to allocations
        </Link>

        <div className="hidden sm:flex items-center gap-2 text-xs text-gray-400">
          <span>Admin</span>
          <span>/</span>
          <span>Vendor Allocations</span>
          <span>/</span>
          <span className="text-gray-700 font-semibold">New Assignment</span>
        </div>
      </div>

      {/* Page Title Header */}
      <div className="space-y-1">
        <p className="text-[10px] font-black uppercase tracking-widest text-gray-400">
          New assignment
        </p>
        <h1 className="text-2xl font-black tracking-tight text-gray-900">
          Assign Active Surveys to Vendor Partner
        </h1>
        <p className="text-sm text-gray-500">
          Only active surveys are listed and eligible for assignment. Select active survey(s) and
          one or more vendor partners to generate dedicated routing links (ALLOC-xxxx).
        </p>
      </div>

      {/* Main Form Container */}
      <div className="rounded-3xl border border-gray-100 bg-white p-6 md:p-10 shadow-sm">
        {loading ? (
          <div className="py-16 text-center space-y-3">
            <Loader2 className="h-8 w-8 animate-spin text-brand-primary mx-auto" />
            <p className="text-sm font-semibold text-gray-700">
              Loading surveys and vendor partners…
            </p>
            <p className="text-xs text-gray-400">
              Retrieving full catalog with real-time quotas and partner records
            </p>
          </div>
        ) : (
          <>
            {Boolean(preselectedSurveyId) && !preselectedIsActive && (
              <div className="mb-6 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs font-semibold text-amber-800">
                The preselected survey is not active and cannot be assigned. Please select from
                active surveys below.
              </div>
            )}
            <VendorAllocationForm
              surveys={surveys}
              vendors={vendors}
              surveyLocked={preselectedIsActive}
              initialValues={{ panelSurveyId: preselectedIsActive ? preselectedSurveyId : "" }}
              isSubmitting={createBatchMut.isPending}
              onSubmit={(payloads, { continueEditing }) => {
                continueRef.current = continueEditing;
                createBatchMut.mutate(payloads);
              }}
            />
          </>
        )}
      </div>
    </div>
  );
}
